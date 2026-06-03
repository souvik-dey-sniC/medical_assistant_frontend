"use client";

import { useState } from "react";
import { MoreHorizontal, Pin, Archive, Pencil, Trash2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import {
  archiveConversation,
  deleteConversation,
  pinConversation,
  renameConversation,
  shareConversation,
} from "@/lib/api";
import { cn } from "@/lib/utils";

export function ConversationMenu({
  sessionId,
  title,
  pinned,
  archived,
  onChanged,
}: {
  sessionId: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);

  const run = async (fn: () => Promise<void>, success: string) => {
    try {
      await fn();
      toast.success(success);
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setOpen(false);
    }
  };

  const promptRename = async () => {
    const next = window.prompt("Rename conversation", title);
    if (!next || !next.trim() || next.trim() === title) return;
    await run(() => renameConversation(sessionId, next.trim()), "Renamed");
  };

  const doShare = async () => {
    try {
      const res = await shareConversation(sessionId);
      const url = `${window.location.origin}/share/chat/${res.share_id}`;
      await navigator.clipboard.writeText(url);
      toast.success("Share link copied");
      setOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Share failed");
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        aria-label="Conversation menu"
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>

      <div
        className={cn(
          "absolute right-0 top-9 z-50 w-44 rounded-xl border border-border bg-surface-elevated p-1 shadow-xl",
          open ? "animate-slide-down" : "hidden"
        )}
        role="menu"
      >
        <MenuItem
          icon={Pencil}
          label="Rename"
          onClick={(e) => {
            e.stopPropagation();
            void promptRename();
          }}
        />
        <MenuItem
          icon={Pin}
          label={pinned ? "Unpin" : "Pin"}
          onClick={(e) => {
            e.stopPropagation();
            void run(() => pinConversation(sessionId, !pinned), pinned ? "Unpinned" : "Pinned");
          }}
        />
        <MenuItem
          icon={Archive}
          label={archived ? "Restore" : "Archive"}
          onClick={(e) => {
            e.stopPropagation();
            void run(() => archiveConversation(sessionId, !archived), archived ? "Restored" : "Archived");
          }}
        />
        <MenuItem
          icon={Share2}
          label="Share"
          onClick={(e) => {
            e.stopPropagation();
            void doShare();
          }}
        />
        <div className="my-1 border-t border-border" />
        <MenuItem
          icon={Trash2}
          label="Delete"
          danger
          onClick={(e) => {
            e.stopPropagation();
            const ok = window.confirm("Delete this conversation? (Soft delete)");
            if (!ok) return;
            void run(() => deleteConversation(sessionId), "Deleted");
          }}
        />
      </div>
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: (e: React.MouseEvent) => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface",
        danger ? "text-danger hover:bg-danger/10" : "text-foreground"
      )}
    >
      <Icon className={cn("h-4 w-4", danger ? "text-danger" : "text-muted")} />
      {label}
    </button>
  );
}

