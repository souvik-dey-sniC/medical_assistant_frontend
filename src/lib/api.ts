/**
 * Production API client for the Medical Assistant backend.
 *
 * Base URL: NEXT_PUBLIC_API_URL (e.g. http://127.0.0.1:8000/api/v1)
 * Auth: JWT access token from localStorage (ma_access_token)
 */

import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from "axios";
import { clearTokens, getAccessToken, setTokens } from "@/lib/auth/token";
import type {
  ChatRequest,
  ChatResponse,
  ChatTurn,
  ConversationDetail,
  ConversationItem,
  Document,
  ShareConversationResponse,
  TokenResponse,
  User,
} from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8000/api/v1";

/** Backend error envelope: { success: false, error: string, code?: string } */
export interface ApiErrorBody {
  success?: boolean;
  error?: string;
  detail?: string | unknown;
  code?: string;
  message?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly body?: ApiErrorBody;

  constructor(
    message: string,
    status: number,
    options?: { code?: string; body?: ApiErrorBody }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options?.code;
    this.body = options?.body;
  }
}

function extractErrorMessage(
  status: number,
  body?: ApiErrorBody,
  fallback?: string
): string {
  if (body?.error && typeof body.error === "string") return body.error;
  if (body?.detail && typeof body.detail === "string") return body.detail;
  if (body?.message && typeof body.message === "string") return body.message;
  return fallback ?? `Request failed with status ${status}`;
}

export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<ApiErrorBody>;
    const status = ax.response?.status ?? 0;
    const body = ax.response?.data;
    const message = extractErrorMessage(
      status,
      body,
      ax.message || "Network request failed"
    );
    return new ApiError(message, status, { code: body?.code, body });
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 0);
  }

  return new ApiError("An unexpected error occurred", 0);
}

function attachAuthHeader(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const token = getAccessToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
}

function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 120_000,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  client.interceptors.request.use(attachAuthHeader);

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorBody>) => {
      if (error.response?.status === 401 && typeof window !== "undefined") {
        clearTokens(); // also clears stored user
      }
      return Promise.reject(parseApiError(error));
    }
  );

  return client;
}

/** Shared Axios instance — use for custom endpoints. */
export const apiClient: AxiosInstance = createApiClient();

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const { data } = await apiClient.request<T>(config);
    return data;
  } catch (error) {
    throw parseApiError(error);
  }
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface RegisterParams {
  email: string;
  password: string;
  full_name: string;
  role?: string;
}

/**
 * Authenticate and store JWT tokens in localStorage.
 */
export async function login(params: LoginParams): Promise<TokenResponse> {
  const tokens = await request<TokenResponse>({
    method: "POST",
    url: "/auth/login",
    data: {
      email: params.email,
      password: params.password,
    },
  });
  setTokens(tokens.access_token, tokens.refresh_token);
  return tokens;
}

/**
 * Register a new user account.
 */
export async function register(params: RegisterParams): Promise<User> {
  return request<User>({
    method: "POST",
    url: "/auth/register",
    data: params,
  });
}

/**
 * Send a message to the medical AI assistant.
 * Requires a valid access token in localStorage.
 */
export async function sendChatMessage(
  payload: ChatRequest
): Promise<ChatResponse> {
  return request<ChatResponse>({
    method: "POST",
    url: "/chat",
    data: payload,
  });
}

/**
 * Load persisted chat turns for a session.
 */
export async function getChatHistory(sessionId: string): Promise<ChatTurn[]> {
  return request<ChatTurn[]>({
    method: "GET",
    url: `/chat/sessions/${encodeURIComponent(sessionId)}/history`,
  });
}

/** Current user profile (requires authentication). */
export async function getMe(): Promise<User> {
  return request<User>({
    method: "GET",
    url: "/users/me",
  });
}

/** Verify the stored access token. */
export async function verifyToken(): Promise<{ valid: boolean; user_id: string }> {
  return request({
    method: "GET",
    url: "/auth/verify",
  });
}

/** List documents for the current user. */
export async function listDocuments(): Promise<Document[]> {
  return request<Document[]>({
    method: "GET",
    url: "/documents",
  });
}

export async function listConversations(): Promise<ConversationItem[]> {
  return request<ConversationItem[]>({
    method: "GET",
    url: "/chat/conversations",
  });
}

export async function listArchivedConversations(): Promise<ConversationItem[]> {
  return request<ConversationItem[]>({
    method: "GET",
    url: "/chat/archived",
  });
}

export async function getConversation(sessionId: string): Promise<ConversationDetail> {
  return request<ConversationDetail>({
    method: "GET",
    url: `/chat/conversations/${encodeURIComponent(sessionId)}`,
  });
}

export async function pinConversation(sessionId: string, pinned: boolean): Promise<void> {
  await request({
    method: "PATCH",
    url: `/chat/${encodeURIComponent(sessionId)}/pin`,
    params: { pinned },
  });
}

export async function archiveConversation(
  sessionId: string,
  archived: boolean
): Promise<void> {
  await request({
    method: "PATCH",
    url: `/chat/${encodeURIComponent(sessionId)}/archive`,
    params: { archived },
  });
}

export async function renameConversation(sessionId: string, title: string): Promise<void> {
  await request({
    method: "PATCH",
    url: `/chat/${encodeURIComponent(sessionId)}/rename`,
    data: { title },
  });
}

export async function deleteConversation(sessionId: string): Promise<void> {
  await request({
    method: "DELETE",
    url: `/chat/${encodeURIComponent(sessionId)}`,
  });
}

export async function shareConversation(sessionId: string): Promise<ShareConversationResponse> {
  return request<ShareConversationResponse>({
    method: "POST",
    url: "/chat/share",
    data: { session_id: sessionId },
  });
}

export const api = {
  client: apiClient,
  login,
  register,
  sendChatMessage,
  getChatHistory,
  getMe,
  verifyToken,
  listDocuments,
  listConversations,
  listArchivedConversations,
  getConversation,
  pinConversation,
  archiveConversation,
  renameConversation,
  deleteConversation,
  shareConversation,
  parseApiError,
  ApiError,
};

export default api;
