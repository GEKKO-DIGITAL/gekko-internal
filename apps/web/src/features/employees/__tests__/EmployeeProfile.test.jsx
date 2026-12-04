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

const { mockGetEmployee, mockListLeaveRequests, mockToggleOnboardingItem, mockApplyLeave } =
  vi.hoisted(() => ({
    mockGetEmployee: vi.fn(),
    mockListLeaveRequests: vi.fn(),
    mockToggleOnboardingItem: vi.fn(),
    mockApplyLeave: vi.fn(),
  }))

vi.mock('../api/employees.api', () => ({
  getEmployee: mockGetEmployee,
  listLeaveRequests: mockListLeaveRequests,
  toggleOnboardingItem: mockToggleOnboardingItem,
  applyLeave: mockApplyLeave,
  approveEmployee: vi.fn(),
  deactivateEmployee: vi.fn(),
  reactivateEmployee: vi.fn(),
  approveLeave: vi.fn(),
  rejectLeave: vi.fn(),
  cancelLeave: vi.fn(),
  updateEmployee: vi.fn(),
  updateEmployeeFeatures: vi.fn(),
}))

import { EmployeeProfileView } from '../components/EmployeeProfileView'

const SAMPLE_EMPLOYEE = {
  uid: 'emp-1',
  fullName: 'Amina Chowdhury',
  email: 'amina@gekko.digital',
  phone: '+8801700000000',
  designation: 'Staff Engineer',
  department: 'Engineering',
  joiningDate: '2025-01-15',
  salary: 5500,
  githubHandle: 'aminac',
  skills: ['React', 'Node.js'],
  status: 'active',
  approvals: ['a1', 'a2', 'a3'],
  approvalLog: [],
  features: [FEATURES.EMPLOYEES_VIEW, FEATURES.PROJECTS_VIEW],
  isSuperuser: false,
  onboarding: {
    items: [
      {
        id: 'photo',
        label: 'Profile photo uploaded',
        completed: false,
        completedBy: null,
        completedAt: null,
      },
      {
        id: 'github',
        label: 'GitHub handle added and verified against org',
        completed: true,
        completedBy: 'admin-1',
        completedAt: '2025-01-16T10:00:00Z',
      },
    ],
  },
  activity: {
    projects: [
      {
        id: 'proj-1',
        name: 'Gekko Portal',
        status: 'active',
        sdlcStage: 'development',
        clientName: 'Internal',
        deadline: '2026-12-30',
        trelloCardTotal: 20,
        trelloCardsDone: 15,
      },
    ],
    trello: { totalCards: 20, completedCards: 15 },
    github: { handle: 'aminac', commits: 42, prs: 9, issues: 4 },
  },
}

function renderProfile({
  uid = 'emp-1',
  viewerUid = 'viewer-1',
  features = [FEATURES.EMPLOYEES_VIEW, FEATURES.EMPLOYEES_CREATE],
  isSuperuser = false,
} = {}) {
  const effectiveUid = isSuperuser ? 'superuser-uid' : viewerUid
  process.env.NEXT_PUBLIC_SUPERUSER_UID = 'superuser-uid'
  useAuthStore.setState({
    user: { uid: effectiveUid, email: 'viewer@gekko.digital' },
    features,
    isLoading: false,
  })

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <EmployeeProfileView uid={uid} />
    </QueryClientProvider>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mockGetEmployee.mockResolvedValue(SAMPLE_EMPLOYEE)
  mockListLeaveRequests.mockResolvedValue([])
  mockToggleOnboardingItem.mockResolvedValue({
    items: SAMPLE_EMPLOYEE.onboarding.items,
  })
})

describe('EmployeeProfileView', () => {
  it("hides salary on another user's profile without finance.view and shows it with finance.view", async () => {
    const { unmount } = renderProfile({
      viewerUid: 'other-user',
      features: [FEATURES.EMPLOYEES_VIEW],
    })

    expect(await screen.findByText('Amina Chowdhury')).toBeInTheDocument()
    expect(screen.queryByText('Monthly Salary')).not.toBeInTheDocument()
    expect(screen.queryByText('$5,500')).not.toBeInTheDocument()
    unmount()

    renderProfile({
      viewerUid: 'other-user',
      features: [FEATURES.EMPLOYEES_VIEW, FEATURES.FINANCE_VIEW],
    })

    expect(await screen.findByText('Monthly Salary')).toBeInTheDocument()
    expect(screen.getByText('$5,500')).toBeInTheDocument()
  })

  it('renders onboarding checklist and toggles an item', async () => {
    renderProfile({
      viewerUid: 'admin-1',
      features: [FEATURES.EMPLOYEES_VIEW, FEATURES.EMPLOYEES_CREATE],
    })

    const itemButton = await screen.findByRole('button', {
      name: /Profile photo uploaded/i,
    })
    expect(screen.getByText('1/2 done')).toBeInTheDocument()

    fireEvent.click(itemButton)

    await waitFor(() => {
      expect(mockToggleOnboardingItem).toHaveBeenCalledWith('emp-1', {
        itemId: 'photo',
        completed: true,
      })
    })
  })

  it('displays assigned projects, Trello totals, and GitHub stats in the Activity tab', async () => {
    renderProfile()
    await screen.findByText('Amina Chowdhury')

    const activityTab = screen.getByRole('tab', { name: /^Activity$/i })
    fireEvent.mouseDown(activityTab)
    fireEvent.click(activityTab)

    expect(await screen.findByText('Gekko Portal')).toBeInTheDocument()
    expect(screen.getByText('75% complete')).toBeInTheDocument()
    expect(screen.getByText('42')).toBeInTheDocument()
    expect(screen.getByText('@aminac')).toBeInTheDocument()
  })

  it('rejects leave request with start date < 3 days from now on own profile', async () => {
    renderProfile({
      viewerUid: 'emp-1',
      features: [FEATURES.EMPLOYEES_VIEW],
    })
    await screen.findByText('Amina Chowdhury')

    const leaveTab = screen.getByRole('tab', { name: /^Leave$/i })
    fireEvent.mouseDown(leaveTab)
    fireEvent.click(leaveTab)

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`

    const startInput = await screen.findByLabelText(/Start Date/i)
    const endInput = screen.getByLabelText(/End Date/i)
    const reasonInput = screen.getByLabelText(/Reason/i)

    fireEvent.change(startInput, { target: { value: tomorrowStr } })
    fireEvent.change(endInput, { target: { value: tomorrowStr } })
    fireEvent.change(reasonInput, {
      target: { value: 'Urgent personal matter tomorrow' },
    })

    fireEvent.click(screen.getByRole('button', { name: /Submit Leave Request/i }))

    expect(await screen.findByText(/at least 3 days in advance/i)).toBeInTheDocument()
    expect(mockApplyLeave).not.toHaveBeenCalled()
  })

  it('only shows Access tab to the superuser', async () => {
    const { unmount } = renderProfile({ isSuperuser: false })
    await screen.findByText('Amina Chowdhury')
    expect(screen.queryByRole('tab', { name: /^Access$/i })).not.toBeInTheDocument()
    unmount()

    renderProfile({ isSuperuser: true })
    await screen.findByText('Amina Chowdhury')
    expect(screen.getByRole('tab', { name: /^Access$/i })).toBeInTheDocument()
  })
})
