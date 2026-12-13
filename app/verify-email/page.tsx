'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { AuthCard } from '@/components/auth/AuthCard';
import { useAuth } from '@/components/auth/AuthProvider';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { resendVerificationEmail, verifyEmailBySignedUrl } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { AUTH_MESSAGES } from '@/lib/i18n/auth';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifyUrl = searchParams.get('verify_url');

  const { user, isLoading, refreshUser } = useAuth();

  const [verifyingLink, setVerifyingLink] = useState(Boolean(verifyUrl));
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{ message: string; requestId?: string | null } | null>(null);
  const [verifiedFromLink, setVerifiedFromLink] = useState(false);

  useEffect(() => {
    if (!verifyUrl) {
      return;
    }

    let active = true;

    verifyEmailBySignedUrl(verifyUrl)
      .then(async (response) => {
        if (!active) {
          return;
        }
        setVerifiedFromLink(true);
        setStatusMessage(response.message ?? AUTH_MESSAGES.verifyEmail.verifiedBadge);
        await refreshUser();
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        if (error instanceof ApiError) {
          setErrorState({ message: error.message, requestId: error.requestId });
        } else {
          setErrorState({ message: AUTH_MESSAGES.verifyEmail.invalidVerifyUrl });
        }
      })
      .finally(() => {
        if (active) {
          setVerifyingLink(false);
        }
      });

    return () => {
      active = false;
    };
  }, [verifyUrl, refreshUser]);

  useEffect(() => {
    if (!verifyUrl && !isLoading && !user) {
      router.replace('/login?redirect=/verify-email');
    }
  }, [verifyUrl, isLoading, user, router]);

  async function handleResend() {
    setSubmitting(true);
    setStatusMessage(null);
    setErrorState(null);

    try {
      const response = await resendVerificationEmail();
      setStatusMessage(response.message);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorState({ message: error.message, requestId: error.requestId });
      } else {
        setErrorState({ message: AUTH_MESSAGES.errors.UNKNOWN_ERROR });
      }
    } finally {
      setSubmitting(false);
    }
  }

  const isVerified = verifiedFromLink || Boolean(user?.email_verified_at);

  return (
    <AuthCard
      title={AUTH_MESSAGES.verifyEmail.title}
      subtitle={AUTH_MESSAGES.verifyEmail.subtitle}
      footer={
        user ? (
          <Link href="/app" className="font-semibold text-blue-700 hover:underline">
            {AUTH_MESSAGES.verifyEmail.goToDashboard}
          </Link>
        ) : (
          <Link href="/login" className="font-semibold text-blue-700 hover:underline">
            {AUTH_MESSAGES.verifyEmail.goToLogin}
          </Link>
        )
      }
    >
      <div className="space-y-4">
        {user ? (
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <span className="text-sm font-medium text-slate-700">{user.email}</span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isVerified
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {isVerified
                ? AUTH_MESSAGES.verifyEmail.verifiedBadge
                : AUTH_MESSAGES.verifyEmail.unverifiedBadge}
            </span>
          </div>
        ) : null}

        {verifyingLink ? (
          <p className="text-sm text-slate-600">{AUTH_MESSAGES.verifyEmail.verifyingMessage}</p>
        ) : null}

        {statusMessage ? <AlertBanner variant="success" message={statusMessage} /> : null}

        {errorState ? (
          <AlertBanner
            variant="error"
            message={errorState.message}
            requestId={errorState.requestId}
          />
        ) : null}

        {user && !isVerified && !verifyingLink ? (
          <button
            type="button"
            onClick={handleResend}
            disabled={submitting || isLoading}
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? AUTH_MESSAGES.verifyEmail.resendingButton
              : AUTH_MESSAGES.verifyEmail.resendButton}
          </button>
        ) : null}
      </div>
    </AuthCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
