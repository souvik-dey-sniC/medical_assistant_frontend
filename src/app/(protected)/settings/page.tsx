"use client";

import { THEMES, useTheme } from "@/context/ThemeContext";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-foreground">Settings</h1>
      <p className="mt-1 text-sm text-muted">Configure your workspace</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardTitle>Tabs</CardTitle>
          <div className="mt-4 space-y-2 text-sm">
            <div className="rounded-lg bg-primary/10 px-3 py-2 text-primary">
              Appearance
            </div>
            <div className="rounded-lg px-3 py-2 text-muted">General (coming soon)</div>
            <div className="rounded-lg px-3 py-2 text-muted">Security (coming soon)</div>
            <div className="rounded-lg px-3 py-2 text-muted">
              Notifications (coming soon)
            </div>
            <div className="rounded-lg px-3 py-2 text-muted">
              AI Preferences (coming soon)
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <CardTitle>Appearance</CardTitle>
            <Badge>Theme</Badge>
          </div>
          <p className="mt-2 text-sm text-muted">
            Choose a theme for your workspace. Preference persists in localStorage.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                className={`rounded-xl border px-4 py-4 text-left transition hover:border-primary/50 ${
                  theme === t.id ? "border-primary bg-primary/10" : "border-border bg-surface-elevated"
                }`}
              >
                <p className="font-semibold text-foreground">{t.name}</p>
                <p className="mt-1 text-xs text-muted">{t.description}</p>
                {theme === t.id ? (
                  <p className="mt-3 text-xs font-medium text-primary">Selected</p>
                ) : null}
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

