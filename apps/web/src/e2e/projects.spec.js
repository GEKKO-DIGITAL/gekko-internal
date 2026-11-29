import { test, expect } from "@playwright/test";

test.describe("Projects & Kanban", () => {
  test("create project -> appears in Requirement -> drag to Development -> updates stage", async ({
    page,
  }) => {
    const createdProject = {
      id: "e2e-proj-1",
      name: "E2E Kanban Project",
      description: "End-to-end Kanban verification",
      clientId: null,
      clientName: null,
      memberIds: [],
      memberSnapshots: [],
      techStack: ["Next.js"],
      budget: 50000,
      deadline: "2026-12-20",
      sdlcStage: "requirement",
      status: "active",
      trelloBoardId: null,
      trelloCardTotal: 0,
      trelloCardsDone: 0,
      trelloLastSynced: null,
    };

    let projectsState = [];
    let stagePatchPayload = null;

    await page.route("**/api/projects", async (route) => {
      if (route.request().method() === "GET") {
        return route.fulfill({ json: { success: true, data: projectsState } });
      }
      if (route.request().method() === "POST") {
        projectsState = [createdProject];
        return route.fulfill({
          status: 201,
          json: { success: true, data: createdProject },
        });
      }
      return route.continue();
    });

    await page.route("**/api/projects/e2e-proj-1/stage", async (route) => {
      stagePatchPayload = route.request().postDataJSON();
      projectsState = [
        { ...createdProject, sdlcStage: stagePatchPayload.sdlcStage },
      ];
      return route.fulfill({ json: { success: true, data: projectsState[0] } });
    });

    await page.goto("/projects");

    // Create project via dialog
    await page.getByRole("button", { name: /New Project/i }).click();
    await page.getByLabel(/Project Name/i).fill("E2E Kanban Project");
    await page
      .getByLabel(/Description/i)
      .fill("End-to-end Kanban verification");
    await page.getByRole("button", { name: /Create Project/i }).click();

    const requirementCol = page.getByTestId("kanban-column-requirement");
    const developmentCol = page.getByTestId("kanban-column-development");
    const card = page.getByTestId("project-card-e2e-proj-1");

    await expect(requirementCol.getByText("E2E Kanban Project")).toBeVisible();

    // Drag card from Requirement to Development
    await card.dragTo(developmentCol);

    await expect(developmentCol.getByText("E2E Kanban Project")).toBeVisible();
    expect(stagePatchPayload).toEqual({ sdlcStage: "development" });
  });
});
