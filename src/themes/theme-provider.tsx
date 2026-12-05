"use client";

import React, { createContext, useContext, useState } from "react";
import type { ThemeId, ThemePreset } from "./types";
import { THEME_PRESETS, getThemePreset, generateThemeCssVariables } from "./presets";

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemePreset;
  setThemeId: (id: ThemeId) => void;
  availableThemes: ThemePreset[];
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const THEME_STORAGE_KEY = "commerce_active_theme";

export function ThemeProvider({
  defaultThemeId = "minimal-mono",
  preset,
  children,
}: {
  defaultThemeId?: ThemeId;
  preset?: ThemePreset;
  children: React.ReactNode;
}) {
  // Read the persisted theme during the first render instead of in an effect.
  // The effect version rendered the default theme first and then immediately
  // re-rendered with the saved one — a cascading render on every load, and a
  // visible flash for anyone not on the default. This component is client-only
  // ("use client"), so `window` exists here and hydration matches the server
  // because the server never rendered a theme-dependent value.
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && saved in THEME_PRESETS) return saved as ThemeId;
    } catch {
      // Ignore storage access errors
    }
    return defaultThemeId;
  });

  const setThemeId = (id: ThemeId) => {
    setThemeIdState(id);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch {
      // Ignore storage access errors
    }
  };

  const theme = preset && preset.id === themeId ? preset : getThemePreset(themeId);
  const cssVariables = generateThemeCssVariables(theme);

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme,
        setThemeId,
        availableThemes: preset && !(preset.id in THEME_PRESETS)
          ? [...Object.values(THEME_PRESETS), preset]
          : Object.values(THEME_PRESETS),
      }}
    >
      <style id="commerce-theme-vars" dangerouslySetInnerHTML={{ __html: cssVariables }} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useStoreTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    const fallback = getThemePreset("minimal-mono");
    return {
      themeId: "minimal-mono",
      theme: fallback,
      setThemeId: () => undefined,
      availableThemes: Object.values(THEME_PRESETS),
    };
  }
  return context;
}
