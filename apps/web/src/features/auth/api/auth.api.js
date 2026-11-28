import { apiClient } from '../../../lib/api-client.js'

/**
 * Fetch the current authenticated user's employee profile + feature array.
 * Called by useAuth to hydrate the store after sign-in.
 * @returns {Promise<{ uid: string, fullName: string, features: string[], isSuperuser: boolean, [key: string]: any }>}
 */
export async function fetchMe() {
  const { data } = await apiClient.get('/api/auth/me')
  return data.data
}

/**
 * Update the feature array for a given employee (superuser only).
 * @param {string} uid
 * @param {string[]} features
 * @returns {Promise<{ uid: string, features: string[] }>}
 */
export async function updateFeatures(uid, features) {
  const { data } = await apiClient.patch('/api/auth/features', { uid, features })
  return data.data
}
