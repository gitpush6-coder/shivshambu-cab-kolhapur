import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/common/BrandLogo';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminLoginPage() {
  const {
    isAdmin,
    loading,
    authError,
    isFirebaseConfigured,
    login,
    clearAuthError,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading && isFirebaseConfigured) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  if (isAdmin) {
    const dest = location.state?.from?.pathname || '/admin';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError('');
    clearAuthError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFieldError('Please enter a valid admin email address.');
      return;
    }
    if (!password) {
      setFieldError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(trimmedEmail, password);
      const dest = location.state?.from?.pathname || '/admin';
      navigate(dest, { replace: true });
    } catch {
      // Error state is handled cleanly via AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = fieldError || authError;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#24033F] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E9E3EF] bg-white p-8 shadow-2xl">
        <div className="flex justify-center">
          <BrandLogo size="md" />
        </div>

        {!isFirebaseConfigured ? (
          <div className="mt-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4D6] text-[#F59E0B]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#3B0764]">
              Firebase Setup Required
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#716B78]">
              Admin authentication is unavailable because Firebase environment variables are not
              configured in{' '}
              <code className="rounded bg-[#FAF7FC] px-1.5 py-0.5 font-display text-xs text-[#3B0764]">
                .env
              </code>
              . See{' '}
              <code className="rounded bg-[#FAF7FC] px-1.5 py-0.5 font-display text-xs text-[#3B0764]">
                FIREBASE_SETUP.md
              </code>{' '}
              to connect your Spark-plan Firebase project.
            </p>
            <div className="mt-6">
              <Button to="/" variant="secondary" className="w-full">
                Return to Public Website
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4D6] text-[#F59E0B]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl font-bold text-[#3B0764]">Admin Sign In</h1>
              <p className="mt-1.5 text-sm text-[#716B78]">
                Sign in with an authorized Shivshambu Cab Kolhapur administrator account.
              </p>
            </div>

            {displayError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-left text-xs font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <span>{displayError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldError) setFieldError('');
                    if (authError) clearAuthError();
                  }}
                  placeholder="admin@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldError) setFieldError('');
                      if (authError) clearAuthError();
                    }}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] py-2.5 pl-3.5 pr-10 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="cursor-pointer absolute inset-y-0 right-0 flex items-center px-3 text-[#716B78] hover:text-[#3B0764]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="md"
                disabled={submitting}
                className="mt-2 w-full py-2.5"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-5 border-t border-[#E9E3EF] pt-4 text-center">
              <Button to="/" variant="ghost" size="sm" className="w-full">
                Return to Public Website
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
