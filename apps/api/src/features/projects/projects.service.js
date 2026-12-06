import { db, FieldValue } from '../../config/firebase.js'
import { AppError } from '../../lib/errors.js'
import * as calendarService from '../calendar/calendar.service.js'
import * as clientsService from '../clients/clients.service.js'
import * as notificationsService from '../notifications/notifications.service.js'

/**
 * Runs non-critical post-write side effects (client links, calendar sync, notifications)
 * without failing the primary request if a downstream integration errors.
 * @param {string} context
 * @param {Promise<unknown>[]} tasks
 * @returns {Promise<void>}
 */
async function runSideEffects(context, tasks) {
  if (tasks.length === 0) return
  const results = await Promise.allSettled(tasks)
  results.forEach((result) => {
    if (result.status === 'rejected') {
      console.error(`[Projects] Side effect failed (${context}):`, result.reason)
    }
  })
}

/**
 * Resolves an employee's display name and photo snapshot for audit/comment/attachment records.
 * @param {string} uid
 * @returns {Promise<{ uid: string, name: string, photoUrl: string | null }>}
 */
export async function resolveActorSnapshot(uid) {
  if (!uid) return { uid: '', name: 'Unknown', photoUrl: null }
  const snap = await db.collection('employees').doc(uid).get()
  if (!snap.exists) return { uid, name: uid, photoUrl: null }
  const emp = snap.data()
  return {
    uid: emp.uid ?? snap.id,
    name: emp.fullName ?? emp.name ?? emp.email ?? snap.id,
    photoUrl: emp.photoUrl ?? null,
  }
}

/**
 * Normalizes a project document so sdlcStage, status, and Trello sync status are always consistent.
 * @param {object} data
 * @returns {object}
 */
function normalizeProject(data) {
  if (!data) return data
  const trelloBoardId = data.trelloBoardId ?? null
  const trelloLastSynced = data.trelloLastSynced ?? null
  const trelloSyncStatus = !trelloBoardId ? 'not_linked' : trelloLastSynced ? 'synced' : 'pending'

  return {
    ...data,
    sdlcStage: data.sdlcStage ?? data.stage ?? 'requirement',
    status: data.status ?? 'active',
    memberIds: data.memberIds ?? [],
    memberSnapshots: data.memberSnapshots ?? [],
    techStack: data.techStack ?? [],
    githubRepoIds: data.githubRepoIds ?? [],
    trelloBoardId,
    trelloCardTotal: data.trelloCardTotal ?? 0,
    trelloCardsDone: data.trelloCardsDone ?? 0,
    trelloLastSynced,
    trelloSyncStatus,
  }
}

/**
 * Converts a Firestore timestamp, Date, or ISO string to epoch milliseconds for sorting.
 * @param {unknown} value
 * @returns {number}
 */
function toEpochMs(value) {
  if (!value) return 0
  if (typeof value?.toMillis === 'function') return value.toMillis()
  if (typeof value?._seconds === 'number') return value._seconds * 1000
  if (typeof value?.seconds === 'number') return value.seconds * 1000
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

/**
 * Builds denormalized memberSnapshots from an array of employee UIDs.
 * @param {string[]} memberIds
 * @returns {Promise<Array<{ uid: string, name: string, photoUrl: string | null }>>}
 */
async function buildMemberSnapshots(memberIds = []) {
  const uniqueIds = [...new Set(memberIds.filter(Boolean))]
  if (uniqueIds.length === 0) return []

  const snaps = await Promise.all(uniqueIds.map((uid) => db.collection('employees').doc(uid).get()))

  return snaps
    .filter((snap) => snap.exists)
    .map((snap) => {
      const emp = snap.data()
      return {
        uid: emp.uid ?? snap.id,
        name: emp.fullName ?? emp.name ?? emp.email ?? snap.id,
        photoUrl: emp.photoUrl ?? null,
      }
    })
}

/**
 * Hydrates full team member details (photo, designation, department, email, githubHandle)
 * for the Project Details Team section.
 * @param {string[]} memberIds
 * @param {Array<{ uid: string, name: string, photoUrl: string | null }>} snapshots
 * @returns {Promise<object[]>}
 */
async function hydrateTeamMembers(memberIds = [], snapshots = []) {
  const uniqueIds = [...new Set(memberIds.filter(Boolean))]
  if (uniqueIds.length === 0) return snapshots

  const snaps = await Promise.all(uniqueIds.map((uid) => db.collection('employees').doc(uid).get()))

  return uniqueIds.map((uid, idx) => {
    const snap = snaps[idx]
    if (snap?.exists) {
      const emp = snap.data()
      return {
        uid: emp.uid ?? snap.id,
        name: emp.fullName ?? emp.name ?? emp.email ?? snap.id,
        photoUrl: emp.photoUrl ?? null,
        designation: emp.designation ?? emp.role ?? null,
        department: emp.department ?? null,
        email: emp.email ?? null,
        githubHandle: emp.githubHandle ?? null,
        status: emp.status ?? 'active',
      }
    }
    const fallback = snapshots.find((m) => m.uid === uid)
    return {
      uid,
      name: fallback?.name ?? uid,
      photoUrl: fallback?.photoUrl ?? null,
      designation: null,
      department: null,
      email: null,
      githubHandle: null,
      status: 'unknown',
    }
  })
}

/**
 * Resolves denormalized clientName for a given clientId.
 * @param {string | null | undefined} clientId
 * @returns {Promise<string | null>}
 */
async function resolveClientName(clientId) {
  if (!clientId) return null
  const snap = await db.collection('clients').doc(clientId).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Client not found')
  return snap.data().companyName ?? null
}

/**
 * List projects with optional status, sdlcStage, clientId, or memberId Firestore query filters.
 * @param {{ status?: string, sdlcStage?: string, clientId?: string, memberId?: string }} [filters]
 * @returns {Promise<object[]>}
 */
export async function listProjects(filters = {}) {
  let query = db.collection('projects')
  let hasFilter = false

  if (filters.status) {
    query = query.where('status', '==', filters.status)
    hasFilter = true
  }
  if (filters.sdlcStage) {
    query = query.where('sdlcStage', '==', filters.sdlcStage)
    hasFilter = true
  }
  if (filters.clientId) {
    query = query.where('clientId', '==', filters.clientId)
    hasFilter = true
  }
  if (filters.memberId) {
    query = query.where('memberIds', 'array-contains', filters.memberId)
    hasFilter = true
  }

  // Avoid requiring extra composite indexes when combining dynamic .where() filters with orderBy
  const snap = hasFilter ? await query.get() : await query.orderBy('createdAt', 'desc').get()
  const projects = snap.docs.map((d) => normalizeProject(d.data()))

  if (hasFilter) {
    projects.sort((a, b) => toEpochMs(b.createdAt) - toEpochMs(a.createdAt))
  }

  return projects
}

/**
 * Get a single project by ID, hydrated with linked GitHub repo snapshots, team member details,
 * and creator display name.
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function getProject(id) {
  const snap = await db.collection('projects').doc(id).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')

  const project = normalizeProject(snap.data())

  const [repoSnaps, teamMembers, creator] = await Promise.all([
    project.githubRepoIds.length > 0
      ? Promise.all(
          project.githubRepoIds.map((repoId) => db.collection('githubRepos').doc(repoId).get())
        )
      : Promise.resolve([]),
    hydrateTeamMembers(project.memberIds, project.memberSnapshots),
    project.createdBy ? resolveActorSnapshot(project.createdBy) : Promise.resolve(null),
  ])

  const githubRepos = repoSnaps.filter((s) => s.exists).map((s) => s.data())

  return {
    ...project,
    createdByName: creator?.name ?? project.createdBy ?? null,
    teamMembers,
    githubRepos,
  }
}

/**
 * Create a new project.
 * Denormalizes clientName & memberSnapshots, links client.projectIds[], and syncs deadline to calendar.
 * @param {object} data
 * @param {string} createdBy
 * @returns {Promise<object>}
 */
export async function createProject(data, createdBy) {
  const clientId = data.clientId || null
  const memberIds = [...new Set(data.memberIds ?? [])]
  const [clientName, memberSnapshots] = await Promise.all([
    resolveClientName(clientId),
    buildMemberSnapshots(memberIds),
  ])

  const ref = db.collection('projects').doc()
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
    sdlcStage: data.sdlcStage ?? 'requirement',
    status: data.status ?? 'active',
    githubRepoIds: data.githubRepoIds ?? [],
    trelloBoardId: data.trelloBoardId || null,
    trelloCardTotal: 0,
    trelloCardsDone: 0,
    trelloLastSynced: null,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }

  await ref.set(doc)

  const sideEffects = []
  if (clientId) {
    sideEffects.push(clientsService.linkProject(clientId, ref.id))
  }
  if (doc.deadline) {
    sideEffects.push(
      calendarService.upsertAutoEvent(
        'project_deadline',
        ref.id,
        'project',
        doc.deadline,
        `Deadline: ${doc.name}`
      )
    )
  }
  await runSideEffects(`createProject:${ref.id}`, sideEffects)

  return normalizeProject(doc)
}

/**
 * Update a project's fields using an explicit field whitelist and synchronize denormalized data,
 * client links, calendar deadline, and stage/status audit entries when either field changes.
 * @param {string} id
 * @param {object} data
 * @param {string} updatedBy
 * @returns {Promise<object>}
 */
export async function updateProject(id, data, updatedBy) {
  const ref = db.collection('projects').doc(id)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')

  const existing = normalizeProject(snap.data())
  const updates = {
    updatedBy,
    updatedAt: FieldValue.serverTimestamp(),
  }

  if (data.name !== undefined) updates.name = data.name
  if (data.description !== undefined) updates.description = data.description
  if (data.techStack !== undefined) updates.techStack = data.techStack
  if (data.budget !== undefined) updates.budget = data.budget
  if (data.sdlcStage !== undefined) updates.sdlcStage = data.sdlcStage
  if (data.status !== undefined) updates.status = data.status
  if (data.githubRepoIds !== undefined) updates.githubRepoIds = [...new Set(data.githubRepoIds)]
  if (data.deadline !== undefined) updates.deadline = data.deadline || null
  if (data.trelloBoardId !== undefined) updates.trelloBoardId = data.trelloBoardId || null

  if (data.memberIds !== undefined) {
    updates.memberIds = [...new Set(data.memberIds)]
    updates.memberSnapshots = await buildMemberSnapshots(updates.memberIds)
  }

  const clientChanged =
    data.clientId !== undefined && (data.clientId || null) !== (existing.clientId ?? null)
  if (clientChanged) {
    const nextClientId = data.clientId || null
    updates.clientId = nextClientId
    updates.clientName = await resolveClientName(nextClientId)
  }

  const stageChanged = data.sdlcStage !== undefined && data.sdlcStage !== existing.sdlcStage
  const statusChanged = data.status !== undefined && data.status !== existing.status

  if (stageChanged || statusChanged) {
    const actor = await resolveActorSnapshot(updatedBy)
    const batch = db.batch()
    batch.update(ref, updates)

    if (stageChanged) {
      const histRef = ref.collection('history').doc()
      batch.set(histRef, {
        id: histRef.id,
        eventType: 'stage_changed',
        fromValue: existing.sdlcStage,
        toValue: data.sdlcStage,
        fromStage: existing.sdlcStage,
        toStage: data.sdlcStage,
        changedBy: updatedBy,
        changedByName: actor.name,
        changedAt: FieldValue.serverTimestamp(),
        note: null,
      })
    }

    if (statusChanged) {
      const histRef = ref.collection('history').doc()
      batch.set(histRef, {
        id: histRef.id,
        eventType: 'status_changed',
        fromValue: existing.status,
        toValue: data.status,
        changedBy: updatedBy,
        changedByName: actor.name,
        changedAt: FieldValue.serverTimestamp(),
        note: null,
      })
    }

    await batch.commit()
  } else {
    await ref.update(updates)
  }

  const sideEffects = []
  if (clientChanged) {
    if (existing.clientId) sideEffects.push(clientsService.unlinkProject(existing.clientId, id))
    if (updates.clientId) sideEffects.push(clientsService.linkProject(updates.clientId, id))
  }

  const nextDeadline = data.deadline !== undefined ? updates.deadline : existing.deadline
  const nextName = data.name ?? existing.name
  if (data.deadline !== undefined || (data.name !== undefined && existing.deadline)) {
    if (nextDeadline) {
      sideEffects.push(
        calendarService.upsertAutoEvent(
          'project_deadline',
          id,
          'project',
          nextDeadline,
          `Deadline: ${nextName}`
        )
      )
    } else {
      sideEffects.push(calendarService.deleteAutoEvent('project_deadline', id))
    }
  }

  await runSideEffects(`updateProject:${id}`, sideEffects)

  return normalizeProject((await ref.get()).data())
}

/**
 * Update project exact SDLC stage independently of status, log a stage_changed history entry,
 * and notify assigned members. No-ops when the stage is unchanged.
 * @param {string} id
 * @param {{ sdlcStage: string, note?: string }} body
 * @param {string} changedBy
 * @returns {Promise<object>}
 */
export async function updateStage(id, body, changedBy) {
  const ref = db.collection('projects').doc(id)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')

  const existing = normalizeProject(snap.data())
  const fromStage = existing.sdlcStage
  const toStage = body.sdlcStage

  if (toStage === fromStage) {
    return existing
  }

  const actor = await resolveActorSnapshot(changedBy)
  const historyRef = ref.collection('history').doc()

  const batch = db.batch()
  batch.update(ref, {
    sdlcStage: toStage,
    updatedBy: changedBy,
    updatedAt: FieldValue.serverTimestamp(),
  })
  batch.set(historyRef, {
    id: historyRef.id,
    eventType: 'stage_changed',
    fromValue: fromStage,
    toValue: toStage,
    fromStage,
    toStage,
    note: body.note ?? null,
    changedBy,
    changedByName: actor.name,
    changedAt: FieldValue.serverTimestamp(),
  })
  await batch.commit()

  const recipients = existing.memberIds.filter((uid) => uid !== changedBy)
  await runSideEffects(
    `updateStage:${id}`,
    recipients.map((uid) =>
      notificationsService.create(
        uid,
        'project_stage_changed',
        `Project moved to ${toStage}`,
        `${existing.name} moved from ${fromStage} to ${toStage}`,
        id
      )
    )
  )

  return normalizeProject((await ref.get()).data())
}

/**
 * Update project operational status independently of SDLC stage, log a status_changed history entry,
 * and notify assigned members. No-ops when the status is unchanged.
 * @param {string} id
 * @param {{ status: string, note?: string }} body
 * @param {string} changedBy
 * @returns {Promise<object>}
 */
export async function updateStatus(id, body, changedBy) {
  const ref = db.collection('projects').doc(id)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')

  const existing = normalizeProject(snap.data())
  const fromStatus = existing.status
  const toStatus = body.status

  if (toStatus === fromStatus) {
    return existing
  }

  const actor = await resolveActorSnapshot(changedBy)
  const historyRef = ref.collection('history').doc()

  const batch = db.batch()
  batch.update(ref, {
    status: toStatus,
    updatedBy: changedBy,
    updatedAt: FieldValue.serverTimestamp(),
  })
  batch.set(historyRef, {
    id: historyRef.id,
    eventType: 'status_changed',
    fromValue: fromStatus,
    toValue: toStatus,
    note: body.note ?? null,
    changedBy,
    changedByName: actor.name,
    changedAt: FieldValue.serverTimestamp(),
  })
  await batch.commit()

  const recipients = existing.memberIds.filter((uid) => uid !== changedBy)
  await runSideEffects(
    `updateStatus:${id}`,
    recipients.map((uid) =>
      notificationsService.create(
        uid,
        'project_status_changed',
        `Project status changed to ${toStatus}`,
        `${existing.name} status changed from ${fromStatus} to ${toStatus}`,
        id
      )
    )
  )

  return normalizeProject((await ref.get()).data())
}

/**
 * Get SDLC stage and status audit history for a project (newest first).
 * Normalizes both v2.0 (fromStage/toStage) and v2.1 (eventType/fromValue/toValue) documents.
 * @param {string} id
 * @returns {Promise<object[]>}
 */
export async function getHistory(id) {
  const projectSnap = await db.collection('projects').doc(id).get()
  if (!projectSnap.exists) throw new AppError(404, 'NOT_FOUND', 'Project not found')

  const snap = await db
    .collection('projects')
    .doc(id)
    .collection('history')
    .orderBy('changedAt', 'desc')
    .get()

  return snap.docs.map((d) => {
    const data = d.data()
    const eventType = data.eventType ?? 'stage_changed'
    const fromValue = data.fromValue ?? data.fromStage ?? data.prevStage ?? null
    const toValue = data.toValue ?? data.toStage ?? data.newStage ?? null
    return {
      ...data,
      id: data.id ?? d.id,
      eventType,
      fromValue,
      toValue,
      fromStage: eventType === 'stage_changed' ? fromValue : undefined,
      toStage: eventType === 'stage_changed' ? toValue : undefined,
      changedByName: data.changedByName ?? data.changedBy ?? 'Unknown',
    }
  })
}
