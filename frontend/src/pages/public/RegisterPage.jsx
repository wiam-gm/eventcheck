import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Logo } from '../../components/common/Logo';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ENV, ROLES } from '../../utils/constants';
import { validateRegisterForm } from '../../utils/validators';
import { getErrorMessage } from '../../utils/formatters';

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: 'bg-cream-dark' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-danger' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-warning' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-pink' };
  return { score: 4, label: 'Strong', color: 'bg-success' };
}

export function RegisterPage() {
  useDocumentTitle('Create Account');
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ROLES.PARTICIPANT,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(form.password);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setServerError('');

    const validation = validateRegisterForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const user = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: ENV.ALLOW_ORGANIZER_SIGNUP ? form.role : ROLES.PARTICIPANT,
      });
      toast.success('Your EventCheck account is ready!', 'Account created');
      navigate(user.role === ROLES.ORGANIZER ? '/organizer' : '/participant', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Could not complete registration.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageTransition className="mx-auto flex min-h-[calc(100vh-140px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-border-warm bg-surface shadow-[var(--shadow-card-hover)] lg:grid-cols-12">
        {/* Left Navy Panel */}
        <div className="relative hidden flex-col justify-between bg-navy p-10 text-cream-light lg:col-span-5 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-pink/30 blur-3xl"
          />
          <div className="relative">
            <Logo inverted showTag />
            <h2 className="mt-10 font-display text-3xl leading-tight font-extrabold">
              Reserve your spot at the best campus events.
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-cream-light/85">
              {[
                'Instant signed QR passes in your wallet',
                'Guaranteed seats with zero overbooking',
                'Weather alerts for outdoor club gatherings',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-pink" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative rounded-2xl bg-white/10 p-4 text-xs leading-relaxed text-cream-light/75">
            {ENV.ALLOW_ORGANIZER_SIGNUP
              ? 'Organizer signup is enabled by your deployment settings.'
              : 'Public sign-ups create Participant accounts. Club organizer accounts are provisioned by platform administrators.'}
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto max-w-md">
            <h1 className="font-display text-3xl font-extrabold text-navy">Create account</h1>
            <p className="mt-1.5 text-sm text-navy-soft">
              Join as a student participant to start reserving QR tickets.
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
                label="Full name"
                name="fullName"
                autoComplete="name"
                required
                placeholder="e.g. Amine Benali"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                error={errors.fullName}
                leftIcon={<User className="h-4 w-4" />}
              />

              <Input
                label="Email address"
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="you@university.dz"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                error={errors.email}
                leftIcon={<Mail className="h-4 w-4" />}
              />

              <div className="space-y-2">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  required
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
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
                {form.password && (
                  <div className="flex items-center gap-2 px-1">
                    <div className="grid flex-1 grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          className={`h-1.5 rounded-full transition-colors ${
                            strength.score >= level ? strength.color : 'bg-cream-dark'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[10px] font-bold text-navy-muted uppercase">
                      {strength.label}
                    </span>
                  </div>
                )}
              </div>

              <Input
                label="Confirm password"
                type={showConfirm ? 'text' : 'password'}
                name="confirmPassword"
                autoComplete="new-password"
                required
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                error={errors.confirmPassword}
                leftIcon={<Lock className="h-4 w-4" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="rounded-lg p-1 text-navy-muted transition hover:text-navy"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />

              <Button
                type="submit"
                fullWidth
                size="lg"
                isLoading={submitting}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="mt-2"
              >
                Create Participant Account
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-navy-soft">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-display font-bold text-navy underline decoration-pink decoration-2 underline-offset-4 hover:text-pink-hover"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
