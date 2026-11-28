# Frontend Patterns — Claude Context for gekko-internal

## TanStack Query (server state):

```js
// Query
const { data, isLoading, error } = useQuery({
  queryKey: ['projects'],
  queryFn: () => projectsApi.list(),
  staleTime: 30_000,
})

// Mutation with optimistic update
const mutation = useMutation({
  mutationFn: projectsApi.updateStage,
  onMutate: async (vars) => {
    await queryClient.cancelQueries({ queryKey: ['projects'] })
    const prev = queryClient.getQueryData(['projects'])
    queryClient.setQueryData(['projects'], (old) => /* optimistic update */)
    return { prev }
  },
  onError: (err, vars, ctx) => queryClient.setQueryData(['projects'], ctx.prev),
  onSettled: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
})
```

## Zustand (client UI state):

```js
import { create } from 'zustand'
export const useUIStore = create((set) => ({
  isCreateProjectOpen: false,
  openCreateProject: () => set({ isCreateProjectOpen: true }),
  closeCreateProject: () => set({ isCreateProjectOpen: false }),
}))
```

## React Hook Form + Zod:

```js
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ProjectCreateSchema } from '@gekko/schemas'

const form = useForm({ resolver: zodResolver(ProjectCreateSchema) })
```

## useFeature hook:

```js
const canCreate = useFeature(FEATURES.PROJECTS_CREATE)
// {canCreate && <Button>Create Project</Button>}
```

## Rules:

- Never call Firestore from frontend (exception: onSnapshot for notifications bell only).
- All API calls through api-client.js (Axios with auto Bearer token).
- TanStack Query for all server data. Zustand for modals/drawers/filters only.
