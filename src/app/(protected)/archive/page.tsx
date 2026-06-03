"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArchiveRestore, ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { archiveConversation, deleteConversation, listArchivedConversations } from "@/lib/api";
import type { ConversationItem } from "@/types";

export default function ArchivePage() {
  const archivedQuery = useQuery({
    queryKey: ["conversations", "archived"],
    queryFn: listArchivedConversations,
  });

  const restore = async (c: ConversationItem) => {
    try {
      await archiveConversation(c.session_id, false);
      toast.success("Restored");
      void archivedQuery.refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Restore failed");
    }
  };

  const del = async (c: ConversationItem) => {
    const ok = window.confirm("Delete this conversation? (Soft delete)");
    if (!ok) return;
    try {
      await deleteConversation(c.session_id);
      toast.success("Deleted");
      void archivedQuery.refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  };

  if (archivedQuery.isLoading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Archived</h1>
          <p className="mt-1 text-sm text-muted">Hidden conversations</p>
        </div>
        <Link href="/chat" className="text-sm text-primary hover:underline">
          <span className="inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to chat
          </span>
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {(archivedQuery.data ?? []).length === 0 ? (
          <Card className="py-10 text-center text-muted">No archived conversations</Card>
        ) : (
          (archivedQuery.data ?? []).map((c) => (
            <Card key={c.session_id} className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{c.title}</p>
                {c.preview ? (
                  <p className="truncate text-xs text-muted">{c.preview}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void restore(c)}
                  className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm hover:bg-surface-elevated"
                >
                  <ArchiveRestore className="h-4 w-4 text-muted" />
                  Restore
                </button>
                <button
                  type="button"
                  onClick={() => void del(c)}
                  className="inline-flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger hover:bg-danger/20"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

