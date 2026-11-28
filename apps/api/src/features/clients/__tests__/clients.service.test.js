import { describe, it, expect, vi } from 'vitest'

vi.mock('../../../config/firebase.js', () => ({
  db: { collection: vi.fn() },
  storage: { bucket: vi.fn() },
  FieldValue: { serverTimestamp: vi.fn(() => '__ts__') },
}))

describe('clientsService', () => {
  it('placeholder — implement with mock Firestore', () => {
    expect(true).toBe(true)
  })
})
