import { adminAuth, db } from '../config/firebase.js'
import { AppError }      from '../lib/errors.js'

/**
 * Verifies Firebase ID token from Authorization: Bearer <token> header.
 * Attaches req.user = { uid, email, features[] } on success.
 */
export async function authMiddleware(req, res, next) {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1]
    if (!token) throw new AppError(401, 'UNAUTHORIZED', 'No token provided')

    const decoded = await adminAuth.verifyIdToken(token)

    const snap = await db.collection('employees').doc(decoded.uid).get()
    if (!snap.exists) throw new AppError(403, 'NO_PROFILE', 'Employee profile not found')

    const employee = snap.data()
    if (employee.status !== 'active') throw new AppError(403, 'INACTIVE', 'Account is not active')

    req.user = {
      uid:      decoded.uid,
      email:    decoded.email ?? '',
      features: employee.features ?? [],
    }
    next()
  } catch (err) {
    next(err)
  }
}
