import { useAuthStore } from '../../../stores/auth.store.js'

/**
 * Returns true if the current user has the given feature key.
 * @param {string} featureKey - e.g. 'projects.create'
 * @returns {boolean}
 */
export function useFeature(featureKey) {
  const features = useAuthStore((s) => s.features)
  return features.includes(featureKey)
}
