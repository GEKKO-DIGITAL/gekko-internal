import { db, FieldValue } from '../config/firebase.js'

/**
 * Returns a new auto-ID document reference for the given collection.
 * @param {string} collection
 */
export function newDoc(collection) {
  return db.collection(collection).doc()
}

/**
 * Builds a standard document object with timestamps.
 * @param {object} data
 * @param {string} id
 * @param {string} createdBy
 */
export function buildDoc(data, id, createdBy) {
  return {
    ...data,
    id,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }
}

export { db, FieldValue }
