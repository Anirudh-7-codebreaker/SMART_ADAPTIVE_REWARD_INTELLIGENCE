export type SwiggyMcpMode = 'mock' | 'staging' | 'live';

export type McpDataSource =
  | 'LOCAL_MOCK_ADAPTER'
  | 'STAGING_SWIGGY_MCP'
  | 'LIVE_SWIGGY_MCP';

export const SUPPORTED_FOOD_MCP_TOOLS = [
  'get_addresses',
  'get_food_orders',
  'search_restaurants',
  'fetch_food_coupons',
  'apply_food_coupon',
] as const;

export type SupportedFoodMcpTool = (typeof SUPPORTED_FOOD_MCP_TOOLS)[number];

export type McpErrorCode =
  | 'MISSING_TOKEN'
  | 'INVALID_CONFIG'
  | 'UNAUTHENTICATED_401'
  | 'RATE_LIMITED_429'
  | 'TOKEN_REFRESH_FAILED'
  | 'CONFIRMATION_REQUIRED'
  | 'INVALID_ARGUMENTS'
  | 'TOOL_NOT_ALLOWED'
  | 'TIMEOUT'
  | 'UPSTREAM_ERROR';

export interface McpErrorInfo {
  code: McpErrorCode;
  message: string;
  httpStatus?: number;
  retryAfterSeconds?: number;
  requiresReauth?: boolean;
}

export interface McpToolResult<T> {
  ok: boolean;
  toolName: SupportedFoodMcpTool | 'tools/list';
  adapterMode: SwiggyMcpMode;
  dataSource: McpDataSource;
  disclaimer: string;
  timestamp: string;
  data: T | null;
  rawContent?: unknown;
  error?: McpErrorInfo;
}

export interface DiscoveredTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  isSupportedInitialTool: boolean;
  requiresUserConfirmation: boolean;
}

export interface ToolCatalogueResult {
  endpoint: string;
  discoveredVia: 'mcp_tools_list' | 'mock_tools_list';
  tools: DiscoveredTool[];
}

// --- 1. get_addresses ---
export interface GetAddressesParams {
  page?: number;
  pageSize?: number;
  explicitAddressId?: string;
  selectedAddressId?: string;
}

export interface SwiggyAddress {
  id: string;
  addressLine: string;
  addressCategory: string;
  landmark?: string;
}

export interface AddressListResult {
  addresses: SwiggyAddress[];
  resolution: {
    defaultAddressId: string | null;
    resolutionSource: string;
  };
  page: number;
  pageSize: number;
}

// --- 2. get_food_orders ---
export interface GetFoodOrdersParams {
  limit?: number;
  status?: string;
}

export interface SwiggyFoodOrder {
  orderId: string;
  restaurantName: string;
  status: string;
  totalAmountInr: number | null;
  discountAppliedInr: number | null;
  cuisine?: string;
  itemsSummary: string[];
  orderedAt: string;
  trackUrl?: string;
}

export interface FoodOrderListResult {
  orders: SwiggyFoodOrder[];
  totalReturned: number;
  note?: string;
}

// --- 3. search_restaurants ---
export interface SearchRestaurantsParams {
  addressId?: string;
  latitude?: number;
  longitude?: number;
  query?: string;
}

export interface SwiggyRestaurant {
  restaurantId: string;
  name: string;
  cuisines: string[];
  rating: number | null;
  deliveryTimeMinutes: number | null;
  availabilityStatus: 'OPEN' | 'CLOSED' | 'UNKNOWN';
  costForTwoInr?: number | null;
}

export interface RestaurantSearchResult {
  query?: string;
  addressId?: string;
  restaurants: SwiggyRestaurant[];
}

// --- 4. fetch_food_coupons (kept strictly separate from simulated incentives) ---
export interface FetchFoodCouponsParams {
  cartId?: string;
  restaurantId?: string;
}

export interface SwiggyCoupon {
  code: string;
  title: string;
  description: string;
  minOrderValueInr: number | null;
  maxDiscountInr: number | null;
  paymentConstraints?: string[];
  expiryLabel?: string;
  eligible: boolean;
  /** Strictly distinguishes real Swiggy coupon inventory from local fixtures */
  origin: 'VERIFIED_SWIGGY_COUPON' | 'MOCK_COUPON_FIXTURE';
}

export interface CouponListResult {
  coupons: SwiggyCoupon[];
  /** Always kept empty/separate here — simulated incentives belong outside MCP coupon reads */
  note: string;
}

// --- 5. apply_food_coupon (write action: requires explicit user confirmation) ---
export interface ApplyFoodCouponParams {
  code: string;
  /** Must be explicitly true to execute coupon application */
  userConfirmed: boolean;
}

export interface ApplyCouponResult {
  applied: boolean;
  code: string;
  discountAmountInr: number | null;
  billSubtotalInr: number | null;
  deliveryFeeInr: number | null;
  taxesInr: number | null;
  finalPayableInr: number | null;
  message: string;
}

/**
 * Shared internal contract exposed identically by both:
 * - SwiggyFoodMCPAdapter (real Streamable HTTP MCP client)
 * - MockSwiggyFoodMCPAdapter (local labelled fixture adapter)
 */
export interface SwiggyFoodMCPAdapterInterface {
  readonly mode: SwiggyMcpMode;
  readonly dataSource: McpDataSource;
  readonly endpoint: string;

  listTools(): Promise<McpToolResult<ToolCatalogueResult>>;
  getAddresses(params?: GetAddressesParams): Promise<McpToolResult<AddressListResult>>;
  getFoodOrders(params?: GetFoodOrdersParams): Promise<McpToolResult<FoodOrderListResult>>;
  searchRestaurants(params?: SearchRestaurantsParams): Promise<McpToolResult<RestaurantSearchResult>>;
  fetchFoodCoupons(params?: FetchFoodCouponsParams): Promise<McpToolResult<CouponListResult>>;
  applyFoodCoupon(params: ApplyFoodCouponParams): Promise<McpToolResult<ApplyCouponResult>>;
  close(): Promise<void>;
}
