import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageSkeleton } from '../components/ui/Skeleton';

export default function ProtectedRoute({ children, roles }) {
  const { admin, checking } = useAuth();
  const location = useLocation();
  if (checking) return <PageSkeleton />;
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(admin.role)) return <Navigate to="/admin" replace />;
  return children;
}
