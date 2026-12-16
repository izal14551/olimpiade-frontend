import {EVENT_MESSAGES} from "@/lib/i18n/events";

export type RegistrationWindowStatus =
  | "open"
  | "upcoming"
  | "closed"
  | "unscheduled";

const TIMEZONE_LABELS: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Pontianak": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

export function getTimezoneLabel(timezone: string | null | undefined): string {
  if (!timezone) {
    return "WIB";
  }

  return TIMEZONE_LABELS[timezone] ?? timezone;
}

export function formatEventDateTime(
  isoString: string | null | undefined,
  timezone: string | null | undefined,
): string {
  if (!isoString) {
    return "-";
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const tz = timezone || "Asia/Jakarta";
  const formatted = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: tz,
  }).format(date);

  return `${formatted} ${getTimezoneLabel(tz)}`;
}

export function formatRupiah(fee: string | number | null | undefined): string {
  if (fee === null || fee === undefined || fee === "") {
    return EVENT_MESSAGES.catalog.feeUnset;
  }

  const numeric = typeof fee === "number" ? fee : Number(fee);
  if (Number.isNaN(numeric)) {
    return EVENT_MESSAGES.catalog.feeUnset;
  }

  if (numeric === 0) {
    return EVENT_MESSAGES.catalog.freeFee;
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(numeric);
}

export function getRegistrationWindowStatus(
  startAt: string | null | undefined,
  endAt: string | null | undefined,
): RegistrationWindowStatus {
  if (!startAt || !endAt) {
    return "unscheduled";
  }

  const now = Date.now();
  const start = new Date(startAt).getTime();
  const end = new Date(endAt).getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return "unscheduled";
  }

  if (now < start) {
    return "upcoming";
  }

  if (now > end) {
    return "closed";
  }

  return "open";
}
