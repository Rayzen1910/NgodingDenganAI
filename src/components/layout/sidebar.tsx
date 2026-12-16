"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Images,
  LogIn,
  Menu,
  MessagesSquare,
  Palette,
  Plus,
  Sparkles,
  SquareKanban,
  Tag,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Proyek baru", href: "/", icon: Plus },
  { label: "Chat AI", href: "/chat", icon: MessagesSquare },
  { label: "Workspace Plan", href: "/workspace", icon: SquareKanban },
  { label: "Studio Desain", href: "/design", icon: Palette },
  { label: "Galeri", href: "/galeri", icon: Images },
  { label: "Harga", href: "/pricing", icon: Tag },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-lg px-1 py-1 text-foreground"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-sm shadow-accent/30">
        <Sparkles className="size-4.5" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold tracking-tight">Planner App</span>
        <span className="text-[11px] text-muted">Ruang kerja AI</span>
      </span>
    </Link>
  );
}

function CreditBadge({
  credits,
  compact = false,
}: {
  credits: number;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <span className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground">
        <Zap className="size-3.5 text-accent" />
        {credits} kredit
      </span>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface-muted/60 p-3">
      <div className="flex items-center justify-between text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <Zap className="size-3.5 text-accent" />
          Kredit kamu
        </span>
        <span className="font-mono text-foreground">{credits}</span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${Math.min(100, Math.max(4, credits))}%` }}
        />
      </div>
      <Link
        href="/pricing"
        className="mt-2.5 inline-block text-[11px] font-medium text-accent hover:underline"
      >
        Isi ulang kredit
      </Link>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi utama" className="flex flex-col gap-0.5">
      {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-accent/10 text-foreground"
                : "text-muted hover:bg-surface-muted hover:text-foreground"
            }`}
          >
            <Icon
              className={`size-4 shrink-0 ${
                active ? "text-accent" : "text-muted group-hover:text-foreground"
              }`}
            />
            <span className="truncate">{label}</span>
            {active && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarPanel({
  credits,
  onNavigate,
}: {
  credits: number;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-3">
      <div className="px-1 pt-1">
        <Brand />
      </div>

      <div className="flex flex-col gap-1">
        <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
          Menu
        </p>
        <NavLinks onNavigate={onNavigate} />
      </div>

      <div className="mt-auto flex flex-col gap-3">
        <CreditBadge credits={credits} />
        <ThemeToggle />
        <Link
          href="/sign-in"
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          <LogIn className="size-4" />
          Masuk
        </Link>
      </div>
    </div>
  );
}

export function Sidebar({ credits = 50 }: { credits?: number }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka menu navigasi"
          aria-expanded={open}
          aria-controls="sidebar-mobile"
          className="flex size-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-surface-muted"
        >
          <Menu className="size-4.5" />
        </button>
        <Brand />
        <div className="ml-auto">
          <CreditBadge credits={credits} compact />
        </div>
      </header>

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-border bg-surface lg:flex lg:flex-col">
        <SidebarPanel credits={credits} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={close}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div
            id="sidebar-mobile"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
              <Brand />
              <button
                type="button"
                onClick={close}
                aria-label="Tutup menu navigasi"
                className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <SidebarPanel credits={credits} onNavigate={close} />
          </div>
        </div>
      )}
    </>
  );
}
