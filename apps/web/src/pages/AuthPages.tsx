import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { AlterVueLogo } from '../components/brand/AlterVueLogo';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import { useAppStore } from '../stores/appStore';

interface AuthPageProps {
  mode: 'login' | 'register' | 'forgot';
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/dashboard';
  const setUser = useAppStore((s) => s.setUser);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (isSupabaseConfigured && supabase) {
        if (mode === 'forgot') {
          const { error: err } = await supabase.auth.resetPasswordForEmail(email);
          if (err) throw err;
          setMessage('Password reset instructions sent to your email.');
        } else if (mode === 'register') {
          const { data, error: err } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } },
          });
          if (err) throw err;
          if (data.user) {
            setUser({
              id: data.user.id,
              email: data.user.email || email,
              fullName: fullName || email.split('@')[0],
            });
            navigate(redirect);
          } else {
            setMessage('Account created. Check your email for verification.');
          }
        } else {
          const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
          if (err) throw err;
          setUser({
            id: data.user.id,
            email: data.user.email || email,
            fullName: (data.user.user_metadata?.full_name as string) || email.split('@')[0],
          });
          navigate(redirect);
        }
      } else {
        // Local workspace authentication fallback when Supabase env vars are not configured
        if (mode === 'forgot') {
          setMessage('Local mode: Use your email to sign in or continue in Guest Mode.');
        } else {
          setUser({
            id: `local-${Date.now()}`,
            email: email || 'developer@altervue.local',
            fullName: fullName || email.split('@')[0] || 'Developer',
          });
          navigate(redirect);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestContinue = () => {
    setUser({
      id: 'guest-demo',
      email: 'guest@altervue.local',
      fullName: 'Guest Reviewer',
      isGuestDemo: true,
    });
    navigate(redirect);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Branded Split */}
      <div className="hidden flex-col justify-between bg-[#101010] p-10 text-white lg:flex">
        <Link to="/" className="w-fit">
          <AlterVueLogo variant="navbar" darkSurface />
        </Link>

        <div className="my-auto max-w-md">
          <AlterVueLogo variant="auth" darkSurface size={96} className="items-start" />
          <p className="mt-6 text-lg text-neutral-300">
            One Website. Different Perspectives. Test accessibility with Playwright, axe-core,
            real-time vision simulation, and AI-guided remediation.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-neutral-300">
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#FF6600]" />
              <span>Real WCAG 2.2 AA automated auditing</span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#FF6600]" />
              <span>12 visual &amp; low-vision simulation modes</span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#FF6600]" />
              <span>Verified before-and-after code fixes</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-neutral-400">
          {isSupabaseConfigured
            ? 'Connected to Supabase Authentication'
            : 'Running in Local Workspace Auth Mode (add Supabase keys in .env for cloud auth)'}
        </p>
      </div>

      {/* Right Form Split */}
      <div className="flex flex-col justify-center bg-[var(--av-bg)] px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <AlterVueLogo variant="navbar" />
          </div>

          <h1 className="font-heading text-2xl font-bold">
            {mode === 'login'
              ? 'Sign in to AlterVue'
              : mode === 'register'
                ? 'Create your AlterVue account'
                : 'Reset your password'}
          </h1>
          <p className="mt-1 text-sm text-[var(--av-text-secondary)]">
            {mode === 'login'
              ? 'Access your projects, scan history, and accessibility reports.'
              : mode === 'register'
                ? 'Start testing websites with AI-assisted accessibility workflows.'
                : 'Enter your email address to receive recovery instructions.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-sm font-semibold">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] px-3.5 text-sm"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-semibold">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] px-3.5 text-sm"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <label htmlFor="auth-password" className="block text-sm font-semibold">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] pl-3.5 pr-11 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--av-text-muted)] hover:bg-[var(--av-bg-secondary)]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                {error}
              </p>
            )}
            {message && (
              <p role="status" className="text-sm font-medium text-[#15803D]">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-xl bg-[#FF6600] text-sm font-bold text-[#101010] hover:bg-[#FF7A1A] disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Send Recovery Link'}
            </button>
          </form>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleGuestContinue}
              className="h-11 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] text-sm font-semibold hover:bg-[var(--av-bg-secondary)]"
            >
              Continue as Guest Reviewer
            </button>
          </div>

          <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm text-[var(--av-text-secondary)]">
            {mode === 'login' ? (
              <>
                <Link to="/register" className="font-semibold text-[#C2410C] hover:underline">
                  Create account
                </Link>
                <Link to="/forgot-password" className="hover:underline">
                  Forgot password?
                </Link>
              </>
            ) : (
              <Link to="/login" className="font-semibold text-[#C2410C] hover:underline">
                Back to Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
