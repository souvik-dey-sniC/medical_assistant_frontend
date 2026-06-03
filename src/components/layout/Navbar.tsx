"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Home, LogIn, MessageSquare, UserPlus } from "lucide-react";
import { UserMenu } from "@/components/user/UserMenu";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const publicLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/documents", label: "Documents", icon: FileText },
];

const authLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/chat", label: "Chat", icon: MessageSquare },
];

export function Navbar() {
  const { isAuthenticated, loading } = useAuth();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/20 text-lg font-bold text-primary">
            ⚕
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight text-foreground">
              {process.env.NEXT_PUBLIC_APP_NAME || "MedAssist AI"}
            </p>
            <p className="text-[10px] text-muted">Clinical SaaS</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {loading ? (
            <div className="h-4 w-32 animate-pulse rounded bg-border" />
          ) : isAuthenticated ? (
            authLinks.map((link) => (
              <NavLink key={link.href} href={link.href} active={pathname.startsWith(link.href)}>
                {link.label}
              </NavLink>
            ))
          ) : (
            publicLinks.map((link) => (
              <NavLink key={link.href} href={link.href} active={pathname === link.href}>
                {link.label}
              </NavLink>
            ))
          )}
        </nav>

        <div className="flex items-center gap-2">
          {loading ? null : isAuthenticated ? (
            <UserMenu />
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  <UserPlus className="h-4 w-4" />
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({
  href,
  children,
  active,
}: {
  href: string;
  children: React.ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/15 text-primary"
          : "text-muted hover:bg-surface-elevated hover:text-foreground"
      )}
    >
      {children}
    </Link>
  );
}
