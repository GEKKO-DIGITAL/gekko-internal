import { describe, it, expect, vi } from 'vitest'

vi.mock('../../../config/firebase.js', () => ({
  db: { collection: vi.fn() },
  FieldValue: { serverTimestamp: vi.fn(() => '__ts__'), increment: vi.fn((n) => `__inc_${n}__`) },
}))

describe('githubService', () => {
  it('placeholder — implement with mock Firestore', () => {
    expect(true).toBe(true)
  })
})
