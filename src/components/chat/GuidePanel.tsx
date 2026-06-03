"use client";

import { useState } from "react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  { title: "🩺 Symptom Checker", prompt: 'I have fever and cough for 2 days. What should I do?' },
  { title: "💊 Medication Information", prompt: "Tell me about paracetamol and common side effects." },
  { title: "📄 Lab Report Review", prompt: "Explain my blood test results: Hb 11.2, WBC 12k." },
  { title: "❤️ Disease Information", prompt: "What is hypertension and what are warning signs?" },
  { title: "🍎 Lifestyle Advice", prompt: "How can I improve heart health and reduce cholesterol?" },
  { title: "📋 Follow-Up Care", prompt: "What should I do next and when should I see a doctor?" },
];

export function GuidePanel({
  onInsertPrompt,
}: {
  onInsertPrompt: (text: string) => void;
}) {
  const [open, setOpen] = useState(true);

  return (
    <aside
      className={cn(
        "hidden h-full border-l border-border bg-surface lg:flex lg:flex-col",
        open ? "w-80" : "w-14"
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        {open ? (
          <div>
            <p className="text-sm font-semibold text-foreground">Medical Assistant Guide</p>
            <p className="text-[11px] text-muted">What can I ask?</p>
          </div>
        ) : (
          <div className="text-xs font-semibold text-muted">Guide</div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle guide panel"
        >
          {open ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {open ? (
        <div className="flex-1 overflow-y-auto p-3">
          <div className="space-y-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.title}
                type="button"
                onClick={() => onInsertPrompt(ex.prompt)}
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-3 text-left transition hover:border-primary/50"
              >
                <p className="text-sm font-semibold text-foreground">{ex.title}</p>
                <p className="mt-1 text-xs text-muted">{ex.prompt}</p>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </aside>
  );
}

