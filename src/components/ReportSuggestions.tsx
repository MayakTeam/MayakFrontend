import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Sparkles } from "lucide-react";
import { searchReports } from "@/api/reports";
import { useDebounce } from "@/hooks/useDebounce";
import { formatDateShort } from "@/lib/utils";
import type { ReportResponseSchema } from "@/types/api";

interface ReportSuggestionsProps {
  query: string;
  open: boolean;
  onSelect: (report: ReportResponseSchema) => void;
  onClose: () => void;
}

export function ReportSuggestions({
  query,
  open,
  onSelect,
  onClose,
}: ReportSuggestionsProps) {
  const trimmed = query.trim();
  const debouncedTitle = useDebounce(trimmed, 300);
  const shouldSearch = open && debouncedTitle.length >= 2;
  const [hasError, setHasError] = useState(false);

  const { data, isFetching, error } = useQuery({
    queryKey: ["report-suggestions", debouncedTitle],
    queryFn: () => searchReports(debouncedTitle, 10),
    enabled: shouldSearch,
    retry: false,
  });

  useEffect(() => {
    if (error) {
      console.error("Report suggestions search failed:", error);
      setHasError(true);
    } else {
      setHasError(false);
    }
  }, [error]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || trimmed.length < 2 || hasError) {
    return null;
  }

  return (
    <div className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          Похожие отчёты
        </span>
        {(trimmed !== debouncedTitle || isFetching) && (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
        )}
      </div>

      {trimmed !== debouncedTitle || (isFetching && !data) ? (
        <div className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
          Поиск похожих отчётов...
        </div>
      ) : data && data.length > 0 ? (
        <ul className="max-h-60 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
          {data.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(item);
                }}
                className="flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-blue-50/70 dark:hover:bg-blue-950/40 cursor-pointer"
              >
                <span className="line-clamp-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.title}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  #{item.id} · {formatDateShort(item.created_at)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
          Похожих отчётов нет
        </div>
      )}
    </div>
  );
}
