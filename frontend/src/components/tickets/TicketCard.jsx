import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin, QrCode } from 'lucide-react';
import { formatDateTime, formatPrice, formatTime } from '../../utils/formatters';
import { TICKET_STATUS } from '../../utils/constants';
import { TicketStatusBadge } from './TicketStatusBadge';

export function TicketCard({ ticket }) {
  const isUsed = ticket.status === TICKET_STATUS.UTILISE;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-[var(--radius-ticket)] border border-border-warm bg-surface shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-card-hover)]"
    >
      <div className="flex flex-col sm:flex-row">
        {/* Left visual strip */}
        <div
          className={`relative flex w-full shrink-0 flex-col justify-between p-5 text-white sm:w-44 ${
            isUsed ? 'bg-navy/90' : 'bg-navy'
          }`}
        >
          <div className="flex items-center justify-between sm:flex-col sm:items-start sm:gap-3">
            <TicketStatusBadge status={ticket.status} />
            <span className="font-mono text-xs font-semibold tracking-wider text-pink">
              {ticket.code}
            </span>
          </div>

          <div className="mt-4 hidden items-center justify-center rounded-2xl bg-white/10 p-3 sm:flex">
            <QrCode className="h-10 w-10 text-white" />
          </div>
        </div>

        {/* Right details */}
        <div className="relative flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-medium text-navy-muted uppercase">
                {ticket.event?.clubName || 'Campus Club'}
              </span>
              <span className="rounded-full bg-pink-soft px-2.5 py-0.5 font-display text-[11px] font-bold text-navy">
                {ticket.categoryName} · {formatPrice(ticket.price)}
              </span>
            </div>

            <h3 className="mt-1.5 font-display text-lg font-extrabold text-navy">
              {ticket.event?.title || 'Event Pass'}
            </h3>

            <div className="mt-2.5 space-y-1 text-xs text-navy-soft">
              <p className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-pink" />
                <span>{formatDateTime(ticket.event?.date)}</span>
              </p>
              <p className="flex items-center gap-1.5 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-navy-muted" />
                <span className="truncate">{ticket.event?.location}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-navy/15 pt-3.5">
            <p className="text-[11px] text-navy-muted">
              {isUsed && ticket.scannedAt
                ? `Scanned at ${formatTime(ticket.scannedAt)}`
                : 'Ready for QR gate check-in'}
            </p>
            <Link
              to={`/participant/tickets/${ticket.id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-pink px-4 font-display text-xs font-bold text-white transition hover:bg-pink-hover"
            >
              Open QR pass
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
