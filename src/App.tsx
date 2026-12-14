import { useState } from 'react';
import AppliedView from './components/AppliedView';
import SearchView from './components/SearchView';
import { useAppliedJobs } from './hooks/useAppliedJobs';
import { useJobSearch } from './hooks/useJobSearch';
import type { JobSearchResult } from './types/job';
import { todayIsoDate } from './utils/date';
import './App.css';

type Tab = 'search' | 'applied';

function App() {
  // Not saved anywhere: a reload always opens the search tab.
  const [activeTab, setActiveTab] = useState<Tab>('search');
  const jobSearch = useJobSearch();
  const appliedJobs = useAppliedJobs();

  const handleApply = (job: JobSearchResult) => {
    appliedJobs.addJob({
      id: job.id,
      headline: job.headline,
      employerName: job.employerName,
      municipality: job.municipality,
      webpageUrl: job.webpageUrl,
      source: 'jobtech',
      appliedDate: todayIsoDate(),
      savedAt: new Date().toISOString(),
    });
  };

  return (
    <>
      <header className="navbar">
        <h1 className="app-title">Jobbsök</h1>
        <nav className="tabs" role="tablist" aria-label="Vyer">
          <button
            type="button"
            role="tab"
            id="tab-search"
            aria-controls="panel-search"
            aria-selected={activeTab === 'search'}
            className="tab"
            onClick={() => setActiveTab('search')}
          >
            Sök jobb
          </button>
          <button
            type="button"
            role="tab"
            id="tab-applied"
            aria-controls="panel-applied"
            aria-selected={activeTab === 'applied'}
            className="tab"
            onClick={() => setActiveTab('applied')}
          >
            Mina ansökningar ({appliedJobs.jobs.length})
          </button>
        </nav>
      </header>

      {/* Both views stay mounted, so search results and form input survive a tab switch. */}
      <main className="content">
        <section id="panel-search" role="tabpanel" aria-labelledby="tab-search" hidden={activeTab !== 'search'}>
          <SearchView jobSearch={jobSearch} appliedIds={appliedJobs.appliedIds} onApply={handleApply} />
        </section>
        <section id="panel-applied" role="tabpanel" aria-labelledby="tab-applied" hidden={activeTab !== 'applied'}>
          <AppliedView
            jobs={appliedJobs.jobs}
            onAdd={appliedJobs.addJob}
            onUpdateDate={appliedJobs.updateDate}
            onRemove={appliedJobs.removeJob}
          />
        </section>
      </main>
    </>
  );
}

export default App;
