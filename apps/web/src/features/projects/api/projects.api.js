import { apiClient } from "@/lib/api-client";

/**
 * List all projects (optionally filtered by query params).
 * @param {object} [params]
 * @returns {Promise<object[]>}
 */
export async function listProjects(params = {}) {
  const { data } = await apiClient.get("/api/projects", { params });
  return data.data ?? [];
}

/**
 * Fetch a single project by ID (includes hydrated teamMembers, createdByName, githubRepos).
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function getProject(id) {
  const { data } = await apiClient.get(`/api/projects/${id}`);
  return data.data;
}

/**
 * Create a new project.
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createProject(payload) {
  const { data } = await apiClient.post("/api/projects", payload);
  return data.data;
}

/**
 * Update project fields.
 * @param {string} id
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateProject(id, payload) {
  const { data } = await apiClient.patch(`/api/projects/${id}`, payload);
  return data.data;
}

/**
 * Move a project to a new exact SDLC stage.
 * @param {string} id
 * @param {{ sdlcStage: string, note?: string }} payload
 * @returns {Promise<object>}
 */
export async function updateProjectStage(id, payload) {
  const { data } = await apiClient.patch(`/api/projects/${id}/stage`, payload);
  return data.data;
}

/**
 * Update a project's operational status independently of SDLC stage.
 * @param {string} id
 * @param {{ status: string, note?: string }} payload
 * @returns {Promise<object>}
 */
export async function updateProjectStatus(id, payload) {
  const { data } = await apiClient.patch(`/api/projects/${id}/status`, payload);
  return data.data;
}

/**
 * Fetch SDLC stage and status audit history for a project.
 * @param {string} id
 * @returns {Promise<object[]>}
 */
export async function getProjectHistory(id) {
  const { data } = await apiClient.get(`/api/projects/${id}/history`);
  return data.data ?? [];
}

/**
 * Fetch finance summary (budget, income, expenses, net) for a project (requires finance.view).
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function getProjectFinanceReport(id) {
  const { data } = await apiClient.get(`/api/finance/reports/project/${id}`);
  return data.data;
}

// ── Discussion Comments ────────────────────────────────────────────────────

/**
 * List internal comments for a project chronologically.
 * @param {string} projectId
 * @returns {Promise<object[]>}
 */
export async function listProjectComments(projectId) {
  const { data } = await apiClient.get(`/api/projects/${projectId}/comments`);
  return data.data ?? [];
}

/**
 * Post a new comment on a project.
 * @param {string} projectId
 * @param {{ body: string }} payload
 * @returns {Promise<object>}
 */
export async function createProjectComment(projectId, payload) {
  const { data } = await apiClient.post(
    `/api/projects/${projectId}/comments`,
    payload,
  );
  return data.data;
}

/**
 * Edit an own comment on a project.
 * @param {string} projectId
 * @param {string} commentId
 * @param {{ body: string }} payload
 * @returns {Promise<object>}
 */
export async function updateProjectComment(projectId, commentId, payload) {
  const { data } = await apiClient.patch(
    `/api/projects/${projectId}/comments/${commentId}`,
    payload,
  );
  return data.data;
}

/**
 * Delete an own comment on a project.
 * @param {string} projectId
 * @param {string} commentId
 * @returns {Promise<void>}
 */
export async function deleteProjectComment(projectId, commentId) {
  await apiClient.delete(`/api/projects/${projectId}/comments/${commentId}`);
}

// ── File Attachments ───────────────────────────────────────────────────────

/**
 * List project attachment metadata.
 * @param {string} projectId
 * @returns {Promise<object[]>}
 */
export async function listProjectAttachments(projectId) {
  const { data } = await apiClient.get(
    `/api/projects/${projectId}/attachments`,
  );
  return data.data ?? [];
}

/**
 * Upload a file attachment via multipart/form-data to the backend for server-side validation & storage.
 * @param {string} projectId
 * @param {File} file
 * @returns {Promise<object>}
 */
export async function uploadProjectAttachment(projectId, file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post(
    `/api/projects/${projectId}/attachments`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return data.data;
}

/**
 * Request an authorized short-lived signed download URL for an attachment.
 * @param {string} projectId
 * @param {string} attachmentId
 * @returns {Promise<{ url: string, originalName: string }>}
 */
export async function getProjectAttachmentUrl(projectId, attachmentId) {
  const { data } = await apiClient.get(
    `/api/projects/${projectId}/attachments/${attachmentId}`,
  );
  return data.data;
}

/**
 * Remove a project attachment (requires projects.edit).
 * @param {string} projectId
 * @param {string} attachmentId
 * @returns {Promise<void>}
 */
export async function deleteProjectAttachment(projectId, attachmentId) {
  await apiClient.delete(
    `/api/projects/${projectId}/attachments/${attachmentId}`,
  );
}

// ── Lightweight Checklist ──────────────────────────────────────────────────

/**
 * List lightweight milestone checklist items for a project.
 * @param {string} projectId
 * @returns {Promise<object[]>}
 */
export async function listProjectChecklist(projectId) {
  const { data } = await apiClient.get(`/api/projects/${projectId}/checklist`);
  return data.data ?? [];
}

/**
 * Create a new milestone checklist item.
 * @param {string} projectId
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createProjectChecklistItem(projectId, payload) {
  const { data } = await apiClient.post(
    `/api/projects/${projectId}/checklist`,
    payload,
  );
  return data.data;
}

/**
 * Update or toggle completion on a checklist item.
 * @param {string} projectId
 * @param {string} itemId
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateProjectChecklistItem(projectId, itemId, payload) {
  const { data } = await apiClient.patch(
    `/api/projects/${projectId}/checklist/${itemId}`,
    payload,
  );
  return data.data;
}

/**
 * Delete a checklist item.
 * @param {string} projectId
 * @param {string} itemId
 * @returns {Promise<void>}
 */
export async function deleteProjectChecklistItem(projectId, itemId) {
  await apiClient.delete(`/api/projects/${projectId}/checklist/${itemId}`);
}

// ── Lookup Options ─────────────────────────────────────────────────────────

/**
 * Fetch active employee options for project member assignment.
 * @returns {Promise<object[]>}
 */
export async function listEmployeeOptions() {
  const { data } = await apiClient.get("/api/employees");
  return data.data ?? [];
}

/**
 * Fetch client options for linking a project to a client.
 * @returns {Promise<object[]>}
 */
export async function listClientOptions() {
  const { data } = await apiClient.get("/api/clients");
  return data.data ?? [];
}

/**
 * Fetch GitHub repo options for linking repos to a project.
 * @returns {Promise<object[]>}
 */
export async function listGithubRepoOptions() {
  const { data } = await apiClient.get("/api/github/repos");
  return data.data ?? [];
}
