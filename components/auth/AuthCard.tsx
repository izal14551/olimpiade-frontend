import Link from "next/link";
import type {ReactNode} from "react";
import {AUTH_MESSAGES} from "@/lib/i18n/auth";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({title, subtitle, children, footer}: AuthCardProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link
            href="/"
            className="inline-block text-sm font-semibold tracking-wide text-blue-700 hover:underline"
          >
            {AUTH_MESSAGES.common.appName}
          </Link>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <header className="mb-6 space-y-1.5">
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {title}
            </h1>
            <p className="text-sm text-slate-600">{subtitle}</p>
          </header>

          {children}
        </section>

        {footer ? (
          <div className="text-center text-sm text-slate-600">{footer}</div>
        ) : null}
      </div>
    </main>
  );
}
