import { useId } from 'react';

const Input = ({ label, id, error, className = '', ...props }) => {
  const generatedId = useId();
  // Always associate the label with the control so clicking the label focuses
  // the field and screen readers announce the field name.
  const inputId = id || (label ? `field-${generatedId.replace(/:/g, '')}` : undefined);
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#402820]/[0.6]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`input-field ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={errorId}
        {...props}
      />
      {error && <p id={errorId} className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};

export default Input;
