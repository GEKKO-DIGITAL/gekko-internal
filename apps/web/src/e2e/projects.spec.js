import { test, expect } from "@playwright/test";

test.describe("Projects & Kanban (v2.1)", () => {
  test("create project -> appears in Planned -> drag to In Progress -> detail page discussion, files, and checklist", async ({
    page,
  }) => {
    const project = {
      id: "e2e-proj-1",
      name: "E2E Kanban Project",
      description: "End-to-end Kanban verification",
      clientId: null,
      clientName: null,
      memberIds: ["u1"],
      memberSnapshots: [{ uid: "u1", name: "E2E Tester", photoUrl: null }],
      teamMembers: [
        {
          uid: "u1",
          name: "E2E Tester",
          photoUrl: null,
          designation: "Engineer",
          department: "Eng",
        },
      ],
      techStack: ["Next.js"],
      budget: 50000,
      deadline: "2026-12-20",
      sdlcStage: "requirement",
      status: "active",
      trelloBoardId: null,
      trelloCardTotal: 0,
      trelloCardsDone: 0,
      trelloLastSynced: null,
      trelloSyncStatus: "not_linked",
      githubRepoIds: [],
      githubRepos: [],
      createdAt: "2026-12-01T00:00:00Z",
      createdBy: "u1",
      createdByName: "E2E Tester",
    };

    let projectsState = [];
    let historyState = [];
    let commentsState = [];
    let checklistState = [];
    let stagePatchPayload = null;

    await page.route("**/api/projects", async (route) => {
      if (route.request().method() === "GET") {
        return route.fulfill({ json: { success: true, data: projectsState } });
      }
      if (route.request().method() === "POST") {
        projectsState = [project];
        return route.fulfill({
          status: 201,
          json: { success: true, data: project },
        });
      }
      return route.continue();
    });

    await page.route("**/api/projects/e2e-proj-1", async (route) => {
      return route.fulfill({
        json: { success: true, data: projectsState[0] ?? project },
      });
    });

    await page.route("**/api/projects/e2e-proj-1/stage", async (route) => {
      stagePatchPayload = route.request().postDataJSON();
      projectsState = [{ ...project, sdlcStage: stagePatchPayload.sdlcStage }];
      historyState = [
        {
          id: "h1",
          eventType: "stage_changed",
          fromValue: "requirement",
          toValue: stagePatchPayload.sdlcStage,
          changedBy: "u1",
          changedByName: "E2E Tester",
          changedAt: "2026-12-02T10:00:00Z",
        },
      ];
      return route.fulfill({ json: { success: true, data: projectsState[0] } });
    });

    await page.route("**/api/projects/e2e-proj-1/history", async (route) => {
      return route.fulfill({ json: { success: true, data: historyState } });
    });

    await page.route("**/api/projects/e2e-proj-1/comments", async (route) => {
      if (route.request().method() === "GET") {
        return route.fulfill({ json: { success: true, data: commentsState } });
      }
      if (route.request().method() === "POST") {
        const body = route.request().postDataJSON();
        const comment = {
          id: "c1",
          body: body.body,
          authorUid: "u1",
          authorName: "E2E Tester",
          createdAt: "2026-12-02T10:05:00Z",
        };
        commentsState = [...commentsState, comment];
        return route.fulfill({
          status: 201,
          json: { success: true, data: comment },
        });
      }
      return route.continue();
    });

    await page.route("**/api/projects/e2e-proj-1/checklist", async (route) => {
      if (route.request().method() === "GET") {
        return route.fulfill({ json: { success: true, data: checklistState } });
      }
      if (route.request().method() === "POST") {
        const body = route.request().postDataJSON();
        const item = { id: "chk1", title: body.title, isCompleted: false };
        checklistState = [...checklistState, item];
        return route.fulfill({
          status: 201,
          json: { success: true, data: item },
        });
      }
      return route.continue();
    });

    await page.goto("/projects");

    // Create project -> appears in Planned column with Requirement badge
    await page.getByRole("button", { name: /New Project/i }).click();
    await page.getByLabel(/Project Name/i).fill("E2E Kanban Project");
    await page
      .getByLabel(/Description/i)
      .fill("End-to-end Kanban verification");
    await page.getByRole("button", { name: /Create Project/i }).click();

    const plannedCol = page.getByTestId("kanban-column-planned");
    const inProgressCol = page.getByTestId("kanban-column-in_progress");
    const card = page.getByTestId("project-card-e2e-proj-1");

    await expect(plannedCol.getByText("E2E Kanban Project")).toBeVisible();
    await expect(page.getByTestId("project-stage-e2e-proj-1")).toHaveText(
      "Requirement",
    );

    // Drag to In Progress -> moves exact sdlcStage to development
    await card.dragTo(inProgressCol);
    await expect(inProgressCol.getByText("E2E Kanban Project")).toBeVisible();
    expect(stagePatchPayload).toEqual({ sdlcStage: "development" });

    // Open dedicated project details page
    await page.getByRole("link", { name: "E2E Kanban Project" }).click();
    await expect(page).toHaveURL(/\/projects\/e2e-proj-1$/);

    // Post internal comment
    await page.getByRole("tab", { name: "Discussion" }).click();
    await page.getByLabel("Write a comment").fill("Kickoff complete");
    await page.getByRole("button", { name: /Post Comment/i }).click();
    await expect(page.getByText("Kickoff complete")).toBeVisible();

    // Create milestone checklist item
    await page.getByRole("tab", { name: "Checklist" }).click();
    await page
      .getByLabel("Checklist item title")
      .fill("Client architecture sign-off");
    await page.getByRole("button", { name: /^Add$/i }).click();
    await expect(page.getByText("Client architecture sign-off")).toBeVisible();
  });
});
