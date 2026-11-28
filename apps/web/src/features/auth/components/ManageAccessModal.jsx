'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../lib/api-client.js'
import { updateFeatures } from '../api/auth.api.js'
import { FEATURES } from '@gekko/constants'
import { useUIStore } from '../../../stores/ui.store.js'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../../../components/ui/dialog.jsx'
import { Badge } from '../../../components/ui/badge.jsx'
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar.jsx'

/**
 * All available feature keys with human-readable labels, grouped by domain.
 * @type {{ group: string, key: string, label: string }[]}
 */
const ALL_FEATURES = [
  { group: 'Projects',   key: FEATURES.PROJECTS_VIEW,          label: 'View Projects' },
  { group: 'Projects',   key: FEATURES.PROJECTS_CREATE,        label: 'Create Projects' },
  { group: 'Projects',   key: FEATURES.PROJECTS_EDIT,          label: 'Edit Projects' },
  { group: 'Employees',  key: FEATURES.EMPLOYEES_VIEW,         label: 'View Employees' },
  { group: 'Employees',  key: FEATURES.EMPLOYEES_CREATE,       label: 'Create/Edit Employees' },
  { group: 'Employees',  key: FEATURES.EMPLOYEES_APPROVE,      label: 'Approve Employees & Leave' },
  { group: 'Employees',  key: FEATURES.EMPLOYEES_DEACTIVATE,   label: 'Deactivate Employees' },
  { group: 'Leads',      key: FEATURES.LEADS_VIEW,             label: 'View Leads' },
  { group: 'Leads',      key: FEATURES.LEADS_CREATE,           label: 'Create Leads' },
  { group: 'Leads',      key: FEATURES.LEADS_EDIT,             label: 'Edit Leads' },
  { group: 'Clients',    key: FEATURES.CLIENTS_VIEW,           label: 'View Clients' },
  { group: 'Clients',    key: FEATURES.CLIENTS_EDIT,           label: 'Edit Clients' },
  { group: 'Finance',    key: FEATURES.FINANCE_VIEW,           label: 'View Finance' },
  { group: 'Finance',    key: FEATURES.FINANCE_MANAGE,         label: 'Manage Finance' },
  { group: 'Calendar',   key: FEATURES.CALENDAR_VIEW,          label: 'View Calendar' },
  { group: 'Calendar',   key: FEATURES.CALENDAR_CREATE,        label: 'Create Calendar Events' },
  { group: 'GitHub',     key: FEATURES.GITHUB_VIEW,            label: 'View GitHub Activity' },
  { group: 'Dashboard',  key: FEATURES.DASHBOARD_VIEW,         label: 'View Dashboard' },
]

/** Unique feature groups for the UI */
const GROUPS = [...new Set(ALL_FEATURES.map((f) => f.group))]

/**
 * Fetches the list of all employees for the access management UI.
 * @returns {Promise<Array>}
 */
async function fetchAllEmployees() {
  const { data } = await apiClient.get('/api/employees')
  return data.data ?? []
}

/**
 * Superuser-only modal to view and edit each employee's feature access array.
 * Triggered by 'manage-access' in the UI store's activeModal.
 */
export function ManageAccessModal() {
  const { activeModal, closeModal } = useUIStore()
  const queryClient                 = useQueryClient()
  const [selected, setSelected]     = useState(null) // { uid, fullName, photoUrl, features[] }
  const [localFeatures, setLocalFeatures] = useState([])

  const isOpen = activeModal === 'manage-access'

  const { data: employees = [], isLoading } = useQuery({
    queryKey: ['employees', 'list'],
    queryFn:  fetchAllEmployees,
    enabled:  isOpen,
  })

  const mutation = useMutation({
    mutationFn: ({ uid, features }) => updateFeatures(uid, features),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees', 'list'] })
    },
  })

  function handleSelectEmployee(emp) {
    setSelected(emp)
    setLocalFeatures([...(emp.features ?? [])])
  }

  function toggleFeature(key) {
    setLocalFeatures((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    )
  }

  async function handleSave() {
    if (!selected) return
    await mutation.mutateAsync({ uid: selected.uid, features: localFeatures })
    closeModal()
    setSelected(null)
  }

  function handleClose() {
    closeModal()
    setSelected(null)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Manage Feature Access</DialogTitle>
          <DialogDescription>
            Select an employee to view or edit their feature permissions.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-1 gap-4 overflow-hidden mt-2">
          {/* Employee list */}
          <div className="w-56 shrink-0 overflow-y-auto space-y-1 border-r border-border pr-4">
            {isLoading ? (
              <p className="text-xs text-muted-foreground">Loading…</p>
            ) : (
              employees.map((emp) => (
                <button
                  key={emp.uid}
                  onClick={() => handleSelectEmployee(emp)}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent ${
                    selected?.uid === emp.uid ? 'bg-accent font-medium' : 'text-muted-foreground'
                  }`}
                >
                  <Avatar className="h-6 w-6 shrink-0">
                    <AvatarImage src={emp.photoUrl} />
                    <AvatarFallback className="text-[10px]">
                      {emp.fullName?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">{emp.fullName}</p>
                    <p className="truncate text-[10px] text-muted-foreground">{emp.designation}</p>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Feature checklist */}
          <div className="flex-1 overflow-y-auto">
            {!selected ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Select an employee to manage access
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={selected.photoUrl} />
                    <AvatarFallback>{selected.fullName?.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm">{selected.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {localFeatures.length} features enabled
                    </p>
                  </div>
                </div>

                {GROUPS.map((group) => (
                  <div key={group}>
                    <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      {group}
                    </p>
                    <div className="space-y-1.5">
                      {ALL_FEATURES.filter((f) => f.group === group).map((f) => (
                        <label
                          key={f.key}
                          className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-accent/50 transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={localFeatures.includes(f.key)}
                            onChange={() => toggleFeature(f.key)}
                            className="h-3.5 w-3.5 accent-primary"
                          />
                          <span className="text-sm">{f.label}</span>
                          <Badge variant="outline" className="ml-auto text-[10px] font-mono">
                            {f.key}
                          </Badge>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex justify-end gap-2 pt-2 border-t border-border">
                  <button
                    onClick={handleClose}
                    className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-accent transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={mutation.isPending}
                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
                  >
                    {mutation.isPending ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
