/**
 * OAuth provider scaffolding — UI ready; backend endpoints pending.
 */

export type OAuthProvider = "google" | "facebook";

export interface OAuthProviderConfig {
  id: OAuthProvider;
  label: string;
  /** TODO: Set from env when backend OAuth is configured */
  clientIdEnvKey: string;
  /** TODO: Backend route e.g. GET /api/v1/auth/google */
  authorizePath: string;
}

export const OAUTH_PROVIDERS: Record<OAuthProvider, OAuthProviderConfig> = {
  google: {
    id: "google",
    label: "Google",
    clientIdEnvKey: "NEXT_PUBLIC_GOOGLE_CLIENT_ID",
    authorizePath: "/auth/google",
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    clientIdEnvKey: "NEXT_PUBLIC_FACEBOOK_APP_ID",
    authorizePath: "/auth/facebook",
  },
};

/**
 * Initiate OAuth sign-in.
 *
 * TODO: Replace with redirect to FastAPI OAuth start URL once implemented:
 *   `${API_BASE_URL}/auth/google` or `/auth/facebook`
 */
export function startOAuthSignIn(provider: OAuthProvider): void {
  const config = OAUTH_PROVIDERS[provider];
  const clientId = process.env[config.clientIdEnvKey];

  if (!clientId) {
    console.warn(
      `[OAuth] ${config.label} is not configured. Implement backend ${config.authorizePath} and set ${config.clientIdEnvKey}.`
    );
    return;
  }

  // TODO: window.location.href = `${API_BASE_URL}${config.authorizePath}?redirect_uri=...`;
  void clientId;
}
