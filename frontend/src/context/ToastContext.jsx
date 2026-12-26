import { createContext, useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    classes: 'border-success/25 bg-surface text-navy',
    accent: 'text-success bg-success-bg',
  },
  error: {
    icon: AlertCircle,
    classes: 'border-danger/25 bg-surface text-navy',
    accent: 'text-danger bg-danger-bg',
  },
  warning: {
    icon: AlertTriangle,
    classes: 'border-warning/25 bg-surface text-navy',
    accent: 'text-warning bg-warning-bg',
  },
  info: {
    icon: Info,
    classes: 'border-navy/15 bg-surface text-navy',
    accent: 'text-navy bg-cream-light',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message, type = 'info', duration = 4200 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      showToast,
      dismiss,
      success: (message, title = 'Success') => showToast({ type: 'success', title, message }),
      error: (message, title = 'Error') => showToast({ type: 'error', title, message }),
      warning: (message, title = 'Heads up') => showToast({ type: 'warning', title, message }),
      info: (message, title = 'Notice') => showToast({ type: 'info', title, message }),
    }),
    [showToast, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const config = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
            const Icon = config.icon;
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.95 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-[var(--shadow-card-hover)] ${config.classes}`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${config.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  {toast.title && (
                    <p className="font-display text-sm font-bold leading-tight text-navy">
                      {toast.title}
                    </p>
                  )}
                  {toast.message && (
                    <p className="mt-0.5 text-xs leading-relaxed text-navy-soft">{toast.message}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 text-navy-muted transition hover:bg-cream hover:text-navy"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
