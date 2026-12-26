import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ArrowLeft, Ticket } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ServerStatusProvider } from './context/ServerStatusContext';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ColdStartBanner } from './components/common/ColdStartBanner';
import { ScrollProgressBar } from './components/common/ScrollProgressBar';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleRoute } from './routes/RoleRoute';
import { GuestRoute } from './routes/GuestRoute';
import { PublicLayout } from './layouts/PublicLayout';
import { ParticipantLayout } from './layouts/ParticipantLayout';
import { OrganizerLayout } from './layouts/OrganizerLayout';
import { ROLES } from './utils/constants';
import { Button } from './components/ui/Button';

// Public pages (5)
import { LandingPage } from './pages/public/LandingPage';
import { ExploreEventsPage } from './pages/public/ExploreEventsPage';
import { EventDetailsPage } from './pages/public/EventDetailsPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// Participant pages (3)
import { ParticipantDashboardPage } from './pages/participant/ParticipantDashboardPage';
import { MyTicketsPage } from './pages/participant/MyTicketsPage';
import { TicketDetailsPage } from './pages/participant/TicketDetailsPage';

// Organizer pages (5)
import { OrganizerDashboardPage } from './pages/organizer/OrganizerDashboardPage';
import { MyEventsPage } from './pages/organizer/MyEventsPage';
import { EventFormPage } from './pages/organizer/EventFormPage';
import { AttendeesPage } from './pages/organizer/AttendeesPage';
import { QrScannerPage } from './pages/organizer/QrScannerPage';

function NotFoundView() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-pink-soft text-navy">
        <Ticket className="h-8 w-8" />
      </div>
      <p className="font-mono text-xs font-bold tracking-widest text-pink-hover uppercase">404</p>
      <h1 className="mt-1 font-display text-3xl font-extrabold text-navy">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-navy-soft">
        The event or pass route you requested does not exist or may have moved.
      </p>
      <Link to="/" className="mt-6">
        <Button leftIcon={<ArrowLeft className="h-4 w-4" />}>Back to EventCheck</Button>
      </Link>
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/events" element={<ExploreEventsPage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route path="*" element={<NotFoundView />} />
        </Route>

        {/* Participant Protected Pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allowedRoles={[ROLES.PARTICIPANT]} />}>
            <Route path="/participant" element={<ParticipantLayout />}>
              <Route index element={<ParticipantDashboardPage />} />
              <Route path="tickets" element={<MyTicketsPage />} />
              <Route path="tickets/:id" element={<TicketDetailsPage />} />
              <Route path="*" element={<Navigate to="/participant" replace />} />
            </Route>
          </Route>

          {/* Organizer Protected Pages */}
          <Route element={<RoleRoute allowedRoles={[ROLES.ORGANIZER]} />}>
            <Route path="/organizer" element={<OrganizerLayout />}>
              <Route index element={<OrganizerDashboardPage />} />
              <Route path="events" element={<MyEventsPage />} />
              <Route path="events/new" element={<EventFormPage />} />
              <Route path="events/:id/edit" element={<EventFormPage />} />
              <Route path="events/:id/attendees" element={<AttendeesPage />} />
              <Route path="attendees" element={<AttendeesPage />} />
              <Route path="scanner" element={<QrScannerPage />} />
              <Route path="*" element={<Navigate to="/organizer" replace />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <ServerStatusProvider>
            <AuthProvider>
              <ToastProvider>
                <BrowserRouter>
                  <ScrollProgressBar />
                  <ColdStartBanner />
                  <AppRoutes />
                </BrowserRouter>
              </ToastProvider>
            </AuthProvider>
          </ServerStatusProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
