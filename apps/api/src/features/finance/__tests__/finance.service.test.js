import { describe, it, expect, vi } from 'vitest'

vi.mock('../../../config/firebase.js', () => ({
  db: { collection: vi.fn(), runTransaction: vi.fn() },
  FieldValue: { serverTimestamp: vi.fn(() => '__ts__') },
}))

describe('financeService', () => {
  it('placeholder — implement with mock Firestore', () => {
    expect(true).toBe(true)
  })
})
