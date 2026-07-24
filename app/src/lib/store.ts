import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  seedAssets,
  seedChanges,
  seedIncidents,
  seedProblems,
  seedRequests,
} from './seed'
import type {
  Asset,
  Change,
  Incident,
  Problem,
  ServiceRequest,
  TimelineEntry,
} from './types'

const STORAGE_KEY = 'servicedesk-data-v1'

export type DataState = {
  incidents: Incident[]
  requests: ServiceRequest[]
  problems: Problem[]
  changes: Change[]
  assets: Asset[]
  addIncident: (incident: Incident) => void
  updateIncident: (id: string, patch: Partial<Incident>, entry?: TimelineEntry) => void
  addRequest: (request: ServiceRequest) => void
  updateRequest: (id: string, patch: Partial<ServiceRequest>, entry?: TimelineEntry) => void
  updateProblem: (id: string, patch: Partial<Problem>) => void
  updateChange: (id: string, patch: Partial<Change>) => void
  resetAll: () => void
}

function initialData() {
  return {
    incidents: seedIncidents(),
    requests: seedRequests(),
    problems: seedProblems(),
    changes: seedChanges(),
    assets: seedAssets(),
  }
}

export const useDataStore = create<DataState>()(
  persist(
    (set) => ({
      ...initialData(),
      addIncident: (incident) =>
        set((s) => ({ incidents: [incident, ...s.incidents] })),
      updateIncident: (id, patch, entry) =>
        set((s) => ({
          incidents: s.incidents.map((i) =>
            i.id === id
              ? {
                  ...i,
                  ...patch,
                  updatedAt: new Date().toISOString(),
                  timeline: entry ? [...i.timeline, entry] : i.timeline,
                }
              : i,
          ),
        })),
      addRequest: (request) =>
        set((s) => ({ requests: [request, ...s.requests] })),
      updateRequest: (id, patch, entry) =>
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id
              ? {
                  ...r,
                  ...patch,
                  updatedAt: new Date().toISOString(),
                  timeline: entry ? [...r.timeline, entry] : r.timeline,
                }
              : r,
          ),
        })),
      updateProblem: (id, patch) =>
        set((s) => ({
          problems: s.problems.map((p) =>
            p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p,
          ),
        })),
      updateChange: (id, patch) =>
        set((s) => ({
          changes: s.changes.map((c) =>
            c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c,
          ),
        })),
      resetAll: () => set(initialData()),
    }),
    { name: STORAGE_KEY, version: 1 },
  ),
)
