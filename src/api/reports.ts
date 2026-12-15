import { apiClient } from "@/api/client";
import type { ReportCreateSchema, ReportResponseSchema } from "@/types/api";

export async function getReports(maxResults = 100): Promise<ReportResponseSchema[]> {
  const { data } = await apiClient.get<ReportResponseSchema[]>("/reports", {
    params: { max_results: maxResults },
  });
  return data;
}

export async function searchReports(
  q: string,
  limit = 50,
): Promise<ReportResponseSchema[]> {
  const { data } = await apiClient.get<ReportResponseSchema[]>("/reports/search", {
    params: { q, limit },
  });
  return data;
}

export async function getReport(reportId: number): Promise<ReportResponseSchema> {
  const { data } = await apiClient.get<ReportResponseSchema>(`/reports/${reportId}`);
  return data;
}

export async function createReport(
  payload: ReportCreateSchema,
): Promise<ReportResponseSchema> {
  const { data } = await apiClient.post<ReportResponseSchema>("/reports", payload);
  return data;
}

export async function updateReport(
  reportId: number,
  payload: ReportCreateSchema,
): Promise<ReportResponseSchema> {
  const { data } = await apiClient.put<ReportResponseSchema>(
    `/reports/${reportId}`,
    payload,
  );
  return data;
}

export async function deleteReport(reportId: number): Promise<void> {
  await apiClient.delete(`/reports/${reportId}`);
}
