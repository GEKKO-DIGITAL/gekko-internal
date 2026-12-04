"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Check, CheckCircle2, Clock, X, Ban } from "lucide-react";
import { FEATURES } from "@gekko/constants";
import { LeaveRequestSchema } from "@gekko/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { useFeature } from "../hooks/useFeature";
import { useEmployeeLeaves } from "../hooks/useEmployeeLeaves";
import {
  useApplyLeave,
  useApproveLeave,
  useCancelLeave,
  useRejectLeave,
} from "../hooks/useEmployeeMutations";
import {
  APPROVAL_THRESHOLD,
  LEAVE_STATUS_META,
  extractApiError,
  formatEmployeeDate,
  getMinLeaveDateInputValue,
  isValidLeaveStartDate,
  parseLocalOrIsoDate,
} from "../utils/employee-helpers";

/**
 * Compute inclusive calendar day count for a leave request.
 * @param {unknown} startDate
 * @param {unknown} endDate
 * @returns {number|null}
 */
function getLeaveDays(startDate, endDate) {
  const s = parseLocalOrIsoDate(
    typeof startDate === "string" ? startDate : undefined,
  );
  const e = parseLocalOrIsoDate(
    typeof endDate === "string" ? endDate : undefined,
  );
  if (!s || !e) return null;
  const diff = Math.round((e.getTime() - s.getTime()) / 86_400_000) + 1;
  return diff > 0 ? diff : 1;
}

/**
 * Employee Leave tab: Apply for Leave (own active profile) + Permanent Leave History & Approval Controls.
 * @param {{ employee: object }} props
 */
export function LeaveSection({ employee }) {
  const currentUser = useAuthStore((s) => s.user);
  const canApprove = useFeature(FEATURES.EMPLOYEES_APPROVE);
  const isOwnProfile = currentUser?.uid === employee?.uid;
  const canApply = isOwnProfile && employee?.status === "active";

  const {
    data: leaves = [],
    isLoading,
    error,
  } = useEmployeeLeaves(employee?.uid);
  const applyMutation = useApplyLeave(employee?.uid);
  const approveMutation = useApproveLeave(employee?.uid);
  const rejectMutation = useRejectLeave(employee?.uid);
  const cancelMutation = useCancelLeave(employee?.uid);

  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [confirmCancelLeave, setConfirmCancelLeave] = useState(null);

  const minLeaveDate = getMinLeaveDateInputValue();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(LeaveRequestSchema),
    defaultValues: {
      startDate: minLeaveDate,
      endDate: minLeaveDate,
      reason: "",
    },
  });

  async function onApplyLeave(values) {
    setFormError(null);
    setFormSuccess(null);

    if (!isValidLeaveStartDate(values.startDate)) {
      setError("startDate", {
        type: "manual",
        message: "Leave must be requested at least 3 days in advance.",
      });
      return;
    }

    try {
      await applyMutation.mutateAsync(values);
      setFormSuccess("Leave request submitted. Approvers have been notified.");
      reset({
        startDate: getMinLeaveDateInputValue(),
        endDate: getMinLeaveDateInputValue(),
        reason: "",
      });
    } catch (err) {
      setFormError(extractApiError(err, "Failed to submit leave request"));
    }
  }

  async function handleApprove(leaveId) {
    setActionError(null);
    try {
      await approveMutation.mutateAsync(leaveId);
    } catch (err) {
      setActionError(extractApiError(err, "Failed to approve leave request"));
    }
  }

  async function handleReject(leaveId) {
    setActionError(null);
    try {
      await rejectMutation.mutateAsync(leaveId);
    } catch (err) {
      setActionError(extractApiError(err, "Failed to reject leave request"));
    }
  }

  async function handleConfirmCancel() {
    if (!confirmCancelLeave) return;
    setActionError(null);
    try {
      await cancelMutation.mutateAsync(confirmCancelLeave.id);
      setConfirmCancelLeave(null);
    } catch (err) {
      setActionError(extractApiError(err, "Failed to cancel leave request"));
    }
  }

  return (
    <div className="space-y-6">
      {/* Apply for Leave form (own active profile) */}
      {canApply && (
        <section className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">
              Apply for Leave
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Requests require at least 3 days advance notice and 3 approvals
            before appearing on the company calendar.
          </p>

          <form
            onSubmit={handleSubmit(onApplyLeave)}
            className="mt-4 space-y-4"
            noValidate
          >
            {formError && (
              <div
                role="alert"
                className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700"
              >
                {formError}
              </div>
            )}
            {formSuccess && (
              <div
                role="status"
                className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700"
              >
                {formSuccess}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="leave-startDate">Start Date *</Label>
                <Input
                  id="leave-startDate"
                  type="date"
                  min={minLeaveDate}
                  {...register("startDate")}
                />
                {errors.startDate && (
                  <p className="text-xs text-rose-600">
                    {errors.startDate.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="leave-endDate">End Date *</Label>
                <Input
                  id="leave-endDate"
                  type="date"
                  min={minLeaveDate}
                  {...register("endDate")}
                />
                {errors.endDate && (
                  <p className="text-xs text-rose-600">
                    {errors.endDate.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="leave-reason">Reason *</Label>
              <textarea
                id="leave-reason"
                rows={3}
                placeholder="Briefly describe your leave dates or coverage plan (min 10 characters)..."
                {...register("reason")}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {errors.reason && (
                <p className="text-xs text-rose-600">{errors.reason.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting || applyMutation.isPending}
              >
                {isSubmitting || applyMutation.isPending
                  ? "Submitting..."
                  : "Submit Leave Request"}
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* Permanent Leave History */}
      <section className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">
              Leave History
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">
            {leaves.length} {leaves.length === 1 ? "request" : "requests"}
          </span>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            {actionError}
          </div>
        )}

        {isLoading ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Loading leave history…
          </p>
        ) : error ? (
          <p className="mt-4 text-sm text-rose-600">
            {extractApiError(error, "Unable to load leave history")}
          </p>
        ) : leaves.length === 0 ? (
          <p className="mt-4 rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">
            No leave requests on record.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-border/50">
            {leaves.map((leave) => {
              const meta =
                LEAVE_STATUS_META[leave.status] ?? LEAVE_STATUS_META.pending;
              const approvalCount = Array.isArray(leave.approvals)
                ? leave.approvals.length
                : 0;
              const alreadyApproved = (leave.approvals ?? []).includes(
                currentUser?.uid,
              );
              const days = getLeaveDays(leave.startDate, leave.endDate);
              const showApproveReject =
                leave.status === "pending" && canApprove && !isOwnProfile;
              const showCancel =
                (leave.status === "pending" || leave.status === "approved") &&
                (isOwnProfile || canApprove);

              return (
                <div
                  key={leave.id}
                  className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {formatEmployeeDate(leave.startDate)} –{" "}
                        {formatEmployeeDate(leave.endDate)}
                      </span>
                      {days && (
                        <span className="text-xs text-muted-foreground">
                          ({days} {days === 1 ? "day" : "days"})
                        </span>
                      )}
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-medium",
                          meta.pillClass,
                        )}
                      >
                        {leave.status === "pending"
                          ? `Pending (${approvalCount}/${APPROVAL_THRESHOLD})`
                          : meta.label}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {leave.reason}
                    </p>
                    <p className="text-xs text-muted-foreground/80">
                      Requested {formatEmployeeDate(leave.createdAt)}
                      {leave.resolvedAt &&
                        ` · Resolved ${formatEmployeeDate(leave.resolvedAt)}`}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {showApproveReject && (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          variant={alreadyApproved ? "ghost" : "outline"}
                          disabled={
                            alreadyApproved || approveMutation.isPending
                          }
                          onClick={() => handleApprove(leave.id)}
                          className="h-7 px-2.5 text-xs"
                        >
                          {alreadyApproved ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              Approved
                            </>
                          ) : (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={rejectMutation.isPending}
                          onClick={() => handleReject(leave.id)}
                          className="h-7 px-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </>
                    )}

                    {showCancel && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmCancelLeave(leave)}
                        className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Cancel confirmation dialog */}
      <Dialog
        open={Boolean(confirmCancelLeave)}
        onOpenChange={(open) => {
          if (!open) setConfirmCancelLeave(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Cancel Leave Request?</DialogTitle>
            <DialogDescription>
              {confirmCancelLeave?.status === "approved"
                ? "This leave is already approved. Cancelling it will mark the request as cancelled and remove the leave event from the company calendar."
                : "This will mark the pending leave request as cancelled. The record remains in leave history."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setConfirmCancelLeave(null)}
              disabled={cancelMutation.isPending}
            >
              Keep Request
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmCancel}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? "Cancelling..." : "Cancel Leave"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
