import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { FEATURES } from '@gekko/constants'
import { useAuthStore } from '@/stores/auth.store'

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

const {
  mockGetProject,
  mockGetHistory,
  mockGetFinance,
  mockListComments,
  mockCreateComment,
  mockListAttachments,
  mockUploadAttachment,
  mockListChecklist,
  mockCreateChecklistItem,
  mockUpdateChecklistItem,
} = vi.hoisted(() => ({
  mockGetProject: vi.fn(),
  mockGetHistory: vi.fn(),
  mockGetFinance: vi.fn(),
  mockListComments: vi.fn(),
  mockCreateComment: vi.fn(),
  mockListAttachments: vi.fn(),
  mockUploadAttachment: vi.fn(),
  mockListChecklist: vi.fn(),
  mockCreateChecklistItem: vi.fn(),
  mockUpdateChecklistItem: vi.fn(),
}))

vi.mock('../api/projects.api', () => ({
  getProject: mockGetProject,
  getProjectHistory: mockGetHistory,
  getProjectFinanceReport: mockGetFinance,
  listProjectComments: mockListComments,
  createProjectComment: mockCreateComment,
  updateProjectComment: vi.fn(),
  deleteProjectComment: vi.fn(),
  listProjectAttachments: mockListAttachments,
  uploadProjectAttachment: mockUploadAttachment,
  getProjectAttachmentUrl: vi.fn(),
  deleteProjectAttachment: vi.fn(),
  listProjectChecklist: mockListChecklist,
  createProjectChecklistItem: mockCreateChecklistItem,
  updateProjectChecklistItem: mockUpdateChecklistItem,
  deleteProjectChecklistItem: vi.fn(),
  updateProjectStage: vi.fn(),
  updateProjectStatus: vi.fn(),
  updateProject: vi.fn(),
  createProject: vi.fn(),
  listEmployeeOptions: vi.fn().mockResolvedValue([]),
  listClientOptions: vi.fn().mockResolvedValue([]),
  listGithubRepoOptions: vi.fn().mockResolvedValue([]),
}))

import { ProjectDetailView } from '../components/ProjectDetailView'
import { ProjectDiscussion } from '../components/ProjectDiscussion'
import { ProjectAttachments } from '../components/ProjectAttachments'
import { ProjectChecklist } from '../components/ProjectChecklist'

function renderWithProviders(ui, features = [FEATURES.PROJECTS_VIEW], uid = 'user-1') {
  useAuthStore.setState({
    user: { uid, email: 'user@gekko.io' },
    features,
    isLoading: false,
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}

const sampleProject = {
  id: 'proj-42',
  name: 'Gekko Internal Portal',
  description: 'Operational hub for Gekko Digital',
  status: 'active',
  sdlcStage: 'development',
  clientId: 'client-1',
  clientName: 'Gekko Client',
  budget: 300000,
  deadline: '2027-01-31',
  createdAt: '2026-11-01T10:00:00Z',
  createdBy: 'owner-1',
  createdByName: 'Owner Admin',
  techStack: ['Next.js', 'Firestore'],
  trelloBoardId: 'board-abc',
  trelloCardsDone: 6,
  trelloCardTotal: 10,
  trelloLastSynced: '2026-12-01T08:00:00Z',
  trelloSyncStatus: 'synced',
  memberIds: ['user-1'],
  memberSnapshots: [{ uid: 'user-1', name: 'Alice Dev', photoUrl: null }],
  teamMembers: [
    {
      uid: 'user-1',
      name: 'Alice Dev',
      photoUrl: null,
      designation: 'Senior Engineer',
      department: 'Engineering',
    },
  ],
  githubRepoIds: ['repo-1'],
  githubRepos: [
    {
      id: 'repo-1',
      fullName: 'gekko/portal',
      commits: 120,
      openPrs: 2,
      mergedPrs: 15,
      openIssues: 4,
      closedIssues: 20,
      contributors: ['alicedev'],
    },
  ],
}

beforeEach(() => {
  vi.clearAllMocks()
  mockGetProject.mockResolvedValue(sampleProject)
  mockGetHistory.mockResolvedValue([])
  mockGetFinance.mockResolvedValue({
    projectId: 'proj-42',
    budget: 300000,
    totalIncome: 150000,
    totalExpenses: 40000,
    net: 110000,
  })
  mockListComments.mockResolvedValue([])
  mockListAttachments.mockResolvedValue([])
  mockListChecklist.mockResolvedValue([])
})

describe('ProjectDetailView', () => {
  it('hides Finance tab when user lacks finance.view and shows it when finance.view is granted', async () => {
    const { unmount } = renderWithProviders(<ProjectDetailView projectId="proj-42" />, [
      FEATURES.PROJECTS_VIEW,
    ])

    await waitFor(() => {
      expect(screen.getByText('Gekko Internal Portal')).toBeInTheDocument()
    })

    expect(screen.queryByRole('tab', { name: 'Finance' })).not.toBeInTheDocument()
    expect(mockGetFinance).not.toHaveBeenCalled()
    unmount()

    renderWithProviders(<ProjectDetailView projectId="proj-42" />, [
      FEATURES.PROJECTS_VIEW,
      FEATURES.FINANCE_VIEW,
    ])

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: 'Finance' })).toBeInTheDocument()
    })
  })
})

describe('ProjectDiscussion', () => {
  it('shows edit/delete actions only for own comments and posts a new comment', async () => {
    mockListComments.mockResolvedValue([
      {
        id: 'c1',
        body: 'My own comment',
        authorUid: 'user-1',
        authorName: 'Alice Dev',
        createdAt: '2026-12-01T10:00:00Z',
      },
      {
        id: 'c2',
        body: 'Teammate comment',
        authorUid: 'user-2',
        authorName: 'Bob QA',
        createdAt: '2026-12-01T11:00:00Z',
      },
    ])
    mockCreateComment.mockResolvedValue({
      id: 'c3',
      body: 'New update',
      authorUid: 'user-1',
    })

    renderWithProviders(
      <ProjectDiscussion projectId="proj-42" />,
      [FEATURES.PROJECTS_VIEW],
      'user-1'
    )

    await waitFor(() => {
      expect(screen.getByText('My own comment')).toBeInTheDocument()
      expect(screen.getByText('Teammate comment')).toBeInTheDocument()
    })

    // Only 1 Edit and 1 Delete button (for user-1's comment, not user-2's)
    expect(screen.getAllByRole('button', { name: 'Edit comment' })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: 'Delete comment' })).toHaveLength(1)

    fireEvent.change(screen.getByLabelText('Write a comment'), {
      target: { value: 'New update' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Post Comment/i }))

    await waitFor(() => {
      expect(mockCreateComment).toHaveBeenCalledWith('proj-42', {
        body: 'New update',
        attachmentIds: [],
      })
    })
  })

  it('uploads an attached file in a comment and saves attachment metadata on the comment', async () => {
    mockListComments.mockResolvedValue([])
    mockUploadAttachment.mockResolvedValue({
      id: 'att-99',
      originalName: 'mockup.png',
      contentType: 'image/png',
      sizeBytes: 4096,
    })
    mockCreateComment.mockResolvedValue({
      id: 'c-with-file',
      body: 'Attached mockup',
    })

    renderWithProviders(
      <ProjectDiscussion projectId="proj-42" />,
      [FEATURES.PROJECTS_VIEW],
      'user-1'
    )

    await waitFor(() => {
      expect(screen.getByLabelText('Attach file to comment')).toBeInTheDocument()
    })

    const file = new File(['png-bytes'], 'mockup.png', { type: 'image/png' })
    fireEvent.change(screen.getByLabelText('Attach file to comment'), {
      target: { files: [file] },
    })

    expect(screen.getByText('mockup.png')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Write a comment'), {
      target: { value: 'Attached mockup' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Post Comment/i }))

    await waitFor(() => {
      expect(mockUploadAttachment).toHaveBeenCalledWith('proj-42', file)
      expect(mockCreateComment).toHaveBeenCalledWith('proj-42', {
        body: 'Attached mockup',
        attachmentIds: ['att-99'],
      })
    })
  })
})

describe('ProjectAttachments', () => {
  it('renders file metadata and allows removal by the uploader or users with projects.edit', async () => {
    mockListAttachments.mockResolvedValue([
      {
        id: 'a1',
        originalName: 'scope-v2.pdf',
        contentType: 'application/pdf',
        sizeBytes: 204800,
        uploadedBy: 'user-1',
        uploadedByName: 'Alice Dev',
        uploadedAt: '2026-12-01T09:00:00Z',
      },
    ])

    // Another viewer (not uploader, no projects.edit) cannot remove
    const { unmount } = renderWithProviders(
      <ProjectAttachments projectId="proj-42" />,
      [FEATURES.PROJECTS_VIEW],
      'viewer-2'
    )

    await waitFor(() => {
      expect(screen.getByText('scope-v2.pdf')).toBeInTheDocument()
    })

    expect(screen.getByText('200.0 KB')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Remove scope-v2.pdf/i })).not.toBeInTheDocument()
    unmount()

    // Uploader with projects.view can remove their own upload
    const { unmount: unmountOwner } = renderWithProviders(
      <ProjectAttachments projectId="proj-42" />,
      [FEATURES.PROJECTS_VIEW],
      'user-1'
    )
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Remove scope-v2.pdf/i })).toBeInTheDocument()
    })
    unmountOwner()

    // Editor with projects.edit can remove anyone's upload
    renderWithProviders(
      <ProjectAttachments projectId="proj-42" />,
      [FEATURES.PROJECTS_VIEW, FEATURES.PROJECTS_EDIT],
      'editor-2'
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Remove scope-v2.pdf/i })).toBeInTheDocument()
    })
  })
})

describe('ProjectChecklist', () => {
  it('is read-only for projects.view and allows creating/toggling items for projects.edit', async () => {
    mockListChecklist.mockResolvedValue([
      {
        id: 'chk-1',
        title: 'Finalize API contract',
        isCompleted: false,
        assigneeUid: 'user-1',
        assigneeName: 'Alice Dev',
        dueDate: '2026-12-20',
      },
    ])
    mockCreateChecklistItem.mockResolvedValue({
      id: 'chk-2',
      title: 'Deploy staging',
      isCompleted: false,
    })
    mockUpdateChecklistItem.mockResolvedValue({
      id: 'chk-1',
      isCompleted: true,
    })

    const { unmount } = renderWithProviders(
      <ProjectChecklist projectId="proj-42" teamMembers={sampleProject.teamMembers} />,
      [FEATURES.PROJECTS_VIEW]
    )

    await waitFor(() => {
      expect(screen.getByText('Finalize API contract')).toBeInTheDocument()
    })
    expect(screen.queryByLabelText('Checklist item title')).not.toBeInTheDocument()
    unmount()

    renderWithProviders(
      <ProjectChecklist projectId="proj-42" teamMembers={sampleProject.teamMembers} />,
      [FEATURES.PROJECTS_VIEW, FEATURES.PROJECTS_EDIT]
    )

    await waitFor(() => {
      expect(screen.getByLabelText('Checklist item title')).toBeInTheDocument()
    })

    // Create item
    fireEvent.change(screen.getByLabelText('Checklist item title'), {
      target: { value: 'Deploy staging' },
    })
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }))

    await waitFor(() => {
      expect(mockCreateChecklistItem).toHaveBeenCalledWith('proj-42', {
        title: 'Deploy staging',
        assigneeUid: null,
        dueDate: null,
      })
    })

    // Toggle completion
    fireEvent.click(
      screen.getByRole('button', {
        name: /Mark "Finalize API contract" complete/i,
      })
    )
    await waitFor(() => {
      expect(mockUpdateChecklistItem).toHaveBeenCalledWith('proj-42', 'chk-1', {
        isCompleted: true,
      })
    })
  })
})
