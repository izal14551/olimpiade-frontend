import type {ReactElement} from "react";

export type StatusBadgeTone = "blue" | "emerald" | "amber" | "slate" | "red";

interface StatusBadgeProps {
  label: string;
  tone?: StatusBadgeTone;
}

const TONE_CLASSES: Record<StatusBadgeTone, string> = {
  blue: "bg-blue-50 text-blue-800 border-blue-200",
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  red: "bg-red-50 text-red-800 border-red-200",
};

export function StatusBadge({
  label,
  tone = "slate",
}: StatusBadgeProps): ReactElement {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}
