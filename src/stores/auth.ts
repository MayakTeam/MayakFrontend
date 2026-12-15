import { create } from "zustand";
import type { UserResponseSchema } from "@/types/api";

const TOKEN_KEY = "token";

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

interface AuthState {
  token: string | null;
  user: UserResponseSchema | null;
  login: (token: string, user?: UserResponseSchema | null) => void;
  setUser: (user: UserResponseSchema | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: readStoredToken(),
  user: null,
  login: (token, user = null) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // ignore storage errors
    }
    set({ token, user });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore storage errors
    }
    set({ token: null, user: null });
  },
}));
