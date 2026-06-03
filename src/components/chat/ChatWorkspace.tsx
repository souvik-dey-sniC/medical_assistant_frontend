"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Mic,
  Paperclip,
  PanelLeftClose,
  PanelLeft,
  RefreshCcw,
} from "lucide-react";
import { ConversationSidebar } from "@/components/chat/ConversationSidebar";
import { GuidePanel } from "@/components/chat/GuidePanel";
import { ChatMessage, type UIMessage } from "@/components/chat/ChatMessage";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { ApiError, getConversation, sendChatMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ConversationDetail } from "@/types";

function detailToMessages(detail: ConversationDetail): UIMessage[] {
  return detail.messages.map((m, idx) => ({
    id: `${detail.session_id}-${idx}`,
    role: m.role,
    content: m.content,
    timestamp: m.timestamp ? new Date(m.timestamp) : new Date(),
  }));
}

export function ChatWorkspace() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialSession = searchParams.get("session");

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const loadSession = useCallback(async (sessionId: string) => {
    setActiveSessionId(sessionId);
    setLoading(true);
    try {
      const detail = await getConversation(sessionId);
      setMessages(detailToMessages(detail));
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialSession) void loadSession(initialSession);
  }, [initialSession, loadSession]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  const newChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setInput("");
  };

  const regenerateLast = async () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content;
    if (!lastUser) return;
    setInput(lastUser);
    toast.info("Regenerate", { description: "Edit the prompt and send again." });
    textareaRef.current?.focus();
  };

  const onReact = (id: string, reaction: "up" | "down") => {
    void id;
    toast.success(reaction === "up" ? "Thanks for the feedback" : "Noted");
  };

  const sendText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const sessionId =
      activeSessionId ??
      crypto.randomUUID?.() ??
      `sess-${Date.now()}`;

    if (!activeSessionId) setActiveSessionId(sessionId);

    const userMsg: UIMessage = {
      id: `local-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChatMessage({
        message: trimmed,
        session_id: sessionId,
        use_rag: true,
      });

      setActiveSessionId(res.session_id);

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          content: res.response,
          severity: res.severity,
          emergencyDetected: Boolean(res.emergency_detected),
          suggestedQuestions: res.suggested_questions ?? [],
          timestamp: new Date(),
        },
      ]);

      toast.success("Response generated successfully");

      if (res.emergency_detected) {
        toast.error("Possible emergency — seek immediate care if needed.", {
          duration: 8000,
        });
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Request failed";
      toast.error(msg);
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await sendText(input);
  };

  const clearChat = () => {
    setMessages([]);
    toast.info("Chat cleared");
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      <div className={cn(sidebarOpen ? "block" : "hidden")}>
        <ConversationSidebar
          activeSessionId={activeSessionId}
          onSelect={(id) => void loadSession(id)}
          onNewChat={newChat}
        />
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeft className="h-4 w-4" />
              )}
            </Button>
            <div>
              <h1 className="text-sm font-semibold text-foreground">
                AI Medical Assistant Pro
              </h1>
              <p className="text-[11px] text-muted">
                Clinical Decision Support System •{" "}
                <span className="text-accent">🟢 AI Online</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={regenerateLast} title="Regenerate">
              <RefreshCcw className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={clearChat}>
              Clear
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-3 text-xs text-muted">
              <span>
                Messages: <span className="text-foreground">{messages.length}</span>
              </span>
              <span>
                Est. tokens:{" "}
                <span className="text-foreground">{Math.round(messages.reduce((a, m) => a + m.content.length, 0) / 4)}</span>
              </span>
              <span className="hidden sm:inline">
                Session:{" "}
                <span className="text-foreground">
                  {activeSessionId ? activeSessionId.slice(0, 8) : "New"}
                </span>
              </span>
            </div>

            {(!activeSessionId || messages.length === 0) && !loading && (
              <div className="py-20 text-center">
                <p className="text-lg font-medium text-foreground">
                  Welcome to AI Medical Assistant Pro
                </p>
                <p className="mt-2 text-sm text-muted">
                  Start a new consultation or open a previous conversation.
                </p>
                <div className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-2">
                  {[
                    { label: "🩺 Analyze Symptoms", prompt: "I have fever and cough for 2 days." },
                    { label: "📄 Review Medical Document", prompt: "Please explain this lab report: ..." },
                    { label: "💊 Medication Guidance", prompt: "Tell me about ibuprofen and precautions." },
                    { label: "❤️ Health Risk Assessment", prompt: "Assess my risk factors for heart disease." },
                    { label: "📋 Treatment Information", prompt: "What should I do next and when to see a doctor?" },
                  ].map((a) => (
                    <button
                      key={a.label}
                      type="button"
                      onClick={() => {
                        setInput(a.prompt);
                        textareaRef.current?.focus();
                      }}
                      className="rounded-full border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground hover:border-primary/50"
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <ChatMessage
                key={m.id}
                message={m}
                userName={user?.full_name || "You"}
                onReact={onReact}
                onPickSuggestedQuestion={(q) => {
                  setInput(q);
                  textareaRef.current?.focus();
                  void sendText(q);
                }}
              />
            ))}
            {loading && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-border bg-surface/50 p-4"
        >
          <div className="mx-auto max-w-3xl">
            <div className="mb-3 flex flex-wrap gap-2">
              {[
                { label: "Symptom Analysis", prompt: "Analyze these symptoms: " },
                { label: "Medication Review", prompt: "Review this medication question: " },
                { label: "Health Advice", prompt: "Give lifestyle and prevention advice for: " },
                { label: "Emergency Assessment", prompt: "Is this an emergency? Symptoms: " },
                { label: "Lab Report Review", prompt: "Explain this lab report: " },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setInput(chip.prompt);
                    textareaRef.current?.focus();
                  }}
                  className="rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs text-muted hover:text-foreground"
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <div className="rounded-2xl border border-border bg-background p-2">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe symptoms, ask about differentials…"
                disabled={loading}
                rows={1}
                className="max-h-40 w-full resize-none bg-transparent px-2 py-2 text-sm text-foreground outline-none placeholder:text-muted/70"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSubmit(e as unknown as FormEvent);
                  }
                }}
              />
              <div className="mt-2 flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      toast.info("Attach document", {
                        description: "Upload flow coming soon (documents endpoint exists).",
                      })
                    }
                    title="Attach document"
                  >
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      toast.info("Voice input", { description: "Voice input coming soon." })
                    }
                    title="Voice input"
                  >
                    <Mic className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted">{input.length}/8000</span>
                  <Button type="submit" disabled={loading || !input.trim()}>
                    Send
                  </Button>
                </div>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-muted">
              Tip: <span className="text-foreground">Shift + Enter</span> for a new line
            </p>
          </div>
        </form>
      </div>

      <GuidePanel
        onInsertPrompt={(text) => {
          setInput(text);
          textareaRef.current?.focus();
        }}
      />
    </div>
  );
}
