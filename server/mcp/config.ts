import type { SwiggyMcpMode } from './types.ts';

export const OFFICIAL_PROD_FOOD_MCP_URL = 'https://mcp.swiggy.com/food';
export const OFFICIAL_TOKEN_URL = 'https://mcp.swiggy.com/auth/token';

export interface McpEnvironmentValidation {
  valid: boolean;
  mode: SwiggyMcpMode;
  endpoint: string;
  tokenUrl: string;
  hasAccessToken: boolean;
  hasRefreshToken: boolean;
  hasClientId: boolean;
  errors: string[];
  warnings: string[];
}

function isValidHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates Swiggy MCP environment variables safely at startup.
 * Never prints, logs, or returns raw OAuth access or refresh token strings.
 */
export function validateMcpEnvironment(
  env: Record<string, string | undefined> = process.env,
  modeOverride?: string
): McpEnvironmentValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  const rawMode = (modeOverride ?? env.SWIGGY_MCP_MODE ?? 'mock').trim().toLowerCase();
  let mode: SwiggyMcpMode = 'mock';

  if (rawMode === 'mock' || rawMode === 'staging' || rawMode === 'live') {
    mode = rawMode;
  } else {
    errors.push(
      `Invalid SWIGGY_MCP_MODE "${rawMode}". Expected "mock", "staging", or "live". Falling back safely to "mock".`
    );
    mode = 'mock';
  }

  const prodUrl = env.SWIGGY_MCP_URL?.trim() || OFFICIAL_PROD_FOOD_MCP_URL;
  const stagingUrl = env.SWIGGY_MCP_STAGING_URL?.trim() || '';
  const tokenUrl = env.SWIGGY_MCP_TOKEN_URL?.trim() || OFFICIAL_TOKEN_URL;
  const hasAccessToken = Boolean(env.SWIGGY_MCP_ACCESS_TOKEN?.trim());
  const hasRefreshToken = Boolean(env.SWIGGY_MCP_REFRESH_TOKEN?.trim());
  const hasClientId = Boolean(env.SWIGGY_MCP_CLIENT_ID?.trim());

  let endpoint = 'mock://local-swiggy-food-mcp';

  if (mode === 'mock') {
    endpoint = prodUrl;
    if (!isValidHttpsUrl(prodUrl)) {
      warnings.push(
        `SWIGGY_MCP_URL ("${prodUrl}") is not a valid https URL; not used in mock mode.`
      );
    }
    if (hasAccessToken) {
      warnings.push(
        'SWIGGY_MCP_ACCESS_TOKEN is set while SWIGGY_MCP_MODE=mock; it will not be sent.'
      );
    }
  } else if (mode === 'staging') {
    if (!stagingUrl) {
      errors.push(
        'SWIGGY_MCP_STAGING_URL is required when SWIGGY_MCP_MODE=staging. Request staging access/URL via Swiggy Builders Club (builders@swiggy.in).'
      );
    } else if (!isValidHttpsUrl(stagingUrl)) {
      errors.push('SWIGGY_MCP_STAGING_URL must be a valid https:// URL.');
    }
    endpoint = stagingUrl || '';
    if (!hasAccessToken && !hasRefreshToken) {
      errors.push(
        'SWIGGY_MCP_MODE=staging requires SWIGGY_MCP_ACCESS_TOKEN (or SWIGGY_MCP_REFRESH_TOKEN + SWIGGY_MCP_CLIENT_ID) to authenticate.'
      );
    }
    if (!isValidHttpsUrl(tokenUrl)) {
      errors.push('SWIGGY_MCP_TOKEN_URL must be a valid https:// URL.');
    }
  } else {
    // mode === 'live'
    endpoint = prodUrl;
    if (!isValidHttpsUrl(prodUrl)) {
      errors.push('SWIGGY_MCP_URL must be a valid https:// URL for live mode.');
    }
    if (!hasAccessToken && !hasRefreshToken) {
      errors.push(
        'SWIGGY_MCP_MODE=live requires SWIGGY_MCP_ACCESS_TOKEN (or SWIGGY_MCP_REFRESH_TOKEN + SWIGGY_MCP_CLIENT_ID) to authenticate.'
      );
    }
    if (!isValidHttpsUrl(tokenUrl)) {
      errors.push('SWIGGY_MCP_TOKEN_URL must be a valid https:// URL.');
    }
  }

  return {
    valid: errors.length === 0,
    mode,
    endpoint,
    tokenUrl,
    hasAccessToken,
    hasRefreshToken,
    hasClientId,
    errors,
    warnings,
  };
}

/**
 * Redacted configuration summary safe for API responses and startup logs.
 * Never includes access token or refresh token values.
 */
export function getMcpConfigSummary(env: Record<string, string | undefined> = process.env) {
  const validation = validateMcpEnvironment(env);

  return {
    configuredMode: validation.mode,
    valid: validation.valid,
    activeAdapter:
      validation.mode === 'mock'
        ? 'MockSwiggyFoodMCPAdapter'
        : validation.valid
          ? 'SwiggyFoodMCPAdapter'
          : 'BLOCKED_SAFE_FAIL',
    endpoint:
      validation.mode === 'mock'
        ? 'mock://local-swiggy-food-mcp'
        : validation.endpoint || '(unconfigured)',
    productionReferenceUrl: env.SWIGGY_MCP_URL?.trim() || OFFICIAL_PROD_FOOD_MCP_URL,
    tokenUrl: validation.tokenUrl,
    oauthProtocol: 'OAuth 2.1 + PKCE (S256)',
    oauthTokenConfigured: validation.hasAccessToken,
    oauthRefreshConfigured: validation.hasRefreshToken && validation.hasClientId,
    tokenExposurePolicy: 'BACKEND_ONLY_NEVER_LOGGED_OR_RETURNED',
    writeConfirmationRequired: ['apply_food_coupon', 'place_food_order'],
    errors: validation.errors,
    warnings: validation.warnings,
    statusMessage:
      validation.mode === 'mock'
        ? 'Mock adapter active. Zero authenticated Swiggy requests will be attempted.'
        : validation.valid
          ? `${validation.mode} adapter ready for authenticated Swiggy Food MCP calls.`
          : `${validation.mode} mode blocked safely due to missing/invalid configuration.`,
  };
}
