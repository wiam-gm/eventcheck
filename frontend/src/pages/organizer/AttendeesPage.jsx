import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Download, Search, Users } from 'lucide-react';
import { eventsApi } from '../../api/eventsApi';
import { TicketStatusBadge } from '../../components/tickets/TicketStatusBadge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Select } from '../../components/ui/Select';
import { Spinner } from '../../components/ui/Spinner';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { TICKET_STATUS } from '../../utils/constants';
import { formatDateTime, formatTime, getErrorMessage } from '../../utils/formatters';

export function AttendeesPage() {
  useDocumentTitle('Attendees Management');
  const { id: routeEventId } = useParams();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(routeEventId || '');
  const [attendees, setAttendees] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    eventsApi
      .listOrganizerEvents()
      .then((list) => {
        setEvents(list);
        if (!routeEventId && list.length > 0) {
          setSelectedEventId(list[0].id);
        }
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load events.')))
      .finally(() => setLoadingEvents(false));
  }, [routeEventId]);

  const fetchAttendees = useCallback(async (evtId) => {
    if (!evtId) return;
    setLoadingList(true);
    setError('');
    try {
      const list = await eventsApi.getAttendees(evtId);
      setAttendees(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load attendees.'));
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (selectedEventId) fetchAttendees(selectedEventId);
  }, [selectedEventId, fetchAttendees]);

  function handleEventChange(e) {
    const nextId = e.target.value;
    setSelectedEventId(nextId);
    if (nextId) navigate(`/organizer/events/${nextId}/attendees`, { replace: true });
  }

  const filtered = attendees.filter((a) => {
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        a.holderName?.toLowerCase().includes(q) ||
        a.holderEmail?.toLowerCase().includes(q) ||
        a.code?.toLowerCase().includes(q) ||
        a.categoryName?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function exportCsv() {
    if (!filtered.length) return;
    const headers = [
      'Code',
      'Attendee',
      'Email',
      'Category',
      'Status',
      'Reserved At',
      'Scanned At',
    ];
    const rows = filtered.map((a) => [
      a.code,
      `"${(a.holderName || '').replace(/"/g, '""')}"`,
      a.holderEmail || '',
      a.categoryName || '',
      a.status,
      a.reservedAt || '',
      a.scannedAt || '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `eventcheck-attendees-${selectedEventId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const checkedInCount = attendees.filter((a) => a.status === TICKET_STATUS.UTILISE).length;

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-pink-hover uppercase">
            Check-In Roster
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-navy">Attendees</h1>
          <p className="mt-1 text-sm text-navy-soft">
            Track live reservation statuses and export clean CSV rosters for entrance teams.
          </p>
        </div>

        <Button
          variant="navy"
          size="sm"
          disabled={filtered.length === 0}
          leftIcon={<Download className="h-4 w-4" />}
          onClick={exportCsv}
        >
          Export CSV
        </Button>
      </div>

      {/* Controls Bar */}
      <div className="grid gap-3 rounded-[var(--radius-card)] border border-border-warm bg-surface p-4 shadow-[var(--shadow-card)] md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <Select
            label="Event"
            name="eventSelect"
            value={selectedEventId}
            onChange={handleEventChange}
            disabled={loadingEvents || events.length === 0}
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </Select>
        </div>

        <div className="md:col-span-4">
          <label className="mb-1.5 block font-display text-xs font-bold text-navy">Search</label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-navy-muted" />
            <input
              type="search"
              placeholder="Name, email, or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 w-full rounded-xl border border-border-warm bg-surface pr-3 pl-10 text-sm text-navy focus:border-pink focus:ring-3 focus:ring-pink/20 focus:outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <Select
            label="Status"
            name="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All statuses ({attendees.length})</option>
            <option value={TICKET_STATUS.VALIDE}>VALIDE only</option>
            <option value={TICKET_STATUS.UTILISE}>UTILISE only ({checkedInCount})</option>
          </Select>
        </div>
      </div>

      {loadingEvents || loadingList ? (
        <Spinner label="Loading attendees..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchAttendees(selectedEventId)} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching attendees"
          description="No reservations match this event or filter yet."
        />
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-card)] border border-border-warm bg-surface shadow-[var(--shadow-card)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-border-warm bg-surface-warm font-mono text-[11px] font-bold tracking-wider text-navy-muted uppercase">
                <tr>
                  <th className="px-5 py-3.5">Pass Code</th>
                  <th className="px-5 py-3.5">Attendee</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Reserved</th>
                  <th className="px-5 py-3.5">Scanned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {filtered.map((a) => (
                  <tr key={a.id} className="transition hover:bg-cream-light/50">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-navy">{a.code}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-display font-bold text-navy">{a.holderName}</p>
                      <p className="text-xs text-navy-muted">{a.holderEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-navy-soft">
                      {a.categoryName}
                    </td>
                    <td className="px-5 py-3.5">
                      <TicketStatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-navy-soft">
                      {formatDateTime(a.reservedAt)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-navy">
                      {a.scannedAt ? formatTime(a.scannedAt) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
