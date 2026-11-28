import { vi } from 'vitest'

// Global mock for Firebase config — prevents real SDK init during tests
vi.mock('./config/firebase.js', () => ({
  db: { collection: vi.fn() },
  adminAuth: { verifyIdToken: vi.fn() },
  storage: { bucket: vi.fn() },
  FieldValue: {
    serverTimestamp: vi.fn(() => '__ts__'),
    increment: vi.fn((n) => `__inc_${n}__`),
  },
}))
