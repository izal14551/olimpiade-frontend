"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect, useState} from "react";
import {useAuth} from "@/components/auth/AuthProvider";
import {AUTH_MESSAGES} from "@/lib/i18n/auth";

export default function ParticipantDashboardPage() {
  const router = useRouter();
  const {user, isLoading, logout} = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login?redirect=/app");
    }
  }, [isLoading, user, router]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      router.replace("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  if (isLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <p className="text-sm text-slate-600">{AUTH_MESSAGES.common.loading}</p>
      </main>
    );
  }

  const isVerified = Boolean(user.email_verified_at);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
            {AUTH_MESSAGES.common.appName}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            {AUTH_MESSAGES.dashboard.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus:ring-2 focus:ring-blue-600 disabled:opacity-60"
        >
          {loggingOut
            ? AUTH_MESSAGES.dashboard.loggingOut
            : AUTH_MESSAGES.dashboard.logoutButton}
        </button>
      </header>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900">
          {AUTH_MESSAGES.dashboard.welcomePrefix} {user.name}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{user.email}</p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-slate-700">
            {AUTH_MESSAGES.dashboard.emailStatusLabel}:
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isVerified
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {isVerified
              ? AUTH_MESSAGES.dashboard.verified
              : AUTH_MESSAGES.dashboard.unverified}
          </span>
        </div>

        {!isVerified ? (
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
            {AUTH_MESSAGES.dashboard.verifyPrompt}{" "}
            <Link href="/verify-email" className="font-semibold underline">
              {AUTH_MESSAGES.dashboard.verifyLink}
            </Link>
          </p>
        ) : null}
      </section>
    </main>
  );
}
