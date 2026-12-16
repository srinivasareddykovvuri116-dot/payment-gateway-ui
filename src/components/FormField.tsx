import type { InputHTMLAttributes, ReactNode } from 'react';
import {
  FIELD_ERROR_CLASS,
  FIELD_INPUT_CLASS,
  FIELD_LABEL_CLASS,
  FIELD_OK_CLASS,
} from './formStyles';

interface FormFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'name'> {
  id: string;
  label: string;
  error?: string;
  labelAside?: ReactNode;
  mono?: boolean;
}

export const FormField = ({
  id,
  label,
  error,
  labelAside,
  mono = false,
  className = '',
  ...inputProps
}: FormFieldProps) => {
  const errorId = `${id}-error`;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className={FIELD_LABEL_CLASS}>
          {label}
        </label>
        {labelAside}
      </div>

      <input
        id={id}
        name={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`${FIELD_INPUT_CLASS} ${mono ? 'font-mono' : ''} ${
          error ? FIELD_ERROR_CLASS : FIELD_OK_CLASS
        } ${className}`}
        {...inputProps}
      />

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};