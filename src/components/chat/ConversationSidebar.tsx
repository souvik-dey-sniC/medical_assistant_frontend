"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Archive, MessageSquarePlus, Search } from "lucide-react";
import { ConversationMenu } from "@/components/chat/ConversationMenu";
import { Button } from "@/components/ui/Button";
import { listConversations } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ConversationItem } from "@/types";

function parseApiTimestamp(iso?: string): Date | null {
  if (!iso) return null;
  const s = iso.trim();
  // Backend returns naive timestamps like "2026-06-02T08:07:05.376000" (UTC).
  // Treat them as UTC by appending 'Z' when no timezone suffix is present.
  const hasTz = /[zZ]$|[+-]\d\d:\d\d$/.test(s);
  const d = new Date(hasTz ? s : `${s}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

type Bucket = "Today" | "Yesterday" | "Last 7 Days" | "Last 30 Days" | "Older";

function bucketFor(date: Date | null): Bucket {
  if (!date) return "Older";
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startD = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((startToday.getTime() - startD.getTime()) / 86400000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "Last 7 Days";
  if (diffDays <= 30) return "Last 30 Days";
  return "Older";
}

export function ConversationSidebar({
  activeSessionId,
  onSelect,
  onNewChat,
}: {
  activeSessionId: string | null;
  onSelect: (sessionId: string) => void;
  onNewChat: () => void;
}) {
  const [query, setQuery] = useState("");

  const conversationsQuery = useQuery({
    queryKey: ["conversations"],
    queryFn: listConversations,
  });

  const { pinned, buckets } = useMemo(() => {
    const all = conversationsQuery.data ?? [];
    const q = query.trim().toLowerCase();
    const filtered = q
      ? all.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            (c.preview || "").toLowerCase().includes(q)
        )
      : all;

    const pinned = filtered.filter((c) => c.is_pinned);
    const rest = filtered.filter((c) => !c.is_pinned);
    const buckets: Record<Bucket, ConversationItem[]> = {
      Today: [],
      Yesterday: [],
      "Last 7 Days": [],
      "Last 30 Days": [],
      Older: [],
    };
    for (const c of rest) {
      const d = parseApiTimestamp(c.updated_at || c.created_at);
      buckets[bucketFor(d)].push(c);
    }
    return { pinned, buckets };
  }, [conversationsQuery.data, query]);

  const refetch = () => void conversationsQuery.refetch();

  return (
    <aside className="flex h-full w-72 flex-col border-r border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-foreground">🕒 Recent</p>
          <p className="text-[11px] text-muted">Chat history synced with MongoDB</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={onNewChat}
          title="New chat"
          className="h-9"
        >
          <MessageSquarePlus className="h-4 w-4" />
          New
        </Button>
      </div>

      <div className="p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations…"
            className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl border border-border bg-surface-elevated px-3 py-2">
          <Link href="/archive" className="flex items-center gap-2 text-sm text-foreground hover:underline">
            <Archive className="h-4 w-4 text-muted" />
            📦 Archived
          </Link>
          <button
            type="button"
            onClick={refetch}
            className="text-xs text-muted hover:text-foreground"
            title="Refresh"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {conversationsQuery.isLoading ? (
          <p className="px-2 py-4 text-xs text-muted">Loading…</p>
        ) : pinned.length === 0 && Object.keys(buckets).length === 0 ? (
          <p className="px-2 py-4 text-xs text-muted">No conversations yet</p>
        ) : (
          <>
            {pinned.length > 0 && (
              <Section title="📌 Pinned">
                {pinned.map((c) => (
                  <ConversationRow
                    key={c.session_id}
                    item={c}
                    active={activeSessionId === c.session_id}
                    onClick={() => onSelect(c.session_id)}
                    onChanged={refetch}
                  />
                ))}
              </Section>
            )}

            {(
              ["Today", "Yesterday", "Last 7 Days", "Last 30 Days", "Older"] as const
            ).map((key) =>
              buckets[key].length ? (
                <Section key={key} title={key}>
                  {buckets[key].map((c) => (
                    <ConversationRow
                      key={c.session_id}
                      item={c}
                      active={activeSessionId === c.session_id}
                      onClick={() => onSelect(c.session_id)}
                      onChanged={refetch}
                    />
                  ))}
                </Section>
              ) : null
            )}
          </>
        )}
      </div>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <p className="px-2 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
        {title}
      </p>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function ConversationRow({
  item,
  active,
  onClick,
  onChanged,
}: {
  item: ConversationItem;
  active: boolean;
  onClick: () => void;
  onChanged: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-all duration-200",
        active
          ? "bg-primary/15 text-primary"
          : "text-muted hover:bg-surface-elevated hover:text-foreground"
      )}
    >
      <div className="min-w-0">
        <p className={cn("truncate", active ? "font-semibold" : "font-medium")}>{item.title}</p>
        {item.preview ? (
          <p className={cn("truncate text-[11px]", active ? "text-primary/80" : "text-muted/80")}>
            {item.preview}
          </p>
        ) : null}
      </div>
      <span className="opacity-0 transition-opacity group-hover:opacity-100">
        <ConversationMenu
          sessionId={item.session_id}
          title={item.title}
          pinned={item.is_pinned}
          archived={item.is_archived}
          onChanged={onChanged}
        />
      </span>
    </button>
  );
}

