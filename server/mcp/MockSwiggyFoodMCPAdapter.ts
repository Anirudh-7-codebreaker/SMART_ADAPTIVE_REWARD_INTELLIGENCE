import { INITIAL_TOOL_LIST } from './toolSchemas.ts';
import type {
  AddressListResult,
  ApplyCouponResult,
  ApplyFoodCouponParams,
  CouponListResult,
  FetchFoodCouponsParams,
  FoodOrderListResult,
  GetAddressesParams,
  GetFoodOrdersParams,
  McpErrorCode,
  McpToolResult,
  RestaurantSearchResult,
  SearchRestaurantsParams,
  SwiggyAddress,
  SwiggyCoupon,
  SwiggyFoodMCPAdapterInterface,
  SwiggyFoodOrder,
  SwiggyRestaurant,
  ToolCatalogueResult,
} from './types.ts';

export interface MockProfileFixture {
  addresses: SwiggyAddress[];
  defaultAddressId: string | null;
  orders: SwiggyFoodOrder[];
  coupons: SwiggyCoupon[];
  mockCartSubtotalInr: number;
}

const MOCK_RESTAURANTS: SwiggyRestaurant[] = [
  {
    restaurantId: 'mock-rest-101',
    name: 'Nizam Kitchen Express (Mock)',
    cuisines: ['Hyderabadi', 'Biryani', 'Mughlai'],
    rating: 4.4,
    deliveryTimeMinutes: 28,
    availabilityStatus: 'OPEN',
    costForTwoInr: 500,
  },
  {
    restaurantId: 'mock-rest-102',
    name: 'Tandoor Craft Bowls (Mock)',
    cuisines: ['North Indian', 'Healthy Bowls', 'Kebabs'],
    rating: 4.6,
    deliveryTimeMinutes: 24,
    availabilityStatus: 'OPEN',
    costForTwoInr: 650,
  },
  {
    restaurantId: 'mock-rest-103',
    name: 'Coastal Spice House (Mock)',
    cuisines: ['South Indian', 'Kerala', 'Seafood'],
    rating: 4.5,
    deliveryTimeMinutes: 34,
    availabilityStatus: 'OPEN',
    costForTwoInr: 800,
  },
  {
    restaurantId: 'mock-rest-104',
    name: 'Bombay Roll Station (Mock)',
    cuisines: ['Rolls', 'Street Food', 'Fast Food'],
    rating: 4.1,
    deliveryTimeMinutes: 22,
    availabilityStatus: 'CLOSED',
    costForTwoInr: 350,
  },
];

const MOCK_PROFILES: Record<string, MockProfileFixture> = {
  frequent_low_ticket: {
    addresses: [
      {
        id: 'mock-addr-hostel-c',
        addressLine: 'Hostel Block C, Koramangala 4th Block (Mock Address)',
        addressCategory: 'HOME',
        landmark: 'Near Campus East Gate',
      },
      {
        id: 'mock-addr-lab-2',
        addressLine: 'Innovation Lab Wing 2 (Mock Address)',
        addressCategory: 'WORK',
      },
    ],
    defaultAddressId: 'mock-addr-hostel-c',
    orders: [
      {
        orderId: 'mock-ord-1001',
        restaurantName: 'Nizam Kitchen Express (Mock)',
        status: 'DELIVERED',
        totalAmountInr: 239,
        discountAppliedInr: 0,
        cuisine: 'Biryani',
        itemsSummary: ['Chicken Biryani Meal with Raita'],
        orderedAt: '2026-12-17T20:15:00Z',
      },
      {
        orderId: 'mock-ord-1002',
        restaurantName: 'Tandoor Craft Bowls (Mock)',
        status: 'DELIVERED',
        totalAmountInr: 265,
        discountAppliedInr: 25,
        cuisine: 'North Indian',
        itemsSummary: ['Charred Paneer Tikka Bowl'],
        orderedAt: '2026-12-13T19:45:00Z',
      },
      {
        orderId: 'mock-ord-1003',
        restaurantName: 'Nizam Kitchen Express (Mock)',
        status: 'DELIVERED',
        totalAmountInr: 249,
        discountAppliedInr: 0,
        cuisine: 'Biryani',
        itemsSummary: ['Egg Dum Biryani Combo'],
        orderedAt: '2026-12-09T21:10:00Z',
      },
    ],
    coupons: [
      {
        code: 'MOCK_SAVE40',
        title: 'Flat ₹40 off above ₹349 (Mock Fixture)',
        description: 'Sample fixture coupon mimicking Swiggy fetch_food_coupons response shape.',
        minOrderValueInr: 349,
        maxDiscountInr: 40,
        paymentConstraints: ['UPI', 'CARD'],
        expiryLabel: 'Simulated fixture — not a redeemable Swiggy code',
        eligible: true,
        origin: 'MOCK_COUPON_FIXTURE',
      },
      {
        code: 'MOCK_FREEDEL',
        title: 'Free delivery above ₹199 (Mock Fixture)',
        description: 'Sample delivery-fee waiver fixture for testing eligibility checks.',
        minOrderValueInr: 199,
        maxDiscountInr: 35,
        paymentConstraints: ['UPI', 'CARD', 'COD'],
        expiryLabel: 'Simulated fixture — not a redeemable Swiggy code',
        eligible: true,
        origin: 'MOCK_COUPON_FIXTURE',
      },
    ],
    mockCartSubtotalInr: 380,
  },
  frequent_high_ticket: {
    addresses: [
      {
        id: 'mock-addr-studio',
        addressLine: 'M.Des Studio, South Campus (Mock Address)',
        addressCategory: 'WORK',
      },
    ],
    defaultAddressId: 'mock-addr-studio',
    orders: [
      {
        orderId: 'mock-ord-2001',
        restaurantName: 'Tandoor Craft Bowls (Mock)',
        status: 'DELIVERED',
        totalAmountInr: 760,
        discountAppliedInr: 0,
        cuisine: 'North Indian',
        itemsSummary: ['2x Paneer Grain Bowls', 'Smoked Corn Sides'],
        orderedAt: '2026-12-18T20:05:00Z',
      },
      {
        orderId: 'mock-ord-2002',
        restaurantName: 'Coastal Spice House (Mock)',
        status: 'DELIVERED',
        totalAmountInr: 590,
        discountAppliedInr: 0,
        cuisine: 'South Indian',
        itemsSummary: ['Malabar Parotta & Roast Platter'],
        orderedAt: '2026-12-14T13:30:00Z',
      },
    ],
    coupons: [
      {
        code: 'MOCK_HIGHVAL100',
        title: '₹100 off above ₹799 (Mock Fixture)',
        description: 'High-threshold fixture coupon for validation testing.',
        minOrderValueInr: 799,
        maxDiscountInr: 100,
        paymentConstraints: ['CARD'],
        expiryLabel: 'Simulated fixture — not a redeemable Swiggy code',
        eligible: false,
        origin: 'MOCK_COUPON_FIXTURE',
      },
    ],
    mockCartSubtotalInr: 620,
  },
  empty_history_edge: {
    addresses: [],
    defaultAddressId: null,
    orders: [],
    coupons: [],
    mockCartSubtotalInr: 0,
  },
};

export interface MockAdapterOptions {
  profileKey?: string;
  simulateErrorCode?: 'UNAUTHENTICATED_401' | 'RATE_LIMITED_429';
}

/**
 * Local mock implementation of SwiggyFoodMCPAdapterInterface.
 * Clearly labels every response with `LOCAL_MOCK_ADAPTER` so callers can never
 * mistake fixture data for live Swiggy Food MCP responses.
 */
export class MockSwiggyFoodMCPAdapter implements SwiggyFoodMCPAdapterInterface {
  readonly mode = 'mock' as const;
  readonly dataSource = 'LOCAL_MOCK_ADAPTER' as const;
  readonly endpoint = 'mock://local-swiggy-food-mcp';

  private readonly profileKey: string;
  private readonly simulateErrorCode?: 'UNAUTHENTICATED_401' | 'RATE_LIMITED_429';

  constructor(options: MockAdapterOptions = {}) {
    this.profileKey = options.profileKey ?? 'frequent_low_ticket';
    this.simulateErrorCode = options.simulateErrorCode;
  }

  private getFixture(): MockProfileFixture {
    return MOCK_PROFILES[this.profileKey] ?? MOCK_PROFILES.frequent_low_ticket;
  }

  private wrapSuccess<T>(
    toolName: McpToolResult<T>['toolName'],
    data: T
  ): McpToolResult<T> {
    return {
      ok: true,
      toolName,
      adapterMode: this.mode,
      dataSource: this.dataSource,
      disclaimer:
        'LOCAL MOCK DATA — Not returned by Swiggy servers. Connect Swiggy Builders Club OAuth 2.1 credentials to switch to real mode.',
      timestamp: new Date().toISOString(),
      data,
    };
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
      disclaimer: 'LOCAL MOCK ADAPTER response.',
      timestamp: new Date().toISOString(),
      data: null,
      error: { code, message, ...extra },
    };
  }

  private checkSimulatedError<T>(
    toolName: McpToolResult<T>['toolName']
  ): McpToolResult<T> | null {
    if (this.simulateErrorCode === 'UNAUTHENTICATED_401') {
      return this.wrapError(
        toolName,
        'UNAUTHENTICATED_401',
        'Simulated 401: OAuth access token expired or missing. Re-authorization required.',
        { httpStatus: 401, requiresReauth: true }
      );
    }
    if (this.simulateErrorCode === 'RATE_LIMITED_429') {
      return this.wrapError(
        toolName,
        'RATE_LIMITED_429',
        'Simulated 429: Swiggy MCP rate limit reached. Retry after backoff window.',
        { httpStatus: 429, retryAfterSeconds: 30 }
      );
    }
    return null;
  }

  async listTools(): Promise<McpToolResult<ToolCatalogueResult>> {
    const simErr = this.checkSimulatedError<ToolCatalogueResult>('tools/list');
    if (simErr) return simErr;

    return this.wrapSuccess('tools/list', {
      endpoint: this.endpoint,
      discoveredVia: 'mock_tools_list',
      tools: INITIAL_TOOL_LIST,
    });
  }

  async getAddresses(params: GetAddressesParams = {}): Promise<McpToolResult<AddressListResult>> {
    const simErr = this.checkSimulatedError<AddressListResult>('get_addresses');
    if (simErr) return simErr;

    const fixture = this.getFixture();
    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.min(10, Math.max(1, params.pageSize ?? 10));
    const start = (page - 1) * pageSize;
    const sliced = fixture.addresses.slice(start, start + pageSize);

    const requested = params.explicitAddressId ?? params.selectedAddressId;
    const resolvedId =
      requested && fixture.addresses.some((a) => a.id === requested)
        ? requested
        : fixture.defaultAddressId;

    return this.wrapSuccess('get_addresses', {
      addresses: sliced,
      resolution: {
        defaultAddressId: resolvedId,
        resolutionSource: requested ? 'explicit_or_selected_match' : 'mock_default_address',
      },
      page,
      pageSize,
    });
  }

  async getFoodOrders(params: GetFoodOrdersParams = {}): Promise<McpToolResult<FoodOrderListResult>> {
    const simErr = this.checkSimulatedError<FoodOrderListResult>('get_food_orders');
    if (simErr) return simErr;

    const fixture = this.getFixture();
    const limit = Math.min(15, Math.max(1, params.limit ?? 15));
    let filtered = fixture.orders;
    if (params.status) {
      const target = params.status.toUpperCase();
      filtered = filtered.filter((o) => o.status.toUpperCase() === target);
    }
    const sliced = filtered.slice(0, limit);

    return this.wrapSuccess('get_food_orders', {
      orders: sliced,
      totalReturned: sliced.length,
      note:
        sliced.length === 0
          ? 'No mock orders available for this profile.'
          : 'Simulated order history fixture scoped strictly to Food vertical.',
    });
  }

  async searchRestaurants(
    params: SearchRestaurantsParams = {}
  ): Promise<McpToolResult<RestaurantSearchResult>> {
    const simErr = this.checkSimulatedError<RestaurantSearchResult>('search_restaurants');
    if (simErr) return simErr;

    // Mirror real validation: latitude/longitude must be passed together if provided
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

    const q = params.query?.trim().toLowerCase();
    const matches = q
      ? MOCK_RESTAURANTS.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.cuisines.some((c) => c.toLowerCase().includes(q))
        )
      : MOCK_RESTAURANTS;

    return this.wrapSuccess('search_restaurants', {
      query: params.query,
      addressId: params.addressId,
      restaurants: matches,
    });
  }

  async fetchFoodCoupons(
    _params: FetchFoodCouponsParams = {}
  ): Promise<McpToolResult<CouponListResult>> {
    const simErr = this.checkSimulatedError<CouponListResult>('fetch_food_coupons');
    if (simErr) return simErr;

    const fixture = this.getFixture();
    return this.wrapSuccess('fetch_food_coupons', {
      coupons: fixture.coupons,
      note: 'MOCK_COUPON_FIXTURE items only. Kept strictly separate from simulated custom incentives.',
    });
  }

  async applyFoodCoupon(
    params: ApplyFoodCouponParams
  ): Promise<McpToolResult<ApplyCouponResult>> {
    const simErr = this.checkSimulatedError<ApplyCouponResult>('apply_food_coupon');
    if (simErr) return simErr;

    if (!params.code || typeof params.code !== 'string' || !params.code.trim()) {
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
        'Applying a coupon requires explicit user confirmation (`userConfirmed: true`).',
        { httpStatus: 403 }
      );
    }

    const fixture = this.getFixture();
    const match = fixture.coupons.find(
      (c) => c.code.toUpperCase() === params.code.trim().toUpperCase()
    );

    if (!match || !match.eligible) {
      return this.wrapSuccess('apply_food_coupon', {
        applied: false,
        code: params.code.trim(),
        discountAmountInr: null,
        billSubtotalInr: fixture.mockCartSubtotalInr,
        deliveryFeeInr: 35,
        taxesInr: Math.round(fixture.mockCartSubtotalInr * 0.05),
        finalPayableInr:
          fixture.mockCartSubtotalInr + 35 + Math.round(fixture.mockCartSubtotalInr * 0.05),
        message: match
          ? `Mock coupon ${match.code} is ineligible (minimum order ₹${match.minOrderValueInr ?? 0}).`
          : `Mock coupon ${params.code.trim()} was not found in local fixtures.`,
      });
    }

    const discount = match.maxDiscountInr ?? 0;
    const subtotal = fixture.mockCartSubtotalInr;
    const deliveryFee = match.code === 'MOCK_FREEDEL' ? 0 : 35;
    const taxes = Math.round(subtotal * 0.05);
    const finalPayable = Math.max(0, subtotal - discount + deliveryFee + taxes);

    return this.wrapSuccess('apply_food_coupon', {
      applied: true,
      code: match.code,
      discountAmountInr: discount,
      billSubtotalInr: subtotal,
      deliveryFeeInr: deliveryFee,
      taxesInr: taxes,
      finalPayableInr: finalPayable,
      message: `Mock simulation succeeded for ${match.code}. No real Swiggy cart was modified.`,
    });
  }

  async close(): Promise<void> {
    // No persistent transport to close in local mock adapter
  }
}
