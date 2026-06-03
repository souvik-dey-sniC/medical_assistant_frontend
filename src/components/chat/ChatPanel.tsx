"use client";

import { FormEvent, useState } from "react";
import { ApiError, sendChatMessage } from "@/lib/api";
import { getAccessToken } from "@/lib/auth/token";

interface Message {
  role: "user" | "assistant";
  content: string;
  severity?: string;
}

export function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    const token = getAccessToken();
    if (!token) {
      setError("Please sign in to use the assistant.");
      return;
    }

    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const res = await sendChatMessage({
        message: text,
        session_id: sessionId,
        use_rag: true,
      });
      setSessionId(res.session_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.response,
          severity: res.severity,
        },
      ]);
      if (res.emergency_detected) {
        setError("Possible emergency detected — seek immediate medical care if needed.");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-messages">
        {messages.length === 0 && (
          <p style={{ color: "var(--color-muted)" }}>
            Ask a clinical question. Responses use RAG over your uploaded documents.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`chat-message chat-message--${m.role}`}
          >
            {m.content}
            {m.severity && m.role === "assistant" && (
              <span
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  marginTop: "0.35rem",
                  opacity: 0.85,
                }}
              >
                Severity: {m.severity}
              </span>
            )}
          </div>
        ))}
        {loading && (
          <p style={{ color: "var(--color-muted)" }}>Thinking...</p>
        )}
      </div>
      {error && <p className="error-text">{error}</p>}
      <form className="chat-input-row" onSubmit={handleSubmit}>
        <input
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe symptoms, ask about differentials..."
          disabled={loading}
        />
        <button className="btn-primary" type="submit" disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}
