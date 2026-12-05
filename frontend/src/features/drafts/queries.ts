import { queryOptions } from '@tanstack/react-query'
import { fetchBasisLibrary, fetchDraft, fetchDraftProfiles, fetchDraftSubtypes, fetchRecentDrafts } from './api'
import type { DraftType } from './schema'

export const draftProfilesQuery = () =>
  queryOptions({
    queryKey: ['drafts', 'templates'],
    queryFn: ({ signal }) => fetchDraftProfiles(signal),
    staleTime: Infinity,
  })

export const draftQuery = (id: string) =>
  queryOptions({
    queryKey: ['drafts', 'details', id],
    queryFn: ({ signal }) => fetchDraft(id, signal),
  })

export const recentDraftsQuery = () =>
  queryOptions({
    queryKey: ['drafts', 'recent'],
    queryFn: ({ signal }) => fetchRecentDrafts(signal),
  })

export const draftSubtypesQuery = (type: DraftType | null) =>
  queryOptions({
    queryKey: ['drafts', 'subtypes', type],
    queryFn: ({ signal }) => (type ? fetchDraftSubtypes(type, signal) : Promise.resolve([])),
    enabled: type !== null,
    staleTime: Infinity,
  })

export const basisLibraryQuery = () =>
  queryOptions({
    queryKey: ['documents', 'library'],
    queryFn: ({ signal }) => fetchBasisLibrary(signal),
  })
