import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  within,
  waitFor,
  act,
  fireEvent,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FEATURES, KANBAN_COLUMNS } from "@gekko/constants";
import { useAuthStore } from "@/stores/auth.store";

let latestOnDragEnd = null;

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@dnd-kit/core", async () => {
  const actual = await vi.importActual("@dnd-kit/core");
  return {
    ...actual,
    DndContext: ({ children, onDragEnd }) => {
      latestOnDragEnd = onDragEnd;
      return <div data-testid="mock-dnd-context">{children}</div>;
    },
    DragOverlay: ({ children }) => <div>{children}</div>,
  };
});

const {
  mockListProjects,
  mockUpdateProjectStage,
  mockUpdateProjectStatus,
  mockCreateProject,
} = vi.hoisted(() => ({
  mockListProjects: vi.fn(),
  mockUpdateProjectStage: vi.fn(),
  mockUpdateProjectStatus: vi.fn(),
  mockCreateProject: vi.fn(),
}));

vi.mock("../api/projects.api", () => ({
  listProjects: mockListProjects,
  updateProjectStage: mockUpdateProjectStage,
  updateProjectStatus: mockUpdateProjectStatus,
  createProject: mockCreateProject,
  updateProject: vi.fn(),
  listEmployeeOptions: vi.fn().mockResolvedValue([]),
  listClientOptions: vi.fn().mockResolvedValue([]),
  listGithubRepoOptions: vi.fn().mockResolvedValue([]),
}));

import { KanbanBoard } from "../components/KanbanBoard";

function renderBoard(
  features = [
    FEATURES.PROJECTS_VIEW,
    FEATURES.PROJECTS_CREATE,
    FEATURES.PROJECTS_EDIT,
  ],
) {
  useAuthStore.setState({
    user: { uid: "u1", email: "dev@gekko.io" },
    features,
    isLoading: false,
  });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <KanbanBoard />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  latestOnDragEnd = null;
});

describe("KanbanBoard (4 grouped columns)", () => {
  it("renders exactly 4 grouped columns, maps all 7 SDLC stages correctly, and preserves exact stage badges", async () => {
    mockListProjects.mockResolvedValue([
      {
        id: "p1",
        name: "Req App",
        sdlcStage: "requirement",
        status: "planned",
        trelloCardsDone: 0,
        trelloCardTotal: 0,
        memberSnapshots: [],
      },
      {
        id: "p2",
        name: "Design App",
        sdlcStage: "design",
        status: "active",
        trelloCardsDone: 1,
        trelloCardTotal: 2,
        memberSnapshots: [],
      },
      {
        id: "p3",
        name: "Maintained Portal",
        sdlcStage: "maintenance",
        status: "active",
        trelloCardsDone: 8,
        trelloCardTotal: 10,
        memberSnapshots: [],
      },
      {
        id: "p4",
        name: "Release App",
        sdlcStage: "deployment",
        status: "active",
        trelloCardsDone: 9,
        trelloCardTotal: 10,
        memberSnapshots: [],
      },
      {
        id: "p5",
        name: "Shipped App",
        sdlcStage: "completed",
        status: "completed",
        trelloCardsDone: 10,
        trelloCardTotal: 10,
        memberSnapshots: [],
      },
    ]);

    renderBoard();

    await waitFor(() => {
      expect(screen.getByText("Req App")).toBeInTheDocument();
    });

    // Exactly 4 grouped columns
    for (const col of KANBAN_COLUMNS) {
      expect(screen.getByTestId(`kanban-column-${col.id}`)).toBeInTheDocument();
    }
    expect(
      screen.queryByTestId("kanban-column-on_hold"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("kanban-column-cancelled"),
    ).not.toBeInTheDocument();

    // Mapping checks + exact stage badge preserved (including Maintenance!)
    const plannedCol = screen.getByTestId("kanban-column-planned");
    expect(within(plannedCol).getByText("Req App")).toBeInTheDocument();
    expect(within(plannedCol).getByText("Design App")).toBeInTheDocument();

    const inProgressCol = screen.getByTestId("kanban-column-in_progress");
    expect(
      within(inProgressCol).getByText("Maintained Portal"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("project-stage-p3")).toHaveTextContent(
      "Maintenance",
    );

    const qaCol = screen.getByTestId("kanban-column-quality_release");
    expect(within(qaCol).getByText("Release App")).toBeInTheDocument();
    expect(screen.getByTestId("project-stage-p4")).toHaveTextContent(
      "Deployment",
    );

    const completedCol = screen.getByTestId("kanban-column-completed");
    expect(within(completedCol).getByText("Shipped App")).toBeInTheDocument();
  });

  it("filters On Hold and Cancelled projects via status filter pills without creating extra columns", async () => {
    mockListProjects.mockResolvedValue([
      {
        id: "p-active",
        name: "Active Build",
        sdlcStage: "development",
        status: "active",
        trelloCardsDone: 0,
        trelloCardTotal: 0,
        memberSnapshots: [],
      },
      {
        id: "p-hold",
        name: "Paused Build",
        sdlcStage: "development",
        status: "on_hold",
        trelloCardsDone: 0,
        trelloCardTotal: 0,
        memberSnapshots: [],
      },
      {
        id: "p-cancel",
        name: "Cancelled Build",
        sdlcStage: "design",
        status: "cancelled",
        trelloCardsDone: 0,
        trelloCardTotal: 0,
        memberSnapshots: [],
      },
    ]);

    renderBoard();

    await waitFor(() => {
      expect(screen.getByText("Active Build")).toBeInTheDocument();
    });

    // Default "Workflow" excludes on_hold and cancelled
    expect(screen.queryByText("Paused Build")).not.toBeInTheDocument();
    expect(screen.queryByText("Cancelled Build")).not.toBeInTheDocument();

    // Click "On Hold" status filter pill
    fireEvent.click(screen.getByRole("button", { name: /On Hold/i }));
    expect(screen.getByText("Paused Build")).toBeInTheDocument();
    expect(screen.queryByText("Active Build")).not.toBeInTheDocument();
    expect(screen.getByTestId("project-stage-p-hold")).toHaveTextContent(
      "Development",
    );

    // Click "Cancelled" status filter pill
    fireEvent.click(screen.getByRole("button", { name: /Cancelled/i }));
    expect(screen.getByText("Cancelled Build")).toBeInTheDocument();
    expect(screen.queryByText("Paused Build")).not.toBeInTheDocument();
  });

  it("hides New Project button when user lacks projects.create permission", async () => {
    mockListProjects.mockResolvedValue([]);
    renderBoard([FEATURES.PROJECTS_VIEW]);

    await waitFor(() => {
      expect(screen.getByTestId("kanban-column-planned")).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("button", { name: /New Project/i }),
    ).not.toBeInTheDocument();
  });

  it("applies optimistic update on drag to grouped column and reverts card if PATCH /stage fails", async () => {
    const project = {
      id: "p1",
      name: "Optimistic Project",
      sdlcStage: "requirement",
      status: "active",
      trelloCardsDone: 0,
      trelloCardTotal: 0,
      memberSnapshots: [],
    };
    mockListProjects.mockResolvedValue([project]);

    let rejectMutation;
    mockUpdateProjectStage.mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectMutation = reject;
        }),
    );

    renderBoard();

    await waitFor(() => {
      expect(
        within(screen.getByTestId("kanban-column-planned")).getByText(
          "Optimistic Project",
        ),
      ).toBeInTheDocument();
    });

    // Drag onto In Progress column -> updates exact stage to 'development'
    await act(async () => {
      latestOnDragEnd({ active: { id: "p1" }, over: { id: "in_progress" } });
    });

    await waitFor(() => {
      expect(
        within(screen.getByTestId("kanban-column-in_progress")).getByText(
          "Optimistic Project",
        ),
      ).toBeInTheDocument();
      expect(screen.getByTestId("project-stage-p1")).toHaveTextContent(
        "Development",
      );
    });

    expect(mockUpdateProjectStage).toHaveBeenCalledWith("p1", {
      sdlcStage: "development",
      note: undefined,
    });

    // Server fails -> reverts to Planned column with Requirement badge
    await act(async () => {
      rejectMutation(new Error("Permission denied"));
    });

    await waitFor(() => {
      expect(
        within(screen.getByTestId("kanban-column-planned")).getByText(
          "Optimistic Project",
        ),
      ).toBeInTheDocument();
      expect(screen.getByTestId("project-stage-p1")).toHaveTextContent(
        "Requirement",
      );
      expect(screen.getByRole("alert")).toHaveTextContent("Permission denied");
    });
  });

  it("opens New Project dialog and creates a project with optional fields left blank", async () => {
    mockListProjects.mockResolvedValue([]);
    mockCreateProject.mockResolvedValue({
      id: "p-new",
      name: "New Website",
      sdlcStage: "requirement",
      status: "active",
    });

    renderBoard();

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /New Project/i }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /New Project/i }));

    const nameInput = await screen.findByLabelText(/Project Name/i);
    const descInput = screen.getByLabelText(/Description/i);

    fireEvent.change(nameInput, { target: { value: "New Website" } });
    fireEvent.change(descInput, {
      target: { value: "Build company landing page" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Create Project/i }));

    await waitFor(() => {
      expect(mockCreateProject).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "New Website",
          description: "Build company landing page",
          clientId: null,
          budget: null,
          deadline: null,
          trelloBoardId: null,
        }),
      );
    });
  });
});
