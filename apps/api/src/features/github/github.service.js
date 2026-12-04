import { db, FieldValue } from '../../config/firebase.js'
import { AppError } from '../../lib/errors.js'

export async function listRepos() {
  const snap = await db.collection('githubRepos').get()
  return snap.docs.map((d) => d.data())
}

export async function getRepo(repoId) {
  const snap = await db.collection('githubRepos').doc(repoId).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Repo not found')
  return snap.data()
}

export async function getActivity(handle) {
  const snap = await db.collection('githubActivity').doc(handle).get()
  if (!snap.exists) return { handle, commits: 0, prs: 0, reviews: 0 }
  return snap.data()
}

/**
 * Processes a GitHub push event webhook payload.
 * Matches commits to employees by githubHandle and increments counters.
 * Idempotent: uses deliveryId to skip duplicates.
 * @param {object} payload
 */
export async function handlePushEvent(payload) {
  const deliveryId = payload.delivery ?? payload.after
  if (!deliveryId) return

  // Check idempotency
  const deliveryRef = db.collection('githubDeliveries').doc(deliveryId)
  const existing = await deliveryRef.get()
  if (existing.exists) return // already processed

  const commits = payload.commits ?? []
  const batch = db.batch()

  for (const commit of commits) {
    const username = commit.author?.username
    if (!username) continue

    // Check if employee exists with this handle
    const empSnap = await db
      .collection('employees')
      .where('githubHandle', '==', username)
      .limit(1)
      .get()

    if (empSnap.empty) continue

    const activityRef = db.collection('githubActivity').doc(username)
    batch.set(
      activityRef,
      {
        handle: username,
        commits: FieldValue.increment(1),
      },
      { merge: true }
    )
  }

  batch.set(deliveryRef, { processedAt: FieldValue.serverTimestamp() })
  await batch.commit()
}
