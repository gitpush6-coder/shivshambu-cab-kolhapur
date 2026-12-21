import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import Button from '../common/Button';
import BrandLogo from '../common/BrandLogo';

export default function ProtectedRoute() {
  const { user, isAdmin, loading, isFirebaseConfigured } = useAuth();
  const location = useLocation();

  if (!isFirebaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#24033F] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#E9E3EF] bg-white p-8 text-center shadow-xl">
          <div className="flex justify-center">
            <BrandLogo size="md" />
          </div>
          <div className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF4D6] text-[#F59E0B]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#3B0764]">
            Firebase Setup Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#716B78]">
            Admin pages are locked until Firebase Authentication and Firestore are configured in{' '}
            <code className="rounded bg-[#FAF7FC] px-1.5 py-0.5 font-display text-xs text-[#3B0764]">
              .env
            </code>
            .
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Button to="/admin/login" variant="secondary" className="w-full">
              Go to Admin Login
            </Button>
            <Button to="/" variant="outline" className="w-full">
              Return to Public Website
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
