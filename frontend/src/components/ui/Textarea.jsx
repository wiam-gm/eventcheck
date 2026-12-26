import { forwardRef } from 'react';

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, className = '', id, rows = 4, ...props },
  ref
) {
  const fieldId = id || props.name;
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block font-display text-xs font-bold text-navy">
          {label}
          {props.required && <span className="ml-0.5 text-pink-hover">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-navy placeholder:text-navy-muted/70 transition-all duration-200 focus:border-pink focus:ring-3 focus:ring-pink/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-cream-light ${
          error ? 'border-danger focus:border-danger focus:ring-danger/15' : 'border-border-warm'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-navy-muted">{hint}</p>
      ) : null}
    </div>
  );
});
