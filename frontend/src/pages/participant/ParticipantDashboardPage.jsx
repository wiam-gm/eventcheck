import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarCheck, Compass, Ticket, TicketCheck } from 'lucide-react';
import { ticketsApi } from '../../api/ticketsApi';
import { eventsApi } from '../../api/eventsApi';
import { TicketCard } from '../../components/tickets/TicketCard';
import { EventCard } from '../../components/events/EventCard';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { PageTransition, StaggerGrid, StaggerItem } from '../../components/common/MotionPrimitives';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { TICKET_STATUS } from '../../utils/constants';

export function ParticipantDashboardPage() {
  useDocumentTitle('Participant Dashboard');
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([ticketsApi.listMine(), eventsApi.list()])
      .then(([myTickets, allEvents]) => {
        if (!active) return;
        setTickets(myTickets);
        const reservedIds = new Set(myTickets.map((t) => t.eventId));
        setRecommended(allEvents.filter((e) => !reservedIds.has(e.id)).slice(0, 3));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const validCount = tickets.filter((t) => t.status === TICKET_STATUS.VALIDE).length;
  const usedCount = tickets.filter((t) => t.status === TICKET_STATUS.UTILISE).length;

  const stats = [
    {
      label: 'Total Passes',
      value: tickets.length,
      sub: 'Across all campus clubs',
      icon: Ticket,
      accent: 'bg-pink-soft text-navy',
    },
    {
      label: 'Active (VALIDE)',
      value: validCount,
      sub: 'Ready for QR gate scan',
      icon: CalendarCheck,
      accent: 'bg-success-bg text-success',
    },
    {
      label: 'Attended (UTILISE)',
      value: usedCount,
      sub: 'Verified check-ins',
      icon: TicketCheck,
      accent: 'bg-navy text-pink',
    },
  ];

  return (
    <PageTransition className="space-y-8">
      {/* Header Greeting */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-[2rem] bg-navy p-7 text-cream-light shadow-[var(--shadow-navy)] sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-widest text-pink uppercase">
            Participant Space
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold sm:text-3xl">
            Hey {user?.fullName?.split(' ')[0] || 'there'}, ready for your next event?
          </h1>
          <p className="mt-1 text-sm text-cream-light/75">
            Your signed QR passes live here — show them at the entrance for instant check-in.
          </p>
        </div>
        <Link to="/events">
          <Button rightIcon={<Compass className="h-4 w-4" />}>Browse events</Button>
        </Link>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <StatCardSkeleton key={n} />
          ))}
        </div>
      ) : (
        <StaggerGrid className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <StaggerItem key={stat.label}>
                <motion.div
                  whileHover={{ y: -3 }}
                  className="flex items-center justify-between rounded-[var(--radius-card)] border border-border-warm bg-surface p-5 shadow-[var(--shadow-card)]"
                >
                  <div>
                    <p className="font-mono text-[11px] font-semibold tracking-wider text-navy-muted uppercase">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-navy">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-xs text-navy-soft">{stat.sub}</p>
                  </div>
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      )}

      {/* Active Tickets Preview */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-navy">Your recent tickets</h2>
          <Link
            to="/participant/tickets"
            className="inline-flex items-center gap-1 font-display text-xs font-bold text-navy hover:text-pink-hover"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {!loading && tickets.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title="No tickets reserved yet"
            description="Explore upcoming campus talks, hackathons, and workshops to claim your first QR pass."
            action={
              <Link to="/events">
                <Button size="sm">Explore events</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {tickets.slice(0, 2).map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>
        )}
      </section>

      {/* Recommended Events */}
      {recommended.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-extrabold text-navy">Recommended for you</h2>
            <Link
              to="/events"
              className="inline-flex items-center gap-1 font-display text-xs font-bold text-navy hover:text-pink-hover"
            >
              Full catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recommended.map((evt) => (
              <EventCard key={evt.id} event={evt} />
            ))}
          </div>
        </section>
      )}
    </PageTransition>
  );
}
