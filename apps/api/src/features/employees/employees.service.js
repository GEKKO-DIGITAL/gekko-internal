import { FEATURES } from "@gekko/constants";
import { db, FieldValue } from "../../config/firebase.js";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/errors.js";
import * as calendarService from "../calendar/calendar.service.js";
import * as notificationsService from "../notifications/notifications.service.js";

const APPROVAL_THRESHOLD = 3;

/**
 * Default onboarding checklist items auto-generated on employee profile creation (SRS §6.3).
 * Stored as a single document at /employees/{uid}/onboarding/checklist.
 */
export function buildDefaultOnboardingItems() {
  return [
    {
      id: "photo",
      label: "Profile photo uploaded",
      completed: false,
      completedBy: null,
      completedAt: null,
    },
    {
      id: "github",
      label: "GitHub handle added and verified against org",
      completed: false,
      completedBy: null,
      completedAt: null,
    },
    {
      id: "features",
      label: "Feature array assigned by owner",
      completed: false,
      completedBy: null,
      completedAt: null,
    },
    {
      id: "projects",
      label: "Added to relevant project(s)",
      completed: false,
      completedBy: null,
      completedAt: null,
    },
    {
      id: "trello",
      label: "Trello board access confirmed (manual check)",
      completed: false,
      completedBy: null,
      completedAt: null,
    },
  ];
}

/**
 * Normalizes an employee document so uid, id, fullName, arrays, and status are always consistent.
 * @param {object} data
 * @param {string} docId
 * @returns {object}
 */
function normalizeEmployee(data, docId) {
  if (!data) return data;
  const uid = data.uid ?? data.id ?? docId;
  return {
    ...data,
    uid,
    id: data.id ?? uid,
    fullName: data.fullName ?? data.name ?? data.email ?? uid,
    designation: data.designation ?? data.role ?? "",
    department: data.department ?? "",
    photoUrl: data.photoUrl ?? null,
    phone: data.phone ?? null,
    githubHandle: data.githubHandle ?? null,
    skills: data.skills ?? [],
    features: data.features ?? [],
    approvals: data.approvals ?? [],
    approvalLog: data.approvalLog ?? [],
    status: data.status ?? "pending",
    isSuperuser: uid === env.SUPERUSER_UID,
  };
}

/**
 * Finds all active employee UIDs with employees.approve (plus superuser), excluding optional actor.
 * @param {string} [excludeUid]
 * @returns {Promise<string[]>}
 */
async function getApproverUids(excludeUid) {
  const snap = await db
    .collection("employees")
    .where("status", "==", "active")
    .get();
  const uids = new Set();
  if (env.SUPERUSER_UID) uids.add(env.SUPERUSER_UID);

  snap.docs.forEach((d) => {
    const emp = d.data();
    const uid = emp.uid ?? d.id;
    if ((emp.features ?? []).includes(FEATURES.EMPLOYEES_APPROVE)) {
      uids.add(uid);
    }
  });

  if (excludeUid) uids.delete(excludeUid);
  return [...uids];
}

/**
 * Reusable peer-approval helper for both employee profile activation and leave requests.
 * Appends approver uid to approvals[], logs timestamp in approvalLog[], and activates when threshold is reached.
 * @param {string} collection
 * @param {string} docId
 * @param {string} uid
 * @param {number} threshold
 * @param {object} [onActivate]
 * @returns {Promise<{ doc: object, justActivated: boolean }>}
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

  const current = snap.data();
  const targetStatus = onActivate.status ?? "active";
  if (current.status === targetStatus) {
    throw new AppError(400, "ALREADY_RESOLVED", "Record is already approved");
  }
  if (
    current.status === "rejected" ||
    current.status === "cancelled" ||
    current.status === "deactivated"
  ) {
    throw new AppError(
      400,
      "INVALID_STATUS",
      `Cannot approve a ${current.status} record`,
    );
  }

  const approvals = current.approvals ?? [];
  if (approvals.includes(uid)) {
    throw new AppError(
      409,
      "ALREADY_APPROVED",
      "Already approved by this user",
    );
  }

  const newApprovals = [...approvals, uid];
  const approvalLog = [
    ...(current.approvalLog ?? []),
    { uid, approvedAt: new Date().toISOString() },
  ];
  const update = {
    approvals: newApprovals,
    approvalLog,
    updatedAt: FieldValue.serverTimestamp(),
  };

  const justActivated = newApprovals.length >= threshold;
  if (justActivated) {
    Object.assign(update, { status: "active", ...onActivate });
  }

  await ref.update(update);
  const updated = (await ref.get()).data();
  return { doc: updated, justActivated };
}

/**
 * List employees with optional status (active | pending | deactivated | all) and department filters.
 * Defaults to non-deactivated employees when status is omitted.
 * @param {{ status?: string, department?: string }} [filters]
 * @returns {Promise<object[]>}
 */
export async function listEmployees(filters = {}) {
  const snap = await db.collection("employees").get();
  let employees = snap.docs.map((d) => normalizeEmployee(d.data(), d.id));

  if (filters.status && filters.status !== "all") {
    employees = employees.filter((e) => e.status === filters.status);
  } else if (!filters.status) {
    employees = employees.filter((e) => e.status !== "deactivated");
  }

  if (filters.department) {
    const dept = filters.department.toLowerCase();
    employees = employees.filter(
      (e) => (e.department ?? "").toLowerCase() === dept,
    );
  }

  return employees.sort((a, b) =>
    (a.fullName ?? "").localeCompare(b.fullName ?? ""),
  );
}

/**
 * Get a single employee profile hydrated with onboarding checklist and integrated activity
 * (assigned projects, Trello card summary, and GitHub stats).
 * @param {string} uid
 * @returns {Promise<object>}
 */
export async function getEmployee(uid) {
  const empRef = db.collection("employees").doc(uid);
  const [empSnap, onboardingSnap, projectsSnap] = await Promise.all([
    empRef.get(),
    empRef.collection("onboarding").doc("checklist").get(),
    db.collection("projects").where("memberIds", "array-contains", uid).get(),
  ]);

  if (!empSnap.exists)
    throw new AppError(404, "NOT_FOUND", "Employee not found");

  const employee = normalizeEmployee(empSnap.data(), empSnap.id);

  const projects = projectsSnap.docs.map((d) => {
    const p = d.data();
    return {
      id: p.id ?? d.id,
      name: p.name,
      status: p.status ?? "active",
      sdlcStage: p.sdlcStage ?? p.stage ?? "requirement",
      clientName: p.clientName ?? null,
      deadline: p.deadline ?? null,
      trelloCardTotal: p.trelloCardTotal ?? 0,
      trelloCardsDone: p.trelloCardsDone ?? 0,
    };
  });

  const trello = projects.reduce(
    (acc, p) => ({
      totalCards: acc.totalCards + (p.trelloCardTotal ?? 0),
      completedCards: acc.completedCards + (p.trelloCardsDone ?? 0),
    }),
    { totalCards: 0, completedCards: 0 },
  );

  let github = { handle: employee.githubHandle, commits: 0, prs: 0, issues: 0 };
  if (employee.githubHandle) {
    const ghSnap = await db
      .collection("githubActivity")
      .doc(employee.githubHandle)
      .get();
    if (ghSnap.exists) {
      const gh = ghSnap.data();
      github = {
        handle: employee.githubHandle,
        commits: gh.commits ?? 0,
        prs: gh.prs ?? 0,
        issues: gh.issues ?? 0,
        reviews: gh.reviews ?? 0,
      };
    }
  }

  const onboarding = onboardingSnap.exists
    ? onboardingSnap.data()
    : { items: buildDefaultOnboardingItems() };

  return {
    ...employee,
    onboarding,
    activity: {
      projects,
      trello,
      github,
    },
  };
}

/**
 * Submit a new employee profile in pending state, auto-generate onboarding checklist,
 * and notify active approvers.
 * @param {object} data
 * @param {string} createdBy
 * @returns {Promise<object>}
 */
export async function createEmployee(data, createdBy) {
  const ref = data.uid
    ? db.collection("employees").doc(data.uid)
    : db.collection("employees").doc();

  if (data.uid) {
    const existing = await ref.get();
    if (existing.exists) {
      throw new AppError(
        409,
        "ALREADY_EXISTS",
        "An employee profile with this UID already exists",
      );
    }
  }

  const { uid: _ignoredUid, ...rest } = data;
  const doc = {
    ...rest,
    uid: ref.id,
    id: ref.id,
    photoUrl: data.photoUrl ?? null,
    phone: data.phone ?? null,
    githubHandle: data.githubHandle ?? null,
    joiningDate: data.joiningDate ?? new Date().toISOString().slice(0, 10),
    skills: data.skills ?? [],
    status: "pending",
    approvals: [],
    approvalLog: [],
    features: [],
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  const checklistRef = ref.collection("onboarding").doc("checklist");
  const onboardingDoc = {
    items: buildDefaultOnboardingItems(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  const batch = db.batch();
  batch.set(ref, doc);
  batch.set(checklistRef, onboardingDoc);
  await batch.commit();

  const approvers = await getApproverUids(createdBy);
  if (approvers.length > 0) {
    await Promise.all(
      approvers.map((approverUid) =>
        notificationsService.create(
          approverUid,
          "profile_pending",
          "New employee profile awaiting approval",
          `${doc.fullName} (${doc.designation}) requires 3 approvals to activate.`,
          ref.id,
        ),
      ),
    );
  }

  return normalizeEmployee(doc, ref.id);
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
  const prevName = prev.fullName ?? prev.name ?? "";
  const nextName = data.fullName ?? prevName;
  const nextPhotoUrl =
    data.photoUrl !== undefined ? data.photoUrl : (prev.photoUrl ?? null);
  const snapshotChanged =
    (data.fullName !== undefined && data.fullName !== prevName) ||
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

  const updated = (await ref.get()).data();
  return normalizeEmployee(updated, uid);
}

/**
 * Add an approval vote to a pending employee profile.
 * Blocks self-approval and notifies employee/submitter when the 3rd approval activates the profile.
 * @param {string} uid
 * @param {string} approverUid
 * @returns {Promise<object>}
 */
export async function approveEmployee(uid, approverUid) {
  if (uid === approverUid) {
    throw new AppError(
      403,
      "SELF_APPROVAL_NOT_ALLOWED",
      "You cannot approve your own profile",
    );
  }

  const { doc, justActivated } = await addApproval(
    "employees",
    uid,
    approverUid,
    APPROVAL_THRESHOLD,
    {
      status: "active",
    },
  );

  if (justActivated) {
    const recipients = new Set([uid]);
    if (doc.createdBy && doc.createdBy !== approverUid)
      recipients.add(doc.createdBy);
    await Promise.all(
      [...recipients].map((targetUid) =>
        notificationsService.create(
          targetUid,
          "profile_approved",
          "Employee profile activated",
          `${doc.fullName ?? doc.name ?? uid}'s profile received 3 approvals and is now active.`,
          uid,
        ),
      ),
    );
  }

  return normalizeEmployee(doc, uid);
}

/**
 * Deactivate an employee (reversible; never deletes document) and remove them from active projects.
 * Blocks deactivating the superuser account (SRS §4.4).
 * @param {string} uid
 * @param {string} deactivatedBy
 * @returns {Promise<object>}
 */
export async function deactivateEmployee(uid, deactivatedBy) {
  if (uid === env.SUPERUSER_UID) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "The superuser account cannot be deactivated",
    );
  }

  const ref = db.collection("employees").doc(uid);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Employee not found");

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

  return normalizeEmployee((await ref.get()).data(), uid);
}

/**
 * Reactivate a previously deactivated employee back to Active status (SRS §6.6).
 * @param {string} uid
 * @param {string} reactivatedBy
 * @returns {Promise<object>}
 */
export async function reactivateEmployee(uid, reactivatedBy) {
  const ref = db.collection("employees").doc(uid);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Employee not found");

  if (snap.data().status !== "deactivated") {
    throw new AppError(
      400,
      "INVALID_STATUS",
      "Only deactivated employees can be reactivated",
    );
  }

  await ref.update({
    status: "active",
    reactivatedBy,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return normalizeEmployee((await ref.get()).data(), uid);
}

/**
 * Toggle an onboarding checklist item on /employees/{uid}/onboarding/checklist.
 * @param {string} uid
 * @param {{ itemId: string, completed: boolean }} body
 * @param {string} actorUid
 * @returns {Promise<object>}
 */
export async function toggleOnboardingItem(uid, body, actorUid) {
  const empRef = db.collection("employees").doc(uid);
  const empSnap = await empRef.get();
  if (!empSnap.exists)
    throw new AppError(404, "NOT_FOUND", "Employee not found");

  const checklistRef = empRef.collection("onboarding").doc("checklist");
  const checklistSnap = await checklistRef.get();
  const items = checklistSnap.exists
    ? (checklistSnap.data().items ?? buildDefaultOnboardingItems())
    : buildDefaultOnboardingItems();

  const exists = items.some((item) => item.id === body.itemId);
  if (!exists)
    throw new AppError(404, "NOT_FOUND", "Onboarding checklist item not found");

  const nowIso = new Date().toISOString();
  const nextItems = items.map((item) =>
    item.id === body.itemId
      ? {
          ...item,
          completed: body.completed,
          completedBy: body.completed ? actorUid : null,
          completedAt: body.completed ? nowIso : null,
        }
      : item,
  );

  const doc = { items: nextItems, updatedAt: FieldValue.serverTimestamp() };
  await checklistRef.set(doc, { merge: true });
  return doc;
}

/**
 * Submit a leave request (validates >= 3-day advance notice & endDate >= startDate server-side)
 * and notifies approvers.
 * @param {string} uid
 * @param {{ startDate: string, endDate: string, reason: string }} data
 * @param {string} requestedBy
 * @returns {Promise<object>}
 */
export async function applyLeave(uid, data, requestedBy) {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new AppError(
      400,
      "INVALID_DATE",
      "Valid startDate and endDate are required",
    );
  }
  if (end < start) {
    throw new AppError(
      400,
      "INVALID_DATE",
      "Leave end date must be on or after start date",
    );
  }

  // Validate 3-day minimum server-side
  const minStart = new Date();
  minStart.setHours(0, 0, 0, 0);
  minStart.setDate(minStart.getDate() + 3);
  if (start < minStart) {
    throw new AppError(
      400,
      "INVALID_DATE",
      "Leave start date must be at least 3 days from today",
    );
  }

  const empSnap = await db.collection("employees").doc(uid).get();
  if (!empSnap.exists)
    throw new AppError(404, "NOT_FOUND", "Employee not found");
  const emp = normalizeEmployee(empSnap.data(), empSnap.id);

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
    approvalLog: [],
    requestedBy,
    appliedAt: FieldValue.serverTimestamp(),
    resolvedAt: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);

  const approvers = await getApproverUids(uid);
  if (approvers.length > 0) {
    await Promise.all(
      approvers.map((approverUid) =>
        notificationsService.create(
          approverUid,
          "leave_request",
          "New leave request awaiting approval",
          `${emp.fullName} requested leave (${data.startDate} to ${data.endDate}).`,
          uid,
        ),
      ),
    );
  }

  return doc;
}

/**
 * List permanent leave request history for an employee (newest first).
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
 * Blocks self-approval. On 3rd approval: marks approved, upserts company calendar event, and notifies employee.
 * @param {string} uid
 * @param {string} leaveId
 * @param {string} approverUid
 * @returns {Promise<object>}
 */
export async function approveLeave(uid, leaveId, approverUid) {
  if (uid === approverUid) {
    throw new AppError(
      403,
      "SELF_APPROVAL_NOT_ALLOWED",
      "You cannot approve your own leave request",
    );
  }

  const col = `employees/${uid}/leaveRequests`;
  const { doc, justActivated } = await addApproval(
    col,
    leaveId,
    approverUid,
    APPROVAL_THRESHOLD,
    {
      status: "approved",
      resolvedAt: FieldValue.serverTimestamp(),
    },
  );

  if (justActivated) {
    const empSnap = await db.collection("employees").doc(uid).get();
    const empName = empSnap.exists
      ? (empSnap.data().fullName ?? empSnap.data().name ?? uid)
      : uid;

    await Promise.all([
      calendarService.upsertAutoEvent(
        "leave_approved",
        leaveId,
        "leave",
        doc.startDate,
        `Leave: ${empName}`,
        doc.endDate ?? null,
      ),
      notificationsService.create(
        uid,
        "leave_approved",
        "Leave request approved",
        `Your leave from ${doc.startDate} to ${doc.endDate} has been approved.`,
        uid,
      ),
    ]);
  }

  return doc;
}

/**
 * Reject a pending leave request and notify the employee.
 * @param {string} uid
 * @param {string} leaveId
 * @param {string} actorUid
 * @returns {Promise<object>}
 */
export async function rejectLeave(uid, leaveId, actorUid) {
  const ref = db.collection(`employees/${uid}/leaveRequests`).doc(leaveId);
  const snap = await ref.get();
  if (!snap.exists)
    throw new AppError(404, "NOT_FOUND", "Leave request not found");

  const leave = snap.data();
  if (leave.status !== "pending") {
    throw new AppError(
      400,
      "INVALID_STATUS",
      `Cannot reject a ${leave.status} leave request`,
    );
  }

  await ref.update({
    status: "rejected",
    rejectedBy: actorUid,
    resolvedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await notificationsService.create(
    uid,
    "leave_rejected",
    "Leave request rejected",
    `Your leave request (${leave.startDate} to ${leave.endDate}) was rejected.`,
    uid,
  );

  return (await ref.get()).data();
}

/**
 * Cancel a pending or approved leave request.
 * Removes the auto-generated calendar event if leave was previously approved (TDD §15).
 * @param {string} uid
 * @param {string} leaveId
 * @param {string} actorUid
 * @param {boolean} canApprove
 * @returns {Promise<object>}
 */
export async function cancelLeave(uid, leaveId, actorUid, canApprove = false) {
  if (actorUid !== uid && !canApprove) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "You can only cancel your own leave requests",
    );
  }

  const ref = db.collection(`employees/${uid}/leaveRequests`).doc(leaveId);
  const snap = await ref.get();
  if (!snap.exists)
    throw new AppError(404, "NOT_FOUND", "Leave request not found");

  const leave = snap.data();
  if (leave.status === "cancelled" || leave.status === "rejected") {
    throw new AppError(
      400,
      "INVALID_STATUS",
      `Leave request is already ${leave.status}`,
    );
  }

  await ref.update({
    status: "cancelled",
    cancelledBy: actorUid,
    resolvedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  if (leave.status === "approved") {
    await calendarService.deleteAutoEvent("leave_approved", leaveId);
  }

  return (await ref.get()).data();
}
