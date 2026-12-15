import { apiClient } from "@/api/client";
import type { LoginRequest, UserTokenSchema } from "@/types/api";

export async function loginApi(payload: LoginRequest): Promise<UserTokenSchema> {
  const { data } = await apiClient.post<UserTokenSchema>("/login", payload);
  return data;
}
