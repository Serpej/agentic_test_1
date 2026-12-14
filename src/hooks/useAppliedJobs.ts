import { useEffect, useMemo, useState } from 'react';
import type { AppliedJob } from '../types/job';
import { todayIsoDate } from '../utils/date';

const STORAGE_KEY = 'applied-jobs:v1';

function loadJobs(): AppliedJob[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed as AppliedJob[];
  } catch {
    // Broken JSON or blocked storage: start with an empty list instead of crashing.
    return [];
  }
}

// Newest applied date first. Same date: the most recently saved first.
function compareNewestFirst(a: AppliedJob, b: AppliedJob): number {
  if (a.appliedDate !== b.appliedDate) return b.appliedDate.localeCompare(a.appliedDate);
  return b.savedAt.localeCompare(a.savedAt);
}

export function useAppliedJobs() {
  // Passing the function (not its result) makes React read localStorage only on the first render.
  const [jobs, setJobs] = useState<AppliedJob[]>(loadJobs);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  }, [jobs]);

  const sortedJobs = useMemo(() => [...jobs].sort(compareNewestFirst), [jobs]);
  const appliedIds = useMemo(() => new Set(jobs.map((job) => job.id)), [jobs]);

  const addJob = (job: AppliedJob) => {
    setJobs((current) => {
      if (current.some((saved) => saved.id === job.id)) return current;
      return [...current, job];
    });
  };

  const updateDate = (id: string, appliedDate: string) => {
    if (!appliedDate) return;
    if (appliedDate > todayIsoDate()) return;

    setJobs((current) => current.map((job) => (job.id === id ? { ...job, appliedDate } : job)));
  };

  const removeJob = (id: string) => {
    setJobs((current) => current.filter((job) => job.id !== id));
  };

  return { jobs: sortedJobs, appliedIds, addJob, updateDate, removeJob };
}
