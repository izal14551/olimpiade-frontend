'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { AuthCard } from '@/components/auth/AuthCard';
import { useAuth } from '@/components/auth/AuthProvider';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { FormField } from '@/components/ui/FormField';
import { getSafeRedirectPath, loginUser } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { AUTH_MESSAGES } from '@/lib/i18n/auth';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading, setUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{ message: string; requestId?: string | null } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const redirectTo = getSafeRedirectPath(searchParams.get('redirect'));

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(redirectTo);
    }
  }, [authLoading, user, router, redirectTo]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorState(null);
    setFieldErrors({});

    try {
      const response = await loginUser({ email, password, remember });
      setUser(response.user);
      router.replace(redirectTo);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorState({ message: error.message, requestId: error.requestId });
        setFieldErrors(error.fields);
      } else {
        setErrorState({ message: AUTH_MESSAGES.errors.UNKNOWN_ERROR });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title={AUTH_MESSAGES.login.title}
      subtitle={AUTH_MESSAGES.login.subtitle}
      footer={
        <p>
          {AUTH_MESSAGES.login.noAccountText}{' '}
          <Link href="/register" className="font-semibold text-blue-700 hover:underline">
            {AUTH_MESSAGES.login.registerLink}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errorState ? (
          <AlertBanner
            variant="error"
            message={errorState.message}
            requestId={errorState.requestId}
          />
        ) : null}

        <FormField
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          label={AUTH_MESSAGES.login.emailLabel}
          placeholder={AUTH_MESSAGES.login.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email?.[0]}
        />

        <FormField
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          label={AUTH_MESSAGES.login.passwordLabel}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password?.[0]}
        />

        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="flex items-center gap-2 text-slate-700">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>{AUTH_MESSAGES.login.rememberLabel}</span>
          </label>

          <Link href="/forgot-password" className="font-medium text-blue-700 hover:underline">
            {AUTH_MESSAGES.login.forgotPasswordLink}
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? AUTH_MESSAGES.login.submittingButton : AUTH_MESSAGES.login.submitButton}
        </button>
      </form>
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
