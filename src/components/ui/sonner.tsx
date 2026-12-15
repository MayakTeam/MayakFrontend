import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useThemeStore } from "@/stores/theme";

function Toaster(props: ToasterProps) {
  const theme = useThemeStore((s) => s.theme);

  return (
    <Sonner
      theme={theme}
      position="bottom-right"
      richColors
      toastOptions={{
        classNames: {
          toast:
            "border border-slate-200 dark:border-slate-800 shadow-md font-sans",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
