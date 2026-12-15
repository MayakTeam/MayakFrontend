import axios from "axios";
import { useAuthStore } from "@/stores/auth";

export const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token ?? localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const data = response.data as unknown;
    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      "error" in data &&
      typeof (data as { error?: unknown }).error === "string"
    ) {
      return Promise.reject(new Error((data as { error: string }).error));
    }
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? "";
      const isLoginRequest = requestUrl.endsWith("/login");

      if (!isLoginRequest) {
        useAuthStore.getState().logout();
        if (window.location.pathname !== "/login") {
          window.location.replace("/login");
        }
      }
    }
    return Promise.reject(error);
  },
);
