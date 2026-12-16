import type {ReactElement} from "react";
import {PublicNavbar} from "@/components/shared/PublicNavbar";
import {CONTACT_MESSAGES} from "@/lib/i18n/contact";

export default function ContactPage(): ReactElement {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <header className="mb-8 space-y-2">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {CONTACT_MESSAGES.title}
          </h1>
          <p className="text-sm text-slate-600 sm:text-base">
            {CONTACT_MESSAGES.subtitle}
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          {CONTACT_MESSAGES.channels.map((channel) => (
            <article
              key={channel.label}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <h2 className="text-sm font-semibold text-slate-500">
                {channel.label}
              </h2>
              <p className="mt-2 text-base font-bold text-slate-900">
                {channel.value}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {channel.note}
              </p>
            </article>
          ))}
        </section>

        <aside className="mt-6 rounded-2xl border border-blue-200 bg-blue-50/70 p-5 text-sm text-blue-900">
          <h2 className="font-semibold">{CONTACT_MESSAGES.noteTitle}</h2>
          <p className="mt-1 text-blue-800">{CONTACT_MESSAGES.noteBody}</p>
        </aside>
      </main>
    </div>
  );
}
