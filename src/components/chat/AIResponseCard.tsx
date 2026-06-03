"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SeverityLevel } from "@/types";

type ParsedAIJson = {
  response?: string;
  severity?: SeverityLevel;
  follow_up_needed?: boolean;
  suggested_questions?: string[];
  emergency_detected?: boolean;
};

function tryParseJsonResponse(raw: string): ParsedAIJson | null {
  const text = raw.trim();
  if (!text.startsWith("{") || !text.endsWith("}")) return null;
  try {
    const obj = JSON.parse(text) as ParsedAIJson;
    if (obj && typeof obj === "object" && typeof obj.response === "string") {
      return obj;
    }
    return null;
  } catch {
    return null;
  }
}

function extractSection(md: string, heading: string): string | null {
  const h = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `(^|\\n)#{1,3}\\s*${h}\\s*\\n([\\s\\S]*?)(?=\\n#{1,3}\\s|$)`,
    "i"
  );
  const m = md.match(re);
  if (!m) return null;
  const body = (m[2] || "").trim();
  return body || null;
}

function severityLabel(sev?: SeverityLevel) {
  if (!sev) return { label: "Severity", cls: "bg-muted/10 text-muted border-border" };
  if (sev === "high") return { label: "🔴 High Severity", cls: "bg-danger/10 text-danger border-danger/30" };
  if (sev === "medium") return { label: "🟡 Medium Severity", cls: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
  return { label: "🟢 Low Severity", cls: "bg-accent/10 text-accent border-accent/30" };
}

function Markdown({ text }: { text: string }) {
  return (
    <div className="prose-chat text-left">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <p className="text-xs font-semibold text-muted">{title}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function AIResponseCard({
  rawContent,
  severity,
  emergencyDetected,
  suggestedQuestions,
  onPickSuggestedQuestion,
}: {
  rawContent: string;
  severity?: SeverityLevel;
  emergencyDetected?: boolean;
  suggestedQuestions?: string[];
  onPickSuggestedQuestion?: (q: string) => void;
}) {
  // If the model accidentally returned a JSON blob, unwrap it instead of showing raw JSON.
  const parsed = tryParseJsonResponse(rawContent);
  const content = parsed?.response ?? rawContent;
  const sev = parsed?.severity ?? severity;
  const suggested = (parsed?.suggested_questions ?? suggestedQuestions ?? []).filter(Boolean).slice(0, 6);
  const emergency = parsed?.emergency_detected ?? emergencyDetected;

  const badge = severityLabel(sev);

  const assessment = extractSection(content, "Assessment");
  const causes = extractSection(content, "Possible Causes");
  const actions =
    extractSection(content, "Recommended Actions") ||
    extractSection(content, "Recommended Next Steps") ||
    extractSection(content, "Next Steps");
  const warnings =
    extractSection(content, "When To Seek Medical Care") ||
    extractSection(content, "Seek Medical Attention If") ||
    extractSection(content, "Warning Signs");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", badge.cls)}>
          {badge.label}
        </span>
        {emergency ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-danger/30 bg-danger/10 px-2.5 py-0.5 text-xs font-semibold text-danger">
            <AlertTriangle className="h-3.5 w-3.5" />
            Possible emergency
          </span>
        ) : null}
      </div>

      {(assessment || causes || actions || warnings) ? (
        <div className="space-y-3">
          {assessment ? (
            <Section title="Assessment">
              <Markdown text={assessment} />
            </Section>
          ) : null}
          {causes ? (
            <Section title="Possible Causes">
              <Markdown text={causes} />
            </Section>
          ) : null}
          {actions ? (
            <Section title="Recommended Actions">
              <Markdown text={actions} />
            </Section>
          ) : null}
          {warnings ? (
            <Section title="When To Seek Medical Care">
              <Markdown text={warnings} />
            </Section>
          ) : null}
        </div>
      ) : (
        <Markdown text={content} />
      )}

      {emergency ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
          <p className="font-semibold">Warning</p>
          <p className="mt-1">
            If symptoms are severe, worsening, or include red flags, seek urgent medical care.
          </p>
        </div>
      ) : null}

      {suggested.length > 0 ? (
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="text-xs font-semibold text-muted">Suggested Questions</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggested.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onPickSuggestedQuestion?.(q)}
                className="rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs text-foreground transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-glow"
                title="Click to ask this next"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

