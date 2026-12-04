"use client";

import { useState } from "react";
import { Check, ClipboardList } from "lucide-react";
import { FEATURES } from "@gekko/constants";
import { cn } from "@/lib/utils";
import { useFeature } from "../hooks/useFeature";
import { useToggleOnboardingItem } from "../hooks/useEmployeeMutations";
import { extractApiError, formatEmployeeDate } from "../utils/employee-helpers";

/**
 * Interactive employee onboarding checklist stored in /employees/{uid}/onboarding/checklist.
 * @param {{ uid: string, onboarding?: { items?: object[] } }} props
 */
export function OnboardingChecklist({ uid, onboarding }) {
  const canEdit = useFeature(FEATURES.EMPLOYEES_CREATE);
  const toggleMutation = useToggleOnboardingItem(uid);
  const [errorMsg, setErrorMsg] = useState(null);

  const items = Array.isArray(onboarding?.items) ? onboarding.items : [];
  const completedCount = items.filter((item) => item.completed).length;

  async function handleToggle(item) {
    if (!canEdit || toggleMutation.isPending) return;
    setErrorMsg(null);
    try {
      await toggleMutation.mutateAsync({
        itemId: item.id,
        completed: !item.completed,
      });
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to update onboarding item"));
    }
  }

  return (
    <section className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">
            Onboarding Checklist
          </h2>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          {completedCount}/{items.length} done
        </span>
      </div>

      {/* Segmented progress bar without inline styles */}
      {items.length > 0 && (
        <div
          className="mt-3 flex gap-1"
          role="progressbar"
          aria-label="Onboarding completion"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={items.length}
        >
          {items.map((item, idx) => (
            <span
              key={item.id}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                idx < completedCount ? "bg-emerald-500" : "bg-slate-200",
              )}
            />
          ))}
        </div>
      )}

      {errorMsg && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700"
        >
          {errorMsg}
        </p>
      )}

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No onboarding items configured.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                disabled={!canEdit || toggleMutation.isPending}
                onClick={() => handleToggle(item)}
                aria-pressed={Boolean(item.completed)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                  canEdit
                    ? "hover:bg-muted/50 cursor-pointer"
                    : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                    item.completed
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-300 bg-background",
                  )}
                >
                  {item.completed && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block text-sm",
                      item.completed
                        ? "text-muted-foreground line-through"
                        : "text-foreground",
                    )}
                  >
                    {item.label ?? item.title}
                  </span>
                  {item.completed && item.completedAt && (
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      Completed {formatEmployeeDate(item.completedAt)}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
