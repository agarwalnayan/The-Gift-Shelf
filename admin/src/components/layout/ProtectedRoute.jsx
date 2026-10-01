import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Loader from '../common/Loader.jsx';

const ProtectedRoute = () => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loader fullScreen />;

  if (!user || !['admin', 'superadmin', 'accounts'].includes(user.role)) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === 'accounts' && !location.pathname.startsWith('/accounts')) {
    return <Navigate to="/accounts" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
