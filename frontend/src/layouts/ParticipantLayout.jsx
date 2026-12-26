import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Home, LayoutDashboard, LogOut, Menu, Ticket, X } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getInitials } from '../utils/formatters';

const PARTICIPANT_NAV = [
  { label: 'Overview', to: '/participant', icon: LayoutDashboard, end: true },
  { label: 'My Tickets', to: '/participant/tickets', icon: Ticket },
  { label: 'Explore Events', to: '/events', icon: Compass },
];

export function ParticipantLayout() {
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
    toast.info('You have been signed out.', 'Signed out');
    navigate('/');
  }

  return (
    <div className="flex min-h-screen bg-cream text-navy">
      {/* Desktop Sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border-warm bg-surface/90 px-4 py-6 backdrop-blur-sm lg:flex">
        <div className="px-2">
          <Logo to="/participant" showTag />
        </div>

        <div className="mt-8 px-2">
          <p className="font-mono text-[10px] font-semibold tracking-widest text-navy-muted uppercase">
            Participant Space
          </p>
        </div>

        <nav className="mt-3 flex-1 space-y-1.5">
          {PARTICIPANT_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-display text-sm font-semibold text-navy-soft transition hover:text-navy"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="participant-sidebar-active"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-navy"
                      />
                    )}
                    <Icon
                      className={`relative z-10 h-4 w-4 ${
                        isActive ? 'text-pink' : 'text-navy-muted'
                      }`}
                    />
                    <span className={`relative z-10 ${isActive ? 'text-cream-light' : ''}`}>
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-border-warm pt-4">
          <div className="flex items-center justify-between px-1">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-navy-soft transition hover:bg-cream hover:text-navy"
            >
              <Home className="h-4 w-4" />
              Public Home
            </Link>
            <ThemeToggle className="h-9 w-9" />
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-cream-light p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink font-display text-xs font-extrabold text-navy">
              {getInitials(user?.fullName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-xs font-bold text-navy">{user?.fullName}</p>
              <p className="truncate text-[11px] text-navy-muted">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-warm bg-surface px-3 py-2 font-display text-xs font-bold text-navy transition hover:border-danger/30 hover:bg-danger-bg hover:text-danger"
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
              className="fixed inset-0 bg-navy/45 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-72 flex-col bg-surface px-4 py-5 shadow-2xl"
            >
              <div className="flex items-center justify-between px-2">
                <Logo to="/participant" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close navigation"
                  className="rounded-lg p-1.5 text-navy-muted hover:bg-cream"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-7 flex-1 space-y-1.5">
                {PARTICIPANT_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-display text-sm font-bold ${
                          isActive ? 'bg-navy text-cream-light' : 'text-navy hover:bg-cream'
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
                className="flex items-center justify-center gap-2 rounded-xl bg-danger-bg px-3 py-2.5 font-display text-xs font-bold text-danger"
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
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-border-warm bg-cream/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-warm bg-surface text-navy"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Logo to="/participant" size="sm" />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle className="h-8 w-8" />
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink font-display text-xs font-extrabold text-navy">
              {getInitials(user?.fullName)}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
