# Spec 001: Job search and application tracker

Status: **Draft — awaiting approval**
Date: 2026-12-10

## 1. Goal

A frontend-only React app where the user can:

1. Search job ads from Arbetsförmedlingen through the JobTech JobSearch API.
2. Import a job ad into a personal tracker with one click.
3. Track each application through stages until it ends.

## 2. Scope

**In scope**

- Job search against the JobTech JobSearch API.
- A tracker list stored in the browser (`localStorage`).
- Status changes, notes and dates for each tracked job.

**Out of scope (later specs)**

- Backend (Express + MongoDB), user accounts, login.
- Email reminders, calendar integration, AI features.
- Deployment.

## 3. External API

- Base URL: `https://jobsearch.api.jobtechdev.se`
- No API key needed. CORS allows all origins (`access-control-allow-origin: *`), checked 2026-12-10.
- Endpoints used:
  - `GET /search?q=<text>&offset=<n>&limit=<n>`: free-text search. Returns `total.value` and `hits[]`.
  - `GET /ad/<id>`: one ad by id (optional, for refreshing a saved ad).
- Fields used from each hit:
  - `id`, `headline`, `employer.name`, `workplace_address.municipality`
  - `application_deadline`, `publication_date`, `webpage_url`, `logo_url`
  - `description.text` (shown shortened in search results)

## 4. User stories

1. As a job seeker, I can type a search term (e.g. "react utvecklare") and see matching job ads.
2. As a job seeker, I can load more results when there are more than one page.
3. As a job seeker, I can click "Track" on an ad to add it to my tracker.
4. As a job seeker, I see which search results I already track, so I do not add them twice.
5. As a job seeker, I can change a tracked job's status.
6. As a job seeker, I can add a note and an applied date to a tracked job.
7. As a job seeker, I can filter my tracker by status.
8. As a job seeker, I can remove a job from my tracker.
9. As a job seeker, my tracker is still there after I reload the page.

## 5. Data model

```ts
type ApplicationStatus = 'saved' | 'applied' | 'interview' | 'offer' | 'rejected';

type TrackedJob = {
  id: string;               // JobTech ad id
  headline: string;
  employerName: string;
  municipality: string | null;
  webpageUrl: string;
  logoUrl: string | null;
  applicationDeadline: string | null; // ISO date
  status: ApplicationStatus;
  appliedDate: string | null;         // ISO date, set by user
  notes: string;
  trackedAt: string;                  // ISO date-time, set on import
};
```

- Status is a string union, not an `enum` (`erasableSyntaxOnly` forbids `enum`).
- New imports start with status `saved`.
- Stored in `localStorage` under the key `job-tracker:v1` as `TrackedJob[]`.

## 6. Screens and behavior

The app has two views, switched with tabs at the top: **Search** and **My applications (n)**.

### 6.1 Search view

- A search form with a text input and a submit button. Submitting with an empty input does nothing.
- 20 results per page. A "Load more" button fetches the next page and appends it.
- Each result card shows: logo (if any), headline, employer, municipality, deadline, a short description, a link to the ad on Platsbanken, and a "Track" button.
- If the ad is already tracked, the button reads "Tracked" and is disabled.
- States: idle (prompt to search), loading, error (message + retry), no results.

### 6.2 Tracker view

- A list of tracked jobs, newest first.
- A status filter: All, Saved, Applied, Interview, Offer, Rejected, with a count for each.
- Each item shows the ad fields plus:
  - a status dropdown,
  - an applied-date input,
  - a notes textarea,
  - a "Remove" button that asks for confirmation.
- Changing status to `applied` when `appliedDate` is empty sets it to today.
- An empty state when nothing is tracked.

## 7. Code structure

```
src/
  api/jobtech.ts          fetch functions + API response types
  types/job.ts            TrackedJob, ApplicationStatus
  hooks/useJobSearch.ts   search state: query, results, loading, error, paging
  hooks/useTrackedJobs.ts tracker state + localStorage sync
  components/             SearchView, JobCard, TrackerView, TrackedJobItem, StatusFilter
  App.tsx                 tabs + views
```

- Map the API response to app types in `api/jobtech.ts`, so components never touch raw API shapes.
- Use early returns for loading, error and empty states.

## 8. Acceptance criteria

- [ ] Searching "react" shows real results from the API.
- [ ] "Load more" appends the next 20 results.
- [ ] "Track" adds the job, and the button switches to "Tracked".
- [ ] Status, applied date and notes can be edited, and they survive a page reload.
- [ ] The status filter shows the right jobs and counts.
- [ ] Remove asks for confirmation, then deletes the job.
- [ ] A network failure shows an error message with a retry button.
- [ ] `npm run build` and `npm run lint` pass with no errors.

## 9. Open questions

1. UI language: English or Swedish? (The job ads themselves are in Swedish.)
2. Should the user also be able to add a job by hand, for jobs not listed on Arbetsförmedlingen?
3. Extra search filters now (municipality, remote work), or keep free text only for v1?
