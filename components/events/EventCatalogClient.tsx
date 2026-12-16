"use client";

import {useQuery} from "@tanstack/react-query";
import {Search} from "lucide-react";
import {useState, type FormEvent, type ReactElement} from "react";
import {EventCard} from "@/components/shared/EventCard";
import {AlertBanner} from "@/components/ui/AlertBanner";
import {ApiError} from "@/lib/api/client";
import {fetchPublicEvents, type PublicEventFilters} from "@/lib/api/events";
import {EVENT_MESSAGES} from "@/lib/i18n/events";

interface EventCatalogClientProps {
  limit?: number;
  showFilters?: boolean;
}

export function EventCatalogClient({
  limit,
  showFilters = true,
}: EventCatalogClientProps): ReactElement {
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState<PublicEventFilters>({
    audience: "",
    registration_status: "",
    search: "",
  });

  const {data, isLoading, isError, error} = useQuery({
    queryKey: ["public-events", filters],
    queryFn: () => fetchPublicEvents(filters),
  });

  const events = limit
    ? (data?.data ?? []).slice(0, limit)
    : (data?.data ?? []);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setFilters((prev) => ({...prev, search: searchInput}));
  }

  function handleReset(): void {
    setSearchInput("");
    setFilters({audience: "", registration_status: "", search: ""});
  }

  return (
    <div className="space-y-6">
      {showFilters ? (
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-4"
        >
          <div className="relative sm:col-span-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={EVENT_MESSAGES.catalog.searchPlaceholder}
              aria-label={EVENT_MESSAGES.catalog.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 focus:outline-none"
            />
          </div>

          <select
            value={filters.audience ?? ""}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                audience: e.target.value as PublicEventFilters["audience"],
              }))
            }
            aria-label={EVENT_MESSAGES.catalog.allAudiences}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 focus:outline-none"
          >
            <option value="">{EVENT_MESSAGES.catalog.allAudiences}</option>
            <option value="mahasiswa">
              {EVENT_MESSAGES.audienceLabels.mahasiswa}
            </option>
            <option value="sma_smk">
              {EVENT_MESSAGES.audienceLabels.sma_smk}
            </option>
            <option value="all">{EVENT_MESSAGES.audienceLabels.all}</option>
          </select>

          <div className="flex gap-2">
            <select
              value={filters.registration_status ?? ""}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  registration_status: e.target
                    .value as PublicEventFilters["registration_status"],
                }))
              }
              aria-label={EVENT_MESSAGES.catalog.allStatuses}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 focus:outline-none"
            >
              <option value="">{EVENT_MESSAGES.catalog.allStatuses}</option>
              <option value="open">
                {EVENT_MESSAGES.registrationStatus.open}
              </option>
              <option value="upcoming">
                {EVENT_MESSAGES.registrationStatus.upcoming}
              </option>
              <option value="closed">
                {EVENT_MESSAGES.registrationStatus.closed}
              </option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {EVENT_MESSAGES.catalog.resetFilter}
            </button>
          </div>
        </form>
      ) : null}

      {isError ? (
        <AlertBanner
          variant="error"
          message={
            error instanceof ApiError
              ? error.message
              : EVENT_MESSAGES.catalog.loadError
          }
          requestId={error instanceof ApiError ? error.requestId : null}
        />
      ) : null}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            {EVENT_MESSAGES.catalog.emptyTitle}
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {EVENT_MESSAGES.catalog.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((item) => (
            <EventCard key={item.uuid} event={item} />
          ))}
        </div>
      )}
    </div>
  );
}
