import { Navigate, useLocation } from 'react-router-dom';
import { Skeleton } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';

export function ProtectedRoute({ children, requireHost = false }) {
  const { isAuthenticated, isHost, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="container-app space-y-4 py-16">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireHost && !isHost) {
    return <Navigate to="/profile" replace />;
  }

  return children;
}
