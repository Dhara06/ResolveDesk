import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

export default function PasswordField({
  id,
  label = 'Password',
  value,
  onChange,
  autoComplete,
  error,
  hint,
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className={`input-wrap${error ? ' input-wrap-error' : ''}`}>
        <input
          id={id}
          name={id}
          type={isVisible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          required
        />
        <button
          className="password-toggle"
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={isVisible}
        >
          {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <span className="field-error" id={`${id}-error`}>{error}</span>}
      {hint && !error && <span className="field-hint" id={`${id}-hint`}>{hint}</span>}
    </div>
  );
}
