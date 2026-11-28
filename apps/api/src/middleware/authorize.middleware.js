import { AppError } from '../lib/errors.js'
import { env }      from '../config/env.js'

/**
 * Middleware factory — checks user's feature array.
 * Future RBAC: replace feature-array check with role-permission lookup here only.
 * @param {string} featureKey
 */
export const authorize = (featureKey) => (req, res, next) => {
  // Superuser bypasses all feature checks
  if (req.user.uid === env.SUPERUSER_UID) return next()

  if (!req.user.features.includes(featureKey)) {
    return next(new AppError(403, 'FORBIDDEN', `Missing permission: ${featureKey}`))
  }
  next()
}
