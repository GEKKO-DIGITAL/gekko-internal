"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { FEATURES } from "@gekko/constants";
import { Button } from "@/components/ui/button";
import { useUpdateEmployeeFeatures } from "../hooks/useEmployeeMutations";
import { FEATURE_GROUPS, extractApiError } from "../utils/employee-helpers";

const ALL_FEATURE_KEYS = Object.values(FEATURES);

/**
 * Superuser-only panel to manage an employee's feature access array via PATCH /api/auth/features.
 * @param {{ employee: object }} props
 */
export function FeatureAccessPanel({ employee }) {
  const updateFeaturesMutation = useUpdateEmployeeFeatures(employee?.uid);
  const [selected, setSelected] = useState(
    () => new Set(Array.isArray(employee?.features) ? employee.features : []),
  );
  const [statusMsg, setStatusMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    setSelected(
      new Set(Array.isArray(employee?.features) ? employee.features : []),
    );
    setStatusMsg(null);
    setErrorMsg(null);
  }, [employee?.uid, employee?.features]);

  function toggleFeature(key) {
    setStatusMsg(null);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function handleSelectAll() {
    setStatusMsg(null);
    setSelected(new Set(ALL_FEATURE_KEYS));
  }

  function handleClearAll() {
    setStatusMsg(null);
    setSelected(new Set());
  }

  async function handleSave() {
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await updateFeaturesMutation.mutateAsync(Array.from(selected));
      setStatusMsg("Feature permissions updated.");
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to update feature permissions"));
    }
  }

  return (
    <section className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              Feature Access Control
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Control which modules and actions this employee can access across
            the portal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleSelectAll}
          >
            Select All
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleClearAll}
          >
            Clear All
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={updateFeaturesMutation.isPending}
          >
            {updateFeaturesMutation.isPending ? "Saving..." : "Save Access"}
          </Button>
        </div>
      </div>

      {employee?.isSuperuser && (
        <div className="mt-4 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-700">
          This account is the system superuser and automatically retains access
          to all features regardless of individual checkboxes.
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700"
        >
          {statusMsg}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {FEATURE_GROUPS.map((section) => (
          <div
            key={section.group}
            className="rounded-lg border border-border/60 bg-muted/20 p-4"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {section.group}
            </h3>
            <div className="mt-3 space-y-2.5">
              {section.items.map((item) => {
                const checked = selected.has(item.key);
                return (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-3 text-sm"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFeature(item.key)}
                        className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                      />
                      <span className="text-foreground">{item.label}</span>
                    </span>
                    <code className="text-[11px] text-muted-foreground">
                      {item.key}
                    </code>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
