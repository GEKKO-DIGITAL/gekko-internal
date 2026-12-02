import { db, FieldValue } from '../../config/firebase.js'
import { AppError } from '../../lib/errors.js'

/**
 * List all projects.
 * @returns {Promise<object[]>}
 */
export async function listProjects() {
  const snap = await db.collection('projects').orderBy('createdAt', 'desc').get()
  return snap.docs.map((d) => d.data())
}

/**
 * Get a single project by ID.
 * @param {string} id
 */
export async function getProject(id) {
  const snap = await db.collection('projects').doc(id).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')
  return snap.data()
}

/**
 * Create a new project.
 * @param {object} data
 * @param {string} createdBy
 */
export async function createProject(data, createdBy) {
  const ref = db.collection('projects').doc()
  const doc = {
    ...data,
    id: ref.id,
    stage: 'requirement',
    status: 'active',
    memberSnapshots: [],
    trelloCardTotal: 0,
    trelloCardsDone: 0,
    trelloLastSynced: null,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}

/**
 * Update a project.
 * @param {string} id
 * @param {object} data
 * @param {string} updatedBy
 */
export async function updateProject(id, data, updatedBy) {
  const ref = db.collection('projects').doc(id)
  await ref.update({ ...data, updatedBy, updatedAt: FieldValue.serverTimestamp() })
  return (await ref.get()).data()
}

/**
 * Update project SDLC stage and log a history entry.
 * @param {string} id
 * @param {{ stage: string, note?: string }} body
 * @param {string} changedBy
 */
export async function updateStage(id, body, changedBy) {
  const ref = db.collection('projects').doc(id)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')

  const prevStage = snap.data().stage
  const historyRef = ref.collection('history').doc()

  const batch = db.batch()
  batch.update(ref, { stage: body.stage, updatedAt: FieldValue.serverTimestamp() })
  batch.set(historyRef, {
    id: historyRef.id,
    prevStage,
    newStage: body.stage,
    note: body.note ?? null,
    changedBy,
    changedAt: FieldValue.serverTimestamp(),
  })
  await batch.commit()

  return (await ref.get()).data()
}

/**
 * Get stage history for a project.
 * @param {string} id
 */
export async function getHistory(id) {
  const snap = await db
    .collection('projects')
    .doc(id)
    .collection('history')
    .orderBy('changedAt', 'desc')
    .get()
  return snap.docs.map((d) => d.data())
}
