import { test, expect } from "@playwright/test";

test.describe("Employee Management", () => {
  test("submit employee profile -> appears in Pending Approval -> approve 3 times -> status becomes Active", async ({
    page,
  }) => {
    let employeesState = [];

    await page.route("**/api/employees*", async (route) => {
      const url = new URL(route.request().url());
      const method = route.request().method();

      if (url.pathname === "/api/employees" && method === "GET") {
        return route.fulfill({ json: { success: true, data: employeesState } });
      }

      if (url.pathname === "/api/employees" && method === "POST") {
        const body = route.request().postDataJSON();
        const created = {
          ...body,
          uid: "e2e-emp-1",
          id: "e2e-emp-1",
          status: "pending",
          approvals: [],
          approvalLog: [],
          features: [],
        };
        employeesState = [created];
        return route.fulfill({
          status: 201,
          json: { success: true, data: created },
        });
      }

      if (
        url.pathname === "/api/employees/e2e-emp-1/approve" &&
        method === "PATCH"
      ) {
        const emp = employeesState[0];
        const nextApprover = `approver-${emp.approvals.length + 1}`;
        const nextApprovals = [...emp.approvals, nextApprover];
        const nextStatus = nextApprovals.length >= 3 ? "active" : "pending";
        const updated = {
          ...emp,
          approvals: nextApprovals,
          status: nextStatus,
        };
        employeesState = [updated];
        return route.fulfill({ json: { success: true, data: updated } });
      }

      return route.continue();
    });

    await page.goto("/employees");

    // 1. Submit new profile
    await page.getByRole("button", { name: /Add Employee/i }).click();
    await page.getByLabel(/Full Name/i).fill("Sadia Karim");
    await page.getByLabel(/Email/i).fill("sadia@gekko.digital");
    await page.getByLabel(/Designation/i).fill("Backend Engineer");
    await page.getByLabel(/Department/i).fill("Engineering");
    await page.getByLabel(/Monthly Salary/i).fill("4800");
    await page.getByRole("button", { name: /Submit Profile/i }).click();

    // 2. Verify appears in Pending Approval with 0/3
    await expect(page.getByText("Sadia Karim")).toBeVisible();
    await expect(page.getByText("Pending (0/3)")).toBeVisible();

    // 3. Approve 3 times -> transitions to Active
    await page.getByRole("button", { name: /^Approve$/i }).click();
    await expect(page.getByText("Pending (1/3)")).toBeVisible();

    await page.getByRole("button", { name: /^Approve$/i }).click();
    await expect(page.getByText("Pending (2/3)")).toBeVisible();

    await page.getByRole("button", { name: /^Approve$/i }).click();

    // 4. Switch to Active tab and verify profile is now Active
    await page.getByRole("tab", { name: /^Active/i }).click();
    await expect(page.getByText("Sadia Karim")).toBeVisible();
    await expect(page.getByText(/^Active$/)).toBeVisible();
  });
});
