import { useState } from 'react';
import type { FormEvent } from 'react';
import { municipalities } from '../data/municipalities';
import type { AppliedJob } from '../types/job';
import { todayIsoDate } from '../utils/date';
import MunicipalitySelect from './MunicipalitySelect';

type FieldErrors = {
  headline?: string;
  employerName?: string;
};

type ManualJobFormProps = {
  onAdd: (job: AppliedJob) => void;
};

function ManualJobForm({ onAdd }: ManualJobFormProps) {
  const [headline, setHeadline] = useState('');
  const [employerName, setEmployerName] = useState('');
  const [webpageUrl, setWebpageUrl] = useState('');
  const [municipalityId, setMunicipalityId] = useState<string | null>(null);
  const [appliedDate, setAppliedDate] = useState(todayIsoDate);
  const [errors, setErrors] = useState<FieldErrors>({});

  const resetForm = () => {
    setHeadline('');
    setEmployerName('');
    setWebpageUrl('');
    setMunicipalityId(null);
    setAppliedDate(todayIsoDate());
    setErrors({});
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedHeadline = headline.trim();
    const trimmedEmployer = employerName.trim();
    const nextErrors: FieldErrors = {};
    if (!trimmedHeadline) nextErrors.headline = 'Fyll i en titel.';
    if (!trimmedEmployer) nextErrors.employerName = 'Fyll i en arbetsgivare.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!appliedDate || appliedDate > todayIsoDate()) return;

    const municipality = municipalities.find((item) => item.id === municipalityId);

    onAdd({
      id: crypto.randomUUID(),
      headline: trimmedHeadline,
      employerName: trimmedEmployer,
      municipality: municipality?.name ?? null,
      webpageUrl: webpageUrl.trim() || null,
      source: 'manual',
      appliedDate,
      savedAt: new Date().toISOString(),
    });
    resetForm();
  };

  return (
    <form className="panel manual-form" onSubmit={handleSubmit}>
      <h2>Lägg till jobb</h2>

      <div className="field">
        <label htmlFor="manual-headline">Titel</label>
        <input
          id="manual-headline"
          value={headline}
          aria-invalid={Boolean(errors.headline)}
          aria-describedby={errors.headline ? 'manual-headline-error' : undefined}
          onChange={(event) => setHeadline(event.target.value)}
        />
        {errors.headline && (
          <p id="manual-headline-error" className="field-error">
            {errors.headline}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="manual-employer">Arbetsgivare</label>
        <input
          id="manual-employer"
          value={employerName}
          aria-invalid={Boolean(errors.employerName)}
          aria-describedby={errors.employerName ? 'manual-employer-error' : undefined}
          onChange={(event) => setEmployerName(event.target.value)}
        />
        {errors.employerName && (
          <p id="manual-employer-error" className="field-error">
            {errors.employerName}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="manual-url">Länk</label>
        <input
          id="manual-url"
          type="url"
          value={webpageUrl}
          placeholder="https://"
          onChange={(event) => setWebpageUrl(event.target.value)}
        />
      </div>

      <MunicipalitySelect
        id="manual-municipality"
        label="Kommun"
        emptyLabel="Ingen vald"
        value={municipalityId}
        onChange={setMunicipalityId}
      />

      <div className="field">
        <label htmlFor="manual-date">Sökt datum</label>
        <input
          id="manual-date"
          type="date"
          required
          max={todayIsoDate()}
          value={appliedDate}
          onChange={(event) => setAppliedDate(event.target.value)}
        />
      </div>

      <button type="submit" className="button">
        Spara
      </button>
    </form>
  );
}

export default ManualJobForm;
