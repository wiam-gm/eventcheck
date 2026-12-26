import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CloudSun,
  MapPin,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { eventsApi } from '../../api/eventsApi';
import { ticketsApi } from '../../api/ticketsApi';
import { WeatherWidget } from '../../components/events/WeatherWidget';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { Spinner } from '../../components/ui/Spinner';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ROLES } from '../../utils/constants';
import { formatDateTime, formatPrice, getErrorMessage } from '../../utils/formatters';

export function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isParticipant, role } = useAuth();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [reserving, setReserving] = useState(false);

  useDocumentTitle(event?.title || 'Event Details');

  const fetchEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventsApi.getById(id);
      setEvent(data);
      const firstAvailable = data.ticketCategories?.find((c) => c.sold < c.quota);
      setSelectedCategoryId(firstAvailable?.id || data.ticketCategories?.[0]?.id || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load event details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  async function handleReserve() {
    if (!isAuthenticated) {
      toast.info('Please sign in to reserve your QR ticket.', 'Sign in required');
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }

    if (role === ROLES.ORGANIZER) {
      toast.warning(
        'Organizer accounts manage events and scanning. Use a participant account to reserve tickets.',
        'Participant action'
      );
      return;
    }

    if (!selectedCategoryId) {
      toast.error('Select an available ticket category first.');
      return;
    }

    if (reserving) return;
    setReserving(true);

    try {
      const ticket = await ticketsApi.reserve(event.id, selectedCategoryId);
      toast.success('Your signed QR ticket is ready!', 'Reservation confirmed');
      navigate(`/participant/tickets/${ticket.id}`);
    } catch (err) {
      toast.error(
        getErrorMessage(err, 'Reservation could not be completed.'),
        'Reservation failed'
      );
      fetchEvent();
    } finally {
      setReserving(false);
    }
  }

  if (loading) return <Spinner label="Loading event details..." />;
  if (error || !event) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <ErrorState title="Event unavailable" message={error} onRetry={fetchEvent} />
        <div className="mt-6 text-center">
          <Link to="/events">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to events
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalQuota = event.ticketCategories.reduce((s, c) => s + Number(c.quota), 0);
  const totalSold = event.ticketCategories.reduce((s, c) => s + Number(c.sold), 0);
  const selectedCategory = event.ticketCategories.find((c) => c.id === selectedCategoryId);
  const selectedSoldOut = selectedCategory ? selectedCategory.sold >= selectedCategory.quota : true;

  return (
    <PageTransition className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/events"
        className="mb-5 inline-flex items-center gap-1.5 font-display text-xs font-bold text-navy-soft transition hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all events
      </Link>

      {/* Hero Cover */}
      <div className="relative overflow-hidden rounded-[2rem] border border-border-warm bg-navy shadow-[var(--shadow-card-hover)]">
        <div className="relative h-64 w-full sm:h-80 lg:h-96">
          <img
            src={event.coverImage}
            alt={event.title}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/45 to-transparent" />
        </div>

        <div className="absolute right-0 bottom-0 left-0 p-6 text-cream-light sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="pinkSolid">{event.category}</Badge>
            {event.isOutdoor && (
              <Badge variant="surface" className="gap-1">
                <CloudSun className="h-3 w-3" />
                Outdoor Event
              </Badge>
            )}
          </div>
          <h1 className="mt-3 max-w-3xl font-display text-3xl leading-tight font-extrabold sm:text-5xl">
            {event.title}
          </h1>
          <p className="mt-2 font-mono text-xs font-medium tracking-wider text-pink uppercase">
            Hosted by {event.clubName}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 rounded-[var(--radius-card)] border border-border-warm bg-surface p-6 shadow-[var(--shadow-card)] sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-soft text-navy">
                <Calendar className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-navy-muted uppercase">
                  Date &amp; Time
                </p>
                <p className="mt-0.5 font-display text-sm font-bold text-navy">
                  {formatDateTime(event.date)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-soft text-navy">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-navy-muted uppercase">Venue</p>
                <p className="mt-0.5 font-display text-sm font-bold text-navy">{event.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-light text-navy">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-navy-muted uppercase">Attendance</p>
                <p className="mt-0.5 font-display text-sm font-bold text-navy">
                  {totalSold} / {totalQuota} seats reserved
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-bg text-success">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-navy-muted uppercase">Anti-Fraud</p>
                <p className="mt-0.5 font-display text-sm font-bold text-navy">
                  1 signed QR pass / person
                </p>
              </div>
            </div>
          </div>

          {/* Open-Meteo Weather Integration */}
          <WeatherWidget
            isOutdoor={event.isOutdoor}
            latitude={event.latitude}
            longitude={event.longitude}
            eventDate={event.date}
            locationLabel={event.location}
          />

          <div className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
            <h2 className="font-display text-xl font-extrabold text-navy">About this event</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-navy-soft sm:text-base">
              {event.description}
            </p>
            {event.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-cream-light px-3 py-1 font-mono text-[11px] font-medium text-navy"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Reservation Box */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-[var(--radius-card)] border border-border-warm bg-surface p-6 shadow-[var(--shadow-card-hover)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-navy">Select ticket tier</h2>
              <Ticket className="h-5 w-5 text-pink" />
            </div>
            <p className="mt-1 text-xs text-navy-soft">
              Server enforces strict quotas and 1 ticket per student per event.
            </p>

            {event.userTicketId && isParticipant ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-5 rounded-2xl border border-success/30 bg-success-bg p-5 text-center"
              >
                <CheckCircle2 className="mx-auto h-9 w-9 text-success" />
                <h3 className="mt-2 font-display text-lg font-extrabold text-navy">
                  You&apos;re already registered!
                </h3>
                <p className="mt-1 text-xs text-navy-soft">
                  Each participant can hold one signed QR pass per event.
                </p>
                <Link to={`/participant/tickets/${event.userTicketId}`} className="mt-4 block">
                  <Button variant="navy" fullWidth>
                    View my QR ticket
                  </Button>
                </Link>
              </motion.div>
            ) : (
              <>
                <div className="mt-5 space-y-3">
                  {event.ticketCategories.map((cat) => {
                    const remaining = Math.max(cat.quota - cat.sold, 0);
                    const soldOut = remaining === 0;
                    const selected = selectedCategoryId === cat.id;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        disabled={soldOut}
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`w-full cursor-pointer rounded-2xl border-2 p-4 text-left transition-all disabled:cursor-not-allowed disabled:opacity-55 ${
                          selected
                            ? 'border-pink bg-pink-soft/45 shadow-sm'
                            : 'border-border-warm bg-surface hover:border-navy/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-base font-extrabold text-navy">
                              {cat.name}
                            </p>
                            {cat.description && (
                              <p className="mt-0.5 text-xs text-navy-soft">{cat.description}</p>
                            )}
                          </div>
                          <span className="font-display text-base font-extrabold text-navy">
                            {formatPrice(cat.price)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-[11px] font-semibold">
                          <span className={soldOut ? 'text-danger' : 'text-success'}>
                            {soldOut ? 'Sold out' : `${remaining} / ${cat.quota} remaining`}
                          </span>
                          <span className="h-2 w-24 overflow-hidden rounded-full bg-navy/10">
                            <span
                              className={`block h-full rounded-full ${
                                soldOut ? 'bg-danger' : 'bg-pink'
                              }`}
                              style={{
                                width: `${Math.min(100, (cat.sold / Math.max(cat.quota, 1)) * 100)}%`,
                              }}
                            />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <Button
                  fullWidth
                  size="lg"
                  className="mt-6"
                  isLoading={reserving}
                  disabled={!selectedCategory || selectedSoldOut}
                  onClick={handleReserve}
                >
                  {selectedSoldOut
                    ? 'Category sold out'
                    : isAuthenticated
                      ? `Reserve ${selectedCategory?.name || ''} Pass`
                      : 'Sign in to reserve'}
                </Button>

                {!isAuthenticated && (
                  <p className="mt-3 text-center text-xs text-navy-muted">
                    No account yet?{' '}
                    <Link
                      to="/register"
                      className="font-bold text-navy underline hover:text-pink-hover"
                    >
                      Create one in 10 seconds
                    </Link>
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
