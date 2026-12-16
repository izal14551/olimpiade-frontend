"use client";

import Link from "next/link";
import type {ReactElement} from "react";
import {useAuth} from "@/components/auth/AuthProvider";
import {EVENT_MESSAGES} from "@/lib/i18n/events";
import {HOME_MESSAGES} from "@/lib/i18n/home";

export function PublicNavbar(): ReactElement {
  const {user, isLoading} = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-base font-bold tracking-tight text-blue-700 sm:text-lg"
          >
            {HOME_MESSAGES.nav.brand}
          </Link>

          <nav
            aria-label="Navigasi portal"
            className="hidden items-center gap-4 text-sm sm:flex"
          >
            <Link
              href="/"
              className="font-medium text-slate-600 transition hover:text-slate-900"
            >
              {EVENT_MESSAGES.nav.home}
            </Link>
            <Link
              href="/events"
              className="font-medium text-slate-600 transition hover:text-slate-900"
            >
              {EVENT_MESSAGES.nav.events}
            </Link>
            <Link
              href="/contact"
              className="font-medium text-slate-600 transition hover:text-slate-900"
            >
              {EVENT_MESSAGES.nav.contact}
            </Link>
          </nav>
        </div>

        <nav
          aria-label="Navigasi akun"
          className="flex items-center gap-2 sm:gap-3"
        >
          {!isLoading && user ? (
            <Link
              href="/app"
              className="rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
            >
              {HOME_MESSAGES.nav.dashboard}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus:ring-2 focus:ring-blue-600"
              >
                {HOME_MESSAGES.nav.login}
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
              >
                {HOME_MESSAGES.nav.register}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
