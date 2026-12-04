import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FEATURES } from '@gekko/constants'
import { ProjectUpdateSchema } from '@gekko/schemas'

const {
  mockBatchUpdate,
  mockBatchSet,
  mockBatchCommit,
  mockCalendarUpsert,
  mockCalendarDelete,
  mockClientLink,
  mockClientUnlink,
  mockNotifyCreate,
  mockTrelloGet,
  mockStorageSave,
  mockStorageDelete,
  mockStorageGetSignedUrl,
} = vi.hoisted(() => ({
  mockBatchUpdate: vi.fn(),
  mockBatchSet: vi.fn(),
  mockBatchCommit: vi.fn().mockResolvedValue(undefined),
  mockCalendarUpsert: vi.fn().mockResolvedValue({}),
  mockCalendarDelete: vi.fn().mockResolvedValue(undefined),
  mockClientLink: vi.fn().mockResolvedValue(undefined),
  mockClientUnlink: vi.fn().mockResolvedValue(undefined),
  mockNotifyCreate: vi.fn().mockResolvedValue({}),
  mockTrelloGet: vi.fn(),
  mockStorageSave: vi.fn().mockResolvedValue(undefined),
  mockStorageDelete: vi.fn().mockResolvedValue(undefined),
  mockStorageGetSignedUrl: vi.fn().mockResolvedValue(['https://signed.example.com/file']),
}))

vi.mock('../../../config/firebase.js', () => ({
  db: {
    collection: vi.fn(),
    batch: vi.fn(() => ({
      update: mockBatchUpdate,
      set: mockBatchSet,
      commit: mockBatchCommit,
    })),
  },
  storage: {
    bucket: vi.fn(() => ({
      file: vi.fn(() => ({
        save: mockStorageSave,
        delete: mockStorageDelete,
        getSignedUrl: mockStorageGetSignedUrl,
      })),
    })),
  },
  FieldValue: {
    serverTimestamp: vi.fn(() => '__ts__'),
    increment: vi.fn((n) => `__inc_${n}__`),
    arrayUnion: vi.fn((v) => ({ __union: v })),
    arrayRemove: vi.fn((v) => ({ __remove: v })),
  },
}))

vi.mock('../../calendar/calendar.service.js', () => ({
  upsertAutoEvent: mockCalendarUpsert,
  deleteAutoEvent: mockCalendarDelete,
}))

vi.mock('../../clients/clients.service.js', () => ({
  linkProject: mockClientLink,
  unlinkProject: mockClientUnlink,
}))

vi.mock('../../notifications/notifications.service.js', () => ({
  create: mockNotifyCreate,
}))

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({ get: mockTrelloGet })),
  },
}))

import { db } from '../../../config/firebase.js'
import { env } from '../../../config/env.js'
import {
  createProject,
  updateProject,
  updateStage,
  updateStatus,
  getHistory,
  listProjects,
  getProject,
} from '../projects.service.js'
import { createComment, updateComment, deleteComment } from '../project-comments.service.js'
import {
  validateAttachmentFile,
  uploadAttachment,
  getAttachmentDownloadUrl,
  deleteAttachment,
  MAX_ATTACHMENT_BYTES,
} from '../project-attachments.service.js'
import {
  createChecklistItem,
  updateChecklistItem,
  deleteChecklistItem,
} from '../project-checklist.service.js'
import { syncBoard } from '../../trello/trello.service.js'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ProjectUpdateSchema', () => {
  it('does not inject empty default arrays on partial updates', () => {
    const parsed = ProjectUpdateSchema.parse({ name: 'Renamed' })
    expect(parsed).toEqual({ name: 'Renamed' })
    expect(parsed.memberIds).toBeUndefined()
    expect(parsed.techStack).toBeUndefined()
    expect(parsed.githubRepoIds).toBeUndefined()
  })
})

describe('projectsService', () => {
  it('createProject sets sdlcStage & status, denormalizes client & members, links client, and syncs deadline', async () => {
    const projectSet = vi.fn().mockResolvedValue(undefined)
    const projectDocRef = { id: 'proj-1', set: projectSet }

    db.collection.mockImplementation((name) => {
      if (name === 'clients') {
        return {
          doc: vi.fn((id) => ({
            get: vi.fn().mockResolvedValue({
              exists: id === 'client-1',
              data: () => ({ id: 'client-1', companyName: 'Acme Corp' }),
            }),
          })),
        }
      }
      if (name === 'employees') {
        return {
          doc: vi.fn((uid) => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              id: uid,
              data: () => ({
                uid,
                fullName: `Emp ${uid}`,
                photoUrl: `https://img/${uid}.png`,
              }),
            }),
          })),
        }
      }
      if (name === 'projects') {
        return { doc: vi.fn(() => projectDocRef) }
      }
      return { doc: vi.fn() }
    })

    const created = await createProject(
      {
        name: 'Portal Redesign',
        description: 'Rebuild internal portal',
        clientId: 'client-1',
        memberIds: ['u1', 'u2'],
        techStack: ['Next.js', 'Firestore'],
        budget: 150000,
        deadline: '2026-12-31',
        status: 'planned',
        trelloBoardId: 'board-123',
      },
      'creator-uid'
    )

    expect(created.sdlcStage).toBe('requirement')
    expect(created.status).toBe('planned')
    expect(created.clientName).toBe('Acme Corp')
    expect(created.memberSnapshots).toEqual([
      { uid: 'u1', name: 'Emp u1', photoUrl: 'https://img/u1.png' },
      { uid: 'u2', name: 'Emp u2', photoUrl: 'https://img/u2.png' },
    ])
    expect(projectSet).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'proj-1',
        sdlcStage: 'requirement',
        status: 'planned',
      })
    )
    expect(mockClientLink).toHaveBeenCalledWith('client-1', 'proj-1')
    expect(mockCalendarUpsert).toHaveBeenCalledWith(
      'project_deadline',
      'proj-1',
      'project',
      '2026-12-31',
      'Deadline: Portal Redesign'
    )
  })

  it('updateProject syncs updated deadline to calendar and updates client links on client change', async () => {
    const existingProject = {
      id: 'proj-1',
      name: 'Portal Redesign',
      description: 'Desc',
      clientId: 'client-old',
      clientName: 'Old Client',
      memberIds: ['u1'],
      memberSnapshots: [{ uid: 'u1', name: 'Alice', photoUrl: null }],
      sdlcStage: 'design',
      status: 'active',
      deadline: '2026-12-01',
    }
    const projectUpdate = vi.fn().mockResolvedValue(undefined)
    const projectGet = vi
      .fn()
      .mockResolvedValueOnce({ exists: true, data: () => existingProject })
      .mockResolvedValueOnce({
        exists: true,
        data: () => ({
          ...existingProject,
          clientId: 'client-new',
          clientName: 'New Client',
          deadline: '2027-01-15',
        }),
      })

    db.collection.mockImplementation((name) => {
      if (name === 'projects') {
        return {
          doc: vi.fn(() => ({ get: projectGet, update: projectUpdate })),
        }
      }
      if (name === 'clients') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              data: () => ({ id: 'client-new', companyName: 'New Client' }),
            }),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const updated = await updateProject(
      'proj-1',
      { clientId: 'client-new', deadline: '2027-01-15', unknownField: 'ignored' },
      'editor-uid'
    )

    expect(updated.clientName).toBe('New Client')
    expect(projectUpdate).toHaveBeenCalledWith(
      expect.not.objectContaining({ unknownField: 'ignored' })
    )
    expect(mockClientUnlink).toHaveBeenCalledWith('client-old', 'proj-1')
    expect(mockClientLink).toHaveBeenCalledWith('client-new', 'proj-1')
    expect(mockCalendarUpsert).toHaveBeenCalledWith(
      'project_deadline',
      'proj-1',
      'project',
      '2027-01-15',
      'Deadline: Portal Redesign'
    )
  })

  it('updateStage updates exact sdlcStage without overwriting status, logs stage_changed history, and notifies members', async () => {
    const existing = {
      id: 'proj-1',
      name: 'Portal Redesign',
      sdlcStage: 'requirement',
      status: 'on_hold',
      memberIds: ['actor-uid', 'dev-1', 'dev-2'],
    }
    const historyDocRef = { id: 'hist-1' }
    const projectRef = {
      get: vi
        .fn()
        .mockResolvedValueOnce({ exists: true, data: () => existing })
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({ ...existing, sdlcStage: 'development' }),
        }),
      collection: vi.fn(() => ({ doc: vi.fn(() => historyDocRef) })),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'projects') return { doc: vi.fn(() => projectRef) }
      if (name === 'employees') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              id: 'actor-uid',
              data: () => ({ uid: 'actor-uid', fullName: 'Lead Dev' }),
            }),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const updated = await updateStage(
      'proj-1',
      { sdlcStage: 'development', note: 'Specs approved' },
      'actor-uid'
    )

    expect(updated.sdlcStage).toBe('development')
    expect(updated.status).toBe('on_hold')
    expect(mockBatchUpdate).toHaveBeenCalledWith(
      projectRef,
      expect.objectContaining({
        sdlcStage: 'development',
        updatedBy: 'actor-uid',
      })
    )
    expect(mockBatchSet).toHaveBeenCalledWith(
      historyDocRef,
      expect.objectContaining({
        id: 'hist-1',
        eventType: 'stage_changed',
        fromValue: 'requirement',
        toValue: 'development',
        changedBy: 'actor-uid',
        changedByName: 'Lead Dev',
        note: 'Specs approved',
      })
    )
    expect(mockBatchCommit).toHaveBeenCalledTimes(1)
    expect(mockNotifyCreate).toHaveBeenCalledTimes(2)
  })

  it('updateStage and updateStatus no-op without writing history or notifying when value is unchanged', async () => {
    const existing = {
      id: 'proj-1',
      name: 'Portal Redesign',
      sdlcStage: 'development',
      status: 'active',
      memberIds: ['actor-uid', 'dev-1'],
    }
    const projectRef = {
      get: vi.fn().mockResolvedValue({ exists: true, data: () => existing }),
      collection: vi.fn(),
    }

    db.collection.mockReturnValue({ doc: vi.fn(() => projectRef) })

    const sameStage = await updateStage('proj-1', { sdlcStage: 'development' }, 'actor-uid')
    expect(sameStage.sdlcStage).toBe('development')

    const sameStatus = await updateStatus('proj-1', { status: 'active' }, 'actor-uid')
    expect(sameStatus.status).toBe('active')

    expect(mockBatchCommit).not.toHaveBeenCalled()
    expect(mockNotifyCreate).not.toHaveBeenCalled()
  })

  it('updateStatus changes status independently of sdlcStage, logs status_changed history, and uses project_status_changed notification type', async () => {
    const existing = {
      id: 'proj-1',
      name: 'Portal Redesign',
      sdlcStage: 'development',
      status: 'active',
      memberIds: ['actor-uid', 'dev-1'],
    }
    const historyDocRef = { id: 'hist-status-1' }
    const projectRef = {
      get: vi
        .fn()
        .mockResolvedValueOnce({ exists: true, data: () => existing })
        .mockResolvedValueOnce({
          exists: true,
          data: () => ({ ...existing, status: 'on_hold' }),
        }),
      collection: vi.fn(() => ({ doc: vi.fn(() => historyDocRef) })),
    }

    db.collection.mockImplementation((name) => {
      if (name === 'projects') return { doc: vi.fn(() => projectRef) }
      if (name === 'employees') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              id: 'actor-uid',
              data: () => ({ uid: 'actor-uid', fullName: 'Project Owner' }),
            }),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const updated = await updateStatus(
      'proj-1',
      { status: 'on_hold', note: 'Waiting on client feedback' },
      'actor-uid'
    )

    expect(updated.status).toBe('on_hold')
    expect(updated.sdlcStage).toBe('development')
    expect(mockBatchSet).toHaveBeenCalledWith(
      historyDocRef,
      expect.objectContaining({
        eventType: 'status_changed',
        fromValue: 'active',
        toValue: 'on_hold',
        changedBy: 'actor-uid',
        changedByName: 'Project Owner',
      })
    )
    expect(mockNotifyCreate).toHaveBeenCalledWith(
      'dev-1',
      'project_status_changed',
      'Project status changed to on_hold',
      expect.stringContaining('on_hold'),
      'proj-1'
    )
  })

  it('getHistory normalizes legacy v2.0 and new v2.1 history documents', async () => {
    const histDocs = [
      {
        id: 'h2',
        data: () => ({
          id: 'h2',
          eventType: 'status_changed',
          fromValue: 'active',
          toValue: 'on_hold',
          changedBy: 'u1',
          changedByName: 'Alice',
        }),
      },
      {
        id: 'h1',
        data: () => ({
          id: 'h1',
          fromStage: 'requirement',
          toStage: 'design',
          changedBy: 'u2',
        }),
      },
    ]

    db.collection.mockReturnValue({
      doc: vi.fn(() => ({
        get: vi.fn().mockResolvedValue({ exists: true }),
        collection: vi.fn(() => ({
          orderBy: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({ docs: histDocs }),
          })),
        })),
      })),
    })

    const history = await getHistory('proj-1')
    expect(history).toHaveLength(2)
    expect(history[0]).toMatchObject({
      eventType: 'status_changed',
      fromValue: 'active',
      toValue: 'on_hold',
    })
    expect(history[1]).toMatchObject({
      eventType: 'stage_changed',
      fromValue: 'requirement',
      toValue: 'design',
      changedByName: 'u2',
    })
  })

  it('listProjects returns normalized projects and pushes filters into Firestore where() clauses', async () => {
    const allDocs = [
      {
        data: () => ({
          id: 'p1',
          name: 'Alpha',
          stage: 'design',
          status: 'active',
          memberIds: ['u1'],
          createdAt: '2026-12-01T00:00:00Z',
        }),
      },
      {
        data: () => ({
          id: 'p2',
          name: 'Beta',
          sdlcStage: 'testing',
          status: 'on_hold',
          memberIds: ['u2'],
          createdAt: '2026-12-02T00:00:00Z',
        }),
      },
    ]

    const whereSpy = vi.fn()
    const filteredQuery = {
      where: (...args) => {
        whereSpy(...args)
        return filteredQuery
      },
      get: vi.fn().mockResolvedValue({ docs: [allDocs[0]] }),
    }

    db.collection.mockReturnValue({
      where: (...args) => {
        whereSpy(...args)
        return filteredQuery
      },
      orderBy: vi.fn(() => ({ get: vi.fn().mockResolvedValue({ docs: allDocs }) })),
    })

    const all = await listProjects()
    expect(all).toHaveLength(2)
    expect(all[0].sdlcStage).toBe('design')

    const filtered = await listProjects({ status: 'active', memberId: 'u1' })
    expect(whereSpy).toHaveBeenCalledWith('status', '==', 'active')
    expect(whereSpy).toHaveBeenCalledWith('memberIds', 'array-contains', 'u1')
    expect(filtered).toHaveLength(1)
    expect(filtered[0].id).toBe('p1')
  })

  it('getProject throws 404 when project does not exist', async () => {
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({ get: vi.fn().mockResolvedValue({ exists: false }) })),
    })

    await expect(getProject('missing-id')).rejects.toMatchObject({
      statusCode: 404,
      code: 'NOT_FOUND',
    })
  })
})

describe('projectCommentsService', () => {
  it('creates a comment with server-verified attachments, rejects foreign attachments, and allows author or superuser delete', async () => {
    const commentSet = vi.fn().mockResolvedValue(undefined)
    const commentUpdate = vi.fn().mockResolvedValue(undefined)
    const commentDelete = vi.fn().mockResolvedValue(undefined)

    db.collection.mockImplementation((name) => {
      if (name === 'employees') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              id: 'author-1',
              data: () => ({
                uid: 'author-1',
                fullName: 'Alice Dev',
                photoUrl: 'https://img/a.png',
              }),
            }),
          })),
        }
      }
      if (name === 'projects') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({ exists: true }),
            collection: vi.fn((subName) => {
              if (subName === 'attachments') {
                return {
                  doc: vi.fn((aid) => ({
                    get: vi.fn().mockResolvedValue(
                      aid === 'att-valid'
                        ? {
                            exists: true,
                            id: 'att-valid',
                            data: () => ({
                              id: 'att-valid',
                              originalName: 'spec.pdf',
                              contentType: 'application/pdf',
                              sizeBytes: 1024,
                            }),
                          }
                        : { exists: false }
                    ),
                  })),
                }
              }
              return {
                doc: vi.fn((cid) => ({
                  id: cid ?? 'c-1',
                  set: commentSet,
                  update: commentUpdate,
                  delete: commentDelete,
                  get: vi.fn().mockResolvedValue({
                    exists: true,
                    data: () => ({
                      id: 'c-1',
                      body: 'Initial note',
                      authorUid: 'author-1',
                      authorName: 'Alice Dev',
                    }),
                  }),
                })),
              }
            }),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    // Valid attachmentId resolved from Firestore
    const created = await createComment(
      'proj-1',
      { body: 'Initial note', attachmentIds: ['att-valid'] },
      'author-1'
    )
    expect(created).toMatchObject({
      id: 'c-1',
      body: 'Initial note',
      authorUid: 'author-1',
      authorName: 'Alice Dev',
      authorPhotoUrl: 'https://img/a.png',
      attachments: [
        {
          id: 'att-valid',
          originalName: 'spec.pdf',
          contentType: 'application/pdf',
          sizeBytes: 1024,
        },
      ],
    })

    // Nonexistent or cross-project attachmentId rejected with 400
    await expect(
      createComment('proj-1', { body: 'Spoofed', attachmentIds: ['foreign-att'] }, 'author-1')
    ).rejects.toMatchObject({ statusCode: 400, code: 'INVALID_ATTACHMENT' })

    // Non-owner edit rejected with 403
    await expect(
      updateComment('proj-1', 'c-1', { body: 'Hijacked' }, 'other-user')
    ).rejects.toMatchObject({ statusCode: 403, code: 'FORBIDDEN' })

    // Non-owner delete rejected with 403
    await expect(deleteComment('proj-1', 'c-1', 'other-user')).rejects.toMatchObject({
      statusCode: 403,
      code: 'FORBIDDEN',
    })

    // Owner edit & delete succeed
    await updateComment('proj-1', 'c-1', { body: 'Updated note' }, 'author-1')
    expect(commentUpdate).toHaveBeenCalledWith(expect.objectContaining({ body: 'Updated note' }))

    await deleteComment('proj-1', 'c-1', 'author-1')
    expect(commentDelete).toHaveBeenCalledTimes(1)

    // Superuser delete also succeeds
    await deleteComment('proj-1', 'c-1', env.SUPERUSER_UID)
    expect(commentDelete).toHaveBeenCalledTimes(2)
  })
})

describe('projectAttachmentsService', () => {
  it('validates file size, extension, and magic-byte signatures server-side', () => {
    const validPdf = Buffer.from('%PDF-1.7 sample content')
    expect(
      validateAttachmentFile({
        originalname: 'spec.pdf',
        buffer: validPdf,
        size: validPdf.length,
      })
    ).toEqual({
      originalName: 'spec.pdf',
      contentType: 'application/pdf',
      sizeBytes: validPdf.length,
    })

    // Spoofed extension (text bytes pretending to be PDF) rejected
    const fakePdf = Buffer.from('not actually a pdf')
    expect(() =>
      validateAttachmentFile({
        originalname: 'spoof.pdf',
        buffer: fakePdf,
        size: fakePdf.length,
      })
    ).toThrow(/do not match/i)

    // Unsupported extension rejected
    const exeBuf = Buffer.from('MZ executable')
    expect(() =>
      validateAttachmentFile({
        originalname: 'virus.exe',
        buffer: exeBuf,
        size: exeBuf.length,
      })
    ).toThrow(/not allowed/i)

    // Oversized file rejected
    expect(() =>
      validateAttachmentFile({
        originalname: 'huge.pdf',
        buffer: validPdf,
        size: MAX_ATTACHMENT_BYTES + 1,
      })
    ).toThrow(/10 MB/i)
  })

  it('uploads to Cloud Storage, issues short-lived signed URL, and enforces uploader or projects.edit delete permissions', async () => {
    const attSet = vi.fn().mockResolvedValue(undefined)
    const attDelete = vi.fn().mockResolvedValue(undefined)
    const storedMeta = {
      id: 'att-1',
      originalName: 'architecture.pdf',
      contentType: 'application/pdf',
      sizeBytes: 24,
      uploadedBy: 'u1',
      storagePath: 'projects/proj-1/attachments/att-1-architecture.pdf',
    }

    db.collection.mockImplementation((name) => {
      if (name === 'employees') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              id: 'u1',
              data: () => ({ uid: 'u1', fullName: 'Bob Architect' }),
            }),
          })),
        }
      }
      if (name === 'projects') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({ exists: true }),
            collection: vi.fn(() => ({
              doc: vi.fn((aid) => ({
                id: aid ?? 'att-1',
                set: attSet,
                delete: attDelete,
                get: vi.fn().mockResolvedValue({ exists: true, data: () => storedMeta }),
              })),
            })),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const pdfBuf = Buffer.from('%PDF-1.7 architecture doc')
    const uploaded = await uploadAttachment(
      'proj-1',
      { originalname: 'architecture.pdf', buffer: pdfBuf, size: pdfBuf.length },
      'u1'
    )

    expect(mockStorageSave).toHaveBeenCalledTimes(1)
    expect(attSet).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'att-1',
        originalName: 'architecture.pdf',
        contentType: 'application/pdf',
        uploadedBy: 'u1',
        uploadedByName: 'Bob Architect',
      })
    )
    expect(uploaded.storagePath).toContain('projects/proj-1/attachments/att-1-')

    const signed = await getAttachmentDownloadUrl('proj-1', 'att-1')
    expect(signed.url).toBe('https://signed.example.com/file')
    expect(signed.expiresInSeconds).toBe(900)

    // Non-uploader viewer without projects.edit is rejected
    await expect(
      deleteAttachment('proj-1', 'att-1', { uid: 'viewer-2', features: [FEATURES.PROJECTS_VIEW] })
    ).rejects.toMatchObject({ statusCode: 403, code: 'FORBIDDEN' })

    // Original uploader (with projects.view only) can delete their own file
    await deleteAttachment('proj-1', 'att-1', { uid: 'u1', features: [FEATURES.PROJECTS_VIEW] })
    expect(mockStorageDelete).toHaveBeenCalledWith({ ignoreNotFound: true })
    expect(attDelete).toHaveBeenCalledTimes(1)

    // Editor (projects.edit) can delete anyone's file
    await deleteAttachment('proj-1', 'att-1', {
      uid: 'editor-1',
      features: [FEATURES.PROJECTS_VIEW, FEATURES.PROJECTS_EDIT],
    })
    expect(attDelete).toHaveBeenCalledTimes(2)
  })
})

describe('projectChecklistService', () => {
  it('creates, completes, and deletes lightweight milestone checklist items', async () => {
    const itemSet = vi.fn().mockResolvedValue(undefined)
    const itemUpdate = vi.fn().mockResolvedValue(undefined)
    const itemDelete = vi.fn().mockResolvedValue(undefined)

    db.collection.mockImplementation((name) => {
      if (name === 'employees') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({
              exists: true,
              id: 'u1',
              data: () => ({ uid: 'u1', fullName: 'Alice Dev' }),
            }),
          })),
        }
      }
      if (name === 'projects') {
        return {
          doc: vi.fn(() => ({
            get: vi.fn().mockResolvedValue({ exists: true }),
            collection: vi.fn(() => ({
              doc: vi.fn((iid) => ({
                id: iid ?? 'chk-1',
                set: itemSet,
                update: itemUpdate,
                delete: itemDelete,
                get: vi.fn().mockResolvedValue({
                  exists: true,
                  data: () => ({
                    id: 'chk-1',
                    title: 'Client sign-off on wireframes',
                    isCompleted: true,
                    completedBy: 'u2',
                  }),
                }),
              })),
            })),
          })),
        }
      }
      return { doc: vi.fn() }
    })

    const created = await createChecklistItem(
      'proj-1',
      {
        title: 'Client sign-off on wireframes',
        assigneeUid: 'u1',
        dueDate: '2026-12-15',
      },
      'creator-1'
    )

    expect(created).toMatchObject({
      id: 'chk-1',
      title: 'Client sign-off on wireframes',
      isCompleted: false,
      assigneeUid: 'u1',
      assigneeName: 'Alice Dev',
      dueDate: '2026-12-15',
    })

    await updateChecklistItem('proj-1', 'chk-1', { isCompleted: true }, 'u2')
    expect(itemUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        isCompleted: true,
        completedBy: 'u2',
        completedAt: '__ts__',
      })
    )

    await deleteChecklistItem('proj-1', 'chk-1')
    expect(itemDelete).toHaveBeenCalledTimes(1)
  })
})

describe('trelloService.syncBoard', () => {
  it('only updates trelloCardTotal, trelloCardsDone, trelloLastSynced, and updatedAt', async () => {
    mockTrelloGet.mockResolvedValue({
      data: [
        { name: 'To Do', cards: [{ id: '1' }, { id: '2' }] },
        { name: 'In Progress', cards: [{ id: '3' }] },
        { name: 'Done', cards: [{ id: '4' }, { id: '5' }] },
      ],
    })

    const updateMock = vi.fn().mockResolvedValue(undefined)
    db.collection.mockReturnValue({
      doc: vi.fn(() => ({ update: updateMock })),
    })

    const result = await syncBoard('proj-1', 'board-123')

    expect(result).toEqual({ projectId: 'proj-1', total: 5, done: 2 })
    expect(updateMock).toHaveBeenCalledTimes(1)
    const updateArg = updateMock.mock.calls[0][0]
    expect(Object.keys(updateArg).sort()).toEqual([
      'trelloCardTotal',
      'trelloCardsDone',
      'trelloLastSynced',
      'updatedAt',
    ])
    expect(updateArg.trelloCardTotal).toBe(5)
    expect(updateArg.trelloCardsDone).toBe(2)
  })
})
