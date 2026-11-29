import { db, FieldValue } from "../../config/firebase.js";
import { AppError } from "../../lib/errors.js";

const APPROVAL_THRESHOLD = 3;

/**
 * Reusable approval helper. Adds approver uid to the approvals array.
 * Activates the document when threshold is reached.
 * @param {string} collection
 * @param {string} docId
 * @param {string} uid
 * @param {number} threshold
 * @param {object} [onActivate] - extra fields to set on activation
 */
export async function addApproval(
  collection,
  docId,
  uid,
  threshold,
  onActivate = {},
) {
  const ref = db.collection(collection).doc(docId);
  const snap = await ref.get();
  if (!snap.exists)
    throw new AppError(404, "NOT_FOUND", `${collection} document not found`);

  const approvals = snap.data().approvals ?? [];
  if (approvals.includes(uid))
    throw new AppError(
      409,
      "ALREADY_APPROVED",
      "Already approved by this user",
    );

  const newApprovals = [...approvals, uid];
  const update = {
    approvals: newApprovals,
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (newApprovals.length >= threshold) {
    Object.assign(update, { status: "active", ...onActivate });
  }

  await ref.update(update);
  return (await ref.get()).data();
}

/**
 * List all non-deactivated employees (ensures uid, id, and fullName are always populated).
 * @returns {Promise<object[]>}
 */
export async function listEmployees() {
  const snap = await db
    .collection("employees")
    .where("status", "!=", "deactivated")
    .get();
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      ...data,
      uid: data.uid ?? d.id,
      id: data.id ?? d.id,
      fullName: data.fullName ?? data.name ?? data.email ?? d.id,
    };
  });
}

/**
 * Get a single employee by UID.
 * @param {string} uid
 * @returns {Promise<object>}
 */
export async function getEmployee(uid) {
  const snap = await db.collection("employees").doc(uid).get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Employee not found");
  const data = snap.data();
  return {
    ...data,
    uid: data.uid ?? snap.id,
    id: data.id ?? snap.id,
    fullName: data.fullName ?? data.name ?? data.email ?? snap.id,
  };
}

/**
 * Submit a new employee profile in pending state.
 * @param {object} data
 * @param {string} createdBy
 * @returns {Promise<object>}
 */
export async function createEmployee(data, createdBy) {
  const ref = db.collection("employees").doc();
  const doc = {
    ...data,
    id: ref.id,
    status: "pending",
    approvals: [],
    features: [],
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);
  return doc;
}

/**
 * Update an employee profile and sync denormalized memberSnapshots across projects
 * whenever fullName or photoUrl changes.
 * @param {string} uid
 * @param {object} data
 * @param {string} updatedBy
 * @returns {Promise<object>}
 */
export async function updateEmployee(uid, data, updatedBy) {
  const ref = db.collection("employees").doc(uid);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Employee not found");

  const prev = snap.data();
  const nextName = data.fullName ?? prev.fullName;
  const nextPhotoUrl =
    data.photoUrl !== undefined ? data.photoUrl : (prev.photoUrl ?? null);
  const snapshotChanged =
    (data.fullName !== undefined && data.fullName !== prev.fullName) ||
    (data.photoUrl !== undefined && data.photoUrl !== prev.photoUrl);

  if (snapshotChanged) {
    const projectsSnap = await db
      .collection("projects")
      .where("memberIds", "array-contains", uid)
      .get();

    const batch = db.batch();
    batch.update(ref, {
      ...data,
      updatedBy,
      updatedAt: FieldValue.serverTimestamp(),
    });
    projectsSnap.docs.forEach((projectDoc) => {
      const existingSnapshots = projectDoc.data().memberSnapshots ?? [];
      const hasEntry = existingSnapshots.some((m) => m.uid === uid);
      const updatedSnapshots = hasEntry
        ? existingSnapshots.map((m) =>
            m.uid === uid ? { uid, name: nextName, photoUrl: nextPhotoUrl } : m,
          )
        : [
            ...existingSnapshots,
            { uid, name: nextName, photoUrl: nextPhotoUrl },
          ];

      batch.update(projectDoc.ref, {
        memberSnapshots: updatedSnapshots,
        updatedAt: FieldValue.serverTimestamp(),
      });
    });
    await batch.commit();
  } else {
    await ref.update({
      ...data,
      updatedBy,
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  return (await ref.get()).data();
}

/**
 * Add an approval vote to a pending employee profile.
 * @param {string} uid
 * @param {string} approverUid
 * @returns {Promise<object>}
 */
export async function approveEmployee(uid, approverUid) {
  return addApproval("employees", uid, approverUid, APPROVAL_THRESHOLD);
}

/**
 * Deactivate an employee and remove them from active project memberIds and memberSnapshots.
 * @param {string} uid
 * @param {string} deactivatedBy
 * @returns {Promise<object>}
 */
export async function deactivateEmployee(uid, deactivatedBy) {
  const ref = db.collection("employees").doc(uid);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Employee not found");

  // Remove from active projects
  const projectsSnap = await db
    .collection("projects")
    .where("status", "==", "active")
    .where("memberIds", "array-contains", uid)
    .get();

  const batch = db.batch();
  batch.update(ref, {
    status: "deactivated",
    deactivatedBy,
    updatedAt: FieldValue.serverTimestamp(),
  });
  projectsSnap.docs.forEach((p) => {
    const project = p.data();
    batch.update(p.ref, {
      memberIds: (project.memberIds ?? []).filter((id) => id !== uid),
      memberSnapshots: (project.memberSnapshots ?? []).filter(
        (m) => m.uid !== uid,
      ),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
  await batch.commit();

  return (await ref.get()).data();
}

/**
 * Submit a leave request (validates >= 3-day advance notice server-side).
 * @param {string} uid
 * @param {object} data
 * @param {string} requestedBy
 * @returns {Promise<object>}
 */
export async function applyLeave(uid, data, requestedBy) {
  // Validate 3-day minimum server-side
  const start = new Date(data.startDate);
  const minStart = new Date();
  minStart.setDate(minStart.getDate() + 3);
  if (start < minStart) {
    throw new AppError(
      400,
      "INVALID_DATE",
      "Leave start date must be at least 3 days from today",
    );
  }

  const ref = db
    .collection("employees")
    .doc(uid)
    .collection("leaveRequests")
    .doc();
  const doc = {
    ...data,
    id: ref.id,
    status: "pending",
    approvals: [],
    requestedBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);
  return doc;
}

/**
 * List leave requests for an employee.
 * @param {string} uid
 * @returns {Promise<object[]>}
 */
export async function listLeaveRequests(uid) {
  const snap = await db
    .collection("employees")
    .doc(uid)
    .collection("leaveRequests")
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => d.data());
}

/**
 * Add an approval vote to a leave request.
 * @param {string} uid
 * @param {string} leaveId
 * @param {string} approverUid
 * @returns {Promise<object>}
 */
export async function approveLeave(uid, leaveId, approverUid) {
  const col = `employees/${uid}/leaveRequests`;
  return addApproval(col, leaveId, approverUid, APPROVAL_THRESHOLD, {
    status: "approved",
  });
}
