import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FEATURES } from "@gekko/constants";
import { useAuthStore } from "@/stores/auth.store";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const { mockListEmployees, mockApproveEmployee, mockCreateEmployee } =
  vi.hoisted(() => ({
    mockListEmployees: vi.fn(),
    mockApproveEmployee: vi.fn(),
    mockCreateEmployee: vi.fn(),
  }));

vi.mock("../api/employees.api", () => ({
  listEmployees: mockListEmployees,
  approveEmployee: mockApproveEmployee,
  createEmployee: mockCreateEmployee,
  updateEmployee: vi.fn(),
}));

import { EmployeeDirectory } from "../components/EmployeeDirectory";

const SAMPLE_EMPLOYEES = [
  {
    uid: "u1",
    fullName: "Amina Chowdhury",
    email: "amina@gekko.digital",
    designation: "Staff Engineer",
    department: "Engineering",
    status: "active",
    githubHandle: "aminac",
    joiningDate: "2025-01-15",
    skills: ["Next.js", "Node.js"],
    approvals: ["s1", "s2", "s3"],
  },
  {
    uid: "u2",
    fullName: "Rafiq Islam",
    email: "rafiq@gekko.digital",
    designation: "UI Designer",
    department: "Design",
    status: "pending",
    githubHandle: null,
    joiningDate: "2026-12-01",
    skills: ["Figma"],
    approvals: ["s1"],
  },
  {
    uid: "u3",
    fullName: "Former Member",
    email: "former@gekko.digital",
    designation: "QA Engineer",
    department: "Quality",
    status: "deactivated",
    githubHandle: "formerqa",
    joiningDate: "2024-03-10",
    skills: ["Playwright"],
    approvals: ["s1", "s2", "s3"],
  },
];

function renderDirectory({
  uid = "viewer-uid",
  features = [
    FEATURES.EMPLOYEES_VIEW,
    FEATURES.EMPLOYEES_CREATE,
    FEATURES.EMPLOYEES_APPROVE,
  ],
} = {}) {
  useAuthStore.setState({
    user: { uid, email: "viewer@gekko.digital" },
    features,
    isSuperuser: false,
    isLoading: false,
  });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <EmployeeDirectory />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mockListEmployees.mockResolvedValue(SAMPLE_EMPLOYEES);
});

describe("EmployeeDirectory", () => {
  it("renders active employees by default and switches between status tabs", async () => {
    renderDirectory();

    expect(await screen.findByText("Amina Chowdhury")).toBeInTheDocument();
    expect(screen.queryByText("Rafiq Islam")).not.toBeInTheDocument();
    expect(screen.queryByText("Former Member")).not.toBeInTheDocument();

    // Switch to Pending Approval tab
    fireEvent.click(screen.getByRole("tab", { name: /Pending Approval/i }));
    expect(await screen.findByText("Rafiq Islam")).toBeInTheDocument();
    expect(screen.getByText("Pending (1/3)")).toBeInTheDocument();

    // Switch to Inactive tab
    fireEvent.click(screen.getByRole("tab", { name: /Inactive/i }));
    expect(await screen.findByText("Former Member")).toBeInTheDocument();
    expect(screen.getByText("Deactivated")).toBeInTheDocument();

    // Switch to All tab
    fireEvent.click(screen.getByRole("tab", { name: /^All/i }));
    expect(screen.getByText("Amina Chowdhury")).toBeInTheDocument();
    expect(screen.getByText("Rafiq Islam")).toBeInTheDocument();
    expect(screen.getByText("Former Member")).toBeInTheDocument();
  });

  it("gates Add Employee button by employees.create permission", async () => {
    renderDirectory({ features: [FEATURES.EMPLOYEES_VIEW] });
    await screen.findByText("Amina Chowdhury");
    expect(
      screen.queryByRole("button", { name: /Add Employee/i }),
    ).not.toBeInTheDocument();
  });

  it("allows quick approval on pending employees when user has employees.approve", async () => {
    mockApproveEmployee.mockResolvedValue({
      ...SAMPLE_EMPLOYEES[1],
      approvals: ["s1", "viewer-uid"],
    });

    renderDirectory();
    await screen.findByText("Amina Chowdhury");

    fireEvent.click(screen.getByRole("tab", { name: /Pending Approval/i }));
    const approveBtn = await screen.findByRole("button", { name: /Approve/i });
    fireEvent.click(approveBtn);

    await waitFor(() => {
      expect(mockApproveEmployee).toHaveBeenCalledWith("u2");
    });
  });

  it("filters employees via search input", async () => {
    renderDirectory();
    await screen.findByText("Amina Chowdhury");

    fireEvent.click(screen.getByRole("tab", { name: /^All/i }));
    const searchInput = screen.getByLabelText("Search employees");
    fireEvent.change(searchInput, { target: { value: "Figma" } });

    expect(screen.getByText("Rafiq Islam")).toBeInTheDocument();
    expect(screen.queryByText("Amina Chowdhury")).not.toBeInTheDocument();
  });
});
