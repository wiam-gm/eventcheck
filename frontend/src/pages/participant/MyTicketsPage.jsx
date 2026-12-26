import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Ticket } from 'lucide-react';
import { ticketsApi } from '../../api/ticketsApi';
import { TicketCard } from '../../components/tickets/TicketCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Spinner } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { TICKET_STATUS } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';

const FILTER_TABS = [
  { key: 'ALL', label: 'All Passes' },
  { key: TICKET_STATUS.VALIDE, label: 'Valid (VALIDE)' },
  { key: TICKET_STATUS.UTILISE, label: 'Used (UTILISE)' },
];

export function MyTicketsPage() {
  useDocumentTitle('My Tickets');
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await ticketsApi.listMine();
      setTickets(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load your tickets.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const filtered = filter === 'ALL' ? tickets : tickets.filter((t) => t.status === filter);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-pink-hover uppercase">
            Digital Wallet
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-navy">My tickets</h1>
          <p className="mt-1 text-sm text-navy-soft">
            Open any pass to reveal its cryptographically signed QR code for gate scanning.
          </p>
        </div>

        <Link to="/events">
          <Button size="sm" leftIcon={<Compass className="h-4 w-4" />}>
            Find events
          </Button>
        </Link>
      </div>

      {/* Animated Filter Tabs */}
      <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-border-warm bg-surface p-1.5 shadow-xs">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className="relative cursor-pointer rounded-xl px-4 py-2 font-display text-xs font-bold transition-colors"
            >
              {active && (
                <motion.span
                  layoutId="tickets-filter-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-navy"
                />
              )}
              <span
                className={`relative z-10 ${
                  active ? 'text-cream-light' : 'text-navy-soft hover:text-navy'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <Spinner label="Loading your digital passes..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchTickets} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={filter === 'ALL' ? 'No tickets yet' : `No ${filter} tickets`}
          description={
            filter === 'ALL'
              ? 'Once you reserve a campus event, your personal QR pass will appear here.'
              : 'Switch tabs or explore new upcoming events.'
          }
          action={
            <Link to="/events">
              <Button variant="navy" size="sm">
                Explore events
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}
    </PageTransition>
  );
}
