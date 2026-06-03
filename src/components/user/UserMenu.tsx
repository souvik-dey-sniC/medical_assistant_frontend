"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Settings,
  User,
  Palette,
  Bell,
  HelpCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { THEMES, useTheme, type ThemeId } from "@/context/ThemeContext";

export function UserMenu() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    setOpen(false);
    router.push("/login");
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-2 py-1.5 transition-all hover:border-primary/40"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Avatar name={user.full_name} size="sm" />
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <div
        className={cn(
          "absolute right-0 top-full z-50 mt-2 w-64 origin-top-right rounded-xl border border-border bg-surface-elevated p-2 shadow-xl",
          "transition-all duration-200",
          open
            ? "animate-slide-down scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        )}
        role="menu"
      >
        <div className="border-b border-border px-3 py-3">
          <p className="font-medium text-foreground">{user.full_name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
          <p className="mt-1 text-[11px] text-muted">
            Role: <span className="capitalize text-foreground">{user.role}</span>
          </p>
        </div>
        <nav className="py-1">
          <MenuLink href="/dashboard" icon={LayoutDashboard} onClick={() => setOpen(false)}>
            Dashboard
          </MenuLink>
          <MenuLink href="/profile" icon={User} onClick={() => setOpen(false)}>
            Profile
          </MenuLink>
          <MenuLink href="/settings" icon={Settings} onClick={() => setOpen(false)}>
            Settings
          </MenuLink>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              toast.info("Notifications", { description: "Notification center coming soon." });
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface"
          >
            <Bell className="h-4 w-4 text-muted" />
            Notifications
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              toast.info("Help Center", { description: "Help Center coming soon." });
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface"
          >
            <HelpCircle className="h-4 w-4 text-muted" />
            Help Center
          </button>
        </nav>
        <div className="border-t border-border px-3 py-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted">
            <Palette className="h-4 w-4" />
            Appearance
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTheme(t.id as ThemeId);
                  toast.success(`Theme: ${t.name}`);
                }}
                className={cn(
                  "flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-surface",
                  theme === t.id ? "bg-primary/10 text-primary" : "text-foreground"
                )}
              >
                <span>{t.name}</span>
                {theme === t.id ? <span className="text-[11px]">Selected</span> : null}
              </button>
            ))}
          </div>
        </div>
        <div className="border-t border-border pt-1">
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger/10"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

function MenuLink({
  href,
  icon: Icon,
  children,
  onClick,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface"
    >
      <Icon className="h-4 w-4 text-muted" />
      {children}
    </Link>
  );
}
