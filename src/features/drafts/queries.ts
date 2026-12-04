import { queryOptions } from '@tanstack/react-query'
import { fetchDraft, fetchDraftProfiles, fetchRecentDrafts } from './api'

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
