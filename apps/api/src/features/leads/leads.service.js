import { db, FieldValue } from '../../config/firebase.js'
import { AppError } from '../../lib/errors.js'

export async function listLeads() {
  const snap = await db.collection('leads').orderBy('createdAt', 'desc').get()
  return snap.docs.map((d) => d.data())
}

export async function getLead(id) {
  const snap = await db.collection('leads').doc(id).get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Lead not found')
  return snap.data()
}

export async function createLead(data, createdBy) {
  const ref = db.collection('leads').doc()
  const doc = {
    ...data,
    id: ref.id,
    status: 'new',
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}

export async function updateLead(id, data, updatedBy) {
  const ref  = db.collection('leads').doc(id)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Lead not found')

  // Lock revenueSharePct once won
  if (snap.data().status === 'won' && data.revenueSharePct !== undefined) {
    throw new AppError(400, 'LOCKED', 'revenueSharePct cannot be changed after lead is won')
  }

  await ref.update({ ...data, updatedBy, updatedAt: FieldValue.serverTimestamp() })
  return (await ref.get()).data()
}

export async function updateLeadStatus(id, status, changedBy) {
  const ref  = db.collection('leads').doc(id)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Lead not found')

  const prevStatus = snap.data().status
  const timelineRef = ref.collection('timeline').doc()

  const batch = db.batch()
  batch.update(ref, { status, updatedAt: FieldValue.serverTimestamp() })
  batch.set(timelineRef, {
    id: timelineRef.id,
    prevStatus,
    newStatus: status,
    changedBy,
    changedAt: FieldValue.serverTimestamp(),
  })
  await batch.commit()

  return (await ref.get()).data()
}

export async function convertLead(id, convertedBy) {
  const ref  = db.collection('leads').doc(id)
  const snap = await ref.get()
  if (!snap.exists) throw new AppError(404, 'NOT_FOUND', 'Lead not found')

  const lead = snap.data()
  if (lead.status !== 'won') throw new AppError(400, 'INVALID_STATUS', 'Lead must be won before conversion')
  if (lead.convertedClientId) throw new AppError(409, 'ALREADY_CONVERTED', 'Lead already converted')

  const clientRef = db.collection('clients').doc()
  const clientDoc = {
    id: clientRef.id,
    companyName:   lead.companyName,
    contactPerson: lead.contactPerson,
    email:         lead.email,
    phone:         lead.phone ?? null,
    projectIds:    [],
    leadId:        id,
    convertedBy,
    createdAt:     FieldValue.serverTimestamp(),
    updatedAt:     FieldValue.serverTimestamp(),
  }

  const batch = db.batch()
  batch.set(clientRef, clientDoc)
  batch.update(ref, { convertedClientId: clientRef.id, updatedAt: FieldValue.serverTimestamp() })
  await batch.commit()

  return clientDoc
}
