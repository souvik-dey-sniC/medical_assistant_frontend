/**
 * Client-side chat session index (sidebar).
 * Server persists turns per session_id via POST /chat.
 */

const SESSIONS_KEY = "ma_chat_sessions";

export interface ChatSessionMeta {
  id: string;
  title: string;
  updatedAt: string;
}

export function listLocalSessions(): ChatSessionMeta[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatSessionMeta[];
    return parsed.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function upsertLocalSession(session: ChatSessionMeta): void {
  const sessions = listLocalSessions().filter((s) => s.id !== session.id);
  sessions.unshift(session);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions.slice(0, 50)));
}

export function deleteLocalSession(sessionId: string): void {
  const sessions = listLocalSessions().filter((s) => s.id !== sessionId);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function createSessionTitle(firstMessage: string): string {
  const trimmed = firstMessage.trim();
  if (trimmed.length <= 40) return trimmed || "New conversation";
  return `${trimmed.slice(0, 40)}…`;
}
