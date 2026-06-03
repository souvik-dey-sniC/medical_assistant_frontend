"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { listDocuments } from "@/lib/api";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Document } from "@/types";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listDocuments()
      .then(setDocuments)
      .catch((err) => {
        const msg = err instanceof ApiError ? err.message : "Failed to load documents";
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Documents</h1>
          <p className="mt-1 text-sm text-muted">
            Medical PDFs and images indexed for RAG-powered chat.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
          onClick={() =>
            toast.info("Upload", {
              description: "Use POST /api/v1/documents/upload — upload UI coming soon.",
            })
          }
        >
          <Upload className="h-4 w-4" />
          Upload document
        </button>
      </div>

      <div className="mt-8 space-y-3">
        {documents.length === 0 ? (
          <Card className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-muted" />
            <p className="mt-4 text-muted">No documents yet</p>
          </Card>
        ) : (
          documents.map((d) => (
            <Card
              key={d.id}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium text-foreground">{d.filename}</p>
                  <p className="text-xs text-muted">
                    {formatDate(d.created_at)}
                    {d.page_count != null && ` · ${d.page_count} pages`}
                  </p>
                </div>
              </div>
              <Badge
                variant={
                  d.status === "ready" || d.status === "indexed"
                    ? "success"
                    : "warning"
                }
              >
                {d.status}
              </Badge>
            </Card>
          ))
        )}
      </div>

      <p className="mt-8 text-sm text-muted">
        <Link href="/dashboard" className="text-primary hover:underline">
          ← Back to dashboard
        </Link>
      </p>
    </div>
  );
}
