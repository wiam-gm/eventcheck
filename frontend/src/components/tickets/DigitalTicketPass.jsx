import { useState } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, Check, Copy, MapPin, Printer, ShieldCheck, Sparkles, User } from 'lucide-react';
import { formatDateTime, formatPrice, formatTime } from '../../utils/formatters';
import { TICKET_STATUS } from '../../utils/constants';
import { TicketStatusBadge } from './TicketStatusBadge';
import { TiltCard } from '../common/TiltCard';
import { Button } from '../ui/Button';

export function DigitalTicketPass({ ticket }) {
  const [copied, setCopied] = useState(false);
  const isValid = ticket.status === TICKET_STATUS.VALIDE;
  const isUsed = ticket.status === TICKET_STATUS.UTILISE;

  async function handleCopyToken() {
    try {
      await navigator.clipboard.writeText(ticket.qrToken || ticket.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-md"
    >
      <TiltCard maxTilt={5} className="group">
        <div className="overflow-hidden rounded-[var(--radius-ticket)] border border-pink/20 bg-surface shadow-[var(--shadow-card-hover)]">
          {/* Top Velvet Header with Foil Glare */}
          <div className="bg-velvet-gradient relative overflow-hidden px-6 pt-6 pb-7 text-white">
            <div className="foil-overlay pointer-events-none absolute inset-0" />
            <div className="relative flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.2em] text-pink-soft uppercase dark:text-[#FF85B8]">
                <Sparkles className="h-3 w-3 text-gold" />
                EventCheck Pass
              </span>
              <TicketStatusBadge status={ticket.status} />
            </div>

            <h1 className="relative mt-4 font-editorial text-2xl leading-tight font-bold text-white">
              {ticket.event?.title || 'Event Pass'}
            </h1>
            <p className="relative mt-1 text-xs font-medium text-white/75">
              {ticket.event?.clubName}
            </p>

            <div className="relative mt-5 grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-xs text-white backdrop-blur-sm">
              <div>
                <p className="flex items-center gap-1 text-[10px] tracking-wider text-white/70 uppercase">
                  <User className="h-3 w-3 text-pink-soft dark:text-[#FF85B8]" />
                  Holder
                </p>
                <p className="mt-1 truncate font-display font-bold text-white">
                  {ticket.holderName}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-wider text-white/70 uppercase">Category</p>
                <p className="mt-1 font-display font-bold text-white">
                  {ticket.categoryName} · {formatPrice(ticket.price)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="flex items-center gap-1 text-[10px] tracking-wider text-white/70 uppercase">
                  <Calendar className="h-3 w-3 text-pink-soft dark:text-[#FF85B8]" />
                  Date &amp; Time
                </p>
                <p className="mt-0.5 font-semibold text-white">
                  {formatDateTime(ticket.event?.date)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="flex items-center gap-1 text-[10px] tracking-wider text-white/70 uppercase">
                  <MapPin className="h-3 w-3 text-pink-soft dark:text-[#FF85B8]" />
                  Location
                </p>
                <p className="mt-0.5 font-semibold text-white">{ticket.event?.location}</p>
              </div>
            </div>
          </div>

          {/* Perforated Divider */}
          <div className="ticket-divider">
            <span className="ticket-notch-left" />
            <span className="ticket-notch-right" />
          </div>

          {/* High-Contrast Scannable QR Area */}
          <div className="flex flex-col items-center px-6 pt-7 pb-6 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.16, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className={`relative rounded-3xl border-2 p-4 ${
                isValid
                  ? 'border-pink/25 bg-white shadow-inner'
                  : isUsed
                    ? 'border-navy/20 bg-cream-light/60'
                    : 'border-danger/30 bg-danger-bg/40'
              }`}
            >
              <div className={isUsed ? 'opacity-40 grayscale' : ''}>
                <QRCodeSVG
                  value={ticket.qrToken || ticket.code}
                  size={208}
                  level="M"
                  bgColor="#FFFFFF"
                  fgColor="#111322"
                  includeMargin={false}
                />
              </div>

              {isUsed && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="rotate-[-12deg] rounded-2xl border-2 border-[#111322] bg-white/95 px-4 py-1.5 font-display text-sm font-extrabold tracking-wider text-[#111322] shadow-md">
                    UTILISE · {formatTime(ticket.scannedAt)}
                  </span>
                </div>
              )}
            </motion.div>

            <p className="mt-4 font-mono text-base font-bold tracking-[0.2em] text-navy">
              {ticket.code}
            </p>

            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-lilac-soft px-3.5 py-1 text-[11px] font-semibold text-navy dark:text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-success" />
              HMAC-SHA256 signed server token
            </div>

            {isUsed && ticket.scannedAt && (
              <p className="mt-3 rounded-xl bg-cream-light px-3.5 py-2 text-xs font-medium text-navy dark:text-white">
                Checked in at{' '}
                <span className="font-mono font-bold">{formatTime(ticket.scannedAt)}</span>. Any
                repeat scan triggers an anti-fraud alert.
              </p>
            )}

            <div className="no-print mt-5 grid w-full grid-cols-2 gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCopyToken}
                leftIcon={
                  copied ? (
                    <Check className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )
                }
              >
                {copied ? 'Copied!' : 'Copy token'}
              </Button>
              <Button
                variant="navy"
                size="sm"
                onClick={() => window.print()}
                leftIcon={<Printer className="h-3.5 w-3.5" />}
              >
                Print pass
              </Button>
            </div>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
}
