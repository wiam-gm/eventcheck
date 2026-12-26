import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, ShieldCheck } from 'lucide-react';
import { ticketsApi } from '../../api/ticketsApi';
import { DigitalTicketPass } from '../../components/tickets/DigitalTicketPass';
import { ErrorState } from '../../components/ui/ErrorState';
import { Spinner } from '../../components/ui/Spinner';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getErrorMessage } from '../../utils/formatters';

export function TicketDetailsPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useDocumentTitle(ticket ? `Pass ${ticket.code}` : 'Ticket Details');

  const fetchTicket = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await ticketsApi.getById(id);
      setTicket(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load this ticket.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  return (
    <PageTransition className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/participant/tickets"
          className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-navy-soft transition hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Tickets
        </Link>

        {ticket?.event?.id && (
          <Link
            to={`/events/${ticket.event.id}`}
            className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-navy hover:text-pink-hover"
          >
            <CalendarCheck className="h-4 w-4" />
            View event page
          </Link>
        )}
      </div>

      {loading ? (
        <Spinner label="Decrypting your pass..." />
      ) : error || !ticket ? (
        <ErrorState title="Ticket unavailable" message={error} onRetry={fetchTicket} />
      ) : (
        <div className="space-y-5">
          <DigitalTicketPass ticket={ticket} />

          <div className="no-print mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-border-warm bg-surface-warm p-4 text-xs text-navy-soft">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <p className="leading-relaxed">
              This QR code contains a signed server token. Screenshots cannot be reused once an
              organizer marks your ticket as <strong className="text-navy">UTILISE</strong>.
            </p>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
