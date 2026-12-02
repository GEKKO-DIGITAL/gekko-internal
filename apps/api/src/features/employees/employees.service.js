import { db, FieldValue } from '../../config/firebase.js'
import { AppError } from '../../lib/errors.js'

const APPROVAL_THRESHOLD = 3

/**
 * Reusable approval helper. Adds approver uid to the approvals array.
 * Activates the document when threshold is reached.
 * @param {string} collection
 * @param {string} docId
 * @param {string} uid
 * @param {number} threshold
 * @param {object} [onActivate] - extra fields to set on activation
 */
export async function addApproval(collection, docId, uid, threshold, onActivate = {}) {
  const ref = db.collection(collection).doc(docId)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', `${collection} document not found`)

  const approvals = snap.data().approvals ?? []
  if (approvals.includes(uid))
    throw new AppError(409, 'ALREADY_APPROVED', 'Already approved by this user')

  const newApprovals = [...approvals, uid]
  const update = { approvals: newApprovals, updatedAt: FieldValue.serverTimestamp() }

  if (newApprovals.length >= threshold) {
    Object.assign(update, { status: 'active', ...onActivate })
  }

  await ref.update(update)
  return (await ref.get()).data()
}

export async function listEmployees() {
  const snap = await db.collection('employees').where('status', '!=', 'deactivated').get()
  return snap.docs.map((d) => d.data())
}

export async function getEmployee(uid) {
  const snap = await db.collection('employees').doc(uid).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Employee not found')
  return snap.data()
}

export async function createEmployee(data, createdBy) {
  const ref = db.collection('employees').doc()
  const doc = {
    ...data,
    id: ref.id,
    status: 'pending',
    approvals: [],
    features: [],
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}

export async function updateEmployee(uid, data, updatedBy) {
  const ref = db.collection('employees').doc(uid)
  await ref.update({ ...data, updatedBy, updatedAt: FieldValue.serverTimestamp() })
  return (await ref.get()).data()
}

export async function approveEmployee(uid, approverUid) {
  return addApproval('employees', uid, approverUid, APPROVAL_THRESHOLD)
}

export async function deactivateEmployee(uid, deactivatedBy) {
  const ref = db.collection('employees').doc(uid)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Employee not found')

  // Remove from active projects
  const projectsSnap = await db
    .collection('projects')
    .where('status', '==', 'active')
    .where('memberIds', 'array-contains', uid)
    .get()

  const batch = db.batch()
  batch.update(ref, {
    status: 'deactivated',
    deactivatedBy,
    updatedAt: FieldValue.serverTimestamp(),
  })
  projectsSnap.docs.forEach((p) => {
    batch.update(p.ref, {
      memberIds: p.data().memberIds.filter((id) => id !== uid),
      updatedAt: FieldValue.serverTimestamp(),
    })
  })
  await batch.commit()

  return (await ref.get()).data()
}

export async function applyLeave(uid, data, requestedBy) {
  // Validate 3-day minimum server-side
  const start = new Date(data.startDate)
  const minStart = new Date()
  minStart.setDate(minStart.getDate() + 3)
  if (start < minStart) {
    throw new AppError(400, 'INVALID_DATE', 'Leave start date must be at least 3 days from today')
  }

  const ref = db.collection('employees').doc(uid).collection('leaveRequests').doc()
  const doc = {
    ...data,
    id: ref.id,
    status: 'pending',
    approvals: [],
    requestedBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}

export async function listLeaveRequests(uid) {
  const snap = await db
    .collection('employees')
    .doc(uid)
    .collection('leaveRequests')
    .orderBy('createdAt', 'desc')
    .get()
  return snap.docs.map((d) => d.data())
}

export async function approveLeave(uid, leaveId, approverUid) {
  const col = `employees/${uid}/leaveRequests`
  return addApproval(col, leaveId, approverUid, APPROVAL_THRESHOLD)
}
