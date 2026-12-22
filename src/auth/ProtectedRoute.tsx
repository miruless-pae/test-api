
import { Navigate, Outlet } from 'react-router';
import { useAuth } from './AuthContext';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0d0c12] text-white">
        Memeriksa autentikasi...
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
