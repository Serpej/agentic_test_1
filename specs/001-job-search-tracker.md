# Spec 001: Job search and applied-jobs list

Status: **Approved**
Created: 2026-12-10. Updated: 2026-12-12 (open questions answered), 2026-12-14 (styling, date rules, paging errors, smaller behavior).

## 1. Goal

A frontend-only React app where the user can:

1. Search job ads from Arbetsförmedlingen through the JobTech JobSearch API, with free text, a municipality filter and a remote filter.
2. Mark an ad as applied with one click ("Sökt"). This saves it to a personal list.
3. Add a job by hand, for jobs found outside Arbetsförmedlingen.
4. See the list of applied jobs with the date applied, and remove jobs from it.

## 2. Scope

**In scope**

- Job search against the JobTech JobSearch API.
- A list of applied jobs, stored in the browser (`localStorage`).
- Adding a job by hand.
- The UI text is in Swedish. The code (names, comments, types) is in English.

**Out of scope (later specs)**

- Application status (interview, offer, rejected), notes, deadlines in the list.
- Backend (Express + MongoDB), user accounts, login.
- Email reminders, calendar integration, AI features.
- An AI summary of the job description on the result card (planned for spec 002, using a local AI). Spec 001 shows a shortened description instead.
- Deployment.

## 3. External APIs

### 3.1 JobTech JobSearch API

- Base URL: `https://jobsearch.api.jobtechdev.se`
- No API key needed. CORS allows all origins (`access-control-allow-origin: *`), checked 2026-12-10.
- Endpoint: `GET /search`
- Query parameters used:

| Parameter      | Value                                | Notes |
| -------------- | ------------------------------------ | ----- |
| `q`            | free text; left out when empty       | Searches the ad's headline, description and employer name. The API cannot search only the headline. |
| `municipality` | one municipality concept id          | Example: Stockholm = `AvNB_uwa_6n6`. |
| `remote`       | `false`, `true`, or left out         | See section 6.1. The API decides this by matching phrases in the ad text, so it is a good guess, not a guarantee. |
| `offset`       | 0, 20, 40, …                          | Paging. |
| `limit`        | `20`                                 | Results per page. |

- Response: `total.value` (number of hits) and `hits[]`.
- Fields used from each hit:
  - `id`, `headline`, `employer.name`, `workplace_address.municipality`
  - `application_deadline`, `webpage_url`, `logo_url`
  - `description.text` (shown shortened on the result card)

Checked 2026-12-12: a search with no `q` works. `remote=true` (529 hits) plus `remote=false` (41,540 hits) adds up to all ads (42,069).

### 3.2 Municipality list

- Source: the JobTech Taxonomy API, `GET https://taxonomy.api.jobtechdev.se/v1/taxonomy/specific/concepts/municipality`. No key needed. It returns 290 municipalities.
- Each item has `taxonomy/id` (the concept id) and `taxonomy/preferred-label` (the name).
- The list is fetched once while writing the code. It is saved as a static file, `src/data/municipalities.ts`, sorted by name in Swedish order (`localeCompare` with `'sv'`). Reason: municipalities change very rarely, and a static file means no loading or error state for the dropdown.

## 4. User stories

1. As a job seeker, I see jobs in Stockholm municipality that are not remote as soon as I open the app.
2. As a job seeker, I can search with free text, one municipality and a remote choice, or any mix of these.
3. As a job seeker, I can load more results when there is more than one page.
4. As a job seeker, I can click "Sökt" on an ad to save it to my list of applied jobs.
5. As a job seeker, I see which search results are already in my list, so I do not add them twice.
6. As a job seeker, I can add a job by hand when I found it outside Arbetsförmedlingen.
7. As a job seeker, I can change the date I applied to a job.
8. As a job seeker, I can remove a job from my list.
9. As a job seeker, my list is still there after I reload the page.

## 5. Data model

```ts
type JobSource = 'jobtech' | 'manual';

type AppliedJob = {
  id: string;                  // JobTech ad id, or crypto.randomUUID() for manual jobs
  headline: string;
  employerName: string;
  municipality: string | null; // municipality name
  webpageUrl: string | null;
  source: JobSource;           // set by the app, never chosen by the user
  appliedDate: string;         // ISO date (YYYY-MM-DD), defaults to today, editable
  savedAt: string;             // ISO date-time, set when the job is saved
};

type RemoteFilter = 'onsite' | 'remote' | 'any';
```

- `JobSource` and `RemoteFilter` are string unions, not `enum`s (`erasableSyntaxOnly` forbids `enum`).
- Stored in `localStorage` under the key `applied-jobs:v1` as `AppliedJob[]`.
- "Today" means the user's local date, not the UTC date.

## 6. Screens and behavior

The app has two views, switched with tabs at the top: **Sök jobb** and **Mina ansökningar (n)**, where n is the number of saved jobs. The active tab is not saved: a reload always opens **Sök jobb**.

### 6.1 Search view (Sök jobb)

**Search form**

- **Fritext**: a text input. It may be empty.
- **Kommun**: a dropdown with all 290 municipalities by name. One can be chosen. The first option is "Alla kommuner", which leaves out the `municipality` parameter.
- **Arbetsplats**: a radio group with 3 choices:

| Label     | `RemoteFilter` | API parameter     |
| --------- | -------------- | ----------------- |
| På plats  | `'onsite'`     | `remote=false`    |
| Distans   | `'remote'`     | `remote=true`     |
| Båda      | `'any'`        | (left out)        |

- A **Sök** button runs the search. Pressing Enter in the form also runs it (the form uses `onSubmit`).
- Changing a filter does not search by itself. Only **Sök** or Enter runs a search.
- A new search always starts from page 1 (`offset=0`) and replaces the old results.
- Default values: empty free text, Kommun = Stockholm, Arbetsplats = På plats.
- When the app opens, it runs a search with the default values.

**Results**

- A line with the number of hits, e.g. "6 314 jobb".
- 20 results per page. A **Visa fler** button fetches the next page and appends it. It is hidden when all hits are shown.
- The API refuses `offset` above 2000 (found 2026-12-14), so at most 2,020 hits can be loaded. After that, **Visa fler** is hidden and a note says: "Visar de första 2 020 jobben. Gör sökningen smalare för att se fler."
- Each result card shows: logo (if any), headline, employer, municipality, last application date (if any), a short description, a link to the ad ("Visa annonsen"), and a **Sökt** button.
- Short description: `description.text` cut to about 200 characters at a word boundary, with "…" added when it was cut.
- Dates are shown as YYYY-MM-DD.
- Clicking **Sökt** saves the job with `source: 'jobtech'` and `appliedDate` = today.
- If the job is already in the list, the **Sökt** button is disabled and green (see section 7).
- States: loading, error (message + "Försök igen" button), no results ("Inga jobb hittades").
- If **Visa fler** fails, the results already shown stay. Below them is an error message ("Kunde inte hämta fler jobb.") and a **Försök igen** button that fetches the same page again.

### 6.2 Applied-jobs view (Mina ansökningar)

**Add a job by hand**

- A form with:
  - **Titel**: required.
  - **Arbetsgivare**: required.
  - **Länk**: optional, an `<input type="url">`.
  - **Kommun**: optional, the same municipality list, with the first option "Ingen vald".
  - **Sökt datum**: an `<input type="date">`, defaults to today, `max` = today. Required.
- A **Spara** button. The job gets `source: 'manual'`.
- Title and employer are trimmed. If one of them is empty after trimming, the job is not saved and the field shows an error.
- After saving, the form is cleared and the date is reset to today.

**The list**

- Sorted by `appliedDate`, newest first.
- Each item shows: headline, employer, municipality (if any), link (if any), and a **Manuell** tag when `source` is `'manual'`.
- Each item has an editable **Sökt datum** (`<input type="date">`, `max` = today). A change is saved right away.
- If the date field is cleared (empty value), the change is ignored and the old date stays.
- Each item has a **Ta bort** button. It asks for confirmation ("Ta bort det här jobbet?") before deleting.
- An empty state when the list is empty: "Du har inte sparat några jobb än."

## 7. Styling

- Plain CSS: global styles and color variables in `src/index.css`, component styles in `src/App.css`. No CSS framework.
- Colors are CSS custom properties on `:root`:

| Variable          | Value     | Used for |
| ----------------- | --------- | -------- |
| `--color-bg`      | `#F2F0EF` | Main page background (off-white). |
| `--color-primary` | `#4682B4` | Background of the navbar/tab bar, the active tab and buttons (steel blue). |
| `--color-applied` | `#4BB446` | Background of the disabled **Sökt** button when the job is already applied. |
| `--color-accent`  | `#B47846` | Background of small details: the **Manuell** tag, the hit-count badge. |
| `--color-text`    | `#111111` | All text, on every background above. |

- Steel blue, green and brown are background colors only. They are never used as text color.
- All text uses `--color-text`. It meets WCAG AA (4.5:1 for normal text) on every background:

| Background | Ratio with `#111111` |
| ---------- | -------------------- |
| `#F2F0EF`  | 16.6:1 |
| `#4682B4`  | 4.6:1  |
| `#4BB446`  | 7.1:1  |
| `#B47846`  | 5.1:1  |

- White text is not used on the colored backgrounds: it gives 4.1:1 on steel blue, 2.7:1 on green and 3.7:1 on brown, all below 4.5:1.

## 8. Code structure

```
src/
  api/jobtech.ts             search fetch function + API response types + mapping to app types
  data/municipalities.ts     static list: { id: string; name: string }[]
  types/job.ts               AppliedJob, JobSource, RemoteFilter, JobSearchResult
  utils/date.ts              todayIsoDate(): local date as YYYY-MM-DD
  hooks/useJobSearch.ts      search state: filters, results, total, loading, error, paging
  hooks/useAppliedJobs.ts    list state + localStorage sync: add, updateDate, remove
  components/
    SearchView.tsx           SearchForm + results
    SearchForm.tsx
    JobCard.tsx
    AppliedView.tsx          ManualJobForm + list
    ManualJobForm.tsx
    AppliedJobItem.tsx
    MunicipalitySelect.tsx   shared by SearchForm and ManualJobForm
  App.tsx                    tabs + views
```

- Map the API response to app types in `api/jobtech.ts`, so components never touch raw API shapes.
- Use early returns for loading, error and empty states.
- Component files export only components (`react-refresh` rule).

## 9. Acceptance criteria

- [ ] Opening the app shows jobs in Stockholm that are not remote, without clicking anything.
- [ ] Searching "react" with Kommun = Alla kommuner and Arbetsplats = Båda shows real results.
- [ ] Each Arbetsplats choice sends the right `remote` value, or leaves it out (check in the browser's Network tab).
- [ ] "Visa fler" appends the next 20 results and hides when all are shown.
- [ ] "Sökt" saves the job with today's date, and the button becomes disabled.
- [ ] A manual job cannot be saved without a title and an employer.
- [ ] Manual jobs show the "Manuell" tag. JobTech jobs do not.
- [ ] The applied date can be changed, and the change survives a page reload.
- [ ] "Ta bort" asks for confirmation, then deletes the job.
- [ ] The list and the tab count survive a page reload.
- [ ] A network failure shows an error message with a "Försök igen" button.
- [ ] A failed "Visa fler" keeps the shown results and shows the error and "Försök igen" below them.
- [ ] A future date cannot be picked. Clearing a saved job's date keeps the old date.
- [ ] Changing a filter does not search until "Sök" or Enter.
- [ ] Page background is `#F2F0EF`, navbar and buttons have a `#4682B4` background, and an applied "Sökt" button has a `#4BB446` background.
- [ ] All text is `#111111`. No text uses steel blue, green or brown.
- [ ] `npm run build` and `npm run lint` pass with no errors.

## 10. Decisions (answered 2026-12-12 and 2026-12-14)

1. UI language: Swedish. The code stays in English.
2. Manual jobs: yes. Title and employer are required. Link and municipality are optional. There is no deadline field.
3. Filters: one municipality at a time, chosen by name. A remote radio group with 3 choices. Default: Stockholm municipality, on site.
4. No application status. The list holds only applied jobs with an editable date.
5. The source (`jobtech` or `manual`) is set by the app and shown only as a tag.
6. Free text uses the API's `q` as it is (headline, description and employer).
7. Styling: plain CSS. Off-white page, steel blue navbar and buttons, green applied button, brown details. These are background colors only. All text is `#111111` (section 7).
8. Applied dates cannot be in the future. An empty date is ignored.
9. A failed "Visa fler" keeps the results and shows the error with "Försök igen".
10. Short description: about 200 characters. Spec 002 replaces it with a summary from a local AI.
11. Filters search only on "Sök" or Enter. A new search starts at page 1. The active tab is not saved. Dates show as YYYY-MM-DD.
