import { describe, it, expect, vi, beforeEach } from "vitest";

const {
  mockBatchUpdate,
  mockBatchSet,
  mockBatchCommit,
  mockCalendarUpsert,
  mockCalendarDelete,
  mockClientLink,
  mockClientUnlink,
  mockNotifyCreate,
  mockTrelloGet,
} = vi.hoisted(() => ({
  mockBatchUpdate: vi.fn(),
  mockBatchSet: vi.fn(),
  mockBatchCommit: vi.fn().mockResolvedValue(undefined),
  mockCalendarUpsert: vi.fn().mockResolvedValue({}),
  mockCalendarDelete: vi.fn().mockResolvedValue(undefined),
  mockClientLink: vi.fn().mockResolvedValue(undefined),
  mockClientUnlink: vi.fn().mockResolvedValue(undefined),
  mockNotifyCreate: vi.fn().mockResolvedValue({}),
  mockTrelloGet: vi.fn(),
}));

vi.mock("../../../config/firebase.js", () => ({
  db: {
    collection: vi.fn(),
    batch: vi.fn(() => ({
      update: mockBatchUpdate,
      set: mockBatchSet,
      commit: mockBatchCommit,
    })),
  },
  FieldValue: {
    serverTimestamp: vi.fn(() => "__ts__"),
    increment: vi.fn((n) => `__inc_${n}__`),
    arrayUnion: vi.fn((v) => ({ __union: v })),
    arrayRemove: vi.fn((v) => ({ __remove: v })),
  },
}));

vi.mock("../../calendar/calendar.service.js", () => ({
  upsertAutoEvent: mockCalendarUpsert,
  deleteAutoEvent: mockCalendarDelete,
}));

vi.mock("../../clients/clients.service.js", () => ({
  linkProject: mockClientLink,
  unlinkProject: mockClientUnlink,
}));

vi.mock("../../notifications/notifications.service.js", () => ({
  create: mockNotifyCreate,
}));

vi.mock("axios", () => ({
  default: {
    create: vi.fn(() => ({ get: mockTrelloGet })),
  },
}));

import { db } from "../../../config/firebase.js";
import {
  createProject,
  updateProject,
  updateStage,
  listProjects,
  getProject,
} from "../projects.service.js";
import { syncBoard } from "../../trello/trello.service.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("projectsService", () => {
  it("createProject sets sdlcStage to requirement, denormalizes client & members, links client, and syncs deadline", async () => {
    const projectSet = vi.fn().mockResolvedValue(undefined);
    const projectDocRef = { id: "proj-1", set: projectSet };

    db.collection.mockImplementation((name) => {
      if (name === "clients") {
        return {
          doc: vi.fn((id) => ({
            get: vi.fn().mockResolvedValue({
              exists: id === "client-1",
              data: () => ({ id: "client-1", companyName: "Acme Corp" }),
            }),
          })),
        };
      }
      if (name === "employees") {
        return {
          doc: vi.fn((uid) => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              id: uid,
              data: () => ({
                uid,
                fullName: `Emp ${uid}`,
                photoUrl: `https://img/${uid}.png`,
              }),
            }),
          })),
        };
      }
      if (name === "projects") {
        return {
          doc: vi.fn(() => projectDocRef),
        };
      }
      return { doc: vi.fn() };
    });

    const created = await createProject(
      {
        name: "Portal Redesign",
        description: "Rebuild internal portal",
        clientId: "client-1",
        memberIds: ["u1", "u2"],
        techStack: ["Next.js", "Firestore"],
        budget: 150000,
        deadline: "2026-12-31",
        trelloBoardId: "board-123",
      },
      "creator-uid",
    );

    expect(created.sdlcStage).toBe("requirement");
    expect(created.status).toBe("active");
    expect(created.clientName).toBe("Acme Corp");
    expect(created.memberSnapshots).toEqual([
      { uid: "u1", name: "Emp u1", photoUrl: "https://img/u1.png" },
      { uid: "u2", name: "Emp u2", photoUrl: "https://img/u2.png" },
    ]);
    expect(projectSet).toHaveBeenCalledWith(
      expect.objectContaining({ id: "proj-1", sdlcStage: "requirement" }),
    );
    expect(mockClientLink).toHaveBeenCalledWith("client-1", "proj-1");
    expect(mockCalendarUpsert).toHaveBeenCalledWith(
      "project_deadline",
      "proj-1",
      "project",
      "2026-12-31",
      "Deadline: Portal Redesign",
    );
  });

  it("updateProject syncs updated deadline to calendar and updates client links on client change", async () => {
    const existingProject = {
      id: "proj-1",
      name: "Portal Redesign",
      description: "Desc",
      clientId: "client-old",
      clientName: "Old Client",
      memberIds: [],
      memberSnapshots: [],
      sdlcStage: "design",
      status: "active",
      deadline: "2026-12-01",
    };
    const projectUpdate = vi.fn().mockResolvedValue(undefined);
    const projectGet = vi
      .fn()
      .mockResolvedValueOnce({ exists: true, data: () => existingProject })
      .mockResolvedValueOnce({
        exists: true,
        data: () => ({
          ...existingProject,
          clientId: "client-new",
          clientName: "New Client",
          deadline: "2027-01-15",
        }),
      });

    db.collection.mockImplementation((name) => {
      if (name === "projects") {
        return {
          doc: vi.fn(() => ({ get: projectGet, update: projectUpdate })),
        };
      }
      if (name === "clients") {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              data: () => ({ id: "client-new", companyName: "New Client" }),
            }),
          })),
        };
      }
      return { doc: vi.fn() };
    });

    const updated = await updateProject(
      "proj-1",
      { clientId: "client-new", deadline: "2027-01-15" },
      "editor-uid",
    );

    expect(updated.clientName).toBe("New Client");
    expect(mockClientUnlink).toHaveBeenCalledWith("client-old", "proj-1");
    expect(mockClientLink).toHaveBeenCalledWith("client-new", "proj-1");
    expect(mockCalendarUpsert).toHaveBeenCalledWith(
      "project_deadline",
      "proj-1",
      "project",
      "2027-01-15",
      "Deadline: Portal Redesign",
    );
  });

  it("updateStage moves sdlcStage, logs a history entry in a batch, and notifies assigned members", async () => {
    const existing = {
      id: "proj-1",
      name: "Portal Redesign",
      sdlcStage: "requirement",
      memberIds: ["actor-uid", "dev-1", "dev-2"],
    };
    const historyDocRef = { id: "hist-1" };
    const projectRef = {
      get: vi
        .fn()
        .mockResolvedValueOnce({ exists: true, data: () => existing })
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({ ...existing, sdlcStage: "development" }),
        }),
      collection: vi.fn(() => ({
        doc: vi.fn(() => historyDocRef),
      })),
    };

    db.collection.mockReturnValue({ doc: vi.fn(() => projectRef) });

    const updated = await updateStage(
      "proj-1",
      { sdlcStage: "development", note: "Specs approved" },
      "actor-uid",
    );

    expect(updated.sdlcStage).toBe("development");
    expect(mockBatchUpdate).toHaveBeenCalledWith(
      projectRef,
      expect.objectContaining({
        sdlcStage: "development",
        updatedBy: "actor-uid",
      }),
    );
    expect(mockBatchSet).toHaveBeenCalledWith(
      historyDocRef,
      expect.objectContaining({
        id: "hist-1",
        fromStage: "requirement",
        toStage: "development",
        note: "Specs approved",
        changedBy: "actor-uid",
      }),
    );
    expect(mockBatchCommit).toHaveBeenCalledTimes(1);
    expect(mockNotifyCreate).toHaveBeenCalledTimes(2);
    expect(mockNotifyCreate).toHaveBeenCalledWith(
      "dev-1",
      "project_stage_changed",
      "Project moved to development",
      "Portal Redesign moved from requirement to development",
      "proj-1",
    );
  });

  it("listProjects returns normalized projects and applies filters", async () => {
    const docs = [
      {
        data: () => ({
          id: "p1",
          name: "Alpha",
          stage: "design",
          status: "active",
          memberIds: ["u1"],
        }),
      },
      {
        data: () => ({
          id: "p2",
          name: "Beta",
          sdlcStage: "testing",
          status: "on_hold",
          memberIds: ["u2"],
        }),
      },
    ];
    db.collection.mockReturnValue({
      orderBy: vi.fn(() => ({
        get: vi.fn().mockResolvedValue({ docs }),
      })),
    });

    const all = await listProjects();
    expect(all).toHaveLength(2);
    expect(all[0].sdlcStage).toBe("design");

    const filtered = await listProjects({ status: "active", memberId: "u1" });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe("p1");
  });

  it("getProject throws 404 when project does not exist", async () => {
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({ get: vi.fn().mockResolvedValue({ exists: false }) })),
    });

    await expect(getProject("missing-id")).rejects.toMatchObject({
      statusCode: 404,
      code: "NOT_FOUND",
    });
  });
});

describe("trelloService.syncBoard", () => {
  it("only updates trelloCardTotal, trelloCardsDone, trelloLastSynced, and updatedAt", async () => {
    mockTrelloGet.mockResolvedValue({
      data: [
        { name: "To Do", cards: [{ id: "1" }, { id: "2" }] },
        { name: "In Progress", cards: [{ id: "3" }] },
        { name: "Done", cards: [{ id: "4" }, { id: "5" }] },
      ],
    });

    const updateMock = vi.fn().mockResolvedValue(undefined);
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({ update: updateMock })),
    });

    const result = await syncBoard("proj-1", "board-123");

    expect(result).toEqual({ projectId: "proj-1", total: 5, done: 2 });
    expect(updateMock).toHaveBeenCalledTimes(1);
    const updateArg = updateMock.mock.calls[0][0];
    expect(Object.keys(updateArg).sort()).toEqual([
      "trelloCardTotal",
      "trelloCardsDone",
      "trelloLastSynced",
      "updatedAt",
    ]);
    expect(updateArg.trelloCardTotal).toBe(5);
    expect(updateArg.trelloCardsDone).toBe(2);
  });
});
