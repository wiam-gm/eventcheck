import { motion } from 'framer-motion';

const VARIANTS = {
  primary: 'btn-orchid-gradient text-white shadow-[var(--shadow-pink)] border border-transparent',
  navy: 'bg-velvet-gradient text-white hover:opacity-95 shadow-[var(--shadow-navy)] border border-white/10',
  secondary:
    'bg-surface/90 text-navy border border-border-warm hover:bg-pink-soft/50 hover:border-pink/40 backdrop-blur-sm',
  ghost: 'bg-transparent text-navy hover:bg-pink-soft/60 border border-transparent',
  danger: 'bg-danger text-white hover:bg-danger/90 border border-transparent',
  outline:
    'bg-transparent text-navy border-2 border-navy/70 dark:border-white/50 hover:bg-navy hover:text-white',
};

const SIZES = {
  sm: 'h-9 px-4 text-xs rounded-full gap-1.5',
  md: 'h-11 px-5 text-sm rounded-full gap-2',
  lg: 'h-12 px-7 text-sm rounded-full gap-2.5',
  icon: 'h-10 w-10 p-0 rounded-full',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || isLoading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      whileTap={isDisabled ? undefined : { scale: 0.96 }}
      whileHover={isDisabled ? undefined : { y: -1.5 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex cursor-pointer items-center justify-center font-display font-bold tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </motion.button>
  );
}
