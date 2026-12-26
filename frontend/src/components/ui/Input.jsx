import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, error, hint, leftIcon, rightElement, className = '', id, ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block font-display text-xs font-bold text-navy">
          {label}
          {props.required && <span className="ml-0.5 text-pink-hover">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 text-navy-muted">{leftIcon}</span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={`h-11 w-full rounded-xl border bg-surface px-3.5 text-sm text-navy placeholder:text-navy-muted/70 transition-all duration-200 focus:border-pink focus:ring-3 focus:ring-pink/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-cream-light disabled:opacity-70 ${
            leftIcon ? 'pl-10' : ''
          } ${rightElement ? 'pr-11' : ''} ${
            error ? 'border-danger focus:border-danger focus:ring-danger/15' : 'border-border-warm'
          } ${className}`}
          {...props}
        />
        {rightElement && <div className="absolute right-2.5 flex items-center">{rightElement}</div>}
      </div>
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
