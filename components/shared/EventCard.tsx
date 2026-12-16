import {ArrowRight, Calendar, Users} from "lucide-react";
import Link from "next/link";
import type {ReactElement} from "react";
import {
  StatusBadge,
  type StatusBadgeTone,
} from "@/components/shared/StatusBadge";
import type {EventSummary} from "@/lib/api/events";
import {EVENT_MESSAGES} from "@/lib/i18n/events";
import {
  formatEventDateTime,
  formatRupiah,
  getRegistrationWindowStatus,
  type RegistrationWindowStatus,
} from "@/lib/utils/datetime";

const STATUS_TONES: Record<RegistrationWindowStatus, StatusBadgeTone> = {
  open: "emerald",
  upcoming: "blue",
  closed: "slate",
  unscheduled: "amber",
};

interface EventCardProps {
  event: EventSummary;
}

export function EventCard({event}: EventCardProps): ReactElement {
  const windowStatus = getRegistrationWindowStatus(
    event.registration_start_at,
    event.registration_end_at,
  );

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={EVENT_MESSAGES.audienceLabels[event.audience]}
            tone="blue"
          />
          <StatusBadge
            label={EVENT_MESSAGES.registrationStatus[windowStatus]}
            tone={STATUS_TONES[windowStatus]}
          />
        </div>

        <p className="mt-3 font-mono text-xs text-slate-500">{event.code}</p>
        <h3 className="mt-1 text-base font-bold text-slate-900 sm:text-lg">
          {event.name}
        </h3>

        <dl className="mt-4 space-y-2 text-xs text-slate-600 sm:text-sm">
          <div className="flex items-start gap-2">
            <Calendar
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <div>
              <dt className="sr-only">
                {EVENT_MESSAGES.catalog.registrationPeriodLabel}
              </dt>
              <dd>
                {formatEventDateTime(
                  event.registration_start_at,
                  event.timezone,
                )}{" "}
                –{" "}
                {formatEventDateTime(event.registration_end_at, event.timezone)}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Users
              className="h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <dt className="sr-only">{EVENT_MESSAGES.catalog.quotaLabel}</dt>
            <dd>
              {event.quota !== null
                ? `${event.quota} ${EVENT_MESSAGES.catalog.participantsUnit}`
                : EVENT_MESSAGES.catalog.quotaUnlimited}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-sm font-bold text-slate-900">
          {formatRupiah(event.fee)}
        </span>

        <Link
          href={`/events/${event.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline focus:outline-none focus-visible:underline"
        >
          <span>{EVENT_MESSAGES.catalog.viewDetail}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
