import { municipalities } from '../data/municipalities';

type MunicipalitySelectProps = {
  id: string;
  label: string;
  emptyLabel: string; // text of the first option, which means "no municipality"
  value: string | null;
  onChange: (municipalityId: string | null) => void;
};

function MunicipalitySelect({ id, label, emptyLabel, value, onChange }: MunicipalitySelectProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value ?? ''} onChange={(event) => onChange(event.target.value || null)}>
        <option value="">{emptyLabel}</option>
        {municipalities.map((municipality) => (
          <option key={municipality.id} value={municipality.id}>
            {municipality.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default MunicipalitySelect;
