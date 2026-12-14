import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_LOADABLE_RESULTS, searchJobs } from '../api/jobtech';
import { STOCKHOLM_ID } from '../data/municipalities';
import type { JobSearchResult, SearchFilters } from '../types/job';

export const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  municipalityId: STOCKHOLM_ID,
  remote: 'onsite',
};

type SearchStatus = 'loading' | 'error' | 'success';
type LoadMoreStatus = 'idle' | 'loading' | 'error';

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

// Removes jobs that are already shown. Ads can move between pages while paging.
function appendUnique(current: JobSearchResult[], next: JobSearchResult[]): JobSearchResult[] {
  const shownIds = new Set(current.map((job) => job.id));
  return [...current, ...next.filter((job) => !shownIds.has(job.id))];
}

export function useJobSearch() {
  const [jobs, setJobs] = useState<JobSearchResult[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<SearchStatus>('loading');
  const [loadMoreStatus, setLoadMoreStatus] = useState<LoadMoreStatus>('idle');

  // The filters of the last search. "Visa fler" pages with these, not with the form's current values.
  const activeFiltersRef = useRef<SearchFilters>(DEFAULT_FILTERS);
  // Only the newest request may update state, so older ones are aborted.
  const controllerRef = useRef<AbortController | null>(null);

  const startRequest = useCallback((): AbortSignal => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    return controller.signal;
  }, []);

  // State is set only in the promise callbacks, after the request has finished.
  const fetchFirstPage = useCallback((filters: SearchFilters, signal: AbortSignal) => {
    searchJobs(filters, 0, signal).then(
      (page) => {
        setJobs(page.jobs);
        setTotal(page.total);
        setStatus('success');
      },
      (error: unknown) => {
        if (isAbortError(error)) return;
        setStatus('error');
      },
    );
  }, []);

  // Runs the default search once, when the app opens.
  useEffect(() => {
    fetchFirstPage(DEFAULT_FILTERS, startRequest());
    return () => controllerRef.current?.abort();
  }, [startRequest, fetchFirstPage]);

  const search = (filters: SearchFilters) => {
    activeFiltersRef.current = filters;
    setStatus('loading');
    setLoadMoreStatus('idle');
    fetchFirstPage(filters, startRequest());
  };

  const retrySearch = () => search(activeFiltersRef.current);

  // Also used as the retry after a failed "Visa fler": it fetches the same page again.
  const loadMore = async () => {
    const signal = startRequest();
    setLoadMoreStatus('loading');

    try {
      const page = await searchJobs(activeFiltersRef.current, jobs.length, signal);
      setJobs((current) => appendUnique(current, page.jobs));
      setTotal(page.total);
      setLoadMoreStatus('idle');
    } catch (error) {
      if (isAbortError(error)) return;
      setLoadMoreStatus('error');
    }
  };

  const loadableTotal = Math.min(total, MAX_LOADABLE_RESULTS);

  return {
    jobs,
    total,
    status,
    loadMoreStatus,
    hasMore: jobs.length < loadableTotal,
    isCapped: total > MAX_LOADABLE_RESULTS && jobs.length >= loadableTotal,
    search,
    retrySearch,
    loadMore,
  };
}
