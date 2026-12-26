import { Link } from 'react-router-dom';

export function Logo({ to = '/', inverted = false, size = 'md', showTag = false }) {
  const dimensions = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="group inline-flex items-center gap-2.5 focus:outline-none">
      <span
        className={`relative flex ${dimensions} shrink-0 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-105 group-hover:rotate-3 ${
          inverted
            ? 'bg-gradient-to-br from-cream to-pink-soft text-navy shadow-md'
            : 'bg-velvet-gradient text-cream shadow-[var(--shadow-navy)]'
        }`}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="logoTick" x1="10" y1="12" x2="22" y2="21">
              <stop offset="0%" stopColor="#FF4D6D" />
              <stop offset="100%" stopColor="#5B5FEF" />
            </linearGradient>
          </defs>
          <path
            d="M5 11a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v2a3 3 0 0 0 0 6v2a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-2a3 3 0 0 0 0-6v-2Z"
            fill="currentColor"
          />
          <path
            d="m11.5 16.5 3 3 6-6.5"
            stroke="url(#logoTick)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial ${textSize} font-bold tracking-[-0.02em] ${
            inverted ? 'text-cream' : 'text-navy'
          }`}
        >
          Event<span className="italic text-orchid-gradient">Check</span>
        </span>
        {showTag && (
          <span
            className={`mt-0.5 font-mono text-[9px] font-medium tracking-[0.18em] uppercase ${
              inverted ? 'text-cream/65' : 'text-navy-muted'
            }`}
          >
            QR Ticket Atelier
          </span>
        )}
      </span>
    </Link>
  );
}
