export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface ChatRequest {
  message: string;
  session_id?: string;
  use_rag?: boolean;
}

export type SeverityLevel = "low" | "medium" | "high";

export interface ChatResponse {
  response: string;
  severity: SeverityLevel;
  follow_up_needed: boolean;
  suggested_questions?: string[];
  session_id: string;
  emergency_detected?: boolean;
}

/** Persisted chat turn from GET /chat/sessions/{session_id}/history */
export interface ChatTurn {
  id: string;
  user_id: string;
  session_id: string;
  user_message?: string;
  ai_response?: string;
  severity?: SeverityLevel;
  follow_up_needed?: boolean;
  emergency_detected?: boolean;
  created_at?: string;
  updated_at?: string;
  /** Legacy per-message documents */
  role?: string;
  content?: string;
  metadata?: Record<string, unknown>;
}

export interface ConversationItem {
  session_id: string;
  title: string;
  preview?: string | null;
  is_pinned: boolean;
  is_archived: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ShareConversationResponse {
  share_id: string;
  session_id: string;
}

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

export interface ConversationDetail {
  session_id: string;
  title: string;
  messages: ConversationMessage[];
}

export interface Document {
  id: string;
  filename: string;
  status: string;
  user_id: string;
  created_at?: string;
  page_count?: number;
}
