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

function renderCard(project, canDrag = true) {
  return render(
    <DndContext>
      <ProjectCard project={project} canDrag={canDrag} />
    </DndContext>,
  );
}

describe("ProjectCard", () => {
  it("displays project name, status, client, Trello progress, member avatars, and deadline", () => {
    renderCard({
      id: "proj-1",
      name: "Client CRM Portal",
      status: "active",
      sdlcStage: "development",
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
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("5/10 cards")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "50");
    expect(screen.getByText("JD")).toBeInTheDocument();
    expect(screen.getByText("JS")).toBeInTheDocument();
    expect(screen.getByText(/15 Mar 2027/i)).toBeInTheDocument();
  });

  it("handles zero Trello cards safely without division by zero", () => {
    renderCard({
      id: "proj-2",
      name: "Zero Card Project",
      status: "on_hold",
      sdlcStage: "requirement",
      trelloCardsDone: 0,
      trelloCardTotal: 0,
      memberSnapshots: [],
    });

    expect(screen.getByText("On Hold")).toBeInTheDocument();
    expect(screen.getByText("0/0 cards")).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
    expect(screen.getByText("Unassigned")).toBeInTheDocument();
  });
});
