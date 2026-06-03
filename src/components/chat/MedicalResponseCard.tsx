"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SeverityLevel } from "@/types";

type MedicalJson = {
  response?: string;
  severity?: SeverityLevel | string;
  follow_up_needed?: boolean;
  suggested_questions?: string[];
  emergency_detected?: boolean;
};

function safeParseJson(raw: string): MedicalJson | null {
  const text = raw.trim();

  // Fast path: plain JSON object.
  if (text.startsWith("{") && text.endsWith("}")) {
    try {
      return JSON.parse(text) as MedicalJson;
    } catch {
      // continue
    }
  }

  // Heuristic: sometimes the beginning `{"response":"` is missing but the tail contains
  // `","severity":...,"follow_up_needed":...}`. Reconstruct and parse.
  // This prevents raw JSON fragments from ever being shown.
  if (
    !text.includes("{") &&
    /",\s*"severity"\s*:/i.test(text) &&
    /"follow_up_needed"\s*:/i.test(text) &&
    text.endsWith("}")
  ) {
    try {
      return JSON.parse(`{"response":"${text}`) as MedicalJson;
    } catch {
      // continue
    }
  }

  // Fence path: ```json { ... } ```
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fence?.[1]) {
    try {
      return JSON.parse(fence[1].trim()) as MedicalJson;
    } catch {
      // continue
    }
  }

  // Embedded object path: extract first {...} block (best-effort).
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    const candidate = text.slice(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(candidate) as MedicalJson;
    } catch {
      return null;
    }
  }

  return null;
}

function severityBadge(sev?: SeverityLevel | string) {
  const s = (sev || "").toString().toLowerCase();
  if (s === "high") return { label: "High", cls: "bg-danger/10 text-danger border-danger/30" };
  if (s === "medium") return { label: "Medium", cls: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
  if (s === "low") return { label: "Low", cls: "bg-accent/10 text-accent border-accent/30" };
  return { label: "—", cls: "bg-muted/10 text-muted border-border" };
}

function boolBadge(value?: boolean) {
  if (value === true) return { label: "Yes", cls: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
  if (value === false) return { label: "No", cls: "bg-accent/10 text-accent border-accent/30" };
  return { label: "—", cls: "bg-muted/10 text-muted border-border" };
}

function Markdown({ text }: { text: string }) {
  return (
    <div className="prose-chat text-left">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </div>
  );
}

export function MedicalResponseCard({
  content,
  severity,
  followUpNeeded,
  emergencyDetected,
  suggestedQuestions,
  onPickSuggestedQuestion,
}: {
  content: string;
  severity?: SeverityLevel;
  followUpNeeded?: boolean;
  emergencyDetected?: boolean;
  suggestedQuestions?: string[];
  onPickSuggestedQuestion?: (q: string) => void;
}) {
  const parsed = typeof content === "string" ? safeParseJson(content) : null;
  const responseText = (parsed?.response ?? content).toString();

  const sev = (parsed?.severity as SeverityLevel | string | undefined) ?? severity;
  const follow = parsed?.follow_up_needed ?? followUpNeeded;
  const emergency = parsed?.emergency_detected ?? emergencyDetected;
  const questions = (parsed?.suggested_questions ?? suggestedQuestions ?? [])
    .map((q) => (q || "").trim())
    .filter(Boolean)
    .slice(0, 6);

  const sevB = severityBadge(sev);
  const followB = boolBadge(follow);

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="text-[11px] font-semibold text-muted">Severity</p>
          <span className={cn("mt-2 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold", sevB.cls)}>
            {sevB.label}
          </span>
        </div>
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="text-[11px] font-semibold text-muted">Follow-up Required</p>
          <span className={cn("mt-2 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold", followB.cls)}>
            {followB.label}
          </span>
        </div>
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="text-[11px] font-semibold text-muted">Status</p>
          {emergency ? (
            <span className="mt-2 inline-flex items-center gap-2 rounded-full border border-danger/30 bg-danger/10 px-2.5 py-0.5 text-xs font-semibold text-danger">
              <AlertTriangle className="h-3.5 w-3.5" />
              Warning
            </span>
          ) : (
            <span className="mt-2 inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
              Normal
            </span>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background p-4">
        <p className="text-[11px] font-semibold text-muted">Assessment</p>
        <div className="mt-2">
          <Markdown text={responseText} />
        </div>
      </div>

      {emergency ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-xs text-danger">
          <p className="font-semibold">Warning</p>
          <p className="mt-1">
            If symptoms are severe, worsening, or include red flags, seek urgent medical care.
          </p>
        </div>
      ) : null}

      {questions.length > 0 ? (
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-[11px] font-semibold text-muted">Suggested Questions</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {questions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onPickSuggestedQuestion?.(q)}
                className="rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs text-foreground transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-glow"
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

