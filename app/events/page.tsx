import type {ReactElement} from "react";
import {EventCatalogClient} from "@/components/events/EventCatalogClient";
import {PublicNavbar} from "@/components/shared/PublicNavbar";
import {EVENT_MESSAGES} from "@/lib/i18n/events";

export default function EventsPage(): ReactElement {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <header className="mb-6 space-y-1.5">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {EVENT_MESSAGES.catalog.title}
          </h1>
          <p className="text-sm text-slate-600 sm:text-base">
            {EVENT_MESSAGES.catalog.subtitle}
          </p>
        </header>

        <EventCatalogClient />
      </main>
    </div>
  );
}
