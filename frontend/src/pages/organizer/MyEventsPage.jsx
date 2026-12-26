import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CloudSun, Edit3, ExternalLink, PlusCircle, Trash2, Users } from 'lucide-react';
import { eventsApi } from '../../api/eventsApi';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../hooks/useToast';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';

export function MyEventsPage() {
  useDocumentTitle('My Events');
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await eventsApi.listOrganizerEvents();
      setEvents(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load your events.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  async function confirmDelete() {
    if (!targetDelete || deleting) return;
    setDeleting(true);
    try {
      await eventsApi.remove(targetDelete.id);
      setEvents((prev) => prev.filter((e) => e.id !== targetDelete.id));
      toast.success('Event removed successfully.', 'Deleted');
      setTargetDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete event.'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-pink-hover uppercase">
            Event Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-navy">My events</h1>
          <p className="mt-1 text-sm text-navy-soft">
            Edit ticket tiers, review attendee lists, or create a new campus event.
          </p>
        </div>

        <Link to="/organizer/events/new">
          <Button leftIcon={<PlusCircle className="h-4 w-4" />}>Create event</Button>
        </Link>
      </div>

      {loading ? (
        <Spinner label="Loading your events..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadEvents} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events published yet"
          description="Create your first conference, hackathon, or workshop with custom ticket quotas."
          action={
            <Link to="/organizer/events/new">
              <Button>Create first event</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {events.map((evt) => {
            const quota = evt.ticketCategories.reduce((s, c) => s + Number(c.quota), 0);
            const sold = evt.ticketCategories.reduce((s, c) => s + Number(c.sold), 0);
            const pct = quota > 0 ? Math.min(100, Math.round((sold / quota) * 100)) : 0;

            return (
              <div
                key={evt.id}
                className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-border-warm bg-surface shadow-[var(--shadow-card)]"
              >
                <div className="relative h-40 w-full bg-navy/10">
                  <img
                    src={evt.coverImage}
                    alt={evt.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <Badge variant="surface">{evt.category}</Badge>
                    {evt.isOutdoor && (
                      <Badge variant="pinkSolid" className="gap-1">
                        <CloudSun className="h-3 w-3" />
                        Outdoor
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-lg font-extrabold text-navy">{evt.title}</h2>
                  <p className="mt-1 text-xs text-navy-soft">
                    {formatDateTime(evt.date)} · {evt.location}
                  </p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-navy">
                      <span>
                        {sold} / {quota} tickets reserved
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream">
                      <div
                        className={`h-full rounded-full ${pct >= 90 ? 'bg-pink' : 'bg-navy'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border-warm pt-4">
                    <Link to={`/organizer/events/${evt.id}/edit`}>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </Button>
                    </Link>
                    <Link to={`/organizer/events/${evt.id}/attendees`}>
                      <Button variant="navy" size="sm" leftIcon={<Users className="h-3.5 w-3.5" />}>
                        Attendees
                      </Button>
                    </Link>
                    <Link
                      to={`/events/${evt.id}`}
                      className="inline-flex h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-navy-soft hover:bg-cream hover:text-navy"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => setTargetDelete(evt)}
                      aria-label={`Delete ${evt.title}`}
                      className="ml-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-danger transition hover:bg-danger-bg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        title="Delete event?"
        description={`"${targetDelete?.title}" and its associated ticket records will be permanently removed.`}
      >
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => setTargetDelete(null)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" isLoading={deleting} onClick={confirmDelete}>
            Delete event
          </Button>
        </div>
      </Modal>
    </PageTransition>
  );
}
