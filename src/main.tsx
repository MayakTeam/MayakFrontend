import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { applyTheme, useThemeStore } from "@/stores/theme";
import App from "./App";
import "./index.css";

applyTheme(useThemeStore.getState().theme);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
