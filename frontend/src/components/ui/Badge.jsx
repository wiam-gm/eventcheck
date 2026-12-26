const BADGE_VARIANTS = {
  navy: 'bg-navy text-white',
  pink: 'bg-pink-soft text-navy dark:text-[#FF99C5] border border-pink/35',
  pinkSolid: 'bg-pink text-white',
  cream: 'bg-cream text-navy border border-border-warm',
  success: 'bg-success-bg text-success border border-success/20',
  danger: 'bg-danger-bg text-danger border border-danger/20',
  warning: 'bg-warning-bg text-warning border border-warning/25',
  surface: 'bg-surface/90 text-navy border border-border-warm backdrop-blur-sm',
};

export function Badge({ children, variant = 'cream', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-display text-[11px] font-bold tracking-wide uppercase ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.cream
      } ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
