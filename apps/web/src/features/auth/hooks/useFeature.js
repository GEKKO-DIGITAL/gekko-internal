import { useAuthStore } from '../../../stores/auth.store.js'

/**
 * Returns true if the current user has the given feature key.
 * Use this for conditional UI rendering — the API still checks server-side.
 * @param {string} featureKey - e.g. FEATURES.PROJECTS_VIEW
 * @returns {boolean}
 */
export function useFeature(featureKey) {
  const features = useAuthStore((s) => s.features)
  return features.includes(featureKey)
}
