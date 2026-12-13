import { AUTH_MESSAGES } from '@/lib/i18n/auth';

interface AlertBannerProps {
  variant: 'error' | 'success';
  message: string;
  requestId?: string | null;
}

export function AlertBanner({ variant, message, requestId }: AlertBannerProps) {
  const isError = variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`rounded-lg border px-3.5 py-2.5 text-sm ${
        isError
          ? 'border-red-200 bg-red-50 text-red-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      <p>{message}</p>
      {isError && requestId ? (
        <p className="mt-1 font-mono text-xs text-red-700/80">
          {AUTH_MESSAGES.common.referenceCodeLabel}: {requestId}
        </p>
      ) : null}
    </div>
  );
}
