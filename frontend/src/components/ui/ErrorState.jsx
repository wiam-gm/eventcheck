import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({
  title = 'Unable to load content',
  message = 'Something unexpected happened. Please try again.',
  onRetry,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-danger/20 bg-danger-bg/50 px-6 py-12 text-center ${className}`}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-bg text-danger">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-navy-soft">{message}</p>
      {onRetry && (
        <Button
          variant="navy"
          size="sm"
          className="mt-5"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </div>
  );
}
