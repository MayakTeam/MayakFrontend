import { apiClient } from "@/api/client";
import type { CommentCreateSchema, CommentResponseSchema } from "@/types/api";

export async function getComments(reportId: number): Promise<CommentResponseSchema[]> {
  const { data } = await apiClient.get<CommentResponseSchema[]>(
    `/reports/${reportId}/comments`,
  );
  return data;
}

export async function createComment(
  reportId: number,
  payload: CommentCreateSchema,
): Promise<CommentResponseSchema> {
  const { data } = await apiClient.post<CommentResponseSchema>(
    `/reports/${reportId}/comments`,
    payload,
  );
  return data;
}

export async function deleteComment(commentId: number): Promise<void> {
  await apiClient.delete(`/comments/${commentId}`);
}
