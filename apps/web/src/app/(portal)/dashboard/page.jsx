'use client'

import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../lib/api-client.js'
import { useFeature } from '../../../features/employees/hooks/useFeature.js'
import { FEATURES } from '@gekko/constants'

/**
 * Fetches dashboard statistics from the API.
 */
async function fetchDashboardStats() {
  const { data } = await apiClient.get('/api/dashboard/stats')
  return data.data
}

export default function DashboardPage() {
  const canView = useFeature(FEATURES.DASHBOARD_VIEW)

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: fetchDashboardStats,
    staleTime: 60_000,
    enabled: canView,
  })

  if (!canView) {
    return <p className="text-muted-foreground">You do not have access to the dashboard.</p>
  }

  if (isLoading) {
    return <p className="text-muted-foreground">Loading dashboard…</p>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Active Projects" value={stats?.activeProjects ?? 0} />
        <StatCard label="Employees" value={stats?.activeEmployees ?? 0} />
        <StatCard label="Open Leads" value={stats?.openLeads ?? 0} />
        <StatCard label="Clients" value={stats?.totalClients ?? 0} />
      </div>
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  )
}
