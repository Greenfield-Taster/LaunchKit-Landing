import { useState, useEffect, useCallback, useMemo } from "react";
import { ThemeContext } from "./ThemeContext";
import { THEME_MODE } from "../../data/siteData";

const STORAGE_KEY = "launchkit_theme";

const resolveInitialTheme = () => {
  if (THEME_MODE === "dark" || THEME_MODE === "light") {
    return THEME_MODE;
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {}

  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: light)").matches
  ) {
    return "light";
  }
  return "dark";
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(resolveInitialTheme);
  const canToggleTheme = THEME_MODE === "both";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback(
    (nextTheme) => {
      if (!canToggleTheme) return;
      if (nextTheme !== "dark" && nextTheme !== "light") return;
      setThemeState(nextTheme);
      try {
        localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch {}
    },
    [canToggleTheme],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, canToggleTheme }),
    [theme, setTheme, toggleTheme, canToggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
