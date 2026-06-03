"use client";

import { Bot } from "lucide-react";

export function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-accent">
        <Bot className="h-4 w-4" />
      </div>
      <div className="flex items-center gap-1 rounded-2xl border border-border bg-surface-elevated px-4 py-3">
        <span className="h-2 w-2 animate-pulse-soft rounded-full bg-muted" />
        <span className="h-2 w-2 animate-pulse-soft rounded-full bg-muted [animation-delay:150ms]" />
        <span className="h-2 w-2 animate-pulse-soft rounded-full bg-muted [animation-delay:300ms]" />
      </div>
    </div>
  );
}
