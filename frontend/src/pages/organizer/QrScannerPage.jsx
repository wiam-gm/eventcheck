import { useCallback, useEffect, useState } from 'react';
import { Keyboard, ScanLine, ShieldCheck, Sparkles } from 'lucide-react';
import { eventsApi } from '../../api/eventsApi';
import { ticketsApi } from '../../api/ticketsApi';
import { QrScannerViewport } from '../../components/scanner/QrScannerViewport';
import { ScanResultPanel } from '../../components/scanner/ScanResultPanel';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ENV } from '../../utils/constants';
import { formatTime, getErrorMessage } from '../../utils/formatters';

export function QrScannerPage() {
  useDocumentTitle('QR Entrance Scanner');
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [demoTokens, setDemoTokens] = useState([]);

  useEffect(() => {
    eventsApi
      .listOrganizerEvents()
      .then((list) => {
        setEvents(list);
        if (ENV.USE_MOCK_API && list.length > 0) {
          eventsApi
            .getAttendees(list[0].id)
            .then((rows) => setDemoTokens(rows.slice(0, 2)))
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  const verifyToken = useCallback(
    async (rawToken) => {
      const token = String(rawToken || '').trim();
      if (!token || isProcessing) return;

      setIsProcessing(true);
      try {
        const res = await ticketsApi.scan(token, selectedEventId || null);
        setScanResult(res);
        setHistory((prev) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            result: res.result,
            holderName: res.ticket?.holderName || 'Unknown pass',
            code: res.ticket?.code || token.slice(0, 14),
            time: formatTime(new Date().toISOString()),
            message: res.message,
          },
          ...prev.slice(0, 6),
        ]);
      } catch (err) {
        const status = err.response?.status;
        const msg = getErrorMessage(err, 'Unable to verify QR code.');
        const resultType = status === 409 ? 'ALREADY_USED' : 'INVALID';
        setScanResult({
          result: resultType,
          message: msg,
          ticket: err.response?.data?.ticket || null,
          scannedAt: err.response?.data?.scannedAt || null,
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [isProcessing, selectedEventId]
  );

  function handleManualSubmit(e) {
    e.preventDefault();
    if (!manualToken.trim()) return;
    verifyToken(manualToken);
  }

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="flex items-center gap-1.5 font-mono text-xs font-bold tracking-widest text-pink-hover uppercase">
            <ScanLine className="h-3.5 w-3.5" />
            Mobile-First Gate Check-In
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-navy">QR Scanner</h1>
          <p className="mt-1 text-sm text-navy-soft">
            Validate signed passes at the entrance. Duplicate scans trigger an immediate red alert.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <Select
            label="Restrict to event (optional)"
            name="scannerEvent"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
          >
            <option value="">All my events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Camera Viewport */}
        <div className="space-y-4 lg:col-span-6">
          <QrScannerViewport
            paused={Boolean(scanResult) || isProcessing}
            onScanSuccess={verifyToken}
          />

          {/* Manual Token Fallback */}
          <form
            onSubmit={handleManualSubmit}
            className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <p className="flex items-center gap-2 font-display text-sm font-bold text-navy">
              <Keyboard className="h-4 w-4 text-pink" />
              Manual signed token verification
            </p>
            <div className="mt-3 flex gap-2">
              <Input
                name="manualToken"
                placeholder="Paste EC1... signed QR token"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                className="font-mono text-xs"
              />
              <Button type="submit" variant="navy" isLoading={isProcessing}>
                Verify
              </Button>
            </div>

            {ENV.USE_MOCK_API && (
              <div className="mt-4 rounded-xl bg-cream-light p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-navy">
                  <Sparkles className="h-3.5 w-3.5 text-pink-hover" />
                  Preview test tokens (try scanning twice!)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {demoTokens.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setManualToken(t.qrToken);
                        verifyToken(t.qrToken);
                      }}
                      className="cursor-pointer rounded-lg border border-border-warm bg-surface px-2.5 py-1.5 font-mono text-[10px] font-bold text-navy transition hover:border-pink"
                    >
                      {t.code} ({t.status})
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const fake = 'EC1.FAKE_TAMPERED_TOKEN.INVALID';
                      setManualToken(fake);
                      verifyToken(fake);
                    }}
                    className="cursor-pointer rounded-lg border border-danger/30 bg-danger-bg px-2.5 py-1.5 font-mono text-[10px] font-bold text-danger transition hover:bg-danger/15"
                  >
                    Test Invalid QR
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Right Result + Recent Log */}
        <div className="space-y-4 lg:col-span-6">
          <ScanResultPanel
            scanResult={scanResult}
            isProcessing={isProcessing}
            onReset={() => {
              setScanResult(null);
              setManualToken('');
            }}
          />

          <div className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-extrabold text-navy">
                <ShieldCheck className="h-4 w-4 text-navy-muted" />
                Session scan log
              </h2>
              <span className="font-mono text-[10px] font-bold text-navy-muted uppercase">
                {history.length} scans
              </span>
            </div>

            {history.length === 0 ? (
              <p className="mt-4 text-center text-xs text-navy-muted">
                Scanned passes from this session will appear here.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border-warm/70">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display font-bold text-navy">{item.holderName}</p>
                      <p className="truncate font-mono text-[10px] text-navy-muted">{item.code}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold ${
                        item.result === 'SUCCESS'
                          ? 'bg-success-bg text-success'
                          : 'bg-danger-bg text-danger'
                      }`}
                    >
                      {item.result === 'SUCCESS'
                        ? 'VALIDE'
                        : item.result === 'ALREADY_USED'
                          ? 'DUPLICATE'
                          : 'INVALID'}{' '}
                      · {item.time}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
