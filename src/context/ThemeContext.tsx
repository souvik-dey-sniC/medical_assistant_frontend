"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type ThemeId =
  | "dark"
  | "light"
  | "midnight"
  | "emerald"
  | "purple";

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
}

const THEME_KEY = "ma_theme";

export const THEMES: ThemeOption[] = [
  { id: "dark", name: "Dark Professional", description: "Default clinical dark" },
  { id: "light", name: "Light Clinical", description: "Bright, hospital clean" },
  { id: "midnight", name: "Midnight Blue", description: "Deep navy contrast" },
  { id: "emerald", name: "Emerald Medical", description: "Green accent focus" },
  { id: "purple", name: "AI Purple", description: "Premium AI vibe" },
];

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function applyTheme(theme: ThemeId) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("dark");

  useEffect(() => {
    const stored =
      (typeof window !== "undefined"
        ? (localStorage.getItem(THEME_KEY) as ThemeId | null)
        : null) || null;
    const next = stored && THEMES.some((t) => t.id === stored) ? stored : "dark";
    setThemeState(next);
    applyTheme(next);
  }, []);

  const setTheme = (t: ThemeId) => {
    setThemeState(t);
    if (typeof window !== "undefined") localStorage.setItem(THEME_KEY, t);
    applyTheme(t);
  };

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

