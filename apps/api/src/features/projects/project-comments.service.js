import { db, FieldValue } from "../../config/firebase.js";
import { AppError } from "../../lib/errors.js";
import { resolveActorSnapshot } from "./projects.service.js";

/**
 * Ensures the parent project document exists before accessing its comments subcollection.
 * @param {string} projectId
 */
async function ensureProjectExists(projectId) {
  const snap = await db.collection("projects").doc(projectId).get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Project not found");
}

/**
 * List internal discussion comments for a project in chronological order (oldest first).
 * @param {string} projectId
 * @returns {Promise<object[]>}
 */
export async function listComments(projectId) {
  await ensureProjectExists(projectId);
  const snap = await db
    .collection("projects")
    .doc(projectId)
    .collection("comments")
    .orderBy("createdAt", "asc")
    .get();
  return snap.docs.map((d) => d.data());
}

/**
 * Create a new internal comment on a project (with optional Cloud Storage attachment references).
 * @param {string} projectId
 * @param {{ body?: string, attachments?: Array<{ id: string, originalName: string, contentType: string, sizeBytes: number }> }} data
 * @param {string} authorUid
 * @returns {Promise<object>}
 */
export async function createComment(projectId, data, authorUid) {
  await ensureProjectExists(projectId);
  const author = await resolveActorSnapshot(authorUid);
  const ref = db
    .collection("projects")
    .doc(projectId)
    .collection("comments")
    .doc();
  const doc = {
    id: ref.id,
    body: data.body ?? "",
    attachments: data.attachments ?? [],
    authorUid,
    authorName: author.name,
    authorPhotoUrl: author.photoUrl,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);
  return doc;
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
  await ensureProjectExists(projectId);
  const ref = db
    .collection("projects")
    .doc(projectId)
    .collection("comments")
    .doc(commentId);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Comment not found");

  const existing = snap.data();
  if (existing.authorUid !== actorUid) {
    throw new AppError(403, "FORBIDDEN", "You can only edit your own comments");
  }

  await ref.update({
    body: data.body,
    updatedAt: FieldValue.serverTimestamp(),
  });
  return (await ref.get()).data();
}

/**
 * Delete a project comment. Enforces author ownership on the backend.
 * @param {string} projectId
 * @param {string} commentId
 * @param {string} actorUid
 * @returns {Promise<void>}
 */
export async function deleteComment(projectId, commentId, actorUid) {
  await ensureProjectExists(projectId);
  const ref = db
    .collection("projects")
    .doc(projectId)
    .collection("comments")
    .doc(commentId);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Comment not found");

  const existing = snap.data();
  if (existing.authorUid !== actorUid) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "You can only delete your own comments",
    );
  }

  await ref.delete();
}
