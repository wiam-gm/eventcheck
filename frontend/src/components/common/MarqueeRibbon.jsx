import { Sparkles } from 'lucide-react';

const ITEMS = [
  'Signed QR Passes',
  'Zero Overbooking',
  'Live Open-Meteo Forecast',
  'Instant Gate Check-In',
  'Anti-Fraud Alerts',
  'Student Club Atelier',
];

export function MarqueeRibbon() {
  const track = [...ITEMS, ...ITEMS];

  return (
    <div className="relative overflow-hidden border-y border-navy/10 bg-navy py-3.5 text-cream-light">
      <div className="animate-marquee items-center gap-8 pr-8">
        {track.map((text, idx) => (
          <div key={`${text}-${idx}`} className="flex shrink-0 items-center gap-8">
            <span className="font-editorial text-sm font-medium tracking-wide italic sm:text-base">
              {text}
            </span>
            <Sparkles className="h-3.5 w-3.5 text-pink" />
          </div>
        ))}
      </div>
    </div>
  );
}
