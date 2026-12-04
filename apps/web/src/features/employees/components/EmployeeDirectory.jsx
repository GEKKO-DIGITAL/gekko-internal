"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { flexRender, tableFeatures, useTable } from "@tanstack/react-table";
import {
  CheckCircle2,
  ChevronRight,
  Plus,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { FEATURES } from "@gekko/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { useFeature } from "../hooks/useFeature";
import { useEmployees } from "../hooks/useEmployees";
import { useApproveEmployee } from "../hooks/useEmployeeMutations";
import {
  APPROVAL_THRESHOLD,
  EMPLOYEE_STATUS_META,
  extractApiError,
  formatEmployeeDate,
  getInitials,
} from "../utils/employee-helpers";
import { EmployeeFormDialog } from "./EmployeeFormDialog";

const DIRECTORY_TABLE_FEATURES = tableFeatures({});

const STATUS_TABS = [
  { key: "active", label: "Active" },
  { key: "pending", label: "Pending Approval" },
  { key: "deactivated", label: "Inactive" },
  { key: "all", label: "All" },
];

/**
 * Filterable, searchable Employee Directory powered by @tanstack/react-table.
 */
export function EmployeeDirectory() {
  const currentUser = useAuthStore((s) => s.user);
  const canCreate = useFeature(FEATURES.EMPLOYEES_CREATE);
  const canApprove = useFeature(FEATURES.EMPLOYEES_APPROVE);

  const {
    data: employees = [],
    isLoading,
    error,
  } = useEmployees({
    status: "all",
  });
  const approveMutation = useApproveEmployee();

  const [statusFilter, setStatusFilter] = useState("active");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [actionError, setActionError] = useState(null);

  const counts = useMemo(() => {
    const tally = {
      active: 0,
      pending: 0,
      deactivated: 0,
      all: employees.length,
    };
    for (const emp of employees) {
      if (emp.status === "active") tally.active += 1;
      else if (emp.status === "pending") tally.pending += 1;
      else if (emp.status === "deactivated") tally.deactivated += 1;
    }
    return tally;
  }, [employees]);

  const departments = useMemo(() => {
    const set = new Set();
    for (const emp of employees) {
      if (emp.department) set.add(emp.department);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      if (statusFilter !== "all" && emp.status !== statusFilter) return false;
      if (departmentFilter !== "all" && emp.department !== departmentFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        emp.fullName,
        emp.email,
        emp.designation,
        emp.department,
        emp.githubHandle,
        ...(Array.isArray(emp.skills) ? emp.skills : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [employees, statusFilter, departmentFilter, search]);

  async function handleQuickApprove(uid) {
    setActionError(null);
    try {
      await approveMutation.mutateAsync(uid);
    } catch (err) {
      setActionError(extractApiError(err, "Could not approve employee"));
    }
  }

  const columns = useMemo(
    () => [
      {
        id: "employee",
        header: "Employee",
        cell: ({ row }) => {
          const emp = row.original;
          return (
            <Link
              href={`/employees/${emp.uid}`}
              className="group flex items-center gap-3 py-0.5"
            >
              <Avatar className="h-9 w-9 border border-border/60">
                {emp.photoUrl && (
                  <AvatarImage src={emp.photoUrl} alt={emp.fullName} />
                )}
                <AvatarFallback className="bg-slate-100 text-xs font-medium text-slate-700">
                  {getInitials(emp.fullName || emp.email)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground group-hover:text-primary">
                  {emp.fullName || "Unnamed Employee"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {emp.email || "—"}
                </p>
              </div>
            </Link>
          );
        },
      },
      {
        id: "role",
        header: "Role & Department",
        cell: ({ row }) => {
          const emp = row.original;
          return (
            <div className="min-w-0">
              <p className="truncate text-sm text-foreground">
                {emp.designation || "—"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {emp.department || "—"}
              </p>
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const emp = row.original;
          const meta =
            EMPLOYEE_STATUS_META[emp.status] ?? EMPLOYEE_STATUS_META.active;
          const approvalCount = Array.isArray(emp.approvals)
            ? emp.approvals.length
            : 0;
          return (
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                meta.pillClass,
              )}
            >
              {emp.status === "pending"
                ? `Pending (${approvalCount}/${APPROVAL_THRESHOLD})`
                : meta.label}
            </span>
          );
        },
      },
      {
        id: "github",
        header: "GitHub",
        cell: ({ row }) => {
          const handle = row.original.githubHandle;
          return (
            <span className="text-sm text-muted-foreground">
              {handle ? `@${handle}` : "—"}
            </span>
          );
        },
      },
      {
        id: "joined",
        header: "Joined",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatEmployeeDate(row.original.joiningDate)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const emp = row.original;
          const alreadyApproved = (emp.approvals ?? []).includes(
            currentUser?.uid,
          );
          const isSelf = emp.uid === currentUser?.uid;
          const showApprove = emp.status === "pending" && canApprove && !isSelf;

          return (
            <div className="flex items-center justify-end gap-2">
              {showApprove && (
                <Button
                  type="button"
                  size="sm"
                  variant={alreadyApproved ? "ghost" : "outline"}
                  disabled={alreadyApproved || approveMutation.isPending}
                  onClick={() => handleQuickApprove(emp.uid)}
                  className="h-7 px-2.5 text-xs"
                >
                  {alreadyApproved ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Approved
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-3.5 w-3.5" />
                      Approve
                    </>
                  )}
                </Button>
              )}
              <Link
                href={`/employees/${emp.uid}`}
                aria-label={`View ${emp.fullName}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          );
        },
      },
    ],
    [canApprove, currentUser?.uid, approveMutation.isPending],
  );

  const table = useTable({
    features: DIRECTORY_TABLE_FEATURES,
    data: filteredEmployees,
    columns,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Employees
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Team directory, profile approvals, onboarding, and leave tracking.
          </p>
        </div>

        {canCreate && (
          <Button
            onClick={() => setFormOpen(true)}
            className="self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add Employee
          </Button>
        )}
      </div>

      {/* Status filter pills & search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter employees by status"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            const count = counts[tab.key] ?? 0;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-foreground text-background"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.25 text-[11px]",
                    active
                      ? "bg-background/20 text-background"
                      : tab.key === "pending" && count > 0
                        ? "bg-amber-100 text-amber-800"
                        : "bg-background text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, role, skill..."
              aria-label="Search employees"
              className="pl-9"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label="Filter by department"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
        >
          {actionError}
        </div>
      )}

      {/* Directory table */}
      <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Loading employees…</p>
          </div>
        ) : error ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-rose-600">
              {extractApiError(error, "Unable to load employee directory")}
            </p>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <Users className="h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm font-medium text-foreground">
              No employees found
            </p>
            <p className="text-xs text-muted-foreground">
              {search || departmentFilter !== "all"
                ? "Try adjusting your search or department filter."
                : statusFilter === "pending"
                  ? "There are no profiles awaiting approval."
                  : statusFilter === "deactivated"
                    ? "There are no deactivated employees."
                    : "Add your first employee to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    className="border-b border-border/60 bg-muted/30"
                  >
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-border/50">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    {row.getAllCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 align-middle">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EmployeeFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSuccess={() => setStatusFilter("pending")}
      />
    </div>
  );
}
