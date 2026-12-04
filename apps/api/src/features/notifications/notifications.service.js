import { db, FieldValue } from '../../config/firebase.js'

/**
 * Creates a notification for a user.
 * Called by other services — never called directly from frontend.
 * @param {string} uid
 * @param {string} type
 * @param {string} title
 * @param {string} body
 * @param {string|null} relatedId
 */
export async function create(uid, type, title, body, relatedId = null) {
  const ref = db.collection('notifications').doc(uid).collection('items').doc()
  const doc = {
    id: ref.id,
    uid,
    type,
    title,
    body,
    relatedId,
    read: false,
    createdAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}

export async function getNotifications(uid) {
  const snap = await db
    .collection('notifications')
    .doc(uid)
    .collection('items')
    .orderBy('createdAt', 'desc')
    .limit(50)
    .get()
  return snap.docs.map((d) => d.data())
}

export async function markRead(uid, id) {
  await db.collection('notifications').doc(uid).collection('items').doc(id).update({ read: true })
}

export async function markAllRead(uid) {
  const snap = await db
    .collection('notifications')
    .doc(uid)
    .collection('items')
    .where('read', '==', false)
    .get()

  if (snap.empty) return

  const batch = db.batch()
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }))
  await batch.commit()
}
