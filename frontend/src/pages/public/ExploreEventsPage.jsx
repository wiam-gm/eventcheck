import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarX2 } from 'lucide-react';
import { eventsApi } from '../../api/eventsApi';
import { EventCard } from '../../components/events/EventCard';
import { EventFilters } from '../../components/events/EventFilters';
import { EventCardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Button } from '../../components/ui/Button';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getErrorMessage } from '../../utils/formatters';

export function ExploreEventsPage() {
  useDocumentTitle('Explore Events');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [outdoorOnly, setOutdoorOnly] = useState(false);
  const [freeOnly, setFreeOnly] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await eventsApi.list({
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
        outdoor: outdoorOnly || undefined,
        pricing: freeOnly ? 'free' : undefined,
      });
      setEvents(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load events.'));
    } finally {
      setLoading(false);
    }
  }, [search, category, outdoorOnly, freeOnly]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEvents();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  const hasActiveFilters = Boolean(search || category !== 'All' || outdoorOnly || freeOnly);

  function resetFilters() {
    setSearch('');
    setCategory('All');
    setOutdoorOnly(false);
    setFreeOnly(false);
  }

  return (
    <PageTransition className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="font-mono text-xs font-bold tracking-widest text-pink-hover uppercase">
          Campus Calendar
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold text-navy sm:text-5xl">
          Explore student events
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-navy-soft sm:text-base">
          Discover conferences, hackathons, workshops, and cultural evenings hosted by university
          clubs.
        </p>
      </div>

      <EventFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        outdoorOnly={outdoorOnly}
        onOutdoorToggle={() => setOutdoorOnly((v) => !v)}
        freeOnly={freeOnly}
        onFreeToggle={() => setFreeOnly((v) => !v)}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="mt-5 flex items-center justify-between text-xs font-semibold text-navy-muted">
        <span>
          {loading
            ? 'Loading events...'
            : `${events.length} event${events.length === 1 ? '' : 's'} found`}
        </span>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <EventCardSkeleton key={n} />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadEvents} />
        ) : events.length === 0 ? (
          <EmptyState
            icon={CalendarX2}
            title="No matching events found"
            description="Try clearing a filter or searching with another keyword, club name, or campus."
            action={
              hasActiveFilters ? (
                <Button variant="navy" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
              ) : null
            }
          />
        ) : (
          <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}
