import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Clock, RotateCcw, ShieldX, Ticket, User } from 'lucide-react';
import { formatTime } from '../../utils/formatters';
import { Button } from '../ui/Button';

export function ScanResultPanel({ scanResult, isProcessing, onReset }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
      <AnimatePresence mode="wait">
        {isProcessing ? (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[220px] flex-col items-center justify-center text-center"
          >
            <div className="h-11 w-11 animate-spin rounded-full border-[3px] border-navy/15 border-t-pink" />
            <p className="mt-4 font-display text-base font-bold text-navy">
              Verifying cryptographic signature…
            </p>
            <p className="mt-1 text-xs text-navy-muted">Checking atomic ticket status on server</p>
          </motion.div>
        ) : !scanResult ? (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[220px] flex-col items-center justify-center text-center"
          >
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-light text-navy-muted">
              <Ticket className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-navy">Ready for next scan</h3>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-navy-soft">
              Verified tickets transition immediately from <strong>VALIDE</strong> to{' '}
              <strong>UTILISE</strong> with an exact check-in timestamp.
            </p>
          </motion.div>
        ) : scanResult.result === 'SUCCESS' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border-2 border-success/35 bg-success-bg p-5"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-success text-white">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <div>
                <p className="font-mono text-[11px] font-bold tracking-wider text-success uppercase">
                  VALIDE → UTILISE
                </p>
                <h3 className="font-display text-xl font-extrabold text-navy">Access Granted</h3>
                <p className="mt-0.5 text-sm text-navy-soft">{scanResult.message}</p>
              </div>
            </div>

            {scanResult.ticket && (
              <div className="mt-4 grid gap-2 rounded-xl bg-white/90 p-3.5 text-xs text-navy sm:grid-cols-2">
                <p className="flex items-center gap-1.5 font-semibold">
                  <User className="h-3.5 w-3.5 text-success" />
                  {scanResult.ticket.holderName}
                </p>
                <p className="flex items-center gap-1.5 font-mono font-semibold">
                  <Clock className="h-3.5 w-3.5 text-success" />
                  {formatTime(scanResult.scannedAt)}
                </p>
                <p className="font-medium text-navy-soft">
                  Category: <strong className="text-navy">{scanResult.ticket.categoryName}</strong>
                </p>
                <p className="font-mono font-semibold text-navy-soft">{scanResult.ticket.code}</p>
              </div>
            )}

            <Button
              variant="navy"
              fullWidth
              className="mt-4"
              onClick={onReset}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Scan next ticket
            </Button>
          </motion.div>
        ) : scanResult.result === 'ALREADY_USED' ? (
          <motion.div
            key="already-used"
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: [0, -8, 8, -5, 5, 0] }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl border-2 border-danger bg-danger-bg p-5"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-danger text-white">
                <AlertTriangle className="h-7 w-7" />
              </span>
              <div>
                <p className="font-mono text-[11px] font-bold tracking-wider text-danger uppercase">
                  Duplicate Scan Alert
                </p>
                <h3 className="font-display text-xl font-extrabold text-danger">
                  Déjà scanné à {scanResult.previousScanTime || formatTime(scanResult.scannedAt)}
                </h3>
                <p className="mt-1 text-sm font-medium text-navy">
                  This ticket was already used at{' '}
                  <strong className="font-mono">
                    {scanResult.previousScanTime || formatTime(scanResult.scannedAt)}
                  </strong>
                  . Do not grant entry again.
                </p>
              </div>
            </div>

            {scanResult.ticket && (
              <div className="mt-4 grid gap-1.5 rounded-xl bg-white/90 p-3.5 text-xs text-navy sm:grid-cols-2">
                <p className="font-semibold">{scanResult.ticket.holderName}</p>
                <p className="font-mono font-semibold">{scanResult.ticket.code}</p>
                <p className="text-navy-soft sm:col-span-2">{scanResult.ticket.event?.title}</p>
              </div>
            )}

            <Button
              variant="danger"
              fullWidth
              className="mt-4"
              onClick={onReset}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Clear alert &amp; scan next
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="invalid"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, x: [0, -6, 6, -3, 3, 0], scale: 1 }}
            transition={{ duration: 0.35 }}
            className="rounded-2xl border-2 border-danger/60 bg-danger-bg/90 p-5"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-danger text-white">
                <ShieldX className="h-7 w-7" />
              </span>
              <div>
                <p className="font-mono text-[11px] font-bold tracking-wider text-danger uppercase">
                  INVALIDE
                </p>
                <h3 className="font-display text-xl font-extrabold text-danger">
                  Verification Failed
                </h3>
                <p className="mt-1 text-sm text-navy">
                  {scanResult.message || 'Unrecognized or tampered QR token.'}
                </p>
              </div>
            </div>

            <Button
              variant="navy"
              fullWidth
              className="mt-4"
              onClick={onReset}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Try another scan
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
