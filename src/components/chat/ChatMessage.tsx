"use client";

import { useState } from "react";
import { Bot, Check, Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { MedicalResponseCard } from "@/components/chat/MedicalResponseCard";
import { cn, formatTime } from "@/lib/utils";
import type { SeverityLevel } from "@/types";

export interface UIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  severity?: SeverityLevel;
  timestamp: Date;
  emergencyDetected?: boolean;
  suggestedQuestions?: string[];
}

export function ChatMessage({
  message,
  userName,
  onReact,
  onPickSuggestedQuestion,
}: {
  message: UIMessage;
  userName: string;
  onReact?: (id: string, reaction: "up" | "down") => void;
  onPickSuggestedQuestion?: (q: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        "group flex gap-3 animate-fade-in",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {isUser ? (
        <Avatar name={userName} size="sm" />
      ) : (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div className={cn(isUser ? "max-w-[70%] space-y-1" : "max-w-[80%] space-y-1", isUser && "items-end text-right")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-sm",
            isUser
              ? "bg-primary text-white rounded-br-md"
              : "border border-border bg-surface-elevated rounded-bl-md"
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <MedicalResponseCard
              content={message.content}
              severity={message.severity}
              emergencyDetected={message.emergencyDetected}
              suggestedQuestions={message.suggestedQuestions}
              onPickSuggestedQuestion={onPickSuggestedQuestion}
            />
          )}
        </div>

        <div
          className={cn(
            "flex items-center gap-2 text-[10px] text-muted",
            isUser && "justify-end"
          )}
        >
          <span>{formatTime(message.timestamp.toISOString())}</span>
          {message.severity && !isUser && (
            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-primary">
              {message.severity}
            </span>
          )}
          {!isUser ? (
            <div className="ml-1 flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
              <button
                type="button"
                onClick={copy}
                className="hover:text-foreground"
                aria-label="Copy response"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-accent" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onReact?.(message.id, "up")}
                className="hover:text-foreground"
                aria-label="Thumbs up"
              >
                <ThumbsUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onReact?.(message.id, "down")}
                className="hover:text-foreground"
                aria-label="Thumbs down"
              >
                <ThumbsDown className="h-3 w-3" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
