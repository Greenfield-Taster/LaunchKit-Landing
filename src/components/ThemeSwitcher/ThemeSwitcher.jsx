import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../contexts/theme/useTheme";
import "./ThemeSwitcher.scss";

const ThemeSwitcher = () => {
  const { theme, toggleTheme, canToggleTheme } = useTheme();

  if (!canToggleTheme) return null;

  return (
    <button
      className="theme-switcher"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title={theme === "dark" ? "Light theme" : "Dark theme"}
      type="button"
    >
      {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
};

export default ThemeSwitcher;
