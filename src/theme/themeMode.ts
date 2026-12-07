import { createContext, useContext } from "react";

export type ThemeMode = "light" | "dark";

export type ThemeModeContextValue = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
};

export const THEME_MODE_STORAGE_KEY = "bss-restaurant-theme-mode";

export const ThemeModeContext = createContext<ThemeModeContextValue | null>(
  null,
);

export function getInitialThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "light";

  try {
    const stored = window.localStorage.getItem(THEME_MODE_STORAGE_KEY);

    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Storage can be unavailable (private mode, blocked storage, etc.).
  }

  // Keep the app's original light look unless the user opts into dark mode.
  return "light";
}

export function useThemeMode() {
  const context = useContext(ThemeModeContext);

  if (!context) {
    throw new Error("useThemeMode must be used inside ThemeModeProvider.");
  }

  return context;
}
