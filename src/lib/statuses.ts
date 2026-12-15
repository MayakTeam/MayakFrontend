export interface ReportStatusOption {
  id: number;
  label: string;
}

export const REPORT_STATUSES: ReportStatusOption[] = [
  { id: 1, label: "Draft" },
  { id: 2, label: "Submitted" },
  { id: 3, label: "InReview" },
  { id: 4, label: "NeedsRevision" },
  { id: 5, label: "PartiallyConfirmed" },
  { id: 6, label: "Confirmed" },
  { id: 7, label: "Rejected" },
  { id: 8, label: "Cancelled" },
  { id: 9, label: "Archived" },
];

const STATUS_MAP = new Map<number, string>(
  REPORT_STATUSES.map((s) => [s.id, s.label]),
);

export function getStatusLabel(statusId: number): string {
  return STATUS_MAP.get(statusId) ?? String(statusId);
}

export function getStatusBadgeClass(statusId: number): string {
  switch (statusId) {
    case 1: // Draft
      return "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
    case 2: // Submitted
      return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300";
    case 3: // InReview
      return "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300";
    case 4: // NeedsRevision
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
    case 5: // PartiallyConfirmed
      return "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300";
    case 6: // Confirmed
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case 7: // Rejected
      return "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300";
    case 8: // Cancelled
    case 9: // Archived
      return "border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
}
