import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockBatchUpdate, mockBatchCommit } = vi.hoisted(() => ({
  mockBatchUpdate: vi.fn(),
  mockBatchCommit: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("../../../config/firebase.js", () => ({
  db: {
    collection: vi.fn(),
    batch: vi.fn(() => ({
      update: mockBatchUpdate,
      commit: mockBatchCommit,
    })),
  },
  FieldValue: {
    serverTimestamp: vi.fn(() => "__ts__"),
    increment: vi.fn((n) => `__inc_${n}__`),
  },
}));

import { db } from "../../../config/firebase.js";
import {
  applyLeave,
  updateEmployee,
  deactivateEmployee,
} from "../employees.service.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("employeesService", () => {
  it("rejects leave with start date < 3 days from now", async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    await expect(
      applyLeave(
        "uid1",
        {
          startDate: yesterday.toISOString(),
          endDate: yesterday.toISOString(),
          reason: "Test reason here",
        },
        "uid1",
      ),
    ).rejects.toMatchObject({ code: "INVALID_DATE" });
  });

  it("updateEmployee syncs denormalized memberSnapshots on all projects when fullName or photoUrl changes", async () => {
    const empRef = {
      get: vi
        .fn()
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({
            uid: "u1",
            fullName: "Old Name",
            photoUrl: "https://old.png",
          }),
        })
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({
            uid: "u1",
            fullName: "New Name",
            photoUrl: "https://new.png",
          }),
        }),
    };
    const projectRef = { id: "proj-1" };
    const projectDoc = {
      ref: projectRef,
      data: () => ({
        memberIds: ["u1", "u2"],
        memberSnapshots: [
          { uid: "u1", name: "Old Name", photoUrl: "https://old.png" },
          { uid: "u2", name: "Teammate", photoUrl: null },
        ],
      }),
    };

    db.collection.mockImplementation((name) => {
      if (name === "employees") return { doc: vi.fn(() => empRef) };
      if (name === "projects") {
        return {
          where: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({ docs: [projectDoc] }),
          })),
        };
      }
      return { doc: vi.fn() };
    });

    const updated = await updateEmployee(
      "u1",
      { fullName: "New Name", photoUrl: "https://new.png" },
      "admin-uid",
    );

    expect(updated.fullName).toBe("New Name");
    expect(mockBatchUpdate).toHaveBeenCalledWith(
      projectRef,
      expect.objectContaining({
        memberSnapshots: [
          { uid: "u1", name: "New Name", photoUrl: "https://new.png" },
          { uid: "u2", name: "Teammate", photoUrl: null },
        ],
      }),
    );
    expect(mockBatchCommit).toHaveBeenCalledTimes(1);
  });

  it("deactivateEmployee removes employee from both memberIds and memberSnapshots on active projects", async () => {
    const empRef = {
      get: vi
        .fn()
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({ uid: "u1", status: "active" }),
        })
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({ uid: "u1", status: "deactivated" }),
        }),
    };
    const projectRef = { id: "proj-1" };
    const projectDoc = {
      ref: projectRef,
      data: () => ({
        memberIds: ["u1", "u2"],
        memberSnapshots: [
          { uid: "u1", name: "Alice", photoUrl: null },
          { uid: "u2", name: "Bob", photoUrl: null },
        ],
      }),
    };

    db.collection.mockImplementation((name) => {
      if (name === "employees") return { doc: vi.fn(() => empRef) };
      if (name === "projects") {
        return {
          where: vi.fn(() => ({
            where: vi.fn(() => ({
              get: vi.fn().mockResolvedValue({ docs: [projectDoc] }),
            })),
          })),
        };
      }
      return { doc: vi.fn() };
    });

    const result = await deactivateEmployee("u1", "admin-uid");

    expect(result.status).toBe("deactivated");
    expect(mockBatchUpdate).toHaveBeenCalledWith(
      projectRef,
      expect.objectContaining({
        memberIds: ["u2"],
        memberSnapshots: [{ uid: "u2", name: "Bob", photoUrl: null }],
      }),
    );
    expect(mockBatchCommit).toHaveBeenCalledTimes(1);
  });
});
