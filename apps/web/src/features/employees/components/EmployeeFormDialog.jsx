"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { EmployeeCreateSchema, EmployeeUpdateSchema } from "@gekko/schemas";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useCreateEmployee,
  useUpdateEmployee,
} from "../hooks/useEmployeeMutations";
import { extractApiError, toDateInputValue } from "../utils/employee-helpers";

/**
 * Null-safe string-to-nullable helper for optional text inputs.
 * @param {unknown} v
 * @returns {string|null}
 */
function toNullableString(v) {
  if (typeof v !== "string") return null;
  const trimmed = v.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Null-safe string-to-optional helper for optional non-null fields like uid.
 * @param {unknown} v
 * @returns {string|undefined}
 */
function toOptionalString(v) {
  if (typeof v !== "string") return undefined;
  const trimmed = v.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Null-safe number parser for salary input.
 * @param {unknown} v
 * @returns {number|undefined}
 */
function toOptionalNumber(v) {
  if (v === "" || v === null || v === undefined) return undefined;
  const num = Number(v);
  return Number.isNaN(num) ? undefined : num;
}

/**
 * Modal form for submitting a new employee profile or editing an existing one.
 * @param {{
 *   open: boolean,
 *   onOpenChange: (open: boolean) => void,
 *   employee?: object|null,
 *   showSalaryField?: boolean,
 *   onSuccess?: (employee: object) => void,
 * }} props
 */
export function EmployeeFormDialog({
  open,
  onOpenChange,
  employee = null,
  showSalaryField = true,
  onSuccess,
}) {
  const isEditing = Boolean(employee);
  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee(employee?.uid);
  const [skillInput, setSkillInput] = useState("");
  const [submitError, setSubmitError] = useState(null);

  const schema = isEditing ? EmployeeUpdateSchema : EmployeeCreateSchema;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      uid: "",
      fullName: "",
      designation: "",
      department: "",
      email: "",
      phone: "",
      photoUrl: "",
      joiningDate: "",
      salary: "",
      githubHandle: "",
      skills: [],
    },
  });

  const skills = watch("skills") ?? [];

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    setSkillInput("");
    if (employee) {
      reset({
        fullName: employee.fullName ?? "",
        designation: employee.designation ?? "",
        department: employee.department ?? "",
        email: employee.email ?? "",
        phone: employee.phone ?? "",
        photoUrl: employee.photoUrl ?? "",
        joiningDate: toDateInputValue(employee.joiningDate),
        salary:
          typeof employee.salary === "number" ? String(employee.salary) : "",
        githubHandle: employee.githubHandle ?? "",
        skills: Array.isArray(employee.skills) ? employee.skills : [],
      });
    } else {
      reset({
        uid: "",
        fullName: "",
        designation: "",
        department: "",
        email: "",
        phone: "",
        photoUrl: "",
        joiningDate: toDateInputValue(new Date()),
        salary: "",
        githubHandle: "",
        skills: [],
      });
    }
  }, [open, employee, reset]);

  function handleAddSkill() {
    const cleaned = skillInput.trim();
    if (!cleaned) return;
    if (!skills.includes(cleaned)) {
      setValue("skills", [...skills, cleaned], { shouldDirty: true });
    }
    setSkillInput("");
  }

  function handleRemoveSkill(skillToRemove) {
    setValue(
      "skills",
      skills.filter((s) => s !== skillToRemove),
      { shouldDirty: true },
    );
  }

  function handleSkillKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddSkill();
    }
  }

  async function onSubmit(values) {
    setSubmitError(null);
    try {
      const payload = { ...values };
      if (!isEditing && !payload.uid) {
        delete payload.uid;
      }
      if (isEditing && !showSalaryField) {
        delete payload.salary;
      }
      if (isEditing && payload.salary === undefined) {
        delete payload.salary;
      }

      const result = isEditing
        ? await updateMutation.mutateAsync(payload)
        : await createMutation.mutateAsync(payload);

      onOpenChange(false);
      onSuccess?.(result);
    } catch (err) {
      setSubmitError(
        extractApiError(
          err,
          isEditing
            ? "Failed to update employee profile"
            : "Failed to submit employee profile",
        ),
      );
    }
  }

  const isPending =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Employee Profile" : "Add Employee Profile"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update employee details. Name and photo changes automatically sync across assigned projects."
              : "New profiles start in Pending Approval and activate after 3 approvals."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {submitError && (
            <div
              role="alert"
              className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
            >
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="emp-fullName">Full Name *</Label>
              <Input
                id="emp-fullName"
                placeholder="Jane Doe"
                {...register("fullName")}
              />
              {errors.fullName && (
                <p className="text-xs text-rose-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="emp-email">Email *</Label>
              <Input
                id="emp-email"
                type="email"
                placeholder="jane@gekko.digital"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="emp-designation">Designation *</Label>
              <Input
                id="emp-designation"
                placeholder="Senior Frontend Engineer"
                {...register("designation")}
              />
              {errors.designation && (
                <p className="text-xs text-rose-600">
                  {errors.designation.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="emp-department">Department *</Label>
              <Input
                id="emp-department"
                placeholder="Engineering"
                {...register("department")}
              />
              {errors.department && (
                <p className="text-xs text-rose-600">
                  {errors.department.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="emp-phone">Phone</Label>
              <Input
                id="emp-phone"
                placeholder="+1 555 010 2020"
                {...register("phone", { setValueAs: toNullableString })}
              />
              {errors.phone && (
                <p className="text-xs text-rose-600">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="emp-joiningDate">Joining Date</Label>
              <Input
                id="emp-joiningDate"
                type="date"
                {...register("joiningDate", { setValueAs: toNullableString })}
              />
              {errors.joiningDate && (
                <p className="text-xs text-rose-600">
                  {errors.joiningDate.message}
                </p>
              )}
            </div>

            {showSalaryField && (
              <div className="space-y-1.5">
                <Label htmlFor="emp-salary">
                  Monthly Salary (USD){!isEditing ? " *" : ""}
                </Label>
                <Input
                  id="emp-salary"
                  type="number"
                  min="1"
                  step="any"
                  placeholder="4500"
                  {...register("salary", { setValueAs: toOptionalNumber })}
                />
                {errors.salary && (
                  <p className="text-xs text-rose-600">
                    {errors.salary.message}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="emp-githubHandle">GitHub Username</Label>
              <Input
                id="emp-githubHandle"
                placeholder="janedoe"
                {...register("githubHandle", { setValueAs: toNullableString })}
              />
              {errors.githubHandle && (
                <p className="text-xs text-rose-600">
                  {errors.githubHandle.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="emp-photoUrl">Photo URL</Label>
              <Input
                id="emp-photoUrl"
                type="url"
                placeholder="https://example.com/avatar.png"
                {...register("photoUrl", { setValueAs: toNullableString })}
              />
              {errors.photoUrl && (
                <p className="text-xs text-rose-600">
                  {errors.photoUrl.message}
                </p>
              )}
            </div>

            {!isEditing && (
              <div className="space-y-1.5">
                <Label htmlFor="emp-uid">Firebase Auth UID (optional)</Label>
                <Input
                  id="emp-uid"
                  placeholder="Auto-generated if omitted"
                  {...register("uid", { setValueAs: toOptionalString })}
                />
                {errors.uid && (
                  <p className="text-xs text-rose-600">{errors.uid.message}</p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="emp-skills">Skills</Label>
            <div className="flex gap-2">
              <Input
                id="emp-skills"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder="Type a skill and press Enter"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddSkill}
                className="shrink-0"
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded-full p-0.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? isEditing
                  ? "Saving..."
                  : "Submitting..."
                : isEditing
                  ? "Save Changes"
                  : "Submit Profile"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
