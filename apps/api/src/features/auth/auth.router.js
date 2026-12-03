import { Router } from 'express'
import { db, FieldValue } from '../../config/firebase.js'
import { AppError } from '../../lib/errors.js'
import { env } from '../../config/env.js'

export const authRouter = Router()

/**
 * GET /api/auth/me
 * Returns the current user's employee profile + feature array.
 * Useful for the frontend to hydrate the auth store on page load.
 */
authRouter.get('/me', async (req, res, next) => {
  try {
    const snap = await db.collection('employees').doc(req.user.uid).get()
    if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Employee profile not found')
    res.json({ success: true, data: snap.data() })
  } catch (err) {
    next(err)
  }
})

/**
 * PATCH /api/auth/me/features
 * Updates the feature array for a given employee UID (superuser only via authorize).
 * Body: { uid: string, features: string[] }
 */
authRouter.patch('/features', async (req, res, next) => {
  try {
    const { uid, features } = req.body
    if (!uid || !Array.isArray(features)) {
      throw new AppError(400, 'INVALID_BODY', 'uid and features[] are required')
    }
    // Only superuser can call this (enforced at index.js level via authMiddleware)
    if (req.user.uid !== env.SUPERUSER_UID) {
      throw new AppError(403, 'FORBIDDEN', 'Only the superuser can update feature arrays')
    }
    const ref = db.collection('employees').doc(uid)
    await ref.update({ features, updatedAt: FieldValue.serverTimestamp() })
    res.json({ success: true, data: { uid, features } })
  } catch (err) {
    next(err)
  }
})
