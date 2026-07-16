import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { clients, rigs, seedItems, seedJobs, users } from './seed'
import type {
  InspectionItem,
  ItemStatus,
  Job,
  JobStage,
  Role,
  User,
} from '../types'

type Store = {
  user: User | null
  login: (userId: string) => void
  logout: () => void
  jobs: Job[]
  items: InspectionItem[]
  clients: typeof clients
  rigs: typeof rigs
  users: typeof users
  createJob: (job: Omit<Job, 'id' | 'createdAt' | 'stage'> & { stage?: JobStage }) => Job
  updateJobStage: (jobId: string, stage: JobStage) => void
  addItem: (item: Omit<InspectionItem, 'id' | 'status'> & { status?: ItemStatus }) => InspectionItem
  updateItem: (itemId: string, patch: Partial<InspectionItem>) => void
  submitItem: (itemId: string) => void
  reviewItem: (itemId: string, decision: 'approved' | 'rejected', comment: string) => void
  getJobItems: (jobId: string) => InspectionItem[]
  getClientName: (clientId: string) => string
  getRigName: (rigId: string) => string
  getUserName: (userId: string) => string
  roleLabel: (role: Role) => string
}

const StoreContext = createContext<Store | null>(null)

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

function recomputeJobStage(job: Job, items: InspectionItem[]): JobStage {
  const jobItems = items.filter((i) => i.jobId === job.id)
  if (jobItems.length === 0) return job.inspectorIds.length ? 'in_inspection' : 'job_created'
  if (jobItems.every((i) => i.status === 'approved')) return 'completed'
  if (jobItems.some((i) => i.status === 'submitted' || i.status === 'rejected')) {
    return 'quality_review'
  }
  return 'in_inspection'
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [jobs, setJobs] = useState<Job[]>(seedJobs)
  const [items, setItems] = useState<InspectionItem[]>(seedItems)

  const login = useCallback((userId: string) => {
    const found = users.find((u) => u.id === userId) ?? null
    setUser(found)
  }, [])

  const logout = useCallback(() => setUser(null), [])

  const createJob: Store['createJob'] = useCallback((input) => {
    const job: Job = {
      ...input,
      id: uid('j'),
      stage: input.stage ?? (input.inspectorIds.length ? 'in_inspection' : 'job_created'),
      createdAt: new Date().toISOString(),
    }
    setJobs((prev) => [job, ...prev])
    return job
  }, [])

  const updateJobStage = useCallback((jobId: string, stage: JobStage) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, stage } : j)))
  }, [])

  const syncJobStages = useCallback((nextItems: InspectionItem[]) => {
    setJobs((prev) =>
      prev.map((job) => ({ ...job, stage: recomputeJobStage(job, nextItems) })),
    )
  }, [])

  const addItem: Store['addItem'] = useCallback((input) => {
    const item: InspectionItem = {
      ...input,
      id: uid('i'),
      status: input.status ?? 'draft',
    }
    setItems((prev) => {
      const next = [item, ...prev]
      queueMicrotask(() => syncJobStages(next))
      return next
    })
    return item
  }, [syncJobStages])

  const updateItem = useCallback((itemId: string, patch: Partial<InspectionItem>) => {
    setItems((prev) => {
      const next = prev.map((i) => (i.id === itemId ? { ...i, ...patch } : i))
      queueMicrotask(() => syncJobStages(next))
      return next
    })
  }, [syncJobStages])

  const submitItem = useCallback((itemId: string) => {
    setItems((prev) => {
      const next = prev.map((i) =>
        i.id === itemId
          ? { ...i, status: 'submitted' as const, submittedAt: new Date().toISOString() }
          : i,
      )
      queueMicrotask(() => syncJobStages(next))
      return next
    })
  }, [syncJobStages])

  const reviewItem = useCallback(
    (itemId: string, decision: 'approved' | 'rejected', comment: string) => {
      setItems((prev) => {
        const next = prev.map((i) =>
          i.id === itemId
            ? {
                ...i,
                status: decision,
                qualityComment: comment,
                reviewedBy: user?.id,
                reviewedAt: new Date().toISOString(),
              }
            : i,
        )
        queueMicrotask(() => syncJobStages(next))
        return next
      })
    },
    [syncJobStages, user?.id],
  )

  const value = useMemo<Store>(
    () => ({
      user,
      login,
      logout,
      jobs,
      items,
      clients,
      rigs,
      users,
      createJob,
      updateJobStage,
      addItem,
      updateItem,
      submitItem,
      reviewItem,
      getJobItems: (jobId) => items.filter((i) => i.jobId === jobId),
      getClientName: (id) => clients.find((c) => c.id === id)?.name ?? id,
      getRigName: (id) => rigs.find((r) => r.id === id)?.name ?? id,
      getUserName: (id) => users.find((u) => u.id === id)?.name ?? id,
      roleLabel: (role) =>
        (
          {
            analyst: 'Analista',
            inspector: 'Inspetor',
            quality: 'Qualidade',
            client: 'Cliente',
          } as const
        )[role],
    }),
    [
      user,
      login,
      logout,
      jobs,
      items,
      createJob,
      updateJobStage,
      addItem,
      updateItem,
      submitItem,
      reviewItem,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
