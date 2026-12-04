import { db, FieldValue } from '../../config/firebase.js'
import { env } from '../../config/env.js'
import { AppError } from '../../lib/errors.js'
import { resolveActorSnapshot } from './projects.service.js'

/**
 * Ensures the parent project document exists before accessing its comments subcollection.
 * @param {string} projectId
 */
async function ensureProjectExists(projectId) {
  const snap = await db.collection('projects').doc(projectId).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')
}

/**
 * Loads and validates attachment IDs against the project's attachments subcollection so
 * callers cannot spoof metadata or reference files belonging to another project.
 * @param {string} projectId
 * @param {string[]} attachmentIds
 * @returns {Promise<Array<{ id: string, originalName: string, contentType: string, sizeBytes: number }>>}
 */
async function resolveVerifiedAttachments(projectId, attachmentIds = []) {
  const uniqueIds = [...new Set(attachmentIds.filter(Boolean))]
  if (uniqueIds.length === 0) return []

  const attachmentsCol = db.collection('projects').doc(projectId).collection('attachments')
  const snaps = await Promise.all(uniqueIds.map((id) => attachmentsCol.doc(id).get()))

  return snaps.map((snap) => {
    if (!snap.exists) {
      throw new AppError(
        400,
        'INVALID_ATTACHMENT',
        'One or more attachments do not exist on this project'
      )
    }
    const att = snap.data()
    return {
      id: att.id ?? snap.id,
      originalName: att.originalName,
      contentType: att.contentType,
      sizeBytes: att.sizeBytes,
    }
  })
}

/**
 * List internal discussion comments for a project in chronological order (oldest first).
 * @param {string} projectId
 * @returns {Promise<object[]>}
 */
export async function listComments(projectId) {
  await ensureProjectExists(projectId)
  const snap = await db
    .collection('projects')
    .doc(projectId)
    .collection('comments')
    .orderBy('createdAt', 'asc')
    .get()
  return snap.docs.map((d) => d.data())
}

/**
 * Create a new internal comment on a project with server-verified project attachment metadata.
 * @param {string} projectId
 * @param {{ body?: string, attachmentIds?: string[] }} data
 * @param {string} authorUid
 * @returns {Promise<object>}
 */
export async function createComment(projectId, data, authorUid) {
  await ensureProjectExists(projectId)
  const [author, attachments] = await Promise.all([
    resolveActorSnapshot(authorUid),
    resolveVerifiedAttachments(projectId, data.attachmentIds ?? []),
  ])

  const ref = db.collection('projects').doc(projectId).collection('comments').doc()
  const doc = {
    id: ref.id,
    body: data.body ?? '',
    attachments,
    authorUid,
    authorName: author.name,
    authorPhotoUrl: author.photoUrl,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}

/**
 * Edit an existing project comment. Enforces author ownership on the backend.
 * @param {string} projectId
 * @param {string} commentId
 * @param {{ body: string }} data
 * @param {string} actorUid
 * @returns {Promise<object>}
 */
export async function updateComment(projectId, commentId, data, actorUid) {
  await ensureProjectExists(projectId)
  const ref = db.collection('projects').doc(projectId).collection('comments').doc(commentId)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Comment not found')

  const existing = snap.data()
  if (existing.authorUid !== actorUid) {
    throw new AppError(403, 'FORBIDDEN', 'You can only edit your own comments')
  }

  await ref.update({
    body: data.body,
    updatedAt: FieldValue.serverTimestamp(),
  })
  return (await ref.get()).data()
}

/**
 * Delete a project comment. Allowed for the comment author or the superuser.
 * @param {string} projectId
 * @param {string} commentId
 * @param {string} actorUid
 * @returns {Promise<void>}
 */
export async function deleteComment(projectId, commentId, actorUid) {
  await ensureProjectExists(projectId)
  const ref = db.collection('projects').doc(projectId).collection('comments').doc(commentId)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Comment not found')

  const existing = snap.data()
  const isSuperuser = Boolean(env.SUPERUSER_UID && actorUid === env.SUPERUSER_UID)
  if (existing.authorUid !== actorUid && !isSuperuser) {
    throw new AppError(403, 'FORBIDDEN', 'You can only delete your own comments')
  }

  await ref.delete()
}
