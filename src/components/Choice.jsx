import { useId } from 'react';

// A row of radio buttons drawn as one segmented control.
export default function Choice({ label, value, options, onChange, hint }) {
  const name = useId();
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div>
        {Object.entries(options).map(([id, text]) => (
          <label key={id}><input type="radio" name={name} checked={String(value) === id} onChange={() => onChange(id)} /><span>{text}</span></label>
        ))}
      </div>
      {hint && <small>{hint}</small>}
    </fieldset>
  );
}
