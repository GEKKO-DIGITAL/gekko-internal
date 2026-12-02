import { describe, it, expect, vi } from 'vitest'

vi.mock('../../../config/firebase.js', () => ({
  db: { collection: vi.fn() },
  FieldValue: {
    serverTimestamp: vi.fn(() => '__ts__'),
    increment: vi.fn((n) => `__inc_${n}__`),
  },
}))

import { applyLeave } from '../employees.service.js'

describe('employeesService', () => {
  it('rejects leave with start date < 3 days from now', async () => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    await expect(
      applyLeave(
        'uid1',
        {
          startDate: yesterday.toISOString(),
          endDate: yesterday.toISOString(),
          reason: 'Test reason here',
        },
        'uid1'
      )
    ).rejects.toMatchObject({ code: 'INVALID_DATE' })
  })
})
