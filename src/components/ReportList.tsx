import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import {
  AlertTriangle,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Search,
  X,
} from "lucide-react";
import { getReports, searchReports } from "@/api/reports";
import { useDebounce } from "@/hooks/useDebounce";
import { getStatusBadgeClass, getStatusLabel } from "@/lib/statuses";
import { cn, formatDateShort } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReportResponseSchema } from "@/types/api";

interface ReportListProps {
  selectedReportId: number | null;
  onSelectReport: (reportId: number) => void;
  onCreateNew: () => void;
}

export function ReportList({
  selectedReportId,
  onSelectReport,
  onCreateNew,
}: ReportListProps) {
  const [searchInput, setSearchInput] = useState("");
  const debouncedQuery = useDebounce(searchInput.trim(), 300);
  const isSearchActive = debouncedQuery.length > 0;

  const {
    data: allReports = [],
    isLoading: isListLoading,
    isError: isListError,
  } = useQuery({
    queryKey: ["reports"],
    queryFn: () => getReports(100),
  });

  const {
    data: searchResults,
    isFetching: isSearchFetching,
    error: searchError,
  } = useQuery({
    queryKey: ["reports-search", debouncedQuery],
    queryFn: () => searchReports(debouncedQuery, 50),
    enabled: isSearchActive,
    retry: false,
  });

  const isServiceUnavailable =
    isSearchActive &&
    axios.isAxiosError(searchError) &&
    searchError.response?.status === 503;

  const displayedReports: ReportResponseSchema[] = useMemo(() => {
    if (!isSearchActive) {
      return allReports;
    }
    if (isServiceUnavailable) {
      const q = debouncedQuery.toLowerCase();
      return allReports.filter((r) => r.title.toLowerCase().includes(q));
    }
    if (searchError) {
      return [];
    }
    return searchResults ?? [];
  }, [
    isSearchActive,
    isServiceUnavailable,
    searchError,
    debouncedQuery,
    allReports,
    searchResults,
  ]);

  const showSearchSpinner =
    searchInput.trim().length > 0 &&
    (searchInput.trim() !== debouncedQuery || isSearchFetching);

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">Отчёты о браке</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCreateNew}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Новый</span>
          </Button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Поиск по описанию проблемы..."
            className="pl-9 pr-9"
            aria-label="Поиск отчётов"
          />
          {showSearchSpinner ? (
            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-blue-600" />
          ) : searchInput ? (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="Очистить поиск"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        {isServiceUnavailable && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Поиск временно недоступен — показана фильтрация по заголовкам</span>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-2">
        {isListLoading ? (
          <div className="space-y-2 p-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-slate-100 p-3 dark:border-slate-800/80"
              >
                <Skeleton className="h-4 w-4/5" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : isListError ? (
          <div className="px-4 py-10 text-center text-sm text-red-600 dark:text-red-400">
            Не удалось загрузить список отчётов
          </div>
        ) : isSearchActive && isSearchFetching && !searchResults ? (
          <div className="space-y-2 p-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-slate-100 p-3 dark:border-slate-800/80"
              >
                <Skeleton className="h-4 w-3/4" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedReports.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center text-slate-500 dark:text-slate-400">
            <FileText className="h-8 w-8 text-slate-300 dark:text-slate-700" />
            <p className="text-sm font-medium">
              {isSearchActive ? "Ничего не найдено" : "Отчётов пока нет"}
            </p>
          </div>
        ) : (
          <ul className="max-h-[calc(100vh-16rem)] space-y-1.5 overflow-y-auto p-1">
            {displayedReports.map((report) => {
              const isSelected = report.id === selectedReportId;
              return (
                <li key={report.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectReport(report.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectReport(report.id);
                      }
                    }}
                    className={cn(
                      "group flex w-full flex-col gap-2 rounded-lg border p-3 text-left transition-colors cursor-pointer",
                      isSelected
                        ? "border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30"
                        : "border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-900",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                        {report.title}
                      </span>
                      <Link
                        to={`/reports/${report.id}`}
                        onClick={(e) => e.stopPropagation()}
                        title="Открыть страницу отчёта и комментарии"
                        className="shrink-0 rounded p-1 text-slate-400 opacity-70 transition-opacity hover:bg-slate-200/70 hover:text-blue-600 group-hover:opacity-100 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <Badge className={getStatusBadgeClass(report.status_id)}>
                        {getStatusLabel(report.status_id)}
                      </Badge>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        #{report.id} · {formatDateShort(report.created_at)}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
