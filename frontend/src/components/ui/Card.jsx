export function Card({ children, className = '', padding = 'p-6', ...props }) {
  return (
    <div
      className={`rounded-[var(--radius-card)] border border-border-warm/80 bg-surface shadow-[var(--shadow-card)] ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
