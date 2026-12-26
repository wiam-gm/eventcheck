import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  CloudSun,
  Lock,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Zap,
} from 'lucide-react';
import { eventsApi } from '../../api/eventsApi';
import { EventCard } from '../../components/events/EventCard';
import { EventCardSkeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { MarqueeRibbon } from '../../components/common/MarqueeRibbon';
import { TiltCard } from '../../components/common/TiltCard';
import {
  EASE_EDITORIAL,
  PageTransition,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from '../../components/common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { ROLES } from '../../utils/constants';

const FEATURES = [
  {
    icon: Lock,
    badge: 'Atomic DB Lock',
    title: 'Zero Overbooking, Ever',
    description:
      'Every reservation runs inside an atomic SQL transaction enforcing category quotas and one pass per student per event.',
    tone: 'from-pink-soft via-surface to-surface',
    iconBg: 'bg-pink/15 text-pink-hover',
  },
  {
    icon: ShieldCheck,
    badge: 'HMAC-SHA256',
    title: 'Tamper-Proof QR Passes',
    description:
      'Real cryptographic signatures transition once from VALIDE to UTILISE and instantly flag duplicate screenshots.',
    tone: 'from-lilac-soft via-surface to-surface',
    iconBg: 'bg-lilac/15 text-lilac',
  },
  {
    icon: CloudSun,
    badge: 'Open-Meteo API',
    title: 'Live Outdoor Weather',
    description:
      'Automatic 7-day forecasts appear on open-air event pages so guests dress right for terraces, expos, and garden nights.',
    tone: 'from-gold-soft via-surface to-surface',
    iconBg: 'bg-gold/20 text-warning',
  },
];

const STEPS = [
  {
    num: '01',
    icon: Ticket,
    title: 'Discover your vibe',
    text: 'Filter inspiring hackathons, design showcases, workshops, and club nights across university campuses.',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'Claim your foil pass',
    text: 'Pick Student, Standard, or Staff tier. Your personal HMAC-signed QR ticket lands immediately in your wallet.',
  },
  {
    num: '03',
    icon: ScanLine,
    title: 'Scan & glide inside',
    text: 'Organizers validate entry in under a second with vibrant green confirmation or unmistakable duplicate alerts.',
  },
];

export function LandingPage() {
  useDocumentTitle('Campus Ticketing & QR Atelier');
  const { isAuthenticated, role } = useAuth();
  const { isDark } = useTheme();
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    eventsApi
      .list()
      .then((list) => {
        if (active) setFeaturedEvents(list.slice(0, 3));
      })
      .catch(() => {
        if (active) setFeaturedEvents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const ctaTarget = isAuthenticated
    ? role === ROLES.ORGANIZER
      ? '/organizer'
      : '/participant'
    : '/register';

  return (
    <PageTransition>
      {/* Aurora Hero Section */}
      <section className="bg-warm-glow relative overflow-hidden pt-10 pb-20 sm:pt-16 sm:pb-28">
        {/* Dreamy Floating Aurora Orbs */}
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, -18, 0], x: [0, 10, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-10 right-[6%] h-72 w-72 rounded-full bg-gradient-to-br from-pink/25 via-lilac/25 to-transparent blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, 16, 0], x: [0, -8, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-0 left-[2%] h-72 w-72 rounded-full bg-gradient-to-tr from-lilac/20 via-pink/20 to-gold/15 blur-3xl"
        />

        {/* Subtle Decorative Floating Stars */}
        <Sparkles
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute top-24 left-[48%] hidden h-6 w-6 text-gold/70 lg:block"
        />
        <Star
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute right-[44%] bottom-24 hidden h-4 w-4 fill-pink/40 text-pink lg:block"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          {/* Editorial Left Column */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              className="inline-flex items-center gap-2 rounded-full border border-pink/25 bg-surface/85 px-4 py-1.5 text-xs font-semibold text-navy shadow-sm backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-pink" />
              <span>The chic new home for university club events</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.08, ease: EASE_EDITORIAL }}
              className="mt-6 font-editorial text-[2.2rem] leading-[1.08] font-bold tracking-[-0.03em] text-navy sm:text-5xl lg:text-[4.35rem]"
            >
              Every campus moment,{' '}
              <span className="italic text-orchid-gradient">beautifully pass-coded</span> &amp;
              verified.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: EASE_EDITORIAL }}
              className="mt-5 max-w-xl text-sm leading-relaxed text-navy-soft sm:text-base lg:text-lg"
            >
              Reserve your spot at university club events in seconds, receive a personal QR ticket
              on your phone, and check in smoothly at the entrance. Organizers manage seats in real
              time and block duplicate or fake tickets automatically.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.24, ease: EASE_EDITORIAL }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <Link to="/events">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Explore events
                </Button>
              </Link>
              <Link to={ctaTarget}>
                <Button variant="secondary" size="lg">
                  {isAuthenticated ? 'Open my dashboard' : 'Create free account'}
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.36 }}
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-navy/10 pt-6"
            >
              <div>
                <p className="font-editorial text-3xl font-bold text-navy">0%</p>
                <p className="text-xs font-medium text-navy-muted">Overbooking tolerance</p>
              </div>
              <div>
                <p className="font-editorial text-3xl font-bold text-navy">&lt; 1s</p>
                <p className="text-xs font-medium text-navy-muted">Signed QR scan time</p>
              </div>
              <div>
                <p className="font-editorial text-3xl font-bold text-navy">7-Day</p>
                <p className="text-xs font-medium text-navy-muted">Open-Meteo live forecast</p>
              </div>
            </motion.div>
          </div>

          {/* Interactive 3D Fanned Holographic Ticket Deck */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.18, ease: EASE_EDITORIAL }}
            className="relative mx-auto w-full max-w-sm lg:col-span-5"
          >
            {/* Fanned companion stub behind (reverses with theme) */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: [-6, -4.5, -6], y: [0, -6, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="hero-ticket-backdrop absolute inset-0 -translate-x-4 translate-y-4 rounded-[var(--radius-ticket)] shadow-xl"
            />

            {/* Primary Interactive 3D Tilt Ticket (Always opposite of active theme) */}
            <TiltCard maxTilt={9} className="group">
              <div className="hero-ticket relative overflow-hidden rounded-[var(--radius-ticket)] transition-colors duration-300">
                <div className="hero-ticket-header relative overflow-hidden px-6 pt-5 pb-6">
                  <div className="foil-overlay pointer-events-none absolute inset-0" />
                  <div className="relative flex items-center justify-between">
                    <span className="hero-ticket-kicker inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase">
                      <Sparkles className="h-3 w-3" />
                      Atelier Pass
                    </span>
                    <span className="rounded-full bg-[#e6f7f1] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0d9468]">
                      VALIDE
                    </span>
                  </div>
                  <p className="relative mt-4 font-editorial text-2xl leading-tight font-bold">
                    Golden Hour Acoustic &amp; Art Terrace
                  </p>
                  <p className="hero-ticket-subtitle relative mt-1 text-xs">
                    Atelier Créatif Blida · Student Tier
                  </p>
                </div>

                <div className="hero-ticket-divider">
                  <span className="ticket-notch-left" />
                  <span className="ticket-notch-right" />
                </div>

                <div className="flex flex-col items-center px-6 py-6 text-center">
                  <div className="hero-ticket-qr-frame relative rounded-3xl p-4">
                    <QRCodeSVG
                      value="EC1.ATELIER.EVENTCHECK.PASS"
                      size={140}
                      fgColor={isDark ? '#0F1B3D' : '#111322'}
                      bgColor="#FFFFFF"
                    />
                    <motion.div
                      aria-hidden="true"
                      animate={{ y: [0, 132, 0] }}
                      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                      className={`absolute top-2 right-2 left-2 h-[2.5px] rounded-full ${
                        isDark
                          ? 'bg-[#FF3D8B] shadow-[0_0_14px_2px_#FF3D8B]'
                          : 'bg-gradient-to-r from-[#FF4D6D] via-[#5B5FEF] to-[#FF9F43] shadow-[0_0_16px_2px_#ff4d6d]'
                      }`}
                    />
                  </div>
                  <p className="hero-ticket-code mt-3.5 font-mono text-xs font-bold tracking-[0.22em]">
                    EC-8F4A2B
                  </p>
                  <p className="hero-ticket-meta mt-1 text-[11px]">
                    Hover to tilt · HMAC-SHA256 signed
                  </p>
                </div>
              </div>
            </TiltCard>

            {/* Floating Mini Verification Badge */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.65, duration: 0.5, ease: EASE_EDITORIAL }}
              className="absolute -bottom-5 -left-6 hidden items-center gap-2.5 rounded-2xl border border-pink/20 bg-surface/95 px-4 py-2.5 shadow-lg backdrop-blur-md sm:flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-pink to-lilac text-white">
                <Zap className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="font-display text-xs font-bold text-navy">Instant check-in</p>
                <p className="text-[10px] text-navy-muted">Live red alert on 2nd scan</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Kinetic Marquee Ribbon */}
      <MarqueeRibbon />

      {/* Upcoming Events Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-widest text-pink uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Curated This Week
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-navy sm:text-5xl">
              Featured <span className="italic text-pink">campus</span> gatherings
            </h2>
          </div>
          <Link to="/events">
            <Button variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              View all events
            </Button>
          </Link>
        </Reveal>

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <StaggerGrid className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredEvents.map((evt) => (
                <StaggerItem key={evt.id}>
                  <EventCard event={evt} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* Luminous Bento Value Pillars */}
      <section className="bg-editorial-grid border-y border-pink/15 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-bold tracking-widest text-pink uppercase">
              Why Clubs Fall In Love
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-bold text-navy sm:text-5xl">
              Serious engineering wrapped in{' '}
              <span className="italic text-orchid-gradient">effortless charm</span>
            </h2>
          </Reveal>

          <StaggerGrid className="mt-12 grid gap-6 md:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <StaggerItem key={feat.title}>
                  <motion.div
                    whileHover={{ y: -6 }}
                    transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                    className={`h-full rounded-[var(--radius-card)] border border-border-warm bg-gradient-to-br p-7 shadow-[var(--shadow-card)] ${feat.tone}`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${feat.iconBg}`}
                      >
                        <Icon className="h-6 w-6" />
                      </span>
                      <span className="rounded-full bg-white/80 px-3 py-1 font-mono text-[10px] font-bold text-navy-soft">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="mt-6 font-editorial text-2xl font-bold text-navy">
                      {feat.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-navy-soft">
                      {feat.description}
                    </p>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <p className="font-mono text-xs font-bold tracking-widest text-pink uppercase">
            How It Flows
          </p>
          <h2 className="mt-1.5 font-editorial text-3xl font-bold text-navy sm:text-5xl">
            Three steps from click to <span className="italic text-lilac">check-in</span>
          </h2>
        </Reveal>

        <StaggerGrid className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <StaggerItem key={step.num}>
                <div className="relative h-full rounded-[var(--radius-card)] border border-border-warm bg-surface p-7 shadow-[var(--shadow-card)]">
                  <div className="flex items-center justify-between">
                    <span className="font-editorial text-4xl font-bold italic text-orchid-gradient">
                      {step.num}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-velvet-gradient text-cream">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-extrabold text-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-soft">{step.text}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Final Velvet CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <Reveal>
          <div className="bg-velvet-gradient relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center text-cream shadow-[var(--shadow-navy)] sm:px-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -right-24 h-72 w-72 rounded-full bg-pink/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-lilac/35 blur-3xl"
            />
            <p className="relative inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-widest text-pink-soft uppercase">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              Ready To Shine?
            </p>
            <h2 className="relative mx-auto mt-3 max-w-2xl font-editorial text-3xl font-bold sm:text-5xl">
              Your next unforgettable campus event starts with{' '}
              <span className="italic text-pink-soft">one pass</span>.
            </h2>
            <p className="relative mx-auto mt-4 max-w-lg text-sm text-cream/80 sm:text-base">
              Reserve your spot in ten seconds — backed by FastAPI, PostgreSQL/SQLite transactions,
              and real HMAC-SHA256 QR signatures.
            </p>
            <div className="relative mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link to="/events">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Browse events
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/login">
                  <Button variant="secondary" size="lg">
                    Sign in to account
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </PageTransition>
  );
}
