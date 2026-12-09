export const themeKey = "igger-theme";
export const systemThemeMedia = "(prefers-color-scheme: dark)";
export const themes = { system: "Système", light: "Clair", dark: "Sombre" } as const;
export type Theme = keyof typeof themes;

export function readTheme(): Theme {
  try {
    const value = localStorage.getItem(themeKey);
    if (value === "light" || value === "dark") return value;
  } catch { /* Storage may be unavailable in private browsing. */ }
  return "system";
}

export function applyTheme(theme: Theme) {
  const palette = document.getElementById("dark-palette") as HTMLLinkElement;
  palette.media = theme === "system" ? systemThemeMedia : theme === "dark" ? "all" : "not all";
}

// Apply explicit preferences before the first paint. The link itself handles system changes.
export const themeStartup = `try {
  const preference = localStorage.getItem("${themeKey}");
  if (preference === "dark" || preference === "light") {
    document.getElementById("dark-palette").media = preference === "dark" ? "all" : "not all";
  }
} catch {}`;
