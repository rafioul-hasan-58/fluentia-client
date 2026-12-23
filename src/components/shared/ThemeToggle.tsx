"use client";

import React, { useEffect, useState } from "react";

type Theme = "dark" | "light";

export function ThemeToggle({
  defaultTheme = "dark",
  className,
}: {
  defaultTheme?: Theme;
  className?: string;
}) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("fluentia-theme");
    const current = savedTheme === "light" || savedTheme === "dark" ? savedTheme : defaultTheme;
    setTheme(current);
    document.documentElement.classList.toggle("dark", current === "dark");
  }, [defaultTheme]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("fluentia-theme", nextTheme);

    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  if (!mounted) {
    return (
      <div className={className ?? "w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10"} />
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={className ?? "relative p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center shadow-sm"}
      aria-label="Toggle light and dark mode"
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {theme === "dark" ? (
        /* Sun Icon (displayed in dark mode, click to switch to light) */
        <svg
          className="w-5 h-5 text-amber-300 transform rotate-0 hover:rotate-45 transition-transform duration-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ) : (
        /* Moon Icon (displayed in light mode, click to switch to dark) */
        <svg
          className="w-5 h-5 text-slate-700 transform -rotate-12 hover:rotate-0 transition-transform duration-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
      )}
    </button>
  );
}
