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
import { FEATURES, SDLC_STAGES } from "@gekko/constants";
import { useAuthStore } from "@/stores/auth.store";

let latestOnDragEnd = null;

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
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

const { mockListProjects, mockUpdateProjectStage, mockCreateProject } =
  vi.hoisted(() => ({
    mockListProjects: vi.fn(),
    mockUpdateProjectStage: vi.fn(),
    mockCreateProject: vi.fn(),
  }));

vi.mock("../api/projects.api", () => ({
  listProjects: mockListProjects,
  updateProjectStage: mockUpdateProjectStage,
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

describe("KanbanBoard", () => {
  it("renders all 7 SDLC columns and places each project in its matching column", async () => {
    mockListProjects.mockResolvedValue([
      {
        id: "p1",
        name: "Alpha App",
        sdlcStage: "requirement",
        status: "active",
        trelloCardsDone: 2,
        trelloCardTotal: 4,
        memberSnapshots: [],
      },
      {
        id: "p2",
        name: "Beta API",
        sdlcStage: "development",
        status: "active",
        trelloCardsDone: 0,
        trelloCardTotal: 0,
        memberSnapshots: [],
      },
    ]);

    renderBoard();

    await waitFor(() => {
      expect(screen.getByText("Alpha App")).toBeInTheDocument();
    });

    for (const stage of SDLC_STAGES) {
      expect(screen.getByTestId(`kanban-column-${stage}`)).toBeInTheDocument();
    }

    expect(
      within(screen.getByTestId("kanban-column-requirement")).getByText(
        "Alpha App",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId("kanban-column-development")).getByText(
        "Beta API",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /New Project/i }),
    ).toBeInTheDocument();
  });

  it("hides New Project button when user lacks projects.create permission", async () => {
    mockListProjects.mockResolvedValue([]);
    renderBoard([FEATURES.PROJECTS_VIEW]);

    await waitFor(() => {
      expect(
        screen.getByTestId("kanban-column-requirement"),
      ).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("button", { name: /New Project/i }),
    ).not.toBeInTheDocument();
  });

  it("applies optimistic update on drag and reverts card if PATCH /stage fails", async () => {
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
        within(screen.getByTestId("kanban-column-requirement")).getByText(
          "Optimistic Project",
        ),
      ).toBeInTheDocument();
    });

    // Fire drag end from requirement -> development
    await act(async () => {
      latestOnDragEnd({ active: { id: "p1" }, over: { id: "development" } });
    });

    // Optimistically moved to development before server responds
    await waitFor(() => {
      expect(
        within(screen.getByTestId("kanban-column-development")).getByText(
          "Optimistic Project",
        ),
      ).toBeInTheDocument();
    });

    // Server fails -> card reverts to requirement & shows alert
    await act(async () => {
      rejectMutation(new Error("Permission denied"));
    });

    await waitFor(() => {
      expect(
        within(screen.getByTestId("kanban-column-requirement")).getByText(
          "Optimistic Project",
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent("Permission denied");
    });
  });

  it("opens New Project dialog and creates a project with optional fields left blank", async () => {
    mockListProjects.mockResolvedValue([]);
    mockCreateProject.mockResolvedValue({
      id: "p-new",
      name: "New Website",
      sdlcStage: "requirement",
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
