import { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, RefreshCw, ShieldAlert } from 'lucide-react';
import { Button } from '../ui/Button';

const READER_ELEMENT_ID = 'eventcheck-qr-reader';

export function QrScannerViewport({ onScanSuccess, paused = false }) {
  const scannerRef = useRef(null);
  const lastScannedRef = useRef({ value: '', time: 0 });
  const [cameraState, setCameraState] = useState('idle'); // idle | starting | active | error
  const [errorMessage, setErrorMessage] = useState('');

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    if (!instance) {
      setCameraState('idle');
      return;
    }
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      await instance.clear();
    } catch {
      // ignore stop races
    } finally {
      scannerRef.current = null;
      setCameraState('idle');
    }
  }, []);

  const startCamera = useCallback(async () => {
    setErrorMessage('');
    setCameraState('starting');

    try {
      if (scannerRef.current?.isScanning) {
        await stopCamera();
      }
      const html5QrCode = new Html5Qrcode(READER_ELEMENT_ID);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 240, height: 240 },
          aspectRatio: 1,
        },
        (decodedText) => {
          const now = Date.now();
          if (
            lastScannedRef.current.value === decodedText &&
            now - lastScannedRef.current.time < 2200
          ) {
            return;
          }
          lastScannedRef.current = { value: decodedText, time: now };
          onScanSuccess?.(decodedText);
        },
        () => {
          // ignore per-frame miss noise
        }
      );

      setCameraState('active');
    } catch (err) {
      setCameraState('error');
      const msg = String(err?.message || err || '');
      if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('notallowed')) {
        setErrorMessage(
          'Camera permission was denied. Allow camera access in your browser settings or use manual token verification below.'
        );
      } else if (msg.toLowerCase().includes('notfound') || msg.toLowerCase().includes('device')) {
        setErrorMessage(
          'No camera detected on this device. You can still test and validate tickets using manual token entry below.'
        );
      } else {
        setErrorMessage(
          'Unable to initialize camera stream. Please retry or use manual token verification.'
        );
      }
    }
  }, [onScanSuccess, stopCamera]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    if (cameraState === 'active' && scannerRef.current) {
      try {
        if (paused) {
          scannerRef.current.pause(true);
        } else {
          scannerRef.current.resume();
        }
      } catch {
        // ignore if unsupported state
      }
    }
  }, [paused, cameraState]);

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-navy/15 bg-navy p-4 text-cream-light shadow-[var(--shadow-navy)] sm:p-5">
      <div className="relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-2xl bg-navy-deep">
        {/* Live Video Host */}
        <div id={READER_ELEMENT_ID} className="h-full w-full" />

        {/* Active Scanning Reticle */}
        {cameraState === 'active' && !paused && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative h-60 w-60 rounded-2xl">
              {/* Corner Markers */}
              <span className="absolute top-0 left-0 h-7 w-7 rounded-tl-xl border-t-4 border-l-4 border-pink" />
              <span className="absolute top-0 right-0 h-7 w-7 rounded-tr-xl border-t-4 border-r-4 border-pink" />
              <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-xl border-b-4 border-l-4 border-pink" />
              <span className="absolute right-0 bottom-0 h-7 w-7 rounded-br-xl border-r-4 border-b-4 border-pink" />
              {/* Laser Beam */}
              <div className="animate-scan-beam absolute right-2 left-2 h-0.5 rounded-full bg-pink shadow-[0_0_16px_2px_#ff4d6d]" />
            </div>
          </div>
        )}

        {/* Idle Overlay */}
        {cameraState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-pink">
              <Camera className="h-8 w-8" />
            </div>
            <p className="font-display text-base font-bold">Camera ready</p>
            <p className="mt-1 text-xs text-cream-light/70">
              Point the scanner at a student&apos;s signed EventCheck QR pass.
            </p>
            <Button
              size="sm"
              className="mt-5"
              onClick={startCamera}
              leftIcon={<Camera className="h-4 w-4" />}
            >
              Start camera
            </Button>
          </div>
        )}

        {/* Starting Overlay */}
        {cameraState === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy-deep/95 p-6 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-white/20 border-t-pink" />
            <p className="mt-3 font-display text-sm font-semibold">Requesting camera access…</p>
          </div>
        )}

        {/* Error Overlay */}
        {cameraState === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy-deep p-6 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/20 text-red-300">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <p className="font-display text-sm font-bold text-white">Camera unavailable</p>
            <p className="mt-1.5 text-xs leading-relaxed text-cream-light/75">{errorMessage}</p>
            <Button
              size="sm"
              className="mt-4"
              onClick={startCamera}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Retry camera
            </Button>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-cream-light/80">
          <span
            className={`h-2 w-2 rounded-full ${
              cameraState === 'active'
                ? paused
                  ? 'bg-warning'
                  : 'animate-pulse bg-emerald-400'
                : 'bg-cream-light/40'
            }`}
          />
          {cameraState === 'active'
            ? paused
              ? 'Paused — review result'
              : 'Live scanning active'
            : cameraState === 'starting'
              ? 'Initializing...'
              : 'Standby'}
        </span>

        {cameraState === 'active' ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={stopCamera}
            leftIcon={<CameraOff className="h-3.5 w-3.5" />}
          >
            Stop camera
          </Button>
        ) : (
          cameraState === 'error' && (
            <button
              type="button"
              onClick={() => setCameraState('idle')}
              className="cursor-pointer text-xs font-semibold text-pink hover:underline"
            >
              Dismiss
            </button>
          )
        )}
      </div>
    </div>
  );
}
