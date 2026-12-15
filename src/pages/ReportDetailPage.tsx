import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { z } from "zod";
import {
  ArrowLeft,
  Calendar,
  Loader2,
  MessageSquare,
  Pencil,
  Send,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { createComment, deleteComment, getComments } from "@/api/comments";
import { getReport } from "@/api/reports";
import { getCurrentUser } from "@/api/users";
import { getStatusBadgeClass, getStatusLabel } from "@/lib/statuses";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const commentSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Введите текст комментария")
    .max(2000, "Максимум 2000 символов"),
});

type CommentFormValues = z.infer<typeof commentSchema>;

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const reportId = Number(id);
  const isValidId = Number.isInteger(reportId) && reportId > 0;

  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const {
    data: report,
    isLoading: isReportLoading,
    isError: isReportError,
  } = useQuery({
    queryKey: ["report", reportId],
    queryFn: () => getReport(reportId),
    enabled: isValidId,
    retry: false,
  });

  const {
    data: comments = [],
    isLoading: isCommentsLoading,
    isError: isCommentsError,
  } = useQuery({
    queryKey: ["report-comments", reportId],
    queryFn: () => getComments(reportId),
    enabled: isValidId,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { text: "" },
  });

  const createCommentMutation = useMutation({
    mutationFn: (values: CommentFormValues) =>
      createComment(reportId, { text: values.text }),
    onSuccess: async () => {
      reset({ text: "" });
      await queryClient.invalidateQueries({
        queryKey: ["report-comments", reportId],
      });
      toast.success("Комментарий добавлен");
    },
    onError: () => {
      toast.error("Не удалось добавить комментарий");
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => deleteComment(commentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["report-comments", reportId],
      });
      toast.success("Комментарий удалён");
    },
    onError: async (error) => {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 403) {
          toast.error("Нет прав для удаления этого комментария");
        } else if (status === 404) {
          toast.error("Комментарий не найден");
        } else {
          toast.error("Не удалось удалить комментарий");
        }
      } else {
        toast.error("Не удалось удалить комментарий");
      }
      await queryClient.invalidateQueries({
        queryKey: ["report-comments", reportId],
      });
    },
  });

  if (!isValidId) {
    return (
      <div className="space-y-4">
        <Button asChild variant="outline" size="sm" className="gap-1.5">
          <Link to="/reports">
            <ArrowLeft className="h-4 w-4" />
            <span>Назад к отчётам</span>
          </Link>
        </Button>
        <Card>
          <CardContent className="py-10 text-center text-sm text-red-600 dark:text-red-400">
            Некорректный идентификатор отчёта
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm" className="gap-1.5">
          <Link to="/reports">
            <ArrowLeft className="h-4 w-4" />
            <span>Назад к списку</span>
          </Link>
        </Button>

        {report && (
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link to={`/reports?reportId=${report.id}`}>
              <Pencil className="h-3.5 w-3.5" />
              <span>Редактировать</span>
            </Link>
          </Button>
        )}
      </div>

      {/* Report Details */}
      <Card>
        {isReportLoading ? (
          <CardContent className="space-y-4 pt-6">
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        ) : isReportError || !report ? (
          <CardContent className="py-10 text-center text-sm text-red-600 dark:text-red-400">
            Отчёт #{reportId} не найден или не удалось загрузить данные
          </CardContent>
        ) : (
          <>
            <CardHeader className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Отчёт #{report.id}
                  </span>
                  <CardTitle className="text-lg leading-snug">
                    {report.title}
                  </CardTitle>
                </div>
                <Badge className={getStatusBadgeClass(report.status_id)}>
                  {getStatusLabel(report.status_id)}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  Автор #{report.author_id}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Создан: {formatDateTime(report.created_at)}
                </span>
                <span>
                  Обновлён: {formatDateTime(report.last_updated_at)}
                </span>
              </div>
            </CardHeader>

            <CardContent className="pt-5">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Описание проблемы
              </h4>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {report.description || "Описание отсутствует"}
              </p>
            </CardContent>
          </>
        )}
      </Card>

      {/* Comments Section */}
      <Card>
        <CardHeader className="border-b border-slate-200 pb-4 dark:border-slate-800">
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span>Комментарии</span>
            {!isCommentsLoading && (
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                ({comments.length})
              </span>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          <form
            onSubmit={handleSubmit((values) =>
              createCommentMutation.mutate(values),
            )}
            className="space-y-3"
            noValidate
          >
            <Textarea
              placeholder="Напишите комментарий..."
              rows={3}
              {...register("text")}
            />
            {errors.text && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.text.message}
              </p>
            )}
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={createCommentMutation.isPending}
                className="gap-1.5"
              >
                {createCommentMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Отправить</span>
              </Button>
            </div>
          </form>

          {isCommentsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-lg border border-slate-100 p-4 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ))}
            </div>
          ) : isCommentsError ? (
            <p className="py-6 text-center text-sm text-red-600 dark:text-red-400">
              Не удалось загрузить комментарии
            </p>
          ) : comments.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Комментариев пока нет
            </p>
          ) : (
            <ul className="space-y-3">
              {comments.map((comment) => {
                const canDelete =
                  currentUser !== undefined &&
                  (comment.author_id === currentUser.id ||
                    currentUser.role_id === 1);

                return (
                  <li
                    key={comment.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/40 p-4 dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          Пользователь #{comment.author_id}
                        </span>
                        {currentUser?.id === comment.author_id && (
                          <Badge variant="outline" className="text-[10px]">
                            Вы
                          </Badge>
                        )}
                        <span>·</span>
                        <span>{formatDateTime(comment.created_at)}</span>
                      </div>

                      {canDelete && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                          onClick={() =>
                            deleteCommentMutation.mutate(comment.id)
                          }
                          disabled={deleteCommentMutation.isPending}
                          aria-label="Удалить комментарий"
                          title="Удалить комментарий"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>

                    <p className="whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-200">
                      {comment.text}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
