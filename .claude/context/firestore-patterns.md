# Firestore Patterns — Claude Context for gekko-internal

## Always use FieldValue.serverTimestamp() for createdAt and updatedAt.

## Use FieldValue.increment(1) for counters — never read-modify-write.

## Use Firestore batch for multi-doc atomic writes.

## Use Firestore transaction for reads that inform writes (e.g. invoice number counter).

## Document creation pattern:

```js
const ref = db.collection('collection').doc() // auto-ID
const data = { ...input, id: ref.id, createdAt: FieldValue.serverTimestamp() }
await ref.set(data)
```

## Batch write pattern (lead conversion):

```js
const batch = db.batch()
batch.set(db.collection('clients').doc(), clientData)
batch.update(db.collection('leads').doc(leadId), {
  convertedClientId,
  updatedAt: FieldValue.serverTimestamp(),
})
await batch.commit()
```

## Transaction pattern (invoice number):

```js
const result = await db.runTransaction(async (t) => {
  const counterRef = db.collection('counters').doc('invoices')
  const counter = await t.get(counterRef)
  const next = (counter.data()?.count ?? 0) + 1
  t.set(counterRef, { count: next }, { merge: true })
  return next
})
```

## Denormalization rule:

- Duplicate data that is read together frequently (e.g. clientName on project, memberSnapshots on project).
- When source changes, update all denormalized copies in the same batch.
