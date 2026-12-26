import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import { Spinner } from '../components/ui/Spinner';

export function GuestRoute() {
  const { isAuthenticated, role, isInitializing } = useAuth();

  if (isInitializing) {
    return <Spinner fullScreen label="Loading EventCheck..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={role === ROLES.ORGANIZER ? '/organizer' : '/participant'} replace />;
  }

  return <Outlet />;
}
