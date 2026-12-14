import type { JobSearchResult } from '../types/job';

type JobCardProps = {
  job: JobSearchResult;
  isApplied: boolean;
  onApply: (job: JobSearchResult) => void;
};

function JobCard({ job, isApplied, onApply }: JobCardProps) {
  return (
    <article className="card job-card">
      <div className="job-card-header">
        {job.logoUrl && <img className="job-logo" src={job.logoUrl} alt="" loading="lazy" />}
        <div>
          <h3>{job.headline}</h3>
          <p className="job-meta">
            {job.employerName}
            {job.municipality && ` · ${job.municipality}`}
          </p>
        </div>
      </div>

      {job.applicationDeadline && (
        <p className="job-meta">Sista ansökningsdag: {job.applicationDeadline}</p>
      )}
      {job.shortDescription && <p className="job-description">{job.shortDescription}</p>}

      <div className="card-actions">
        {job.webpageUrl && (
          <a href={job.webpageUrl} target="_blank" rel="noreferrer">
            Visa annonsen
          </a>
        )}
        <button
          type="button"
          className={isApplied ? 'button button-applied' : 'button'}
          disabled={isApplied}
          onClick={() => onApply(job)}
        >
          Sökt
        </button>
      </div>
    </article>
  );
}

export default JobCard;
