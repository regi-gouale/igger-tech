"use client";

import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { applyTheme, readTheme, themeKey, systemThemeMedia, themes, type Theme } from "../lib/theme";

const themeIcons = { system: IconDeviceDesktop, light: IconSun, dark: IconMoon };

export function ThemePicker() {
  const [selected, setSelected] = useState<Theme>("system");
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia(systemThemeMedia);
    const updateSystem = () => setSystemDark(preference.matches);
    updateSystem();
    preference.addEventListener("change", updateSystem);
    function restore() {
      const theme = readTheme();
      applyTheme(theme);
      setSelected(theme);
    }
    restore();
    function sync(event: StorageEvent) {
      if (event.key === themeKey || event.key === null) restore();
    }
    window.addEventListener("storage", sync);
    return () => {
      preference.removeEventListener("change", updateSystem);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function choose(theme: Theme) {
    applyTheme(theme);
    setSelected(theme);
    try { localStorage.setItem(themeKey, theme); } catch { /* Keep the choice for this visit. */ }
  }

  const systemAppearance = systemDark ? "dark" : "light";
  const opposite = systemDark ? "light" : "dark";
  const next = selected === "system" ? opposite : selected === opposite ? systemAppearance : "system";
  const Icon = themeIcons[selected];
  const label = `Thème ${themes[selected]}. Activer le mode ${themes[next].toLowerCase()}.`;
  return <button type="button" className="theme-picker" onClick={() => choose(next)}
    aria-label={label} title={label}>
    <Icon size={20} stroke={1.75} aria-hidden="true"/>
  </button>;
}
