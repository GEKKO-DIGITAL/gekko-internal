import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../../config/firebase.js', () => ({
  adminAuth: { verifyIdToken: vi.fn() },
  db: {
    collection: vi.fn(() => ({
      doc: vi.fn(() => ({
        get: vi.fn(),
      })),
    })),
  },
  FieldValue: { serverTimestamp: vi.fn(() => '__ts__') },
}))

import { adminAuth, db } from '../../config/firebase.js'
import { authMiddleware } from '../auth.middleware.js'

function makeReq(token) {
  return { headers: { authorization: token ? `Bearer ${token}` : undefined } }
}
const res = {}
const next = vi.fn()

beforeEach(() => vi.clearAllMocks())

describe('authMiddleware', () => {
  it('calls next(AppError 401) when no token', async () => {
    await authMiddleware(makeReq(null), res, next)
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }))
  })

  it('calls next(AppError 403) when employee has no profile', async () => {
    adminAuth.verifyIdToken.mockResolvedValue({ uid: 'u1', email: 'a@b.com' })
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({ get: vi.fn().mockResolvedValue({ exists: false }) })),
    })
    await authMiddleware(makeReq('valid-token'), res, next)
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 403, code: 'NO_PROFILE' })
    )
  })

  it('calls next(AppError 403) when employee is inactive', async () => {
    adminAuth.verifyIdToken.mockResolvedValue({ uid: 'u1', email: 'a@b.com' })
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({
        get: vi
          .fn()
          .mockResolvedValue({ exists: true, data: () => ({ status: 'pending', features: [] }) }),
      })),
    })
    await authMiddleware(makeReq('valid-token'), res, next)
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 403, code: 'INACTIVE' })
    )
  })

  it('attaches req.user and calls next() for active employee', async () => {
    adminAuth.verifyIdToken.mockResolvedValue({ uid: 'u1', email: 'a@b.com' })
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({
        get: vi.fn().mockResolvedValue({
          exists: true,
          data: () => ({ status: 'active', features: ['projects.view'] }),
        }),
      })),
    })
    const req = makeReq('valid-token')
    await authMiddleware(req, res, next)
    expect(req.user).toEqual({ uid: 'u1', email: 'a@b.com', features: ['projects.view'] })
    expect(next).toHaveBeenCalledWith()
  })
})
