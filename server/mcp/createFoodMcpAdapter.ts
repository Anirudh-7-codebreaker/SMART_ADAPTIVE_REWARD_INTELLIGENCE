import {
  getMcpConfigSummary,
  OFFICIAL_PROD_FOOD_MCP_URL,
  OFFICIAL_TOKEN_URL,
  validateMcpEnvironment,
} from './config.ts';
import { MockSwiggyFoodMCPAdapter } from './MockSwiggyFoodMCPAdapter.ts';
import { OAuthTokenManager } from './oauthTokenManager.ts';
import { SwiggyFoodMCPAdapter } from './SwiggyFoodMCPAdapter.ts';
import type { SwiggyFoodMCPAdapterInterface, SwiggyMcpMode } from './types.ts';

export { getMcpConfigSummary, validateMcpEnvironment };

export interface CreateAdapterOptions {
  modeOverride?: SwiggyMcpMode;
  mockProfileKey?: string;
  simulateMockError?: 'UNAUTHENTICATED_401' | 'RATE_LIMITED_429';
  envOverride?: Record<string, string | undefined>;
}

/**
 * Factory routing cleanly across all 3 explicit modes:
 * - `mock`:    MockSwiggyFoodMCPAdapter (local fixtures, zero network/auth calls)
 * - `staging`: SwiggyFoodMCPAdapter (allowlisted staging URL + OAuth 2.1 refresh manager)
 * - `live`:    SwiggyFoodMCPAdapter (https://mcp.swiggy.com/food + OAuth 2.1 refresh manager)
 *
 * Never silently falls back from staging/live to mock or sends empty Bearer tokens.
 */
export function createFoodMcpAdapter(
  options: CreateAdapterOptions = {}
): SwiggyFoodMCPAdapterInterface {
  const env = options.envOverride ?? process.env;
  const validation = validateMcpEnvironment(env, options.modeOverride);

  if (validation.mode === 'mock') {
    return new MockSwiggyFoodMCPAdapter({
      profileKey: options.mockProfileKey,
      simulateErrorCode: options.simulateMockError,
    });
  }

  const tokenManager = new OAuthTokenManager({
    tokenUrl: validation.tokenUrl || OFFICIAL_TOKEN_URL,
    clientId: env.SWIGGY_MCP_CLIENT_ID,
    accessToken: env.SWIGGY_MCP_ACCESS_TOKEN,
    refreshToken: env.SWIGGY_MCP_REFRESH_TOKEN,
  });

  const endpoint =
    validation.mode === 'live'
      ? env.SWIGGY_MCP_URL?.trim() || OFFICIAL_PROD_FOOD_MCP_URL
      : env.SWIGGY_MCP_STAGING_URL?.trim() || '';

  return new SwiggyFoodMCPAdapter({
    mode: validation.mode,
    endpoint,
    tokenManager,
  });
}
