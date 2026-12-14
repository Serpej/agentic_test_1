import type { JobSearchResult, RemoteFilter, SearchFilters } from '../types/job';

const BASE_URL = 'https://jobsearch.api.jobtechdev.se';

export const PAGE_SIZE = 20;

// The API rejects any offset above 2000, so at most 2020 hits can be loaded.
const MAX_OFFSET = 2000;
export const MAX_LOADABLE_RESULTS = MAX_OFFSET + PAGE_SIZE;

const SHORT_DESCRIPTION_LENGTH = 200;

// Only the fields the app uses. The real response has many more.
type ApiHit = {
  id: string;
  headline: string | null;
  employer: { name: string | null } | null;
  workplace_address: { municipality: string | null } | null;
  application_deadline: string | null;
  webpage_url: string | null;
  logo_url: string | null;
  description: { text: string | null } | null;
};

type ApiSearchResponse = {
  total: { value: number };
  hits: ApiHit[];
};

export type SearchPage = {
  total: number;
  jobs: JobSearchResult[];
};

const REMOTE_PARAM: Record<RemoteFilter, string | null> = {
  onsite: 'false',
  remote: 'true',
  any: null,
};

// Cuts text to about maxLength characters at a word boundary.
function shortenText(text: string, maxLength: number): string {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLength) return singleLine;

  const cut = singleLine.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  const wordSafeCut = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  return `${wordSafeCut.replace(/[\s.,;:!?-]+$/, '')}…`;
}

function toJobSearchResult(hit: ApiHit): JobSearchResult {
  return {
    id: hit.id,
    headline: hit.headline ?? 'Utan titel',
    employerName: hit.employer?.name ?? 'Okänd arbetsgivare',
    municipality: hit.workplace_address?.municipality ?? null,
    applicationDeadline: hit.application_deadline?.slice(0, 10) ?? null,
    webpageUrl: hit.webpage_url,
    logoUrl: hit.logo_url,
    shortDescription: shortenText(hit.description?.text ?? '', SHORT_DESCRIPTION_LENGTH),
  };
}

function buildSearchParams(filters: SearchFilters, offset: number): URLSearchParams {
  const params = new URLSearchParams({ offset: String(offset), limit: String(PAGE_SIZE) });

  if (filters.query) params.set('q', filters.query);
  if (filters.municipalityId) params.set('municipality', filters.municipalityId);

  const remote = REMOTE_PARAM[filters.remote];
  if (remote) params.set('remote', remote);

  return params;
}

export async function searchJobs(
  filters: SearchFilters,
  offset: number,
  signal?: AbortSignal,
): Promise<SearchPage> {
  const url = `${BASE_URL}/search?${buildSearchParams(filters, offset)}`;
  const response = await fetch(url, { headers: { accept: 'application/json' }, signal });

  if (!response.ok) {
    throw new Error(`JobTech search failed with status ${response.status}`);
  }

  const data = (await response.json()) as ApiSearchResponse;
  return {
    total: data.total.value,
    jobs: data.hits.map(toJobSearchResult),
  };
}
