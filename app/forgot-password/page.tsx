'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AuthCard } from '@/components/auth/AuthCard';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { FormField } from '@/components/ui/FormField';
import { forgotPassword } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { AUTH_MESSAGES } from '@/lib/i18n/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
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
      const response = await forgotPassword(email);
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
      title={AUTH_MESSAGES.forgotPassword.title}
      subtitle={AUTH_MESSAGES.forgotPassword.subtitle}
      footer={
        <Link href="/login" className="font-semibold text-blue-700 hover:underline">
          {AUTH_MESSAGES.forgotPassword.backToLogin}
        </Link>
      }
    >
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
          label={AUTH_MESSAGES.forgotPassword.emailLabel}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email?.[0]}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? AUTH_MESSAGES.forgotPassword.submittingButton
            : AUTH_MESSAGES.forgotPassword.submitButton}
        </button>
      </form>
    </AuthCard>
  );
}
