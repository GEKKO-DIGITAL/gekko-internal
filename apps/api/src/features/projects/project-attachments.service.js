import path from 'node:path'
import { FEATURES } from '@gekko/constants'
import { db, FieldValue, storage } from '../../config/firebase.js'
import { env } from '../../config/env.js'
import { AppError } from '../../lib/errors.js'
import { resolveActorSnapshot } from './projects.service.js'

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024 // 10 MB
const SIGNED_URL_TTL_MS = 15 * 60 * 1000 // 15 minutes

const ALLOWED_EXTENSIONS = {
  '.pdf': { contentType: 'application/pdf', kind: 'pdf' },
  '.png': { contentType: 'image/png', kind: 'png' },
  '.jpg': { contentType: 'image/jpeg', kind: 'jpeg' },
  '.jpeg': { contentType: 'image/jpeg', kind: 'jpeg' },
  '.gif': { contentType: 'image/gif', kind: 'gif' },
  '.webp': { contentType: 'image/webp', kind: 'webp' },
  '.docx': {
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    kind: 'zip',
  },
  '.xlsx': {
    contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    kind: 'zip',
  },
  '.pptx': {
    contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    kind: 'zip',
  },
  '.zip': { contentType: 'application/zip', kind: 'zip' },
  '.txt': { contentType: 'text/plain', kind: 'text' },
  '.md': { contentType: 'text/markdown', kind: 'text' },
  '.csv': { contentType: 'text/csv', kind: 'text' },
  '.json': { contentType: 'application/json', kind: 'text' },
}

/**
 * Inspects file magic bytes to validate actual content independently of client-supplied MIME type.
 * @param {Buffer} buffer
 * @param {string} kind
 * @returns {boolean}
 */
function matchesMagicBytes(buffer, kind) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return false

  switch (kind) {
    case 'pdf':
      return buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-'
    case 'png':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      )
    case 'jpeg':
      return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    case 'gif':
      return buffer.length >= 4 && buffer.subarray(0, 4).toString('ascii') === 'GIF8'
    case 'webp':
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      )
    case 'zip':
      return (
        buffer.length >= 4 &&
        buffer[0] === 0x50 &&
        buffer[1] === 0x4b &&
        (buffer[2] === 0x03 || buffer[2] === 0x05) &&
        (buffer[3] === 0x04 || buffer[3] === 0x06)
      )
    case 'text': {
      // Reject binary files containing NUL bytes
      const sample = buffer.subarray(0, Math.min(buffer.length, 4096))
      return !sample.includes(0x00)
    }
    default:
      return false
  }
}

/**
 * Validates uploaded attachment size, extension, and server-side content signature.
 * Never trusts client-supplied MIME type alone.
 * @param {{ originalname?: string, buffer?: Buffer, size?: number }} file
 * @returns {{ originalName: string, contentType: string, sizeBytes: number }}
 */
export function validateAttachmentFile(file) {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw new AppError(400, 'MISSING_FILE', 'A file upload is required')
  }

  const sizeBytes = file.size ?? file.buffer.length
  if (sizeBytes <= 0) {
    throw new AppError(400, 'EMPTY_FILE', 'Uploaded file cannot be empty')
  }
  if (sizeBytes > MAX_ATTACHMENT_BYTES) {
    throw new AppError(400, 'FILE_TOO_LARGE', 'File exceeds the 10 MB maximum size limit')
  }

  const originalName = path.basename(file.originalname || '').trim()
  if (!originalName) {
    throw new AppError(400, 'INVALID_FILENAME', 'Uploaded file must have a valid filename')
  }

  const ext = path.extname(originalName).toLowerCase()
  const rule = ALLOWED_EXTENSIONS[ext]
  if (!rule) {
    throw new AppError(
      400,
      'INVALID_FILE_TYPE',
      `File type "${ext || 'unknown'}" is not allowed. Supported: PDF, PNG, JPG, GIF, WebP, DOCX, XLSX, PPTX, ZIP, TXT, MD, CSV, JSON.`
    )
  }

  if (!matchesMagicBytes(file.buffer, rule.kind)) {
    throw new AppError(
      400,
      'INVALID_FILE_TYPE',
      'File contents do not match the declared file extension'
    )
  }

  return { originalName, contentType: rule.contentType, sizeBytes }
}

/**
 * Sanitizes filename for Cloud Storage object paths.
 * @param {string} filename
 * @returns {string}
 */
function sanitizeFilename(filename) {
  return filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120)
}

/**
 * Ensures the parent project document exists.
 * @param {string} projectId
 */
async function ensureProjectExists(projectId) {
  const snap = await db.collection('projects').doc(projectId).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')
}

/**
 * List attachment metadata for a project (newest first).
 * @param {string} projectId
 * @returns {Promise<object[]>}
 */
export async function listAttachments(projectId) {
  await ensureProjectExists(projectId)
  const snap = await db
    .collection('projects')
    .doc(projectId)
    .collection('attachments')
    .orderBy('uploadedAt', 'desc')
    .get()
  return snap.docs.map((d) => d.data())
}

/**
 * Validate and upload a project attachment to GCP Cloud Storage, storing metadata in Firestore.
 * @param {string} projectId
 * @param {{ originalname: string, buffer: Buffer, size: number }} file
 * @param {string} uploaderUid
 * @returns {Promise<object>}
 */
export async function uploadAttachment(projectId, file, uploaderUid) {
  await ensureProjectExists(projectId)
  const { originalName, contentType, sizeBytes } = validateAttachmentFile(file)
  const uploader = await resolveActorSnapshot(uploaderUid)

  const ref = db.collection('projects').doc(projectId).collection('attachments').doc()
  const safeName = sanitizeFilename(originalName)
  const storagePath = `projects/${projectId}/attachments/${ref.id}-${safeName}`

  const bucketFile = storage.bucket().file(storagePath)
  await bucketFile.save(file.buffer, {
    resumable: false,
    contentType,
    metadata: {
      contentType,
      metadata: {
        projectId,
        attachmentId: ref.id,
        uploadedBy: uploaderUid,
      },
    },
  })

  const doc = {
    id: ref.id,
    originalName,
    contentType,
    sizeBytes,
    storagePath,
    uploadedBy: uploaderUid,
    uploadedByName: uploader.name,
    uploadedAt: FieldValue.serverTimestamp(),
  }

  try {
    await ref.set(doc)
  } catch (err) {
    // Roll back Storage object if Firestore write fails
    await bucketFile.delete({ ignoreNotFound: true }).catch(() => {})
    throw err
  }

  return doc
}

/**
 * Generate a short-lived signed download URL (15 minutes) for an authorized attachment.
 * @param {string} projectId
 * @param {string} attachmentId
 * @returns {Promise<{ id: string, originalName: string, contentType: string, url: string, expiresInSeconds: number }>}
 */
export async function getAttachmentDownloadUrl(projectId, attachmentId) {
  await ensureProjectExists(projectId)
  const snap = await db
    .collection('projects')
    .doc(projectId)
    .collection('attachments')
    .doc(attachmentId)
    .get()

  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Attachment not found')

  const data = snap.data()
  const file = storage.bucket().file(data.storagePath)
  const [url] = await file.getSignedUrl({
    action: 'read',
    expires: Date.now() + SIGNED_URL_TTL_MS,
    responseDisposition: `attachment; filename="${sanitizeFilename(data.originalName)}"`,
  })

  return {
    id: data.id,
    originalName: data.originalName,
    contentType: data.contentType,
    url,
    expiresInSeconds: SIGNED_URL_TTL_MS / 1000,
  }
}

/**
 * Remove a project attachment consistently from both GCP Cloud Storage and Firestore.
 * Allowed for the original uploader, users with projects.edit, or the superuser.
 * @param {string} projectId
 * @param {string} attachmentId
 * @param {{ uid: string, features?: string[] }} actor
 * @returns {Promise<void>}
 */
export async function deleteAttachment(projectId, attachmentId, actor) {
  await ensureProjectExists(projectId)
  const ref = db.collection('projects').doc(projectId).collection('attachments').doc(attachmentId)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Attachment not found')

  const existing = snap.data()
  const isSuperuser = Boolean(env.SUPERUSER_UID && actor?.uid === env.SUPERUSER_UID)
  const canEdit = isSuperuser || (actor?.features ?? []).includes(FEATURES.PROJECTS_EDIT)
  if (!canEdit && existing.uploadedBy !== actor?.uid) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'You can only delete your own attachments unless you have projects.edit permission'
    )
  }

  const { storagePath } = existing
  if (storagePath) {
    await storage.bucket().file(storagePath).delete({ ignoreNotFound: true })
  }
  await ref.delete()
}
