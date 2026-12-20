import type { DiscoveredTool, SupportedFoodMcpTool } from './types.ts';

/**
 * Canonical documentation-aligned parameter schemas for the 5 initial
 * Swiggy Food MCP tools (https://mcp.swiggy.com/builders/docs/reference/food/).
 *
 * NOTE: The real SwiggyFoodMCPAdapter always discovers live runtime schemas
 * directly via MCP `tools/list`. These definitions serve both the local
 * MockSwiggyFoodMCPAdapter and lightweight backend pre-flight validation.
 */
export const OFFICIAL_FOOD_TOOL_SCHEMAS: Record<SupportedFoodMcpTool, DiscoveredTool> = {
  get_addresses: {
    name: 'get_addresses',
    description:
      'Retrieve saved delivery addresses for the authenticated user (paginated, max 10 per page) with defaultAddressId resolution.',
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'integer',
          minimum: 1,
          default: 1,
          description: '1-based page number for pagination.',
        },
        pageSize: {
          type: 'integer',
          minimum: 1,
          maximum: 10,
          default: 10,
          description: 'Number of addresses per page (max 10).',
        },
        explicitAddressId: {
          type: 'string',
          description: 'Explicit saved address ID requested in the current turn.',
        },
        selectedAddressId: {
          type: 'string',
          description: 'Saved address ID selected earlier in the session.',
        },
      },
      additionalProperties: false,
    },
    isSupportedInitialTool: true,
    requiresUserConfirmation: false,
  },
  get_food_orders: {
    name: 'get_food_orders',
    description:
      'Fetch past or active Swiggy Food order history for the authenticated user. Also recommended as idempotency check after ambiguous checkout errors.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 15,
          description: 'Maximum number of recent orders to return (documented cap: 15).',
        },
        status: {
          type: 'string',
          description: 'Optional status filter (e.g., DELIVERED, CANCELLED, ACTIVE).',
        },
      },
      additionalProperties: false,
    },
    isSupportedInitialTool: true,
    requiresUserConfirmation: false,
  },
  search_restaurants: {
    name: 'search_restaurants',
    description:
      'Search food delivery restaurants near the user addressId (preferred) or latitude/longitude pair.',
    inputSchema: {
      type: 'object',
      properties: {
        addressId: {
          type: 'string',
          description: 'Stable addressId returned by get_addresses (preferred over raw coordinates).',
        },
        latitude: {
          type: 'number',
          description: 'User latitude (must be sent together with longitude if addressId is omitted).',
        },
        longitude: {
          type: 'number',
          description: 'User longitude (must be sent together with latitude if addressId is omitted).',
        },
        query: {
          type: 'string',
          description: 'Cuisine, dish, or restaurant keyword (e.g., biryani, paneer bowl).',
        },
      },
      additionalProperties: false,
    },
    isSupportedInitialTool: true,
    requiresUserConfirmation: false,
  },
  fetch_food_coupons: {
    name: 'fetch_food_coupons',
    description:
      'Retrieve available Swiggy discount coupons and payment constraints applicable to the active server-side food cart.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: true,
    },
    isSupportedInitialTool: true,
    requiresUserConfirmation: false,
  },
  apply_food_coupon: {
    name: 'apply_food_coupon',
    description:
      'Apply an exact coupon code (retrieved from fetch_food_coupons) to the active food delivery cart. Requires explicit user confirmation in this application.',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          minLength: 1,
          description: 'Exact coupon code string from fetch_food_coupons.',
        },
      },
      required: ['code'],
      additionalProperties: false,
    },
    isSupportedInitialTool: true,
    requiresUserConfirmation: true,
  },
};

export const INITIAL_TOOL_LIST: DiscoveredTool[] = Object.values(OFFICIAL_FOOD_TOOL_SCHEMAS);
