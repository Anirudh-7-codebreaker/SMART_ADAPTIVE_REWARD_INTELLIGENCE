export interface OAuthTokenManagerConfig {
  tokenUrl: string;
  clientId?: string;
  accessToken?: string;
  refreshToken?: string;
  /** Optional override for automated unit testing of refresh flow */
  fetchFn?: typeof fetch;
  /** Refresh buffer in milliseconds before known expiry */
  expiryBufferMs?: number;
}

export interface TokenRefreshOutcome {
  ok: boolean;
  refreshed: boolean;
  reason?: string;
  expiresAtIso?: string;
}

/**
 * Backend-only OAuth 2.1 token manager supporting refresh_token rotation
 * against Swiggy's official token endpoint (POST https://mcp.swiggy.com/auth/token).
 *
 * Security Guarantees:
 * - Tokens are kept strictly in server memory; never logged or serialized.
 * - Concurrent refresh calls share one in-flight promise (prevents token stampedes).
 * - Never sends requests when neither access token nor refresh credentials exist.
 */
export class OAuthTokenManager {
  private readonly tokenUrl: string;
  private readonly clientId?: string;
  private readonly fetchFn: typeof fetch;
  private readonly expiryBufferMs: number;

  private accessToken?: string;
  private refreshToken?: string;
  private expiresAtMs: number | null = null;
  private inFlightRefresh: Promise<TokenRefreshOutcome> | null = null;

  constructor(config: OAuthTokenManagerConfig) {
    this.tokenUrl = config.tokenUrl;
    this.clientId = config.clientId?.trim() || undefined;
    this.accessToken = config.accessToken?.trim() || undefined;
    this.refreshToken = config.refreshToken?.trim() || undefined;
    this.fetchFn = config.fetchFn ?? fetch;
    this.expiryBufferMs = config.expiryBufferMs ?? 60_000;
  }

  hasAccessToken(): boolean {
    return Boolean(this.accessToken);
  }

  canRefresh(): boolean {
    return Boolean(this.refreshToken && this.clientId && this.tokenUrl);
  }

  isExpiringSoon(nowMs: number = Date.now()): boolean {
    if (this.expiresAtMs === null) return false;
    return nowMs + this.expiryBufferMs >= this.expiresAtMs;
  }

  getRedactedStatus() {
    return {
      hasAccessToken: this.hasAccessToken(),
      canRefresh: this.canRefresh(),
      expiresAtIso: this.expiresAtMs ? new Date(this.expiresAtMs).toISOString() : null,
      tokenUrl: this.tokenUrl,
    };
  }

  /**
   * Returns a valid access token if present; triggers a safe refresh if
   * expiring soon or if missing while refresh credentials are configured.
   * Never logs or exposes raw token strings.
   */
  async getValidAccessToken(): Promise<string | null> {
    if (this.accessToken && !this.isExpiringSoon()) {
      return this.accessToken;
    }

    if (this.canRefresh()) {
      const outcome = await this.refreshAccessToken();
      if (outcome.ok && this.accessToken) {
        return this.accessToken;
      }
      return null;
    }

    return this.accessToken ?? null;
  }

  async refreshAccessToken(): Promise<TokenRefreshOutcome> {
    if (!this.canRefresh()) {
      return {
        ok: false,
        refreshed: false,
        reason: 'Refresh credentials (SWIGGY_MCP_REFRESH_TOKEN and SWIGGY_MCP_CLIENT_ID) are not configured.',
      };
    }

    if (this.inFlightRefresh) {
      return this.inFlightRefresh;
    }

    this.inFlightRefresh = this.performRefresh().finally(() => {
      this.inFlightRefresh = null;
    });

    return this.inFlightRefresh;
  }

  private async performRefresh(): Promise<TokenRefreshOutcome> {
    try {
      const form = new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: this.refreshToken!,
        client_id: this.clientId!,
      });

      const response = await this.fetchFn(this.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: form.toString(),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        return {
          ok: false,
          refreshed: false,
          reason: `OAuth token endpoint returned HTTP ${response.status}. Full OAuth 2.1 re-authorization required.`,
        };
      }

      const payload = (await response.json()) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
      };

      if (!payload.access_token || typeof payload.access_token !== 'string') {
        return {
          ok: false,
          refreshed: false,
          reason: 'OAuth token response omitted access_token.',
        };
      }

      this.accessToken = payload.access_token.trim();
      if (payload.refresh_token && typeof payload.refresh_token === 'string') {
        this.refreshToken = payload.refresh_token.trim();
      }
      if (typeof payload.expires_in === 'number' && payload.expires_in > 0) {
        this.expiresAtMs = Date.now() + payload.expires_in * 1000;
      } else {
        this.expiresAtMs = null;
      }

      return {
        ok: true,
        refreshed: true,
        expiresAtIso: this.expiresAtMs ? new Date(this.expiresAtMs).toISOString() : undefined,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown refresh error';
      return {
        ok: false,
        refreshed: false,
        reason: `OAuth token refresh failed: ${message}`,
      };
    }
  }
}
