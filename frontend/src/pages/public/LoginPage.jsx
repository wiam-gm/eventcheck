import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Logo } from '../../components/common/Logo';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ROLES } from '../../utils/constants';
import { validateLoginForm } from '../../utils/validators';
import { getErrorMessage } from '../../utils/formatters';

export function LoginPage() {
  useDocumentTitle('Sign In');
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const savedEmail = (() => {
    try {
      return localStorage.getItem('eventcheck_remember_email') || '';
    } catch {
      return '';
    }
  })();

  const [email, setEmail] = useState(savedEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(savedEmail));
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setServerError('');

    const validation = validateLoginForm({ email, password });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      try {
        if (rememberMe) {
          localStorage.setItem('eventcheck_remember_email', email.trim());
        } else {
          localStorage.removeItem('eventcheck_remember_email');
        }
      } catch {
        // ignore
      }

      toast.success(`Welcome back, ${user.fullName}!`, 'Signed in');
      const requestedPath = location.state?.from?.pathname;
      if (requestedPath && requestedPath !== '/login' && requestedPath !== '/register') {
        navigate(requestedPath, { replace: true });
      } else {
        navigate(user.role === ROLES.ORGANIZER ? '/organizer' : '/participant', {
          replace: true,
        });
      }
    } catch (err) {
      setServerError(getErrorMessage(err, 'Invalid email address or password.'));
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAccount(type) {
    setServerError('');
    setErrors({});
    if (type === 'participant') {
      setEmail('participant@eventcheck.dz');
      setPassword('EventCheck2026!');
    } else {
      setEmail('organizer@eventcheck.dz');
      setPassword('EventCheck2026!');
    }
  }

  return (
    <PageTransition className="mx-auto flex min-h-[calc(100vh-140px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-border-warm bg-surface shadow-[var(--shadow-card-hover)] lg:grid-cols-12">
        {/* Left Navy Brand Panel */}
        <div className="relative hidden flex-col justify-between bg-navy p-10 text-cream-light lg:col-span-5 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-pink/25 blur-3xl"
          />
          <div className="relative">
            <Logo inverted showTag />
            <h2 className="mt-10 font-display text-3xl leading-tight font-extrabold">
              Welcome back to campus access, simplified.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream-light/75">
              Sign in to open your signed QR passes, reserve upcoming club events, or launch the
              live entrance scanner.
            </p>
          </div>

          <div className="relative space-y-3 rounded-2xl bg-white/10 p-4 text-xs">
            <p className="flex items-center gap-2 font-display font-bold text-pink">
              <ShieldCheck className="h-4 w-4" />
              Role-Protected Sessions
            </p>
            <p className="leading-relaxed text-cream-light/75">
              Participants and organizers automatically route to their dedicated dashboards with
              JWT-backed access control.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto max-w-md">
            <h1 className="font-display text-3xl font-extrabold text-navy">Sign in</h1>
            <p className="mt-1.5 text-sm text-navy-soft">
              Enter your EventCheck credentials to continue.
            </p>

            {serverError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="mt-5 rounded-xl border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-semibold text-danger"
              >
                {serverError}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <Input
                label="Email address"
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="you@university.dz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                leftIcon={<Mail className="h-4 w-4" />}
              />

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                leftIcon={<Lock className="h-4 w-4" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="rounded-lg p-1 text-navy-muted transition hover:text-navy"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-navy-soft">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-border-warm accent-pink"
                  />
                  Remember my email
                </label>
              </div>

              <Button
                type="submit"
                fullWidth
                size="lg"
                isLoading={submitting}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="mt-2"
              >
                Sign in
              </Button>
            </form>

            <div className="mt-6 rounded-2xl border border-pink/25 bg-gradient-to-br from-pink-soft/60 to-lilac-soft/50 p-4">
              <p className="flex items-center gap-1.5 font-display text-xs font-bold text-navy">
                <Sparkles className="h-3.5 w-3.5 text-pink" />
                Seeded Demo Accounts
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('participant')}
                  className="cursor-pointer rounded-xl border border-border-warm bg-surface/90 px-3 py-2 text-left text-[11px] transition hover:border-pink"
                >
                  <p className="font-display font-bold text-navy">Participant</p>
                  <p className="truncate font-mono text-[10px] text-navy-muted">
                    participant@eventcheck.dz
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('organizer')}
                  className="cursor-pointer rounded-xl border border-border-warm bg-surface/90 px-3 py-2 text-left text-[11px] transition hover:border-pink"
                >
                  <p className="font-display font-bold text-navy">Organizer</p>
                  <p className="truncate font-mono text-[10px] text-navy-muted">
                    organizer@eventcheck.dz
                  </p>
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-navy-soft">
              New to EventCheck?{' '}
              <Link
                to="/register"
                className="font-display font-bold text-navy underline decoration-pink decoration-2 underline-offset-4 hover:text-pink-hover"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
