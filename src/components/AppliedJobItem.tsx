import type { AppliedJob } from '../types/job';
import { todayIsoDate } from '../utils/date';

type AppliedJobItemProps = {
  job: AppliedJob;
  onUpdateDate: (id: string, appliedDate: string) => void;
  onRemove: (id: string) => void;
};

function AppliedJobItem({ job, onUpdateDate, onRemove }: AppliedJobItemProps) {
  const dateInputId = `applied-date-${job.id}`;

  const handleRemove = () => {
    if (!window.confirm('Ta bort det här jobbet?')) return;
    onRemove(job.id);
  };

  return (
    <article className="card applied-item">
      <div>
        <h3>
          {job.headline}
          {job.source === 'manual' && <span className="badge tag">Manuell</span>}
        </h3>
        <p className="job-meta">
          {job.employerName}
          {job.municipality && ` · ${job.municipality}`}
        </p>
        {job.webpageUrl && (
          <a href={job.webpageUrl} target="_blank" rel="noreferrer">
            Visa annonsen
          </a>
        )}
      </div>

      <div className="card-actions">
        <div className="field field-inline">
          <label htmlFor={dateInputId}>Sökt datum</label>
          {/* Controlled input: a cleared or future value is ignored by onUpdateDate, so the old date stays. */}
          <input
            id={dateInputId}
            type="date"
            max={todayIsoDate()}
            value={job.appliedDate}
            onChange={(event) => onUpdateDate(job.id, event.target.value)}
          />
        </div>
        <button type="button" className="button" onClick={handleRemove}>
          Ta bort
        </button>
      </div>
    </article>
  );
}

export default AppliedJobItem;
