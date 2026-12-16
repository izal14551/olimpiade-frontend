import {ArrowLeft, Calendar, CreditCard, Users} from "lucide-react";
import Link from "next/link";
import {notFound} from "next/navigation";
import {Suspense, type ReactElement} from "react";
import {PublicNavbar} from "@/components/shared/PublicNavbar";
import {SafeHtmlContent} from "@/components/shared/SafeHtmlContent";
import {
  StatusBadge,
  type StatusBadgeTone,
} from "@/components/shared/StatusBadge";
import {ApiError} from "@/lib/api/client";
import {fetchPublicEventBySlug, type EventDetail} from "@/lib/api/events";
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

function normalizeRequirements(
  requirements: EventDetail["requirements"],
): string[] {
  if (Array.isArray(requirements)) {
    return requirements.filter(
      (item): item is string => typeof item === "string",
    );
  }

  if (typeof requirements === "string" && requirements.trim() !== "") {
    return [requirements];
  }

  return [];
}

async function EventDetailContent({
  params,
}: {
  params: Promise<{slug: string}>;
}): Promise<ReactElement> {
  const {slug} = await params;
  let event: EventDetail;

  try {
    event = await fetchPublicEventBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const windowStatus = getRegistrationWindowStatus(
    event.registration_start_at,
    event.registration_end_at,
  );
  const requirements = normalizeRequirements(event.requirements);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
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

        <p className="mt-4 font-mono text-xs text-slate-500">
          {EVENT_MESSAGES.detail.eventCodeLabel}: {event.code}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          {event.name}
        </h1>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <Calendar
              className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-semibold text-slate-900">
                {EVENT_MESSAGES.detail.scheduleTitle}
              </p>
              <p className="mt-1 text-slate-600">
                {EVENT_MESSAGES.detail.opensAt}:{" "}
                {formatEventDateTime(
                  event.registration_start_at,
                  event.timezone,
                )}
              </p>
              <p className="text-slate-600">
                {EVENT_MESSAGES.detail.closesAt}:{" "}
                {formatEventDateTime(event.registration_end_at, event.timezone)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CreditCard
              className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-semibold text-slate-900">
                {EVENT_MESSAGES.detail.feeLabel}
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {formatRupiah(event.payment_setting?.fee ?? event.fee)}
              </p>
              {event.payment_setting?.deadline_hours ? (
                <p className="text-xs text-slate-500">
                  {EVENT_MESSAGES.detail.deadlineLabel}:{" "}
                  {event.payment_setting.deadline_hours}{" "}
                  {EVENT_MESSAGES.detail.deadlineHoursSuffix}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Users
              className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-semibold text-slate-900">
                {EVENT_MESSAGES.catalog.quotaLabel}
              </p>
              <p className="mt-1 text-slate-600">
                {event.quota !== null
                  ? `${event.quota} ${EVENT_MESSAGES.catalog.participantsUnit}`
                  : EVENT_MESSAGES.catalog.quotaUnlimited}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
          {windowStatus === "open" ? (
            <>
              <Link
                href={`/login?redirect=${encodeURIComponent(`/events/${event.slug}`)}`}
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
              >
                {EVENT_MESSAGES.detail.registerButton}
              </Link>
              <p className="text-xs text-slate-500">
                {EVENT_MESSAGES.detail.loginToRegisterNote}
              </p>
            </>
          ) : (
            <p className="text-sm font-medium text-slate-600">
              {EVENT_MESSAGES.detail.registrationClosedNote}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">
            {EVENT_MESSAGES.detail.descriptionTitle}
          </h2>
          <div className="mt-3">
            <SafeHtmlContent html={event.description} />
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              {EVENT_MESSAGES.detail.requirementsTitle}
            </h2>
            {requirements.length > 0 ? (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                {requirements.map((item, idx) => (
                  <li key={`${idx}-${item}`}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-600">
                {EVENT_MESSAGES.detail.noRequirements}
              </p>
            )}
          </section>

          {event.payment_setting?.account ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                {EVENT_MESSAGES.detail.destinationAccountLabel}
              </h2>
              <dl className="mt-3 space-y-1 text-sm text-slate-700">
                <dt className="sr-only">Bank</dt>
                <dd className="font-semibold">
                  {event.payment_setting.account.bank_name}
                </dd>
                <dd className="font-mono text-slate-900">
                  {event.payment_setting.account.account_no}
                </dd>
                <dd className="text-slate-600">
                  a.n. {event.payment_setting.account.account_name}
                </dd>
              </dl>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{slug: string}>;
}): ReactElement {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{EVENT_MESSAGES.detail.backToCatalog}</span>
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-8" />
          }
        >
          <EventDetailContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
