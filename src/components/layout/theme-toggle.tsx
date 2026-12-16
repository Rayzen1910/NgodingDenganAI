"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = !mounted || resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground ${className}`}
    >
      {isDark ? <Moon className="size-4" /> : <Sun className="size-4" />}
      <span>{isDark ? "Mode gelap" : "Mode terang"}</span>
      <span className="ml-auto rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-muted">
        {isDark ? "ON" : "OFF"}
      </span>
    </button>
  );
}
