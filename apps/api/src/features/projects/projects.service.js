import { db, FieldValue } from "../../config/firebase.js";
import { AppError } from "../../lib/errors.js";
import * as calendarService from "../calendar/calendar.service.js";
import * as clientsService from "../clients/clients.service.js";
import * as notificationsService from "../notifications/notifications.service.js";

/**
 * Normalizes a project document so sdlcStage is always populated.
 * @param {object} data
 * @returns {object}
 */
function normalizeProject(data) {
  if (!data) return data;
  return {
    ...data,
    sdlcStage: data.sdlcStage ?? data.stage ?? "requirement",
    memberIds: data.memberIds ?? [],
    memberSnapshots: data.memberSnapshots ?? [],
    techStack: data.techStack ?? [],
    githubRepoIds: data.githubRepoIds ?? [],
    trelloCardTotal: data.trelloCardTotal ?? 0,
    trelloCardsDone: data.trelloCardsDone ?? 0,
  };
}

/**
 * Builds denormalized memberSnapshots from an array of employee UIDs.
 * @param {string[]} memberIds
 * @returns {Promise<Array<{ uid: string, name: string, photoUrl: string | null }>>}
 */
async function buildMemberSnapshots(memberIds = []) {
  const uniqueIds = [...new Set(memberIds.filter(Boolean))];
  if (uniqueIds.length === 0) return [];

  const snaps = await Promise.all(
    uniqueIds.map((uid) => db.collection("employees").doc(uid).get()),
  );

  return snaps
    .filter((snap) => snap.exists)
    .map((snap) => {
      const emp = snap.data();
      return {
        uid: emp.uid ?? snap.id,
        name: emp.fullName ?? emp.name ?? emp.email ?? snap.id,
        photoUrl: emp.photoUrl ?? null,
      };
    });
}

/**
 * Resolves denormalized clientName for a given clientId.
 * @param {string | null | undefined} clientId
 * @returns {Promise<string | null>}
 */
async function resolveClientName(clientId) {
  if (!clientId) return null;
  const snap = await db.collection("clients").doc(clientId).get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Client not found");
  return snap.data().companyName ?? null;
}

/**
 * List all projects with optional status, sdlcStage, clientId, or memberId filters.
 * @param {{ status?: string, sdlcStage?: string, clientId?: string, memberId?: string }} [filters]
 * @returns {Promise<object[]>}
 */
export async function listProjects(filters = {}) {
  const snap = await db
    .collection("projects")
    .orderBy("createdAt", "desc")
    .get();
  let projects = snap.docs.map((d) => normalizeProject(d.data()));

  if (filters.status) {
    projects = projects.filter((p) => p.status === filters.status);
  }
  if (filters.sdlcStage) {
    projects = projects.filter((p) => p.sdlcStage === filters.sdlcStage);
  }
  if (filters.clientId) {
    projects = projects.filter((p) => p.clientId === filters.clientId);
  }
  if (filters.memberId) {
    projects = projects.filter((p) => p.memberIds.includes(filters.memberId));
  }

  return projects;
}

/**
 * Get a single project by ID, hydrated with linked GitHub repo snapshots.
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function getProject(id) {
  const snap = await db.collection("projects").doc(id).get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Project not found");

  const project = normalizeProject(snap.data());
  let githubRepos = [];

  if (project.githubRepoIds.length > 0) {
    const repoSnaps = await Promise.all(
      project.githubRepoIds.map((repoId) =>
        db.collection("githubRepos").doc(repoId).get(),
      ),
    );
    githubRepos = repoSnaps.filter((s) => s.exists).map((s) => s.data());
  }

  return { ...project, githubRepos };
}

/**
 * Create a new project in the requirement SDLC stage.
 * Denormalizes clientName & memberSnapshots, links client.projectIds[], and syncs deadline to calendar.
 * @param {object} data
 * @param {string} createdBy
 * @returns {Promise<object>}
 */
export async function createProject(data, createdBy) {
  const clientId = data.clientId || null;
  const memberIds = [...new Set(data.memberIds ?? [])];
  const [clientName, memberSnapshots] = await Promise.all([
    resolveClientName(clientId),
    buildMemberSnapshots(memberIds),
  ]);

  const ref = db.collection("projects").doc();
  const doc = {
    id: ref.id,
    name: data.name,
    description: data.description,
    clientId,
    clientName,
    memberIds,
    memberSnapshots,
    techStack: data.techStack ?? [],
    budget: data.budget ?? null,
    deadline: data.deadline || null,
    sdlcStage: "requirement",
    status: "active",
    githubRepoIds: data.githubRepoIds ?? [],
    trelloBoardId: data.trelloBoardId || null,
    trelloCardTotal: 0,
    trelloCardsDone: 0,
    trelloLastSynced: null,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await ref.set(doc);

  const sideEffects = [];
  if (clientId) {
    sideEffects.push(clientsService.linkProject(clientId, ref.id));
  }
  if (doc.deadline) {
    sideEffects.push(
      calendarService.upsertAutoEvent(
        "project_deadline",
        ref.id,
        "project",
        doc.deadline,
        `Deadline: ${doc.name}`,
      ),
    );
  }
  if (sideEffects.length > 0) {
    await Promise.all(sideEffects);
  }

  return doc;
}

/**
 * Update a project's fields and synchronize denormalized data, client links, and calendar deadline.
 * @param {string} id
 * @param {object} data
 * @param {string} updatedBy
 * @returns {Promise<object>}
 */
export async function updateProject(id, data, updatedBy) {
  const ref = db.collection("projects").doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Project not found");

  const existing = normalizeProject(snap.data());
  const updates = {
    ...data,
    updatedBy,
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (data.memberIds !== undefined) {
    updates.memberIds = [...new Set(data.memberIds)];
    updates.memberSnapshots = await buildMemberSnapshots(updates.memberIds);
  }

  const clientChanged =
    data.clientId !== undefined &&
    (data.clientId || null) !== (existing.clientId ?? null);
  if (clientChanged) {
    const nextClientId = data.clientId || null;
    updates.clientId = nextClientId;
    updates.clientName = await resolveClientName(nextClientId);
  }

  if (data.deadline !== undefined) {
    updates.deadline = data.deadline || null;
  }
  if (data.trelloBoardId !== undefined) {
    updates.trelloBoardId = data.trelloBoardId || null;
  }

  await ref.update(updates);

  const sideEffects = [];
  if (clientChanged) {
    if (existing.clientId)
      sideEffects.push(clientsService.unlinkProject(existing.clientId, id));
    if (updates.clientId)
      sideEffects.push(clientsService.linkProject(updates.clientId, id));
  }

  const nextDeadline =
    data.deadline !== undefined ? updates.deadline : existing.deadline;
  const nextName = data.name ?? existing.name;
  if (
    data.deadline !== undefined ||
    (data.name !== undefined && existing.deadline)
  ) {
    if (nextDeadline) {
      sideEffects.push(
        calendarService.upsertAutoEvent(
          "project_deadline",
          id,
          "project",
          nextDeadline,
          `Deadline: ${nextName}`,
        ),
      );
    } else {
      sideEffects.push(calendarService.deleteAutoEvent("project_deadline", id));
    }
  }

  if (sideEffects.length > 0) {
    await Promise.all(sideEffects);
  }

  return normalizeProject((await ref.get()).data());
}

/**
 * Update project SDLC stage, log a history entry atomically, and notify assigned members.
 * @param {string} id
 * @param {{ sdlcStage: string, note?: string }} body
 * @param {string} changedBy
 * @returns {Promise<object>}
 */
export async function updateStage(id, body, changedBy) {
  const ref = db.collection("projects").doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw new AppError(404, "NOT_FOUND", "Project not found");

  const existing = normalizeProject(snap.data());
  const fromStage = existing.sdlcStage;
  const toStage = body.sdlcStage;
  const historyRef = ref.collection("history").doc();

  const batch = db.batch();
  batch.update(ref, {
    sdlcStage: toStage,
    updatedBy: changedBy,
    updatedAt: FieldValue.serverTimestamp(),
  });
  batch.set(historyRef, {
    id: historyRef.id,
    fromStage,
    toStage,
    note: body.note ?? null,
    changedBy,
    changedAt: FieldValue.serverTimestamp(),
  });
  await batch.commit();

  // Notify assigned project members (excluding the actor who moved the card)
  const recipients = existing.memberIds.filter((uid) => uid !== changedBy);
  if (recipients.length > 0) {
    await Promise.all(
      recipients.map((uid) =>
        notificationsService.create(
          uid,
          "project_stage_changed",
          `Project moved to ${toStage}`,
          `${existing.name} moved from ${fromStage} to ${toStage}`,
          id,
        ),
      ),
    );
  }

  return normalizeProject((await ref.get()).data());
}

/**
 * Get SDLC stage change history for a project (newest first).
 * @param {string} id
 * @returns {Promise<object[]>}
 */
export async function getHistory(id) {
  const projectSnap = await db.collection("projects").doc(id).get();
  if (!projectSnap.exists)
    throw new AppError(404, "NOT_FOUND", "Project not found");

  const snap = await db
    .collection("projects")
    .doc(id)
    .collection("history")
    .orderBy("changedAt", "desc")
    .get();
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      ...data,
      fromStage: data.fromStage ?? data.prevStage,
      toStage: data.toStage ?? data.newStage,
    };
  });
}
