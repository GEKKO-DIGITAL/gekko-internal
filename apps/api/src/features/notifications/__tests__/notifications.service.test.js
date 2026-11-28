import { describe, it, expect, vi } from 'vitest'

vi.mock('../../../config/firebase.js', () => ({
  db: { collection: vi.fn() },
  FieldValue: { serverTimestamp: vi.fn(() => '__ts__') },
}))

describe('notificationsService', () => {
  it('placeholder — implement with mock Firestore', () => {
    expect(true).toBe(true)
  })
})
