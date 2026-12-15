import { apiClient } from "@/api/client";
import type { UserResponseSchema } from "@/types/api";

export async function getCurrentUser(): Promise<UserResponseSchema> {
  const { data } = await apiClient.get<UserResponseSchema>("/users/current");
  return data;
}
