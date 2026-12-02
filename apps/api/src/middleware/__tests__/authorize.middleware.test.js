import { describe, it, expect, vi } from 'vitest'

// Note: process.env.SUPERUSER_UID is already set to 'test-superuser-uid' by vitest.setup.js
// env.js captures it at import time — using the same value here keeps the test consistent.
import { authorize } from '../authorize.middleware.js'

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
    // 'test-superuser-uid' matches the SUPERUSER_UID set in vitest.setup.js
    const req = { user: { uid: 'test-superuser-uid', features: [] } }
    authorize('finance.manage')(req, {}, next)
    expect(next).toHaveBeenCalledWith()
  })
})
