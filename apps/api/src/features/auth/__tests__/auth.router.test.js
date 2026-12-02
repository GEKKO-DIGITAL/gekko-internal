import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock Firebase config
vi.mock('../../../config/firebase.js', () => ({
  db: {
    collection: vi.fn(() => ({
      doc: vi.fn(() => ({
        get: vi.fn(),
        update: vi.fn(),
      })),
    })),
  },
  adminAuth: { verifyIdToken: vi.fn() },
  FieldValue: { serverTimestamp: vi.fn(() => '__ts__') },
}))

// Note: env.SUPERUSER_UID = 'test-superuser-uid' (set by vitest.setup.js before module load)
import { db, FieldValue } from '../../../config/firebase.js'
import { authRouter } from '../auth.router.js'

/** Minimal Express-like mock objects */
function makeReqRes(uid = 'user-1') {
  const req = {
    user: { uid, email: 'test@gekko.com', features: ['dashboard.view'] },
    body: {},
    params: {},
  }
  const res = {
    _status: 200,
    _body: null,
    status(code) {
      this._status = code
      return this
    },
    json(body) {
      this._body = body
      return this
    },
  }
  const next = vi.fn()
  return { req, res, next }
}

beforeEach(() => vi.clearAllMocks())

// --- GET /api/auth/me ---
describe('GET /api/auth/me', () => {
  it('returns employee profile + features for authenticated user', async () => {
    const mockData = { uid: 'user-1', fullName: 'Jane Doe', features: ['dashboard.view'] }
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({
        get: vi.fn().mockResolvedValue({ exists: true, data: () => mockData }),
      })),
    })

    const { req, res, next } = makeReqRes('user-1')
    // Find the GET /me handler in the router's stack
    const handler = authRouter.stack.find((l) => l.route?.path === '/me' && l.route?.methods?.get)
      ?.route?.stack?.[0]?.handle

    expect(handler).toBeDefined()
    await handler(req, res, next)

    expect(res._body).toEqual({ success: true, data: mockData })
    expect(next).not.toHaveBeenCalled()
  })

  it('calls next(AppError 404) when employee profile not found', async () => {
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({
        get: vi.fn().mockResolvedValue({ exists: false }),
      })),
    })

    const { req, res, next } = makeReqRes('ghost-uid')
    const handler = authRouter.stack.find((l) => l.route?.path === '/me' && l.route?.methods?.get)
      ?.route?.stack?.[0]?.handle

    await handler(req, res, next)
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 404, code: 'NOT_FOUND' })
    )
  })
})

// --- PATCH /api/auth/features ---
describe('PATCH /api/auth/features', () => {
  it('superuser can update features for another employee', async () => {
    const mockUpdate = vi.fn().mockResolvedValue(undefined)
    db.collection.mockReturnValue({ doc: vi.fn(() => ({ update: mockUpdate })) })

    // 'test-superuser-uid' matches env.SUPERUSER_UID from vitest.setup.js
    const { req, res, next } = makeReqRes('test-superuser-uid')
    req.body = { uid: 'target-user', features: ['projects.view', 'leads.view'] }

    const handler = authRouter.stack.find(
      (l) => l.route?.path === '/features' && l.route?.methods?.patch
    )?.route?.stack?.[0]?.handle

    await handler(req, res, next)

    expect(mockUpdate).toHaveBeenCalledWith({
      features: ['projects.view', 'leads.view'],
      updatedAt: '__ts__',
    })
    expect(res._body).toEqual({
      success: true,
      data: { uid: 'target-user', features: ['projects.view', 'leads.view'] },
    })
  })

  it('non-superuser gets 403 FORBIDDEN', async () => {
    const { req, res, next } = makeReqRes('regular-user')
    req.body = { uid: 'target-user', features: ['projects.view'] }

    const handler = authRouter.stack.find(
      (l) => l.route?.path === '/features' && l.route?.methods?.patch
    )?.route?.stack?.[0]?.handle

    await handler(req, res, next)
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }))
  })

  it('returns 400 when uid or features missing', async () => {
    const { req, res, next } = makeReqRes('test-superuser-uid')
    req.body = {} // missing uid + features

    const handler = authRouter.stack.find(
      (l) => l.route?.path === '/features' && l.route?.methods?.patch
    )?.route?.stack?.[0]?.handle

    await handler(req, res, next)
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 400, code: 'INVALID_BODY' })
    )
  })
})
