# API Patterns — Claude Context for gekko-internal

## Handler shape (always follow this):

```js
router.post('/', authMiddleware, authorize(FEATURES.KEY), async (req, res, next) => {
  try {
    const body = SomeSchema.parse(req.body)
    const data = await service.someFunction(body, req.user.uid)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
})
```

## Service shape (all Firestore logic here):

```js
export async function createSomething(data, createdBy) {
  const ref = db.collection('collection').doc()
  const doc = {
    ...data,
    id: ref.id,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }
  await ref.set(doc)
  return doc
}
```

## Rules:

1. authMiddleware always before authorize.
2. authorize(FEATURES.KEY) on every route.
3. Zod .parse() on every req.body before use.
4. AppError(statusCode, 'ERROR_CODE', 'message') for all errors.
5. Services own Firestore. Routers own HTTP.
6. Response: { success: true, data } or { success: false, error: { code, message } }.
