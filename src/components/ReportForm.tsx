import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { ExternalLink, Loader2, RotateCcw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createReport,
  deleteReport,
  getReport,
  updateReport,
} from "@/api/reports";
import { REPORT_STATUSES } from "@/lib/statuses";
import { formatDateTime } from "@/lib/utils";
import { ReportSuggestions } from "@/components/ReportSuggestions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { ReportResponseSchema } from "@/types/api";

const reportSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Введите заголовок отчёта")
    .max(500, "Максимум 500 символов"),
  description: z.string().trim().min(1, "Введите описание проблемы"),
  status_id: z.number().int().min(1, "Выберите статус"),
});

type ReportFormValues = z.infer<typeof reportSchema>;

interface ReportFormProps {
  selectedReportId: number | null;
  onSelectReport: (reportId: number) => void;
  onResetToNew: () => void;
}

export function ReportForm({
  selectedReportId,
  onSelectReport,
  onResetToNew,
}: ReportFormProps) {
  const queryClient = useQueryClient();
  const isEditing = selectedReportId !== null;

  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingSuggestion, setPendingSuggestion] =
    useState<ReportResponseSchema | null>(null);

  const {
    data: loadedReport,
    isLoading: isReportLoading,
    isError: isReportError,
  } = useQuery({
    queryKey: ["report", selectedReportId],
    queryFn: () => getReport(selectedReportId!),
    enabled: selectedReportId !== null,
    retry: false,
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      title: "",
      description: "",
      status_id: 1,
    },
  });

  const titleValue = watch("title");

  useEffect(() => {
    setSuggestionsOpen(false);
    if (selectedReportId === null) {
      reset({
        title: "",
        description: "",
        status_id: 1,
      });
    } else if (loadedReport) {
      reset({
        title: loadedReport.title,
        description: loadedReport.description ?? "",
        status_id: loadedReport.status_id,
      });
    }
  }, [selectedReportId, loadedReport, reset]);

  const invalidateReportQueries = async (reportId?: number) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["reports"] }),
      queryClient.invalidateQueries({ queryKey: ["reports-search"] }),
      reportId !== undefined
        ? queryClient.invalidateQueries({ queryKey: ["report", reportId] })
        : Promise.resolve(),
    ]);
  };

  const saveMutation = useMutation({
    mutationFn: async (values: ReportFormValues) => {
      const payload = {
        title: values.title,
        description: values.description,
        status_id: values.status_id,
      };
      if (selectedReportId !== null) {
        return updateReport(selectedReportId, payload);
      }
      return createReport(payload);
    },
    onSuccess: async (saved) => {
      await invalidateReportQueries(saved.id);
      toast.success(
        isEditing
          ? `Отчёт #${saved.id} обновлён`
          : `Отчёт #${saved.id} создан`,
      );
      setSuggestionsOpen(false);
      onSelectReport(saved.id);
    },
    onError: () => {
      toast.error("Не удалось сохранить отчёт");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (reportId: number) => {
      await deleteReport(reportId);
      return reportId;
    },
    onSuccess: async (deletedId) => {
      setDeleteDialogOpen(false);
      await invalidateReportQueries(deletedId);
      toast.success(`Отчёт #${deletedId} удалён`);
      onResetToNew();
      reset({ title: "", description: "", status_id: 1 });
    },
    onError: () => {
      setDeleteDialogOpen(false);
      toast.error("Не удалось удалить отчёт");
    },
  });

  const handleClear = () => {
    setSuggestionsOpen(false);
    onResetToNew();
    reset({ title: "", description: "", status_id: 1 });
  };

  const handleConfirmSuggestion = () => {
    if (!pendingSuggestion) return;
    const targetId = pendingSuggestion.id;
    setPendingSuggestion(null);
    setSuggestionsOpen(false);
    onSelectReport(targetId);
  };

  const titleField = register("title");
  const isUnknownStatus =
    loadedReport !== undefined &&
    !REPORT_STATUSES.some((s) => s.id === loadedReport.status_id);

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <CardTitle className="text-base">
              {isEditing ? `Отчёт #${selectedReportId}` : "Новый отчёт"}
            </CardTitle>
            {isEditing && loadedReport && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Обновлён {formatDateTime(loadedReport.last_updated_at)}
              </p>
            )}
          </div>

          {isEditing && (
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link to={`/reports/${selectedReportId}`}>
                <span>Комментарии</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
        </CardHeader>

        <CardContent className="pt-5">
          {isEditing && isReportLoading ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-32 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-9 w-56" />
              </div>
            </div>
          ) : isEditing && isReportError ? (
            <div className="space-y-3 py-6 text-center">
              <p className="text-sm text-red-600 dark:text-red-400">
                Не удалось загрузить отчёт #{selectedReportId}
              </p>
              <Button type="button" variant="outline" size="sm" onClick={handleClear}>
                Создать новый отчёт
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
              className="space-y-5"
              noValidate
            >
              <div className="relative space-y-1.5">
                <Label htmlFor="report-title">Краткое описание (title)</Label>
                <Input
                  id="report-title"
                  placeholder="Например: Трещина на корпусе редуктора"
                  autoComplete="off"
                  {...titleField}
                  onChange={(e) => {
                    titleField.onChange(e);
                    setSuggestionsOpen(true);
                  }}
                  onFocus={() => {
                    if (titleValue.trim().length >= 2) {
                      setSuggestionsOpen(true);
                    }
                  }}
                  onBlur={(e) => {
                    titleField.onBlur(e);
                    setSuggestionsOpen(false);
                  }}
                />
                {errors.title && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.title.message}
                  </p>
                )}

                <ReportSuggestions
                  query={titleValue}
                  open={suggestionsOpen}
                  onSelect={(item) => setPendingSuggestion(item)}
                  onClose={() => setSuggestionsOpen(false)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="report-description">Подробное описание</Label>
                <Textarea
                  id="report-description"
                  placeholder="Опишите дефект, участок, обстоятельства обнаружения..."
                  rows={6}
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:max-w-xs">
                <Label htmlFor="report-status">Статус</Label>
                <Controller
                  name="status_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(val) => field.onChange(Number(val))}
                    >
                      <SelectTrigger id="report-status">
                        <SelectValue placeholder="Выберите статус" />
                      </SelectTrigger>
                      <SelectContent>
                        {REPORT_STATUSES.map((status) => (
                          <SelectItem key={status.id} value={String(status.id)}>
                            {status.id} — {status.label}
                          </SelectItem>
                        ))}
                        {isUnknownStatus && loadedReport && (
                          <SelectItem value={String(loadedReport.status_id)}>
                            {loadedReport.status_id}
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.status_id && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.status_id.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="gap-1.5"
                >
                  {saveMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Сохранить</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClear}
                  disabled={saveMutation.isPending || deleteMutation.isPending}
                  className="gap-1.5"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Очистить</span>
                </Button>

                {isEditing && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setDeleteDialogOpen(true)}
                    disabled={deleteMutation.isPending || saveMutation.isPending}
                    className="ml-auto gap-1.5"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Удалить</span>
                  </Button>
                )}
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Confirm delete dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить отчёт #{selectedReportId}?</DialogTitle>
            <DialogDescription>
              Это действие нельзя отменить. Отчёт будет удалён из системы.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteMutation.isPending}
            >
              Отмена
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (selectedReportId !== null) {
                  deleteMutation.mutate(selectedReportId);
                }
              }}
              disabled={deleteMutation.isPending}
              className="gap-1.5"
            >
              {deleteMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              <span>Удалить</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm switch to suggested report */}
      <Dialog
        open={pendingSuggestion !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPendingSuggestion(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Перейти к отчёту?</DialogTitle>
            <DialogDescription>
              Перейти к отчёту? Несохранённые изменения будут потеряны
              {pendingSuggestion ? ` («${pendingSuggestion.title}», #${pendingSuggestion.id})` : ""}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingSuggestion(null)}
            >
              Отмена
            </Button>
            <Button type="button" onClick={handleConfirmSuggestion}>
              Перейти
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
