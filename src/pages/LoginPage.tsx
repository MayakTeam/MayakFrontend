import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { z } from "zod";
import { Loader2, Moon, Sun } from "lucide-react";
import { loginApi } from "@/api/auth";
import { useAuthStore } from "@/stores/auth";
import { useThemeStore } from "@/stores/theme";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Введите логин"),
  password: z.string().min(1, "Введите пароль"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const login = useAuthStore((s) => s.login);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  if (token) {
    return <Navigate to="/reports" replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      const result = await loginApi(values);
      login(result.access_token);
      navigate("/reports", { replace: true });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setAuthError("Неверный логин или пароль");
      } else {
        setAuthError("Не удалось выполнить вход. Попробуйте позже.");
      }
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50/60 px-4 py-12 dark:bg-slate-950">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          aria-label="Переключить тему"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
      </div>

      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center">
          <img src="/logo.svg" alt="Mayak" className="h-16 w-16" />
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-slate-950 dark:text-slate-50">
            MayakDefect
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Учёт и анализ производственного брака
          </p>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Вход в систему</CardTitle>
            <CardDescription>
              Введите учётные данные для продолжения работы
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="login-username">Логин</Label>
                <Input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  placeholder="username"
                  {...register("username")}
                />
                {errors.username && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.username.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">Пароль</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                >
                  {authError}
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>Войти</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
