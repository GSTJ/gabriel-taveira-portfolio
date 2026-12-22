"use client";

import { useLayoutEffect } from "react";

import { THEME_STORAGE_KEY } from "@/components/portfolio/ui/theme";

/**
 * Next builds a 404's document in the browser, and a script React creates
 * there never runs, so boot.ts can't apply the theme the visitor picked. This
 * does, before that first paint. Nothing stored means follow the system.
 */
export const StoredTheme = () => {
  useLayoutEffect(() => {
    try {
      const theme = localStorage.getItem(THEME_STORAGE_KEY);
      if (theme === "light" || theme === "dark") {
        document.documentElement.dataset.theme = theme;
      }
    } catch {
      // Storage blocked: the system's theme stands.
    }
  }, []);
  return null;
};
