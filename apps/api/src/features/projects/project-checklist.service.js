import { db, FieldValue } from "../../config/firebase.js";
import { AppError } from "../../lib/errors.js";

/**
 * Ensures the parent project document exists.
 * @param {string} projectId
 */
async function ensureProjectExists(projectId) {
  const snap = await db.collection("projects").doc(projectId).get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Project not found");
}

/**
 * Resolves assignee display name from /employees/{uid}.
 * @param {string | null | undefined} assigneeUid
 * @returns {Promise<string | null>}
 */
async function resolveAssigneeName(assigneeUid) {
  if (!assigneeUid) return null;
  const snap = await db.collection("employees").doc(assigneeUid).get();
  if (!snap.exists)
    throw new AppError(404, "NOT_FOUND", "Assignee employee not found");
  const emp = snap.data();
  return emp.fullName ?? emp.name ?? emp.email ?? snap.id;
}

/**
 * List lightweight milestone checklist items for a project.
 * @param {string} projectId
 * @returns {Promise<object[]>}
 */
export async function listChecklist(projectId) {
  await ensureProjectExists(projectId);
  const snap = await db
    .collection("projects")
    .doc(projectId)
    .collection("checklist")
    .orderBy("createdAt", "asc")
    .get();
  return snap.docs.map((d) => d.data());
}

/**
 * Create a new lightweight milestone checklist item.
 * @param {string} projectId
 * @param {{ title: string, assigneeUid?: string | null, dueDate?: string | null }} data
 * @param {string} createdBy
 * @returns {Promise<object>}
 */
export async function createChecklistItem(projectId, data, createdBy) {
  await ensureProjectExists(projectId);
  const assigneeUid = data.assigneeUid || null;
  const assigneeName = await resolveAssigneeName(assigneeUid);

  const ref = db
    .collection("projects")
    .doc(projectId)
    .collection("checklist")
    .doc();
  const doc = {
    id: ref.id,
    title: data.title,
    isCompleted: false,
    assigneeUid,
    assigneeName,
    dueDate: data.dueDate || null,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    completedBy: null,
    completedAt: null,
  };
  await ref.set(doc);
  return doc;
}

/**
 * Update a checklist item (title, assignee, due date, or completion state).
 * @param {string} projectId
 * @param {string} itemId
 * @param {{ title?: string, isCompleted?: boolean, assigneeUid?: string | null, dueDate?: string | null }} data
 * @param {string} actorUid
 * @returns {Promise<object>}
 */
export async function updateChecklistItem(projectId, itemId, data, actorUid) {
  await ensureProjectExists(projectId);
  const ref = db
    .collection("projects")
    .doc(projectId)
    .collection("checklist")
    .doc(itemId);
  const snap = await ref.get();
  if (!snap.exists)
    throw new AppError(404, "NOT_FOUND", "Checklist item not found");

  const updates = {
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (data.title !== undefined) updates.title = data.title;
  if (data.dueDate !== undefined) updates.dueDate = data.dueDate || null;

  if (data.assigneeUid !== undefined) {
    const nextAssigneeUid = data.assigneeUid || null;
    updates.assigneeUid = nextAssigneeUid;
    updates.assigneeName = await resolveAssigneeName(nextAssigneeUid);
  }

  if (data.isCompleted !== undefined) {
    updates.isCompleted = data.isCompleted;
    if (data.isCompleted) {
      updates.completedBy = actorUid;
      updates.completedAt = FieldValue.serverTimestamp();
    } else {
      updates.completedBy = null;
      updates.completedAt = null;
    }
  }

  await ref.update(updates);
  return (await ref.get()).data();
}

/**
 * Delete a checklist item from a project.
 * @param {string} projectId
 * @param {string} itemId
 * @returns {Promise<void>}
 */
export async function deleteChecklistItem(projectId, itemId) {
  await ensureProjectExists(projectId);
  const ref = db
    .collection("projects")
    .doc(projectId)
    .collection("checklist")
    .doc(itemId);
  const snap = await ref.get();
  if (!snap.exists)
    throw new AppError(404, "NOT_FOUND", "Checklist item not found");
  await ref.delete();
}
