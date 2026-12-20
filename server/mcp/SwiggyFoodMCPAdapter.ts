import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { OAuthTokenManager } from './oauthTokenManager.ts';
import { SUPPORTED_FOOD_MCP_TOOLS } from './types.ts';
import type {
  AddressListResult,
  ApplyCouponResult,
  ApplyFoodCouponParams,
  CouponListResult,
  DiscoveredTool,
  FetchFoodCouponsParams,
  FoodOrderListResult,
  GetAddressesParams,
  GetFoodOrdersParams,
  McpDataSource,
  McpErrorCode,
  McpToolResult,
  RestaurantSearchResult,
  SearchRestaurantsParams,
  SupportedFoodMcpTool,
  SwiggyCoupon,
  SwiggyFoodMCPAdapterInterface,
  ToolCatalogueResult,
} from './types.ts';

export interface SwiggyFoodMcpConfig {
  mode: 'staging' | 'live';
  /** Staging URL (allowlisted via builders@swiggy.in) or production https://mcp.swiggy.com/food */
  endpoint: string;
  /** Backend-only OAuth 2.1 token manager */
  tokenManager: OAuthTokenManager;
  /** Request timeout in milliseconds */
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 12_000;
const MAX_429_RETRIES = 2;

function parseMcpToolPayload(rawResult: unknown): Record<string, unknown> | unknown[] | null {
  if (!rawResult || typeof rawResult !== 'object') return null;
  const result = rawResult as {
    structuredContent?: unknown;
    content?: Array<{ type?: string; text?: string }>;
  };

  if (result.structuredContent && typeof result.structuredContent === 'object') {
    return result.structuredContent as Record<string, unknown>;
  }

  const textBlocks = (result.content ?? [])
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text!.trim())
    .filter(Boolean);

  for (const text of textBlocks) {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, unknown> | unknown[];
      }
    } catch {
      // Non-JSON text block; keep scanning
    }
  }
  return null;
}

function classifyHttpOrSdkError(err: unknown): {
  code: McpErrorCode;
  message: string;
  httpStatus?: number;
  retryAfterSeconds?: number;
  requiresReauth?: boolean;
} {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg === 'MISSING_TOKEN') {
    return {
      code: 'MISSING_TOKEN',
      message:
        'No valid OAuth access token is available on the backend. Authenticated request aborted safely.',
      httpStatus: 401,
      requiresReauth: true,
    };
  }
  if (msg === 'INVALID_CONFIG') {
    return {
      code: 'INVALID_CONFIG',
      message: 'Swiggy MCP endpoint URL is missing or invalid. Authenticated request aborted safely.',
      httpStatus: 500,
    };
  }

  const statusMatch = /\b(401|403|429|5\d{2})\b/.exec(msg);
  const status = statusMatch ? Number(statusMatch[1]) : undefined;

  if (msg.includes('AbortError') || msg.toLowerCase().includes('timeout')) {
    return { code: 'TIMEOUT', message: `Swiggy Food MCP request timed out: ${msg}` };
  }
  if (status === 401 || msg.toLowerCase().includes('unauthorized')) {
    return {
      code: 'UNAUTHENTICATED_401',
      message:
        'Swiggy Food MCP rejected authentication (401). Re-run OAuth 2.1 + PKCE authorization.',
      httpStatus: 401,
      requiresReauth: true,
    };
  }
  if (status === 429 || msg.toLowerCase().includes('rate limit')) {
    return {
      code: 'RATE_LIMITED_429',
      message: 'Swiggy Food MCP rate limit reached (429). Retry after backoff window.',
      httpStatus: 429,
      retryAfterSeconds: 5,
    };
  }
  return {
    code: 'UPSTREAM_ERROR',
    message: `Swiggy Food MCP call failed: ${msg}`,
    httpStatus: status,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Production & staging backend adapter for Swiggy Food MCP using
 * @modelcontextprotocol/sdk over Streamable HTTP transport.
 *
 * - Never sends authenticated requests with an empty token.
 * - Supports automatic OAuth 2.1 refresh_token retry once on 401.
 * - Tokens live strictly inside server memory and are never logged or returned.
 */
export class SwiggyFoodMCPAdapter implements SwiggyFoodMCPAdapterInterface {
  readonly mode: 'staging' | 'live';
  readonly dataSource: McpDataSource;
  readonly endpoint: string;

  private readonly tokenManager: OAuthTokenManager;
  private readonly timeoutMs: number;
  private client: Client | null = null;
  private connectedToken: string | null = null;

  constructor(config: SwiggyFoodMcpConfig) {
    this.mode = config.mode;
    this.dataSource =
      config.mode === 'staging' ? 'STAGING_SWIGGY_MCP' : 'LIVE_SWIGGY_MCP';
    this.endpoint = config.endpoint.trim();
    this.tokenManager = config.tokenManager;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  private wrapError<T>(
    toolName: McpToolResult<T>['toolName'],
    code: McpErrorCode,
    message: string,
    extra?: { httpStatus?: number; retryAfterSeconds?: number; requiresReauth?: boolean }
  ): McpToolResult<T> {
    return {
      ok: false,
      toolName,
      adapterMode: this.mode,
      dataSource: this.dataSource,
      disclaimer:
        this.mode === 'staging'
          ? 'STAGING Swiggy Food MCP adapter — requires allowlisted staging URL and OAuth 2.1 token.'
          : 'LIVE Swiggy Food MCP adapter — requires valid OAuth 2.1 token and production access.',
      timestamp: new Date().toISOString(),
      data: null,
      error: { code, message, ...extra },
    };
  }

  private wrapSuccess<T>(
    toolName: McpToolResult<T>['toolName'],
    data: T,
    rawContent?: unknown
  ): McpToolResult<T> {
    return {
      ok: true,
      toolName,
      adapterMode: this.mode,
      dataSource: this.dataSource,
      disclaimer:
        this.mode === 'staging'
          ? 'Response retrieved from Swiggy Food MCP staging endpoint.'
          : 'Response retrieved directly from Swiggy Food MCP production endpoint.',
      timestamp: new Date().toISOString(),
      data,
      rawContent,
    };
  }

  private async ensureConnected(forceReconnect = false): Promise<Client> {
    if (!this.endpoint || !this.endpoint.startsWith('https://')) {
      throw new Error('INVALID_CONFIG');
    }

    const token = await this.tokenManager.getValidAccessToken();
    if (!token) {
      throw new Error('MISSING_TOKEN');
    }

    if (this.client && !forceReconnect && this.connectedToken === token) {
      return this.client;
    }

    if (this.client) {
      await this.close();
    }

    const transport = new StreamableHTTPClientTransport(new URL(this.endpoint), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: AbortSignal.timeout(this.timeoutMs),
      },
    });

    const client = new Client(
      { name: 'swiggy-foodfolio-ari-backend', version: '1.0.0' },
      { capabilities: {} }
    );

    await client.connect(transport);
    this.client = client;
    this.connectedToken = token;
    return client;
  }

  private async withResilience<T>(fn: (client: Client) => Promise<T>): Promise<T> {
    let attemptedRefresh = false;

    for (let attempt = 0; attempt <= MAX_429_RETRIES; attempt++) {
      try {
        const client = await this.ensureConnected(attemptedRefresh);
        return await fn(client);
      } catch (err) {
        const info = classifyHttpOrSdkError(err);

        // On 401, attempt OAuth token refresh ONCE if configured, then retry
        if (info.code === 'UNAUTHENTICATED_401' && !attemptedRefresh && this.tokenManager.canRefresh()) {
          attemptedRefresh = true;
          const refreshed = await this.tokenManager.refreshAccessToken();
          if (refreshed.ok) {
            continue;
          }
          throw new Error(refreshed.reason ?? 'TOKEN_REFRESH_FAILED');
        }

        if (info.code === 'RATE_LIMITED_429' && attempt < MAX_429_RETRIES) {
          await sleep((info.retryAfterSeconds ?? 2) * 1000 * (attempt + 1));
          continue;
        }
        throw err;
      }
    }
    throw new Error('Exhausted retries contacting Swiggy Food MCP.');
  }

  private async preflightGuard<T>(
    toolName: McpToolResult<T>['toolName']
  ): Promise<McpToolResult<T> | null> {
    if (!this.endpoint || !this.endpoint.startsWith('https://')) {
      return this.wrapError(
        toolName,
        'INVALID_CONFIG',
        this.mode === 'staging'
          ? 'SWIGGY_MCP_STAGING_URL is missing or invalid. Request staging URL via builders@swiggy.in.'
          : 'SWIGGY_MCP_URL is missing or invalid.',
        { httpStatus: 500 }
      );
    }

    if (!this.tokenManager.hasAccessToken() && !this.tokenManager.canRefresh()) {
      return this.wrapError(
        toolName,
        'MISSING_TOKEN',
        `SWIGGY_MCP_ACCESS_TOKEN is empty for ${this.mode} mode. Authenticated request was NOT attempted.`,
        { httpStatus: 401, requiresReauth: true }
      );
    }

    return null;
  }

  async listTools(): Promise<McpToolResult<ToolCatalogueResult>> {
    const blocked = await this.preflightGuard<ToolCatalogueResult>('tools/list');
    if (blocked) return blocked;

    try {
      const response = await this.withResilience((client) => client.listTools());
      const supportedSet = new Set<string>(SUPPORTED_FOOD_MCP_TOOLS);
      const tools: DiscoveredTool[] = (response.tools ?? []).map((t) => ({
        name: t.name,
        description: t.description ?? '',
        inputSchema: (t.inputSchema as Record<string, unknown>) ?? { type: 'object' },
        isSupportedInitialTool: supportedSet.has(t.name),
        requiresUserConfirmation:
          t.name === 'apply_food_coupon' || t.name === 'place_food_order',
      }));

      return this.wrapSuccess('tools/list', {
        endpoint: this.endpoint,
        discoveredVia: 'mcp_tools_list',
        tools,
      });
    } catch (err) {
      const info = classifyHttpOrSdkError(err);
      return this.wrapError('tools/list', info.code, info.message, info);
    }
  }

  private async invokeTool(
    toolName: SupportedFoodMcpTool,
    args: Record<string, unknown>
  ): Promise<
    | { ok: true; payload: Record<string, unknown> | unknown[] | null; raw: unknown }
    | { ok: false; result: McpToolResult<never> }
  > {
    const blocked = await this.preflightGuard<never>(toolName);
    if (blocked) return { ok: false, result: blocked };

    try {
      const raw = await this.withResilience((client) =>
        client.callTool({ name: toolName, arguments: args })
      );
      if (Boolean((raw as { isError?: boolean })?.isError)) {
        return {
          ok: false,
          result: this.wrapError(
            toolName,
            'UPSTREAM_ERROR',
            `Swiggy Food MCP returned an error response for ${toolName}.`
          ),
        };
      }
      return { ok: true, payload: parseMcpToolPayload(raw), raw };
    } catch (err) {
      const info = classifyHttpOrSdkError(err);
      return {
        ok: false,
        result: this.wrapError(toolName, info.code, info.message, info),
      };
    }
  }

  async getAddresses(params: GetAddressesParams = {}): Promise<McpToolResult<AddressListResult>> {
    const args: Record<string, unknown> = {};
    if (params.page !== undefined) args.page = params.page;
    if (params.pageSize !== undefined) args.pageSize = Math.min(10, Math.max(1, params.pageSize));
    if (params.explicitAddressId) args.explicitAddressId = params.explicitAddressId;
    if (params.selectedAddressId) args.selectedAddressId = params.selectedAddressId;

    const call = await this.invokeTool('get_addresses', args);
    if (!call.ok) return call.result;

    const obj = (call.payload && !Array.isArray(call.payload) ? call.payload : {}) as Record<
      string,
      unknown
    >;
    const rawAddresses = Array.isArray(obj.addresses) ? obj.addresses : [];
    const resolutionObj = (obj.resolution as Record<string, unknown> | undefined) ?? {};

    return this.wrapSuccess(
      'get_addresses',
      {
        addresses: rawAddresses.map((item) => {
          const a = (item ?? {}) as Record<string, unknown>;
          return {
            id: String(a.id ?? a.addressId ?? ''),
            addressLine: String(a.addressLine ?? a.address ?? ''),
            addressCategory: String(a.addressCategory ?? a.category ?? 'OTHER'),
            landmark: typeof a.landmark === 'string' ? a.landmark : undefined,
          };
        }),
        resolution: {
          defaultAddressId:
            typeof resolutionObj.defaultAddressId === 'string'
              ? resolutionObj.defaultAddressId
              : null,
          resolutionSource: String(resolutionObj.resolutionSource ?? 'swiggy_mcp'),
        },
        page: params.page ?? 1,
        pageSize: params.pageSize ?? 10,
      },
      call.raw
    );
  }

  async getFoodOrders(params: GetFoodOrdersParams = {}): Promise<McpToolResult<FoodOrderListResult>> {
    const args: Record<string, unknown> = {};
    if (params.limit !== undefined) args.limit = Math.min(15, Math.max(1, params.limit));
    if (params.status) args.status = params.status;

    const call = await this.invokeTool('get_food_orders', args);
    if (!call.ok) return call.result;

    const rawOrders = Array.isArray(call.payload)
      ? call.payload
      : Array.isArray((call.payload as Record<string, unknown> | null)?.orders)
        ? ((call.payload as Record<string, unknown>).orders as unknown[])
        : [];

    const orders = rawOrders.map((item) => {
      const o = (item ?? {}) as Record<string, unknown>;
      return {
        orderId: String(o.orderId ?? o.id ?? ''),
        restaurantName: String(o.restaurantName ?? o.restaurant ?? 'Unknown'),
        status: String(o.status ?? 'UNKNOWN'),
        totalAmountInr:
          typeof o.totalAmount === 'number'
            ? o.totalAmount
            : typeof o.total === 'number'
              ? o.total
              : null,
        discountAppliedInr: typeof o.discount === 'number' ? o.discount : null,
        cuisine: typeof o.cuisine === 'string' ? o.cuisine : undefined,
        itemsSummary: Array.isArray(o.items) ? o.items.map(String) : [],
        orderedAt: String(o.orderedAt ?? o.createdAt ?? ''),
        trackUrl: typeof o.trackUrl === 'string' ? o.trackUrl : undefined,
      };
    });

    return this.wrapSuccess(
      'get_food_orders',
      { orders, totalReturned: orders.length },
      call.raw
    );
  }

  async searchRestaurants(
    params: SearchRestaurantsParams = {}
  ): Promise<McpToolResult<RestaurantSearchResult>> {
    const hasLat = typeof params.latitude === 'number';
    const hasLng = typeof params.longitude === 'number';
    if (hasLat !== hasLng) {
      return this.wrapError(
        'search_restaurants',
        'INVALID_ARGUMENTS',
        'Both latitude and longitude must be supplied together when addressId is omitted.',
        { httpStatus: 400 }
      );
    }

    const args: Record<string, unknown> = {};
    if (params.addressId) args.addressId = params.addressId;
    if (hasLat && hasLng) {
      args.latitude = params.latitude;
      args.longitude = params.longitude;
    }
    if (params.query) args.query = params.query;

    const call = await this.invokeTool('search_restaurants', args);
    if (!call.ok) return call.result;

    const rawList = Array.isArray(call.payload)
      ? call.payload
      : Array.isArray((call.payload as Record<string, unknown> | null)?.restaurants)
        ? ((call.payload as Record<string, unknown>).restaurants as unknown[])
        : [];

    const restaurants = rawList.map((item) => {
      const r = (item ?? {}) as Record<string, unknown>;
      const status = String(r.availabilityStatus ?? 'UNKNOWN').toUpperCase();
      const availabilityStatus: 'OPEN' | 'CLOSED' | 'UNKNOWN' =
        status === 'OPEN' ? 'OPEN' : status === 'CLOSED' ? 'CLOSED' : 'UNKNOWN';
      return {
        restaurantId: String(r.restaurantId ?? r.id ?? ''),
        name: String(r.name ?? ''),
        cuisines: Array.isArray(r.cuisines) ? r.cuisines.map(String) : [],
        rating: typeof r.rating === 'number' ? r.rating : null,
        deliveryTimeMinutes: typeof r.deliveryTime === 'number' ? r.deliveryTime : null,
        availabilityStatus,
        costForTwoInr: typeof r.costForTwo === 'number' ? r.costForTwo : null,
      };
    });

    return this.wrapSuccess(
      'search_restaurants',
      { query: params.query, addressId: params.addressId, restaurants },
      call.raw
    );
  }

  async fetchFoodCoupons(
    _params: FetchFoodCouponsParams = {}
  ): Promise<McpToolResult<CouponListResult>> {
    const call = await this.invokeTool('fetch_food_coupons', {});
    if (!call.ok) return call.result;

    const rawCoupons = Array.isArray(call.payload)
      ? call.payload
      : Array.isArray((call.payload as Record<string, unknown> | null)?.coupons)
        ? ((call.payload as Record<string, unknown>).coupons as unknown[])
        : [];

    const coupons: SwiggyCoupon[] = rawCoupons.map((item) => {
      const c = (item ?? {}) as Record<string, unknown>;
      return {
        code: String(c.code ?? c.couponCode ?? ''),
        title: String(c.title ?? c.header ?? ''),
        description: String(c.description ?? ''),
        minOrderValueInr: typeof c.minOrderValue === 'number' ? c.minOrderValue : null,
        maxDiscountInr: typeof c.maxDiscount === 'number' ? c.maxDiscount : null,
        paymentConstraints: Array.isArray(c.paymentConstraints)
          ? c.paymentConstraints.map(String)
          : undefined,
        expiryLabel: typeof c.expiry === 'string' ? c.expiry : undefined,
        eligible: c.eligible !== false,
        origin: 'VERIFIED_SWIGGY_COUPON',
      };
    });

    return this.wrapSuccess(
      'fetch_food_coupons',
      {
        coupons,
        note: `Verified Swiggy Food MCP coupons returned from ${this.mode} endpoint.`,
      },
      call.raw
    );
  }

  async applyFoodCoupon(
    params: ApplyFoodCouponParams
  ): Promise<McpToolResult<ApplyCouponResult>> {
    if (!params.code || !params.code.trim()) {
      return this.wrapError(
        'apply_food_coupon',
        'INVALID_ARGUMENTS',
        'Parameter `code` is required to apply a coupon.',
        { httpStatus: 400 }
      );
    }

    if (params.userConfirmed !== true) {
      return this.wrapError(
        'apply_food_coupon',
        'CONFIRMATION_REQUIRED',
        'Refused to call apply_food_coupon without explicit user confirmation (`userConfirmed: true`).',
        { httpStatus: 403 }
      );
    }

    const call = await this.invokeTool('apply_food_coupon', { code: params.code.trim() });
    if (!call.ok) return call.result;

    const obj = (call.payload && !Array.isArray(call.payload) ? call.payload : {}) as Record<
      string,
      unknown
    >;

    return this.wrapSuccess(
      'apply_food_coupon',
      {
        applied: obj.applied !== false,
        code: params.code.trim(),
        discountAmountInr: typeof obj.discountAmount === 'number' ? obj.discountAmount : null,
        billSubtotalInr: typeof obj.subtotal === 'number' ? obj.subtotal : null,
        deliveryFeeInr: typeof obj.deliveryFee === 'number' ? obj.deliveryFee : null,
        taxesInr: typeof obj.taxes === 'number' ? obj.taxes : null,
        finalPayableInr: typeof obj.finalPayable === 'number' ? obj.finalPayable : null,
        message: String(obj.message ?? `Applied coupon ${params.code.trim()} via Swiggy Food MCP.`),
      },
      call.raw
    );
  }

  async close(): Promise<void> {
    if (this.client) {
      await this.client.close().catch(() => {});
      this.client = null;
    }
    this.connectedToken = null;
  }
}
