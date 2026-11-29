import { db, FieldValue, storage } from "../../config/firebase.js";
import { AppError } from "../../lib/errors.js";

/**
 * List all clients ordered by creation date descending.
 * @returns {Promise<object[]>}
 */
export async function listClients() {
  const snap = await db
    .collection("clients")
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => d.data());
}

/**
 * Get a single client by ID.
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function getClient(id) {
  const snap = await db.collection("clients").doc(id).get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Client not found");
  return snap.data();
}

/**
 * Update client profile fields.
 * @param {string} id
 * @param {object} data
 * @param {string} updatedBy
 * @returns {Promise<object>}
 */
export async function updateClient(id, data, updatedBy) {
  const ref = db.collection("clients").doc(id);
  await ref.update({
    ...data,
    updatedBy,
    updatedAt: FieldValue.serverTimestamp(),
  });
  return (await ref.get()).data();
}

/**
 * Link a project ID to a client's projectIds[] array.
 * @param {string} clientId
 * @param {string} projectId
 * @returns {Promise<void>}
 */
export async function linkProject(clientId, projectId) {
  if (!clientId || !projectId) return;
  const ref = db.collection("clients").doc(clientId);
  const snap = await ref.get();
  if (!snap.exists) return;
  await ref.update({
    projectIds: FieldValue.arrayUnion(projectId),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

/**
 * Unlink a project ID from a client's projectIds[] array.
 * @param {string} clientId
 * @param {string} projectId
 * @returns {Promise<void>}
 */
export async function unlinkProject(clientId, projectId) {
  if (!clientId || !projectId) return;
  const ref = db.collection("clients").doc(clientId);
  const snap = await ref.get();
  if (!snap.exists) return;
  await ref.update({
    projectIds: FieldValue.arrayRemove(projectId),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

/**
 * Append an immutable communication log entry to a client.
 * @param {string} clientId
 * @param {object} data
 * @param {string} addedBy
 * @returns {Promise<object>}
 */
export async function addCommunication(clientId, data, addedBy) {
  const ref = db
    .collection("clients")
    .doc(clientId)
    .collection("communications")
    .doc();
  const doc = {
    ...data,
    id: ref.id,
    addedBy,
    createdAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);
  return doc;
}

/**
 * Store a contract storage path record under a client.
 * @param {string} clientId
 * @param {object} data
 * @param {string} addedBy
 * @returns {Promise<object>}
 */
export async function addContract(clientId, data, addedBy) {
  const ref = db
    .collection("clients")
    .doc(clientId)
    .collection("contracts")
    .doc();
  const doc = {
    ...data,
    id: ref.id,
    addedBy,
    createdAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);
  return doc;
}

/**
 * Generate a 1-hour signed download URL for a client contract file.
 * @param {string} clientId
 * @param {string} contractId
 * @returns {Promise<{ url: string }>}
 */
export async function getContractSignedUrl(clientId, contractId) {
  const snap = await db
    .collection("clients")
    .doc(clientId)
    .collection("contracts")
    .doc(contractId)
    .get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Contract not found");

  const { storagePath } = snap.data();
  const file = storage.bucket().file(storagePath);
  const [url] = await file.getSignedUrl({
    action: "read",
    expires: Date.now() + 60 * 60 * 1000, // 1 hour
  });
  return { url };
}
