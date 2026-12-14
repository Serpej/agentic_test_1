import type { AppliedJob } from '../types/job';
import AppliedJobItem from './AppliedJobItem';
import ManualJobForm from './ManualJobForm';

type AppliedViewProps = {
  jobs: AppliedJob[];
  onAdd: (job: AppliedJob) => void;
  onUpdateDate: (id: string, appliedDate: string) => void;
  onRemove: (id: string) => void;
};

type AppliedListProps = Omit<AppliedViewProps, 'onAdd'>;

function AppliedList({ jobs, onUpdateDate, onRemove }: AppliedListProps) {
  if (jobs.length === 0) return <p className="status-message">Du har inte sparat några jobb än.</p>;

  return (
    <ul className="card-list">
      {jobs.map((job) => (
        <li key={job.id}>
          <AppliedJobItem job={job} onUpdateDate={onUpdateDate} onRemove={onRemove} />
        </li>
      ))}
    </ul>
  );
}

function AppliedView({ jobs, onAdd, onUpdateDate, onRemove }: AppliedViewProps) {
  return (
    <>
      <ManualJobForm onAdd={onAdd} />
      <AppliedList jobs={jobs} onUpdateDate={onUpdateDate} onRemove={onRemove} />
    </>
  );
}

export default AppliedView;
