import { describe, it, expect, vi, beforeEach } from 'vitest'
import { EmployeeUpdateSchema } from '@gekko/schemas'

const {
  mockBatchSet,
  mockBatchUpdate,
  mockBatchCommit,
  mockUpsertAutoEvent,
  mockDeleteAutoEvent,
  mockCreateNotification,
} = vi.hoisted(() => {
  process.env.SUPERUSER_UID = 'superuser-uid'
  return {
    mockBatchSet: vi.fn(),
    mockBatchUpdate: vi.fn(),
    mockBatchCommit: vi.fn().mockResolvedValue(undefined),
    mockUpsertAutoEvent: vi.fn().mockResolvedValue({ id: 'cal-1' }),
    mockDeleteAutoEvent: vi.fn().mockResolvedValue(undefined),
    mockCreateNotification: vi.fn().mockResolvedValue({ id: 'notif-1' }),
  }
})

vi.mock('../../../config/firebase.js', () => ({
  db: {
    collection: vi.fn(),
    batch: vi.fn(() => ({
      set: mockBatchSet,
      update: mockBatchUpdate,
      commit: mockBatchCommit,
    })),
  },
  FieldValue: {
    serverTimestamp: vi.fn(() => '__ts__'),
    increment: vi.fn((n) => `__inc_${n}__`),
  },
}))

vi.mock('../../calendar/calendar.service.js', () => ({
  upsertAutoEvent: mockUpsertAutoEvent,
  deleteAutoEvent: mockDeleteAutoEvent,
}))

vi.mock('../../notifications/notifications.service.js', () => ({
  create: mockCreateNotification,
}))

import { FEATURES } from '@gekko/constants'
import { db } from '../../../config/firebase.js'
import {
  createEmployee,
  approveEmployee,
  updateEmployee,
  deactivateEmployee,
  reactivateEmployee,
  toggleOnboardingItem,
  applyLeave,
  approveLeave,
  cancelLeave,
} from '../employees.service.js'

function futureDateStr(daysAhead) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + daysAhead)
  return d.toISOString().slice(0, 10)
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('EmployeeUpdateSchema', () => {
  it('does not inject empty default skills array on partial updates', () => {
    const parsed = EmployeeUpdateSchema.parse({ fullName: 'Renamed Employee' })
    expect(parsed).toEqual({ fullName: 'Renamed Employee' })
    expect(parsed.skills).toBeUndefined()
  })
})

describe('employeesService', () => {
  it('createEmployee creates pending profile + onboarding checklist and notifies approvers', async () => {
    const checklistRef = { id: 'checklist' }
    const empRef = {
      id: 'emp-new',
      collection: vi.fn(() => ({
        doc: vi.fn(() => checklistRef),
      })),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees') {
        return {
          doc: vi.fn(() => empRef),
          where: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              docs: [
                {
                  id: 'approver-1',
                  data: () => ({
                    uid: 'approver-1',
                    status: 'active',
                    features: [FEATURES.EMPLOYEES_APPROVE],
                  }),
                },
                {
                  id: 'creator-1',
                  data: () => ({
                    uid: 'creator-1',
                    status: 'active',
                    features: [FEATURES.EMPLOYEES_APPROVE],
                  }),
                },
              ],
            }),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const created = await createEmployee(
      {
        fullName: 'Nadia Rahman',
        designation: 'Product Designer',
        department: 'Design',
        email: 'nadia@gekko.digital',
        salary: 4200,
        skills: ['Figma'],
      },
      'creator-1'
    )

    expect(created.uid).toBe('emp-new')
    expect(created.status).toBe('pending')
    expect(mockBatchSet).toHaveBeenCalledTimes(2)
    expect(mockBatchSet).toHaveBeenCalledWith(
      checklistRef,
      expect.objectContaining({
        items: expect.arrayContaining([
          expect.objectContaining({ id: 'photo', completed: false }),
          expect.objectContaining({ id: 'github', completed: false }),
        ]),
      })
    )
    expect(mockBatchCommit).toHaveBeenCalledTimes(1)
    // Approvers should include superuser-uid and approver-1, excluding creator-1
    expect(mockCreateNotification).toHaveBeenCalledWith(
      'approver-1',
      'profile_pending',
      expect.any(String),
      expect.stringContaining('Nadia Rahman'),
      'emp-new'
    )
    expect(mockCreateNotification).toHaveBeenCalledWith(
      'superuser-uid',
      'profile_pending',
      expect.any(String),
      expect.stringContaining('Nadia Rahman'),
      'emp-new'
    )
  })

  it('approveEmployee blocks self-approval, rejects duplicate approver, and activates on 3rd approval', async () => {
    await expect(approveEmployee('u1', 'u1')).rejects.toMatchObject({
      statusCode: 403,
      code: 'SELF_APPROVAL_NOT_ALLOWED',
    })

    let stored = {
      uid: 'u1',
      fullName: 'Nadia Rahman',
      status: 'pending',
      approvals: [],
      approvalLog: [],
      createdBy: 'creator-1',
    }

    const empRef = {
      get: vi.fn().mockImplementation(async () => ({
        exists: true,
        id: 'u1',
        data: () => ({ ...stored }),
      })),
      update: vi.fn().mockImplementation(async (patch) => {
        stored = { ...stored, ...patch }
      }),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees') return { doc: vi.fn(() => empRef) }
      return { doc: vi.fn() }
    })

    const r1 = await approveEmployee('u1', 'a1')
    expect(r1.status).toBe('pending')
    expect(r1.approvals).toEqual(['a1'])

    await expect(approveEmployee('u1', 'a1')).rejects.toMatchObject({
      statusCode: 409,
      code: 'ALREADY_APPROVED',
    })

    const r2 = await approveEmployee('u1', 'a2')
    expect(r2.status).toBe('pending')
    expect(r2.approvals).toEqual(['a1', 'a2'])
    expect(mockCreateNotification).not.toHaveBeenCalled()

    const r3 = await approveEmployee('u1', 'a3')
    expect(r3.status).toBe('active')
    expect(r3.approvals).toEqual(['a1', 'a2', 'a3'])
    expect(mockCreateNotification).toHaveBeenCalledWith(
      'u1',
      'profile_approved',
      expect.any(String),
      expect.stringContaining('Nadia Rahman'),
      'u1'
    )
    expect(mockCreateNotification).toHaveBeenCalledWith(
      'creator-1',
      'profile_approved',
      expect.any(String),
      expect.stringContaining('Nadia Rahman'),
      'u1'
    )
  })

  it('rejects leave with start date < 3 days from now or endDate < startDate', async () => {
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

    await expect(
      applyLeave(
        'uid1',
        {
          startDate: futureDateStr(6),
          endDate: futureDateStr(4),
          reason: 'Invalid reversed date range',
        },
        'uid1'
      )
    ).rejects.toMatchObject({ code: 'INVALID_DATE' })
  })

  it('applyLeave persists pending leave request and notifies approvers', async () => {
    const mockSet = vi.fn().mockResolvedValue(undefined)
    const leaveRef = { id: 'leave-1', set: mockSet }
    const empDocRef = {
      get: vi.fn().mockResolvedValue({
        exists: true,
        id: 'u1',
        data: () => ({ uid: 'u1', fullName: 'Tariq Hasan', status: 'active' }),
      }),
      collection: vi.fn(() => ({
        doc: vi.fn(() => leaveRef),
      })),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees') {
        return {
          doc: vi.fn(() => empDocRef),
          where: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              docs: [
                {
                  id: 'mgr-1',
                  data: () => ({
                    uid: 'mgr-1',
                    status: 'active',
                    features: [FEATURES.EMPLOYEES_APPROVE],
                  }),
                },
              ],
            }),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const startDate = futureDateStr(5)
    const endDate = futureDateStr(7)
    const created = await applyLeave(
      'u1',
      { startDate, endDate, reason: 'Family trip out of town' },
      'u1'
    )

    expect(created.id).toBe('leave-1')
    expect(created.status).toBe('pending')
    expect(mockSet).toHaveBeenCalledTimes(1)
    expect(mockCreateNotification).toHaveBeenCalledWith(
      'mgr-1',
      'leave_request',
      expect.any(String),
      expect.stringContaining('Tariq Hasan'),
      'u1'
    )
  })

  it('approveLeave blocks self-approval and on 3rd approval syncs Calendar and notifies employee', async () => {
    await expect(approveLeave('u1', 'leave-1', 'u1')).rejects.toMatchObject({
      statusCode: 403,
      code: 'SELF_APPROVAL_NOT_ALLOWED',
    })

    const startDate = futureDateStr(5)
    const endDate = futureDateStr(7)
    let storedLeave = {
      id: 'leave-1',
      startDate,
      endDate,
      reason: 'Annual vacation',
      status: 'pending',
      approvals: ['a1', 'a2'],
      approvalLog: [],
    }

    const leaveRef = {
      get: vi.fn().mockImplementation(async () => ({
        exists: true,
        data: () => ({ ...storedLeave }),
      })),
      update: vi.fn().mockImplementation(async (patch) => {
        storedLeave = { ...storedLeave, ...patch }
      }),
    }

    const empRef = {
      get: vi.fn().mockResolvedValue({
        exists: true,
        data: () => ({ uid: 'u1', fullName: 'Tariq Hasan' }),
      }),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees/u1/leaveRequests') {
        return { doc: vi.fn(() => leaveRef) }
      }
      if (name === 'employees') {
        return { doc: vi.fn(() => empRef) }
      }
      return { doc: vi.fn() }
    })

    const approved = await approveLeave('u1', 'leave-1', 'a3')
    expect(approved.status).toBe('approved')
    expect(approved.approvals).toEqual(['a1', 'a2', 'a3'])
    expect(mockUpsertAutoEvent).toHaveBeenCalledWith(
      'leave_approved',
      'leave-1',
      'leave',
      startDate,
      'Leave: Tariq Hasan',
      endDate
    )
    expect(mockCreateNotification).toHaveBeenCalledWith(
      'u1',
      'leave_approved',
      expect.any(String),
      expect.stringContaining(startDate),
      'u1'
    )
  })

  it('cancelLeave removes auto calendar event when cancelling an approved leave', async () => {
    let storedLeave = {
      id: 'leave-9',
      startDate: futureDateStr(5),
      endDate: futureDateStr(6),
      status: 'approved',
    }

    const leaveRef = {
      get: vi.fn().mockImplementation(async () => ({
        exists: true,
        data: () => ({ ...storedLeave }),
      })),
      update: vi.fn().mockImplementation(async (patch) => {
        storedLeave = { ...storedLeave, ...patch }
      }),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees/u1/leaveRequests') {
        return { doc: vi.fn(() => leaveRef) }
      }
      return { doc: vi.fn() }
    })

    const result = await cancelLeave('u1', 'leave-9', 'u1', false)
    expect(result.status).toBe('cancelled')
    expect(mockDeleteAutoEvent).toHaveBeenCalledWith('leave_approved', 'leave-9')
  })

  it('updateEmployee syncs denormalized memberSnapshots on all projects when fullName or photoUrl changes', async () => {
    const empRef = {
      get: vi
        .fn()
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({
            uid: 'u1',
            fullName: 'Old Name',
            photoUrl: 'https://old.png',
          }),
        })
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({
            uid: 'u1',
            fullName: 'New Name',
            photoUrl: 'https://new.png',
          }),
        }),
    }
    const projectRef = { id: 'proj-1' }
    const projectDoc = {
      ref: projectRef,
      data: () => ({
        memberIds: ['u1', 'u2'],
        memberSnapshots: [
          { uid: 'u1', name: 'Old Name', photoUrl: 'https://old.png' },
          { uid: 'u2', name: 'Teammate', photoUrl: null },
        ],
      }),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees') return { doc: vi.fn(() => empRef) }
      if (name === 'projects') {
        return {
          where: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({ docs: [projectDoc] }),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const updated = await updateEmployee(
      'u1',
      { fullName: 'New Name', photoUrl: 'https://new.png' },
      'admin-uid'
    )

    expect(updated.fullName).toBe('New Name')
    expect(mockBatchUpdate).toHaveBeenCalledWith(
      projectRef,
      expect.objectContaining({
        memberSnapshots: [
          { uid: 'u1', name: 'New Name', photoUrl: 'https://new.png' },
          { uid: 'u2', name: 'Teammate', photoUrl: null },
        ],
      })
    )
    expect(mockBatchCommit).toHaveBeenCalledTimes(1)
  })

  it('deactivateEmployee blocks superuser deactivation and removes regular employee from active projects', async () => {
    await expect(deactivateEmployee('superuser-uid', 'admin-uid')).rejects.toMatchObject({
      statusCode: 403,
      code: 'FORBIDDEN',
    })

    const empRef = {
      get: vi
        .fn()
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({ uid: 'u1', status: 'active' }),
        })
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({ uid: 'u1', status: 'deactivated' }),
        }),
    }
    const projectRef = { id: 'proj-1' }
    const projectDoc = {
      ref: projectRef,
      data: () => ({
        memberIds: ['u1', 'u2'],
        memberSnapshots: [
          { uid: 'u1', name: 'Alice', photoUrl: null },
          { uid: 'u2', name: 'Bob', photoUrl: null },
        ],
      }),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees') return { doc: vi.fn(() => empRef) }
      if (name === 'projects') {
        return {
          where: vi.fn(() => ({
            where: vi.fn(() => ({
              get: vi.fn().mockResolvedValue({ docs: [projectDoc] }),
            })),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const result = await deactivateEmployee('u1', 'admin-uid')

    expect(result.status).toBe('deactivated')
    expect(mockBatchUpdate).toHaveBeenCalledWith(
      projectRef,
      expect.objectContaining({
        memberIds: ['u2'],
        memberSnapshots: [{ uid: 'u2', name: 'Bob', photoUrl: null }],
      })
    )
    expect(mockBatchCommit).toHaveBeenCalledTimes(1)
  })

  it('reactivateEmployee restores a deactivated employee back to active', async () => {
    let stored = { uid: 'u1', fullName: 'Alice', status: 'deactivated' }
    const empRef = {
      get: vi.fn().mockImplementation(async () => ({
        exists: true,
        data: () => ({ ...stored }),
      })),
      update: vi.fn().mockImplementation(async (patch) => {
        stored = { ...stored, ...patch }
      }),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees') return { doc: vi.fn(() => empRef) }
      return { doc: vi.fn() }
    })

    const result = await reactivateEmployee('u1', 'admin-uid')
    expect(result.status).toBe('active')
    expect(empRef.update).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'active',
        reactivatedBy: 'admin-uid',
      })
    )
  })

  it('toggleOnboardingItem updates item completion and actor metadata', async () => {
    const checklistSet = vi.fn().mockResolvedValue(undefined)
    const checklistRef = {
      get: vi.fn().mockResolvedValue({
        exists: true,
        data: () => ({
          items: [
            {
              id: 'photo',
              label: 'Profile photo uploaded',
              completed: false,
              completedBy: null,
              completedAt: null,
            },
          ],
        }),
      }),
      set: checklistSet,
    }
    const empRef = {
      get: vi.fn().mockResolvedValue({ exists: true, data: () => ({ uid: 'u1' }) }),
      collection: vi.fn(() => ({
        doc: vi.fn(() => checklistRef),
      })),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees') return { doc: vi.fn(() => empRef) }
      return { doc: vi.fn() }
    })

    const result = await toggleOnboardingItem('u1', { itemId: 'photo', completed: true }, 'admin-1')

    expect(result.items[0].completed).toBe(true)
    expect(result.items[0].completedBy).toBe('admin-1')
    expect(result.items[0].completedAt).toBeTruthy()
    expect(checklistSet).toHaveBeenCalledTimes(1)
  })
})
