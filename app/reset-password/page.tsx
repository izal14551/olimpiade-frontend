'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { AuthCard } from '@/components/auth/AuthCard';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { FormField } from '@/components/ui/FormField';
import { resetPassword } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { AUTH_MESSAGES } from '@/lib/i18n/auth';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const initialEmail = searchParams.get('email') ?? '';

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{ message: string; requestId?: string | null } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSuccessMessage(null);
    setErrorState(null);
    setFieldErrors({});

    try {
      const response = await resetPassword({
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      setSuccessMessage(response.message);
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
      title={AUTH_MESSAGES.resetPassword.title}
      subtitle={AUTH_MESSAGES.resetPassword.subtitle}
      footer={
        <Link href="/login" className="font-semibold text-blue-700 hover:underline">
          {AUTH_MESSAGES.resetPassword.backToLogin}
        </Link>
      }
    >
      {!token ? (
        <AlertBanner variant="error" message={AUTH_MESSAGES.resetPassword.invalidLink} />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {successMessage ? <AlertBanner variant="success" message={successMessage} /> : null}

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
            label={AUTH_MESSAGES.resetPassword.emailLabel}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email?.[0]}
          />

          <FormField
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            label={AUTH_MESSAGES.resetPassword.passwordLabel}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password?.[0]}
          />

          <FormField
            id="password_confirmation"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            required
            label={AUTH_MESSAGES.resetPassword.passwordConfirmationLabel}
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            error={fieldErrors.password_confirmation?.[0]}
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? AUTH_MESSAGES.resetPassword.submittingButton
              : AUTH_MESSAGES.resetPassword.submitButton}
          </button>
        </form>
      )}
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
