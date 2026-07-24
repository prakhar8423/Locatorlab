// Data layer — this app persists locally (zustand + localStorage). Every hook
// components use to read/mutate domain data lives here; components import from
// '@/data' and never reach into the store directly.
import { useShallow } from 'zustand/react/shallow'
import { useDataStore } from '@/lib/store'
import { AGENTS } from '@/lib/seed'
import { CATALOG_ITEMS } from '@/lib/catalog'
import type { Agent, CatalogItem } from '@/lib/types'

export function useIncidents() {
  return useDataStore((s) => s.incidents)
}
export function useIncident(id?: string) {
  return useDataStore((s) => s.incidents.find((i) => i.id === id))
}
export function useRequests() {
  return useDataStore((s) => s.requests)
}
export function useRequest(id?: string) {
  return useDataStore((s) => s.requests.find((r) => r.id === id))
}
export function useProblems() {
  return useDataStore((s) => s.problems)
}
export function useProblem(id?: string) {
  return useDataStore((s) => s.problems.find((p) => p.id === id))
}
export function useChanges() {
  return useDataStore((s) => s.changes)
}
export function useChange(id?: string) {
  return useDataStore((s) => s.changes.find((c) => c.id === id))
}
export function useAssets() {
  return useDataStore((s) => s.assets)
}

export function useDataActions() {
  return useDataStore(
    useShallow((s) => ({
      addIncident: s.addIncident,
      updateIncident: s.updateIncident,
      addRequest: s.addRequest,
      updateRequest: s.updateRequest,
      updateProblem: s.updateProblem,
      updateChange: s.updateChange,
    })),
  )
}

export function useAgents(): Agent[] {
  return AGENTS
}
export function useCatalog(): CatalogItem[] {
  return CATALOG_ITEMS
}
