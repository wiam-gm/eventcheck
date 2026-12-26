import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  PlusCircle,
  ScanLine,
  Ticket,
  TrendingUp,
  Users,
} from 'lucide-react';
import { eventsApi } from '../../api/eventsApi';
import { Button } from '../../components/ui/Button';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageTransition, StaggerGrid, StaggerItem } from '../../components/common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useAuth } from '../../hooks/useAuth';
import { formatDate, formatTime, getErrorMessage } from '../../utils/formatters';

export function OrganizerDashboardPage() {
  useDocumentTitle('Organizer Dashboard');
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await eventsApi.getOrganizerDashboard();
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load organizer metrics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  const stats = data
    ? [
        {
          label: 'Active Events',
          value: data.stats.activeEvents,
          sub: 'Published & live',
          icon: CalendarDays,
          style: 'bg-pink-soft text-navy',
        },
        {
          label: 'Tickets Issued',
          value: data.stats.ticketsIssued,
          sub: `of ${data.stats.totalCapacity} total seats`,
          icon: Ticket,
          style: 'bg-cream-light text-navy',
        },
        {
          label: 'Fill Rate',
          value: `${data.stats.fillRate}%`,
          sub: 'Quota utilization',
          icon: TrendingUp,
          style: 'bg-success-bg text-success',
        },
        {
          label: 'Checked In',
          value: data.stats.checkedIn,
          sub: 'Verified QR entries',
          icon: CheckCircle2,
          style: 'bg-navy text-pink',
        },
      ]
    : [];

  return (
    <PageTransition className="space-y-8">
      {/* Studio Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-pink-hover uppercase">
            {user?.clubName || 'Organizer Studio'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-navy">Command Center</h1>
          <p className="mt-1 text-sm text-navy-soft">
            Monitor event quotas, attendee check-ins, and launch gate scanning in real time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/organizer/events/new">
            <Button variant="secondary" leftIcon={<PlusCircle className="h-4 w-4" />}>
              New event
            </Button>
          </Link>
          <Link to="/organizer/scanner">
            <Button leftIcon={<ScanLine className="h-4 w-4" />}>Launch scanner</Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((n) => (
            <StatCardSkeleton key={n} />
          ))}
        </div>
      ) : (
        <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <StaggerItem key={stat.label}>
                <motion.div
                  whileHover={{ y: -3 }}
                  className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-5 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] font-bold tracking-wider text-navy-muted uppercase">
                      {stat.label}
                    </p>
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.style}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold text-navy">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs text-navy-soft">{stat.sub}</p>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      )}

      {/* Lower Grid: Capacity Chart + Recent Scans */}
      {!loading && data && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Capacity Overview */}
          <div className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-navy">
                Capacity &amp; quota health
              </h2>
              <Link
                to="/organizer/events"
                className="inline-flex items-center gap-1 font-display text-xs font-bold text-navy hover:text-pink-hover"
              >
                Manage all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-5 space-y-5">
              {data.events.slice(0, 5).map((evt) => {
                const quota = evt.ticketCategories.reduce((s, c) => s + Number(c.quota), 0);
                const sold = evt.ticketCategories.reduce((s, c) => s + Number(c.sold), 0);
                const pct = quota > 0 ? Math.min(100, Math.round((sold / quota) * 100)) : 0;

                return (
                  <div key={evt.id}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <Link
                          to={`/organizer/events/${evt.id}/attendees`}
                          className="block truncate font-display font-bold text-navy hover:text-pink-hover"
                        >
                          {evt.title}
                        </Link>
                        <p className="text-[11px] text-navy-muted">{formatDate(evt.date)}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-navy">
                        {sold}/{quota} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-full ${pct >= 90 ? 'bg-pink' : 'bg-navy'}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Scans Feed */}
          <div className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-navy">Recent check-ins</h2>
              <Link
                to="/organizer/attendees"
                className="inline-flex items-center gap-1 font-display text-xs font-bold text-navy hover:text-pink-hover"
              >
                <Users className="h-3.5 w-3.5" />
                Attendees
              </Link>
            </div>

            {data.recentScans.length === 0 ? (
              <p className="mt-6 rounded-2xl bg-surface-warm p-5 text-center text-xs text-navy-soft">
                No scans recorded yet. Launch the QR scanner to begin validating tickets.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border-warm/70">
                {data.recentScans.map((scan) => (
                  <li key={scan.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-navy">
                        {scan.holderName}
                      </p>
                      <p className="truncate text-xs text-navy-muted">
                        {scan.event?.title} · {scan.categoryName}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-success-bg px-2.5 py-1 font-mono text-[10px] font-bold text-success">
                      {formatTime(scan.scannedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </PageTransition>
  );
}
