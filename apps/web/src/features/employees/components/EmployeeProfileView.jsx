"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  RotateCcw,
  UserCheck,
  UserX,
} from "lucide-react";
import { FEATURES } from "@gekko/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { useFeature } from "../hooks/useFeature";
import { useEmployee } from "../hooks/useEmployee";
import {
  useApproveEmployee,
  useDeactivateEmployee,
  useReactivateEmployee,
} from "../hooks/useEmployeeMutations";
import {
  APPROVAL_THRESHOLD,
  EMPLOYEE_STATUS_META,
  extractApiError,
  formatEmployeeDate,
  formatEmployeeDateTime,
  formatSalary,
  getInitials,
} from "../utils/employee-helpers";
import { EmployeeFormDialog } from "./EmployeeFormDialog";
import { OnboardingChecklist } from "./OnboardingChecklist";
import { EmployeeActivityPanel } from "./EmployeeActivityPanel";
import { LeaveSection } from "./LeaveSection";
import { FeatureAccessPanel } from "./FeatureAccessPanel";

/**
 * Full Employee Profile page view with Overview & Onboarding, Activity, Leave, and Superuser Access tabs.
 * @param {{ uid: string }} props
 */
export function EmployeeProfileView({ uid }) {
  const currentUser = useAuthStore((s) => s.user);
  const isSuperuser = useAuthStore((s) => s.isSuperuser);

  const canCreate = useFeature(FEATURES.EMPLOYEES_CREATE);
  const canApprove = useFeature(FEATURES.EMPLOYEES_APPROVE);
  const canDeactivate = useFeature(FEATURES.EMPLOYEES_DEACTIVATE);
  const canViewFinance = useFeature(FEATURES.FINANCE_VIEW);

  const { data: employee, isLoading, error } = useEmployee(uid);
  const approveMutation = useApproveEmployee();
  const deactivateMutation = useDeactivateEmployee();
  const reactivateMutation = useReactivateEmployee();

  const [editOpen, setEditOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [reactivateOpen, setReactivateOpen] = useState(false);
  const [actionError, setActionError] = useState(null);

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-2 py-24">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">
          Loading employee profile…
        </p>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Link
          href="/employees"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employees
        </Link>
        <div className="rounded-xl border border-border/70 bg-card p-8 text-center">
          <p className="text-sm font-medium text-rose-600">
            {extractApiError(error, "Employee profile not found")}
          </p>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.uid === employee.uid;
  const canViewSalary = canViewFinance || isOwnProfile;
  const statusMeta =
    EMPLOYEE_STATUS_META[employee.status] ?? EMPLOYEE_STATUS_META.active;
  const approvalCount = Array.isArray(employee.approvals)
    ? employee.approvals.length
    : 0;
  const alreadyApproved = (employee.approvals ?? []).includes(currentUser?.uid);
  const showApproveBtn =
    employee.status === "pending" && canApprove && !isOwnProfile;
  const showDeactivateBtn =
    employee.status !== "deactivated" && canDeactivate && !employee.isSuperuser;
  const showReactivateBtn = employee.status === "deactivated" && canDeactivate;

  async function handleApprove() {
    setActionError(null);
    try {
      await approveMutation.mutateAsync(employee.uid);
    } catch (err) {
      setActionError(extractApiError(err, "Failed to approve profile"));
    }
  }

  async function handleDeactivate() {
    setActionError(null);
    try {
      await deactivateMutation.mutateAsync(employee.uid);
      setDeactivateOpen(false);
    } catch (err) {
      setActionError(extractApiError(err, "Failed to deactivate employee"));
    }
  }

  async function handleReactivate() {
    setActionError(null);
    try {
      await reactivateMutation.mutateAsync(employee.uid);
      setReactivateOpen(false);
    } catch (err) {
      setActionError(extractApiError(err, "Failed to reactivate employee"));
    }
  }

  const metadataRows = [
    { label: "Email", value: employee.email || "—" },
    { label: "Phone", value: employee.phone || "—" },
    { label: "Department", value: employee.department || "—" },
    { label: "Designation", value: employee.designation || "—" },
    {
      label: "Joining Date",
      value: formatEmployeeDate(employee.joiningDate),
    },
    {
      label: "GitHub",
      value: employee.githubHandle ? `@${employee.githubHandle}` : "—",
    },
    ...(canViewSalary
      ? [{ label: "Monthly Salary", value: formatSalary(employee.salary) }]
      : []),
  ];

  const approvalLog = Array.isArray(employee.approvalLog)
    ? employee.approvalLog
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Back navigation */}
      <Link
        href="/employees"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Employees
      </Link>

      {/* Clean minimal header card */}
      <header className="rounded-xl border border-border/70 bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 border border-border/60">
              {employee.photoUrl && (
                <AvatarImage src={employee.photoUrl} alt={employee.fullName} />
              )}
              <AvatarFallback className="bg-slate-100 text-base font-semibold text-slate-700">
                {getInitials(employee.fullName || employee.email)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-semibold tracking-tight text-foreground">
                  {employee.fullName || "Unnamed Employee"}
                </h1>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                    statusMeta.pillClass,
                  )}
                >
                  {employee.status === "pending"
                    ? `Pending (${approvalCount}/${APPROVAL_THRESHOLD})`
                    : statusMeta.label}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {[employee.designation, employee.department]
                  .filter(Boolean)
                  .join(" · ") || "No role assigned"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showApproveBtn && (
              <Button
                type="button"
                size="sm"
                variant={alreadyApproved ? "outline" : "default"}
                disabled={alreadyApproved || approveMutation.isPending}
                onClick={handleApprove}
              >
                {alreadyApproved ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Approved ({approvalCount}/{APPROVAL_THRESHOLD})
                  </>
                ) : (
                  <>
                    <UserCheck className="h-4 w-4" />
                    Approve Profile
                  </>
                )}
              </Button>
            )}

            {canCreate && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setEditOpen(true)}
              >
                <Edit3 className="h-4 w-4" />
                Edit
              </Button>
            )}

            {showDeactivateBtn && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setDeactivateOpen(true)}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <UserX className="h-4 w-4" />
                Deactivate
              </Button>
            )}

            {showReactivateBtn && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setReactivateOpen(true)}
              >
                <RotateCcw className="h-4 w-4" />
                Reactivate
              </Button>
            )}
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            {actionError}
          </div>
        )}
      </header>

      {/* Tabbed sections */}
      <Tabs defaultValue="overview" className="space-y-5">
        <TabsList>
          <TabsTrigger value="overview">Overview & Onboarding</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          {isSuperuser && <TabsTrigger value="access">Access</TabsTrigger>}
        </TabsList>

        {/* Overview & Onboarding */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Profile Details Card */}
            <section className="space-y-5 rounded-xl border border-border/70 bg-card p-5 shadow-sm lg:col-span-3">
              <h2 className="text-sm font-semibold text-foreground">
                Profile Details
              </h2>

              <dl className="divide-y divide-border/50">
                {metadataRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-3 gap-2 py-2.5 text-sm first:pt-0 last:pb-0"
                  >
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="col-span-2 font-medium text-foreground">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Skills */}
              <div className="space-y-2 border-t border-border/50 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Skills
                </h3>
                {Array.isArray(employee.skills) &&
                employee.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {employee.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No skills listed.
                  </p>
                )}
              </div>

              {/* Profile Approval Log */}
              {(employee.status === "pending" || approvalLog.length > 0) && (
                <div className="space-y-2 border-t border-border/50 pt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Profile Approvals
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {approvalCount}/{APPROVAL_THRESHOLD} approvals
                    </span>
                  </div>
                  {approvalLog.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Awaiting 3 approvals from authorized team members.
                    </p>
                  ) : (
                    <ul className="space-y-1.5 text-xs text-muted-foreground">
                      {approvalLog.map((entry, idx) => (
                        <li
                          key={`${entry.uid}-${idx}`}
                          className="flex items-center justify-between rounded-md bg-muted/40 px-2.5 py-1.5"
                        >
                          <span className="font-medium text-foreground">
                            Approved by {entry.uid}
                          </span>
                          <span>
                            {formatEmployeeDateTime(entry.approvedAt)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>

            {/* Onboarding Checklist */}
            <div className="lg:col-span-2">
              <OnboardingChecklist
                uid={employee.uid}
                onboarding={employee.onboarding}
              />
            </div>
          </div>
        </TabsContent>

        {/* Activity */}
        <TabsContent value="activity">
          <EmployeeActivityPanel employee={employee} />
        </TabsContent>

        {/* Leave */}
        <TabsContent value="leave">
          <LeaveSection employee={employee} />
        </TabsContent>

        {/* Access (Superuser only) */}
        {isSuperuser && (
          <TabsContent value="access">
            <FeatureAccessPanel employee={employee} />
          </TabsContent>
        )}
      </Tabs>

      {/* Edit Modal */}
      <EmployeeFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        employee={employee}
        showSalaryField={canViewSalary}
      />

      {/* Deactivate Confirmation Dialog */}
      <Dialog open={deactivateOpen} onOpenChange={setDeactivateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Deactivate {employee.fullName}?</DialogTitle>
            <DialogDescription>
              This employee will lose portal access and be removed from active
              project assignments. Their profile, leave history, and past
              records are preserved.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeactivateOpen(false)}
              disabled={deactivateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeactivate}
              disabled={deactivateMutation.isPending}
            >
              {deactivateMutation.isPending ? "Deactivating..." : "Deactivate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reactivate Confirmation Dialog */}
      <Dialog open={reactivateOpen} onOpenChange={setReactivateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reactivate {employee.fullName}?</DialogTitle>
            <DialogDescription>
              This restores the employee&apos;s status to Active so they can
              access the portal again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setReactivateOpen(false)}
              disabled={reactivateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleReactivate}
              disabled={reactivateMutation.isPending}
            >
              {reactivateMutation.isPending ? "Reactivating..." : "Reactivate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
