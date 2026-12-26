import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import { Spinner } from '../components/ui/Spinner';

export function RoleRoute({ allowedRoles }) {
  const { role, isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <Spinner fullScreen label="Verifying permissions..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(role)) {
    const fallback = role === ROLES.ORGANIZER ? '/organizer' : '/participant';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
