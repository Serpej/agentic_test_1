import { DEFAULT_FILTERS } from '../hooks/useJobSearch';
import type { useJobSearch } from '../hooks/useJobSearch';
import type { JobSearchResult } from '../types/job';
import JobCard from './JobCard';
import SearchForm from './SearchForm';

type JobSearch = ReturnType<typeof useJobSearch>;

type SearchViewProps = {
  jobSearch: JobSearch;
  appliedIds: Set<string>;
  onApply: (job: JobSearchResult) => void;
};

type SearchResultsProps = SearchViewProps;

function SearchResults({ jobSearch, appliedIds, onApply }: SearchResultsProps) {
  const { jobs, total, status, loadMoreStatus, hasMore, isCapped, retrySearch, loadMore } = jobSearch;

  if (status === 'loading') return <p className="status-message">Laddar jobb…</p>;

  if (status === 'error') {
    return (
      <div className="status-message" role="alert">
        <p>Kunde inte hämta jobb. Kontrollera din anslutning.</p>
        <button type="button" className="button" onClick={retrySearch}>
          Försök igen
        </button>
      </div>
    );
  }

  if (jobs.length === 0) return <p className="status-message">Inga jobb hittades</p>;

  return (
    <section aria-label="Sökresultat">
      <p className="hit-count">
        <span className="badge">{total.toLocaleString('sv-SE')} jobb</span>
      </p>

      <ul className="card-list">
        {jobs.map((job) => (
          <li key={job.id}>
            <JobCard job={job} isApplied={appliedIds.has(job.id)} onApply={onApply} />
          </li>
        ))}
      </ul>

      {loadMoreStatus === 'error' && (
        <div className="status-message" role="alert">
          <p>Kunde inte hämta fler jobb.</p>
          <button type="button" className="button" onClick={loadMore}>
            Försök igen
          </button>
        </div>
      )}

      {hasMore && loadMoreStatus !== 'error' && (
        <button
          type="button"
          className="button load-more"
          disabled={loadMoreStatus === 'loading'}
          onClick={loadMore}
        >
          {loadMoreStatus === 'loading' ? 'Laddar…' : 'Visa fler'}
        </button>
      )}

      {isCapped && (
        <p className="status-message">
          Visar de första {jobs.length.toLocaleString('sv-SE')} jobben. Gör sökningen smalare för att se fler.
        </p>
      )}
    </section>
  );
}

function SearchView(props: SearchViewProps) {
  return (
    <>
      <SearchForm initialFilters={DEFAULT_FILTERS} onSearch={props.jobSearch.search} />
      <SearchResults {...props} />
    </>
  );
}

export default SearchView;
