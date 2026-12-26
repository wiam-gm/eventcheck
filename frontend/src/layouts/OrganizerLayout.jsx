import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ScanLine,
  Users,
  X,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getInitials } from '../utils/formatters';

const ORGANIZER_NAV = [
  { label: 'Dashboard', to: '/organizer', icon: LayoutDashboard, end: true },
  { label: 'My Events', to: '/organizer/events', icon: CalendarDays, end: true },
  { label: 'Create Event', to: '/organizer/events/new', icon: PlusCircle },
  { label: 'Attendees', to: '/organizer/attendees', icon: Users },
  { label: 'QR Scanner', to: '/organizer/scanner', icon: ScanLine, highlight: true },
];

export function OrganizerLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    toast.info('Organizer session closed.', 'Signed out');
    navigate('/');
  }

  return (
    <div className="flex min-h-screen bg-cream text-navy">
      {/* Desktop Navy Studio Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col bg-navy px-4 py-6 text-cream-light lg:flex">
        <div className="px-2">
          <Logo to="/organizer" inverted showTag />
        </div>

        <div className="mt-8 flex items-center gap-2 px-2">
          <span className="h-2 w-2 rounded-full bg-pink" />
          <p className="font-mono text-[10px] font-semibold tracking-widest text-cream-light/65 uppercase">
            Organizer Studio
          </p>
        </div>

        <nav className="mt-3 flex-1 space-y-1.5">
          {ORGANIZER_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-display text-sm font-semibold text-cream-light/75 transition hover:text-cream-light"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="organizer-sidebar-active"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-pink"
                      />
                    )}
                    <Icon
                      className={`relative z-10 h-4 w-4 ${
                        isActive
                          ? 'text-navy dark:text-white'
                          : item.highlight
                            ? 'text-pink'
                            : 'text-cream-light/60'
                      }`}
                    />
                    <span
                      className={`relative z-10 ${isActive ? 'font-bold text-navy dark:text-white' : ''}`}
                    >
                      {item.label}
                    </span>
                    {item.highlight && !isActive && (
                      <span className="relative z-10 ml-auto rounded-full bg-pink/20 px-2 py-0.5 font-mono text-[9px] font-bold text-pink uppercase">
                        Live
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between px-1">
            <Link
              to="/events"
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-cream-light/75 transition hover:bg-white/10 hover:text-cream-light"
            >
              <Home className="h-4 w-4" />
              Public Catalog
            </Link>
            <ThemeToggle inverted className="h-9 w-9" />
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink font-display text-xs font-extrabold text-navy">
              {getInitials(user?.fullName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-xs font-bold text-cream-light">
                {user?.fullName}
              </p>
              <p className="truncate text-[11px] text-cream-light/65">
                {user?.clubName || 'Verified Organizer'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-display text-xs font-bold text-cream-light transition hover:bg-danger hover:border-danger"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-navy/60 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-72 flex-col bg-navy px-4 py-5 text-cream-light shadow-2xl"
            >
              <div className="flex items-center justify-between px-2">
                <Logo to="/organizer" inverted />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close navigation"
                  className="rounded-lg p-1.5 text-cream-light/70 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-7 flex-1 space-y-1.5">
                {ORGANIZER_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-display text-sm font-bold ${
                          isActive ? 'bg-pink text-white' : 'text-cream-light/80 hover:bg-white/10'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 font-display text-xs font-bold text-cream-light"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-navy/10 bg-navy px-4 py-3 text-cream-light lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-cream-light"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Logo to="/organizer" inverted size="sm" />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle inverted className="h-8 w-8" />
            <Link
              to="/organizer/scanner"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-pink px-3 font-display text-xs font-bold text-white"
            >
              <ScanLine className="h-4 w-4" />
              Scan
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
