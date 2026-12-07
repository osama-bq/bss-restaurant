import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ThemeProvider } from "@mui/material/styles";

import { darkTheme, lightTheme } from "./theme";
import {
  getInitialThemeMode,
  THEME_MODE_STORAGE_KEY,
  ThemeModeContext,
} from "./themeMode";

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState(getInitialThemeMode);

  const theme = mode === "dark" ? darkTheme : lightTheme;

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_MODE_STORAGE_KEY, mode);
    } catch {
      // The theme still works for this session if persistence is unavailable.
    }
  }, [mode]);

  /*
   * CssBaseline injects global styles. When two plain themes are swapped at
   * runtime, older global rules can remain in Emotion's style sheet, so set the
   * page-level colors imperatively as well. Inline styles always win.
   */
  useEffect(() => {
    const root = document.documentElement;

    root.style.colorScheme = mode;
    root.style.backgroundColor = theme.palette.background.default;

    document.body.style.backgroundColor = theme.palette.background.default;
    document.body.style.color = theme.palette.text.primary;
  }, [mode, theme]);

  const toggleMode = useCallback(() => {
    setMode((current) => (current === "light" ? "dark" : "light"));
  }, []);

  const value = useMemo(
    () => ({ mode, setMode, toggleMode }),
    [mode, toggleMode],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
