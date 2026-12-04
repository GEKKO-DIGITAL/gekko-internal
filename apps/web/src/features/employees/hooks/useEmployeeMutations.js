import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  applyLeave,
  approveEmployee,
  approveLeave,
  cancelLeave,
  createEmployee,
  deactivateEmployee,
  reactivateEmployee,
  rejectLeave,
  toggleOnboardingItem,
  updateEmployee,
  updateEmployeeFeatures,
} from "../api/employees.api";

/**
 * Create a new employee profile.
 */
export function useCreateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createEmployee(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}

/**
 * Update an employee profile.
 * @param {string} uid
 */
export function useUpdateEmployee(uid) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => updateEmployee(uid, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employees", uid] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

/**
 * Approve a pending employee profile.
 */
export function useApproveEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (uid) => approveEmployee(uid),
    onSuccess: (_data, uid) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employees", uid] });
    },
  });
}

/**
 * Deactivate an employee (soft deactivation).
 */
export function useDeactivateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (uid) => deactivateEmployee(uid),
    onSuccess: (_data, uid) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employees", uid] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

/**
 * Reactivate a deactivated employee.
 */
export function useReactivateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (uid) => reactivateEmployee(uid),
    onSuccess: (_data, uid) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employees", uid] });
    },
  });
}

/**
 * Toggle an employee onboarding checklist item.
 * @param {string} uid
 */
export function useToggleOnboardingItem(uid) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => toggleOnboardingItem(uid, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees", uid] });
    },
  });
}

/**
 * Submit a leave request for an employee.
 * @param {string} uid
 */
export function useApplyLeave(uid) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => applyLeave(uid, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees", uid, "leaves"] });
    },
  });
}

/**
 * Approve a leave request.
 * @param {string} uid
 */
export function useApproveLeave(uid) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (leaveId) => approveLeave(uid, leaveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees", uid, "leaves"] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
}

/**
 * Reject a leave request.
 * @param {string} uid
 */
export function useRejectLeave(uid) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (leaveId) => rejectLeave(uid, leaveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees", uid, "leaves"] });
    },
  });
}

/**
 * Cancel a leave request.
 * @param {string} uid
 */
export function useCancelLeave(uid) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (leaveId) => cancelLeave(uid, leaveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees", uid, "leaves"] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
}

/**
 * Update an employee's feature access array (superuser only).
 * @param {string} uid
 */
export function useUpdateEmployeeFeatures(uid) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (features) => updateEmployeeFeatures(uid, features),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employees", uid] });
    },
  });
}
