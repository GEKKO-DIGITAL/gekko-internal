import { db, FieldValue, storage } from '../../config/firebase.js'
import { AppError } from '../../lib/errors.js'

export async function listClients() {
  const snap = await db.collection('clients').orderBy('createdAt', 'desc').get()
  return snap.docs.map((d) => d.data())
}

export async function getClient(id) {
  const snap = await db.collection('clients').doc(id).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Client not found')
  return snap.data()
}

export async function updateClient(id, data, updatedBy) {
  const ref = db.collection('clients').doc(id)
  await ref.update({ ...data, updatedBy, updatedAt: FieldValue.serverTimestamp() })
  return (await ref.get()).data()
}

export async function addCommunication(clientId, data, addedBy) {
  const ref = db.collection('clients').doc(clientId).collection('communications').doc()
  const doc = {
    ...data,
    id: ref.id,
    addedBy,
    createdAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}

export async function addContract(clientId, data, addedBy) {
  const ref = db.collection('clients').doc(clientId).collection('contracts').doc()
  const doc = {
    ...data,
    id: ref.id,
    addedBy,
    createdAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}

export async function getContractSignedUrl(clientId, contractId) {
  const snap = await db
    .collection('clients')
    .doc(clientId)
    .collection('contracts')
    .doc(contractId)
    .get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Contract not found')

  const { storagePath } = snap.data()
  const file = storage.bucket().file(storagePath)
  const [url] = await file.getSignedUrl({
    action: 'read',
    expires: Date.now() + 60 * 60 * 1000, // 1 hour
  })
  return { url }
}
