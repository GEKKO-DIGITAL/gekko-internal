import { apiClient } from "@/lib/api-client";

/**
 * List employees with optional status/department filters.
 * @param {{ status?: string, department?: string }} [params]
 * @returns {Promise<object[]>}
 */
export async function listEmployees(params = {}) {
  const { data } = await apiClient.get("/api/employees", { params });
  return data.data ?? [];
}

/**
 * Fetch a full hydrated employee profile by UID.
 * @param {string} uid
 * @returns {Promise<object>}
 */
export async function getEmployee(uid) {
  const { data } = await apiClient.get(`/api/employees/${uid}`);
  return data.data;
}

/**
 * Submit a new employee profile (starts in 'pending' status).
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createEmployee(payload) {
  const { data } = await apiClient.post("/api/employees", payload);
  return data.data;
}

/**
 * Update an employee profile.
 * @param {string} uid
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateEmployee(uid, payload) {
  const { data } = await apiClient.patch(`/api/employees/${uid}`, payload);
  return data.data;
}

/**
 * Approve a pending employee profile (activates at 3 approvals).
 * @param {string} uid
 * @returns {Promise<object>}
 */
export async function approveEmployee(uid) {
  const { data } = await apiClient.patch(`/api/employees/${uid}/approve`);
  return data.data;
}

/**
 * Deactivate an employee (soft deactivation, removes from active projects).
 * @param {string} uid
 * @returns {Promise<object>}
 */
export async function deactivateEmployee(uid) {
  const { data } = await apiClient.patch(`/api/employees/${uid}/deactivate`);
  return data.data;
}

/**
 * Reactivate a previously deactivated employee.
 * @param {string} uid
 * @returns {Promise<object>}
 */
export async function reactivateEmployee(uid) {
  const { data } = await apiClient.patch(`/api/employees/${uid}/reactivate`);
  return data.data;
}

/**
 * Toggle an onboarding checklist item for an employee.
 * @param {string} uid
 * @param {{ itemId: string, completed: boolean }} payload
 * @returns {Promise<object>}
 */
export async function toggleOnboardingItem(uid, payload) {
  const { data } = await apiClient.patch(
    `/api/employees/${uid}/onboarding`,
    payload,
  );
  return data.data;
}

/**
 * List permanent leave history for an employee.
 * @param {string} uid
 * @returns {Promise<object[]>}
 */
export async function listLeaveRequests(uid) {
  const { data } = await apiClient.get(`/api/employees/${uid}/leave`);
  return data.data ?? [];
}

/**
 * Submit a new leave request for an employee.
 * @param {string} uid
 * @param {{ startDate: string, endDate: string, reason: string }} payload
 * @returns {Promise<object>}
 */
export async function applyLeave(uid, payload) {
  const { data } = await apiClient.post(`/api/employees/${uid}/leave`, payload);
  return data.data;
}

/**
 * Approve a pending leave request (activates & syncs Calendar at 3 approvals).
 * @param {string} uid
 * @param {string} leaveId
 * @returns {Promise<object>}
 */
export async function approveLeave(uid, leaveId) {
  const { data } = await apiClient.patch(
    `/api/employees/${uid}/leave/${leaveId}/approve`,
  );
  return data.data;
}

/**
 * Reject a pending leave request.
 * @param {string} uid
 * @param {string} leaveId
 * @returns {Promise<object>}
 */
export async function rejectLeave(uid, leaveId) {
  const { data } = await apiClient.patch(
    `/api/employees/${uid}/leave/${leaveId}/reject`,
  );
  return data.data;
}

/**
 * Cancel a pending or approved leave request.
 * @param {string} uid
 * @param {string} leaveId
 * @returns {Promise<object>}
 */
export async function cancelLeave(uid, leaveId) {
  const { data } = await apiClient.patch(
    `/api/employees/${uid}/leave/${leaveId}/cancel`,
  );
  return data.data;
}

/**
 * Update an employee's feature access array (superuser only).
 * @param {string} uid
 * @param {string[]} features
 * @returns {Promise<{ uid: string, features: string[] }>}
 */
export async function updateEmployeeFeatures(uid, features) {
  const { data } = await apiClient.patch("/api/auth/features", {
    uid,
    features,
  });
  return data.data;
}
