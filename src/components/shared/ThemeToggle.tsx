"use client";

import { Moon, Sun } from "lucide-react";
import { themeStorageKey } from "@/lib/theme";

export function ThemeToggle() {
  function toggleTheme() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(themeStorageKey, dark ? "dark" : "light");
    } catch {
      // The choice still applies for this page when browser storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-current/35 px-4 text-sm font-semibold hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Moon aria-hidden="true" size={17} className="dark:hidden" />
      <span className="dark:hidden">Usar tema oscuro</span>
      <Sun aria-hidden="true" size={17} className="hidden dark:block" />
      <span className="hidden dark:inline">Usar tema claro</span>
    </button>
  );
}
