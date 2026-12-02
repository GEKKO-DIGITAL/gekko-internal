import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { DndContext } from "@dnd-kit/core";
import { ProjectCard } from "../components/ProjectCard";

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

function renderCard(project, canEdit = true) {
  return render(
    <DndContext>
      <ProjectCard project={project} canEdit={canEdit} />
    </DndContext>,
  );
}

describe("ProjectCard", () => {
  it("displays project name, independent status & exact SDLC stage badges, client, Trello progress, avatars, and deadline", () => {
    renderCard({
      id: "proj-1",
      name: "Client CRM Portal",
      status: "on_hold",
      sdlcStage: "maintenance",
      clientName: "Acme Corp",
      trelloCardsDone: 5,
      trelloCardTotal: 10,
      deadline: "2027-03-15",
      memberSnapshots: [
        { uid: "u1", name: "Jane Doe", photoUrl: null },
        { uid: "u2", name: "John Smith", photoUrl: null },
      ],
    });

    const link = screen.getByRole("link", { name: "Client CRM Portal" });
    expect(link).toHaveAttribute("href", "/projects/proj-1");
    expect(screen.getByTestId("project-status-proj-1")).toHaveTextContent(
      "On Hold",
    );
    expect(screen.getByTestId("project-stage-proj-1")).toHaveTextContent(
      "Maintenance",
    );
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("5/10 cards · 50%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "50");
    expect(screen.getByText("JD")).toBeInTheDocument();
    expect(screen.getByText("JS")).toBeInTheDocument();
    expect(screen.getByText(/15 Mar 2027/i)).toBeInTheDocument();
  });

  it("handles zero Trello cards safely without division by zero", () => {
    renderCard({
      id: "proj-2",
      name: "Zero Card Project",
      status: "planned",
      sdlcStage: "design",
      trelloCardsDone: 0,
      trelloCardTotal: 0,
      memberSnapshots: [],
    });

    expect(screen.getByTestId("project-status-proj-2")).toHaveTextContent(
      "Planned",
    );
    expect(screen.getByTestId("project-stage-proj-2")).toHaveTextContent(
      "Design",
    );
    expect(screen.getByText("0/0 cards · 0%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
    expect(screen.getByText("Unassigned")).toBeInTheDocument();
  });
});
