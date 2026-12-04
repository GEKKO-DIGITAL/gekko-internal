import { describe, it, expect, vi } from 'vitest'

import { authorize } from '../authorize.middleware.js'
// SUPERUSER_UID comes from src/vitest.setup.js. Assigning process.env here would be
// too late: ESM imports are hoisted, so env.js has already read the value.
import { env } from '../../config/env.js'

const next = vi.fn()
beforeEach(() => vi.clearAllMocks())

describe('authorize middleware', () => {
  it('calls next() when user has the required feature', () => {
    const req = { user: { uid: 'u1', features: ['projects.view'] } }
    authorize('projects.view')(req, {}, next)
    expect(next).toHaveBeenCalledWith()
  })

  it('calls next(AppError 403) when feature is missing', () => {
    const req = { user: { uid: 'u1', features: [] } }
    authorize('projects.view')(req, {}, next)
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 403, code: 'FORBIDDEN' })
    )
  })

  it('calls next() for superuser regardless of features', () => {
    const req = { user: { uid: env.SUPERUSER_UID, features: [] } }
    authorize('finance.manage')(req, {}, next)
    expect(next).toHaveBeenCalledWith()
  })
})
