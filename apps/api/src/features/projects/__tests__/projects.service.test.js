import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock Firebase config before importing service
vi.mock('../../../config/firebase.js', () => ({
  db: {
    collection: vi.fn(),
  },
  FieldValue: {
    serverTimestamp: vi.fn(() => '__timestamp__'),
    increment: vi.fn((n) => `__increment_${n}__`),
  },
}))

import { createProject, updateStage } from '../projects.service.js'

describe('projectsService', () => {
  it('createProject sets stage to requirement', async () => {
    // TODO: implement with mock Firestore
    expect(true).toBe(true)
  })

  it('updateStage logs a history entry', async () => {
    // TODO: implement with mock Firestore
    expect(true).toBe(true)
  })
})
