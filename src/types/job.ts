// Where an applied job came from. Set by the app, never chosen by the user.
export type JobSource = 'jobtech' | 'manual';

// A job the user has applied to. Stored in localStorage.
export type AppliedJob = {
  id: string; // JobTech ad id, or crypto.randomUUID() for manual jobs
  headline: string;
  employerName: string;
  municipality: string | null; // municipality name
  webpageUrl: string | null;
  source: JobSource;
  appliedDate: string; // ISO date (YYYY-MM-DD), local date
  savedAt: string; // ISO date-time, set when the job is saved
};

// The "Arbetsplats" choice in the search form.
export type RemoteFilter = 'onsite' | 'remote' | 'any';

export type SearchFilters = {
  query: string;
  municipalityId: string | null; // null means "Alla kommuner"
  remote: RemoteFilter;
};

// One search result, already mapped from the raw API shape.
export type JobSearchResult = {
  id: string;
  headline: string;
  employerName: string;
  municipality: string | null;
  applicationDeadline: string | null; // YYYY-MM-DD
  webpageUrl: string | null;
  logoUrl: string | null;
  shortDescription: string;
};
