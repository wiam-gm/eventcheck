import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = forwardRef(function Select(
  { label, error, hint, options = [], children, className = '', id, ...props },
  ref
) {
  const selectId = id || props.name;
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block font-display text-xs font-bold text-navy">
          {label}
          {props.required && <span className="ml-0.5 text-pink-hover">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error)}
          className={`h-11 w-full appearance-none rounded-xl border bg-surface pr-10 pl-3.5 text-sm text-navy transition-all duration-200 focus:border-pink focus:ring-3 focus:ring-pink/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-cream-light ${
            error ? 'border-danger' : 'border-border-warm'
          } ${className}`}
          {...props}
        >
          {options.length > 0
            ? options.map((opt) =>
                typeof opt === 'string' ? (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ) : (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                )
              )
            : children}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-navy-muted" />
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
