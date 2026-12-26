import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LayoutDashboard, LogOut, Menu, ShieldCheck, Ticket, X } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ROLES } from '../utils/constants';
import { getInitials } from '../utils/formatters';

const PUBLIC_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Events', to: '/events' },
];

export function PublicLayout() {
  const { user, isAuthenticated, role, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dashboardPath = role === ROLES.ORGANIZER ? '/organizer' : '/participant';

  async function handleLogout() {
    await logout();
    toast.info('You have been signed out safely.', 'Signed out');
    navigate('/');
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream text-navy">
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-border-warm/90 bg-cream/90 py-3 shadow-[0_6px_24px_-12px_rgba(33,70,105,0.16)] backdrop-blur-md'
            : 'bg-transparent py-4'
        }`}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo showTag />

          <nav className="hidden items-center gap-1 rounded-full border border-border-warm/80 bg-surface/80 p-1 backdrop-blur-sm md:flex">
            {PUBLIC_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className="relative rounded-full px-4 py-1.5 font-display text-sm font-semibold text-navy-soft transition-colors hover:text-navy"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="public-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-navy"
                      />
                    )}
                    <span className={`relative z-10 ${isActive ? 'text-cream-light' : ''}`}>
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
            {isAuthenticated && (
              <Link
                to={dashboardPath}
                className="rounded-full px-4 py-1.5 font-display text-sm font-semibold text-navy-soft transition-colors hover:text-navy"
              >
                Dashboard
              </Link>
            )}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border-warm bg-surface px-3 text-xs font-bold text-navy transition hover:border-navy/30 hover:bg-cream-light"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-pink text-[10px] font-extrabold text-navy">
                    {getInitials(user?.fullName)}
                  </span>
                  <span className="max-w-[120px] truncate">{user?.fullName}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  leftIcon={<LogOut className="h-4 w-4" />}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Get started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle className="h-9 w-9" />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-warm bg-surface text-navy"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-border-warm bg-surface md:hidden"
            >
              <div className="space-y-1.5 px-4 py-4">
                {PUBLIC_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-2.5 font-display text-sm font-bold ${
                        isActive ? 'bg-navy text-cream-light' : 'text-navy hover:bg-cream'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <div className="my-2 border-t border-border-warm" />
                {isAuthenticated ? (
                  <>
                    <Link
                      to={dashboardPath}
                      className="flex items-center gap-2 rounded-xl bg-pink-soft px-4 py-2.5 font-display text-sm font-bold text-navy"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Open Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-left font-display text-sm font-bold text-danger hover:bg-danger-bg"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link to="/login">
                      <Button variant="secondary" fullWidth size="sm">
                        Sign in
                      </Button>
                    </Link>
                    <Link to="/register">
                      <Button fullWidth size="sm">
                        Sign up
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-20 border-t border-navy/10 bg-navy text-cream-light">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <Logo inverted showTag />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-light/75">
              Zero overbooking, cryptographically signed QR passes, and instant gate check-in —
              purpose-built for student scientific clubs and campus associations.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs text-cream-light/80">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-pink" />
                Signed QR Tokens
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
                <Ticket className="h-3.5 w-3.5 text-pink" />1 Ticket / Student / Event
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-cream-light">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-cream-light/75">
              <li>
                <Link to="/events" className="transition hover:text-pink">
                  Explore Events
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-pink">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-pink">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-cream-light">Integrations</h4>
            <ul className="mt-3 space-y-2 text-sm text-cream-light/75">
              <li>Open-Meteo Live Weather</li>
              <li>Mobile-first QR Scanner</li>
              <li>FastAPI / DRF Ready</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-cream-light/60 sm:flex-row sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} EventCheck. Campus Ticketing & Access Control.</p>
            <p>Designed with strict access control & zero-overbooking standards.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
