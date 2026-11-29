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
 * Fetch a single project by ID (includes hydrated githubRepos).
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
 * Move a project to a new SDLC stage.
 * @param {string} id
 * @param {{ sdlcStage: string, note?: string }} payload
 * @returns {Promise<object>}
 */
export async function updateProjectStage(id, payload) {
  const { data } = await apiClient.patch(`/api/projects/${id}/stage`, payload);
  return data.data;
}

/**
 * Fetch SDLC stage transition history for a project.
 * @param {string} id
 * @returns {Promise<object[]>}
 */
export async function getProjectHistory(id) {
  const { data } = await apiClient.get(`/api/projects/${id}/history`);
  return data.data ?? [];
}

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
