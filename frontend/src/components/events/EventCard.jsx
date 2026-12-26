import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, CloudSun, MapPin, Users } from 'lucide-react';
import { formatPrice, formatRelativeDays, formatShortDate } from '../../utils/formatters';
import { Badge } from '../ui/Badge';

export function EventCard({ event }) {
  const { day, month } = formatShortDate(event.date);
  const totalQuota = event.ticketCategories?.reduce((s, c) => s + Number(c.quota), 0) || 0;
  const totalSold = event.ticketCategories?.reduce((s, c) => s + Number(c.sold), 0) || 0;
  const remaining = Math.max(totalQuota - totalSold, 0);
  const minPrice = event.ticketCategories?.length
    ? Math.min(...event.ticketCategories.map((c) => Number(c.price) || 0))
    : 0;
  const almostFull = totalQuota > 0 && remaining / totalQuota <= 0.2;

  return (
    <motion.article
      layout
      whileHover={{ y: -6 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-border-warm/90 bg-surface shadow-[var(--shadow-card)] transition-all duration-300 hover:border-pink/40 hover:shadow-[var(--shadow-card-hover)]"
    >
      <Link to={`/events/${event.id}`} className="flex h-full flex-col">
        {/* Image Header */}
        <div className="relative h-52 w-full overflow-hidden bg-navy/10">
          <img
            src={event.coverImage}
            alt={event.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-navy/15" />

          {/* Date Stub */}
          <div className="absolute top-3.5 left-3.5 flex flex-col items-center rounded-2xl bg-surface/95 px-3 py-1.5 text-navy shadow-md backdrop-blur-sm">
            <span className="font-mono text-[10px] font-bold tracking-wider text-pink">
              {month}
            </span>
            <span className="font-display text-xl leading-none font-extrabold">{day}</span>
          </div>

          {/* Badges */}
          <div className="absolute top-3.5 right-3.5 flex flex-col items-end gap-1.5">
            <Badge variant="surface">{event.category}</Badge>
            {event.isOutdoor && (
              <Badge variant="pinkSolid" className="gap-1">
                <CloudSun className="h-3 w-3" />
                Outdoor
              </Badge>
            )}
          </div>

          {/* Bottom overlay status */}
          <div className="absolute right-3.5 bottom-3 left-3.5 flex items-center justify-between text-xs font-semibold text-white">
            <span className="rounded-full bg-navy/70 px-2.5 py-1 backdrop-blur-sm">
              {formatRelativeDays(event.date)}
            </span>
            {remaining === 0 ? (
              <span className="rounded-full bg-danger px-2.5 py-1 text-white">Sold out</span>
            ) : almostFull ? (
              <span className="rounded-full bg-pink px-2.5 py-1 text-white">
                {remaining} seats left
              </span>
            ) : null}
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-5">
          <p className="font-mono text-[11px] font-medium text-navy-muted uppercase">
            {event.clubName}
          </p>
          <h3 className="mt-1.5 line-clamp-2 font-display text-lg leading-snug font-extrabold text-navy transition-colors group-hover:text-pink-hover">
            {event.title}
          </h3>

          <div className="mt-3 space-y-1.5 text-xs text-navy-soft">
            <p className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-pink" />
              <span className="truncate">{event.location}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-navy-muted" />
              <span>
                {totalSold} / {totalQuota} reserved
              </span>
            </p>
          </div>

          {/* Ticket footer divider */}
          <div className="mt-auto pt-4">
            <div className="flex items-center justify-between border-t border-dashed border-navy/15 pt-3.5">
              <div>
                <p className="text-[10px] font-medium tracking-wide text-navy-muted uppercase">
                  From
                </p>
                <p className="font-display text-base font-extrabold text-navy">
                  {formatPrice(minPrice)}
                </p>
              </div>
              <span className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-cream px-3.5 font-display text-xs font-bold text-navy transition-colors duration-200 group-hover:bg-pink group-hover:text-white">
                View pass
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
