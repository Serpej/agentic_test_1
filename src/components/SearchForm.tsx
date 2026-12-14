import { useState } from 'react';
import type { FormEvent } from 'react';
import type { RemoteFilter, SearchFilters } from '../types/job';
import MunicipalitySelect from './MunicipalitySelect';

const REMOTE_OPTIONS: { value: RemoteFilter; label: string }[] = [
  { value: 'onsite', label: 'På plats' },
  { value: 'remote', label: 'Distans' },
  { value: 'any', label: 'Båda' },
];

type SearchFormProps = {
  initialFilters: SearchFilters;
  onSearch: (filters: SearchFilters) => void;
};

// Keeps its own draft values. Nothing is searched until the form is submitted.
function SearchForm({ initialFilters, onSearch }: SearchFormProps) {
  const [query, setQuery] = useState(initialFilters.query);
  const [municipalityId, setMunicipalityId] = useState(initialFilters.municipalityId);
  const [remote, setRemote] = useState(initialFilters.remote);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch({ query: query.trim(), municipalityId, remote });
  };

  return (
    <form className="panel search-form" onSubmit={handleSubmit} role="search">
      <div className="field">
        <label htmlFor="search-query">Fritext</label>
        <input
          id="search-query"
          type="search"
          value={query}
          placeholder="T.ex. react, sjuksköterska, Volvo"
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <MunicipalitySelect
        id="search-municipality"
        label="Kommun"
        emptyLabel="Alla kommuner"
        value={municipalityId}
        onChange={setMunicipalityId}
      />

      <fieldset className="field radio-group">
        <legend>Arbetsplats</legend>
        {REMOTE_OPTIONS.map((option) => (
          <label key={option.value} className="radio-option">
            <input
              type="radio"
              name="remote"
              value={option.value}
              checked={remote === option.value}
              onChange={() => setRemote(option.value)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>

      <button type="submit" className="button">
        Sök
      </button>
    </form>
  );
}

export default SearchForm;
