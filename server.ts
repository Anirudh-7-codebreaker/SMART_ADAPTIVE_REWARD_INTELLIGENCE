import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  createFoodMcpAdapter,
  getMcpConfigSummary,
  validateMcpEnvironment,
} from './server/mcp/createFoodMcpAdapter.ts';
import {
  SUPPORTED_FOOD_MCP_TOOLS,
  type SupportedFoodMcpTool,
  type SwiggyMcpMode,
} from './server/mcp/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GEMINI_MODEL = 'gemini-3.5-flash-lite';

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildFallbackCopy(actionType: string, personaName: string, summary: string): string {
  switch (actionType) {
    case 'threshold_addon_nudge':
      return summary || 'You are a quick side away from unlocking a complimentary thick shake on this order.';
    case 'threshold_unlocked_gift':
      return 'Threshold unlocked! Your complimentary thick shake is paired with this order.';
    case 'welcome_back_spark':
      return `Welcome back, ${personaName || 'friend'}—a one-time ₹40 spark is ready for your return meal.`;
    case 'cold_start_cohort_default':
      return 'A neutral Foodfolio milestone stamp is awarded while we learn your taste rhythm over five fulfilled orders.';
    case 'no_offer':
    default:
      return 'No coupon applied on this confident full-price cart—budget is preserved for persuadable orders.';
  }
}

function buildFallbackSuggestions(tasteTags: string[]): Array<{
  title: string;
  restaurant: string;
  priceInr: number;
  why: string;
  tag: string;
}> {
  const primary = tasteTags[0] || 'Comfort Bowl';
  const secondary = tasteTags[1] || 'Mild Spice';
  return [
    {
      title: 'Smoked Paneer & Herbed Rice Bowl',
      restaurant: 'Tandoor Craft Bowls',
      priceInr: 289,
      why: `Matches your preference for ${primary.toLowerCase()} without over-stretching a solo budget.`,
      tag: primary,
    },
    {
      title: 'Saffron Dum Biryani Single Handi',
      restaurant: 'Nizam Kitchen Express',
      priceInr: 259,
      why: `A balanced campus classic aligned with your ${secondary.toLowerCase()} profile.`,
      tag: secondary,
    },
    {
      title: 'Chilled Cold Coffee & Masala Bun',
      restaurant: 'Chai & Crust Co.',
      priceInr: 185,
      why: 'Easy late-evening pairing crafted for quiet study breaks.',
      tag: 'Study Fuel',
    },
  ];
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Health & honest integration status
  app.get('/api/health', (_req: Request, res: Response) => {
    const aiReady = Boolean(getGeminiClient());
    const mcp = getMcpConfigSummary();
    res.json({
      status: 'ok',
      gemini: aiReady ? 'GEMINI_LIVE' : 'TEMPLATE_FALLBACK',
      geminiModel: GEMINI_MODEL,
      swiggyMcpMode: mcp.configuredMode,
      swiggyMcpAdapter: mcp.activeAdapter,
      swiggyMcpValid: mcp.valid,
      swiggyMcpEndpoint: mcp.endpoint,
      note: 'Tokens remain backend-only; mock adapter is clearly labelled and never disguised as real Swiggy data.',
    });
  });

  // Safe MCP configuration status (never returns OAuth token values)
  app.get('/api/mcp/status', (_req: Request, res: Response) => {
    res.json(getMcpConfigSummary());
  });

  const parseModeParam = (value: unknown): SwiggyMcpMode | undefined => {
    if (value === 'mock' || value === 'staging' || value === 'live') return value;
    return undefined;
  };

  // Dynamic MCP tools/list discovery (supports ?mode=mock|staging|live)
  app.get('/api/mcp/tools', async (req: Request, res: Response) => {
    const requestedMode = parseModeParam(req.query.mode);
    const simulateMockError =
      req.query.simulateError === 'UNAUTHENTICATED_401' ||
      req.query.simulateError === 'RATE_LIMITED_429'
        ? req.query.simulateError
        : undefined;

    const adapter = createFoodMcpAdapter({
      modeOverride: requestedMode,
      simulateMockError,
    });
    try {
      const result = await adapter.listTools();
      res.status(result.ok ? 200 : result.error?.httpStatus ?? 502).json(result);
    } finally {
      await adapter.close();
    }
  });

  // Structured invocation endpoint for the 5 initial official Swiggy Food MCP tools
  app.post('/api/mcp/call', async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const tool = typeof body.tool === 'string' ? body.tool : '';
    const args =
      body.args && typeof body.args === 'object' ? (body.args as Record<string, unknown>) : {};
    const modeOverride = parseModeParam(body.mode);
    const mockProfileKey =
      typeof body.mockProfileKey === 'string' ? body.mockProfileKey : undefined;
    const simulateMockError =
      body.simulateError === 'UNAUTHENTICATED_401' || body.simulateError === 'RATE_LIMITED_429'
        ? body.simulateError
        : undefined;

    if (!(SUPPORTED_FOOD_MCP_TOOLS as readonly string[]).includes(tool)) {
      res.status(400).json({
        ok: false,
        error: {
          code: 'TOOL_NOT_ALLOWED',
          message: `Tool '${tool}' is not in the initial allowed catalogue: ${SUPPORTED_FOOD_MCP_TOOLS.join(', ')}.`,
        },
      });
      return;
    }

    const adapter = createFoodMcpAdapter({
      modeOverride,
      mockProfileKey,
      simulateMockError,
    });

    try {
      const selected = tool as SupportedFoodMcpTool;
      let result;
      switch (selected) {
        case 'get_addresses':
          result = await adapter.getAddresses(args);
          break;
        case 'get_food_orders':
          result = await adapter.getFoodOrders(args);
          break;
        case 'search_restaurants':
          result = await adapter.searchRestaurants(args);
          break;
        case 'fetch_food_coupons':
          result = await adapter.fetchFoodCoupons(args);
          break;
        case 'apply_food_coupon':
          result = await adapter.applyFoodCoupon({
            code: typeof args.code === 'string' ? args.code : '',
            userConfirmed: body.userConfirmed === true,
          });
          break;
      }

      res.status(result.ok ? 200 : result.error?.httpStatus ?? 502).json(result);
    } finally {
      await adapter.close();
    }
  });

  // Edge copy endpoint: accepts ONLY safe customer-facing summary fields (no COGS / margin / rules)
  app.post('/api/copy', async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const actionType = typeof body.actionType === 'string' ? body.actionType : 'no_offer';
    const reasonCode = typeof body.reasonCode === 'string' ? body.reasonCode : 'baseline_no_offer';
    const customerFacingSummary =
      typeof body.customerFacingSummary === 'string' ? body.customerFacingSummary : '';
    const sourceBadge = typeof body.sourceBadge === 'string' ? body.sourceBadge : 'SIMULATED_FIXTURE';
    const personaName = typeof body.personaName === 'string' ? body.personaName : 'Student';
    const archetypeLabel = typeof body.archetypeLabel === 'string' ? body.archetypeLabel : '';

    const fallback = buildFallbackCopy(actionType, personaName, customerFacingSummary);
    const ai = getGeminiClient();

    if (!ai) {
      res.json({
        copy: fallback,
        copySource: 'template_fallback',
        copyNote: 'Using deterministic copy template (GEMINI_API_KEY not configured).',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction:
          'You write a single calm, warm, clear sentence (max 26 words) for a Swiggy student reward card. Never invent prices, percentages, countdown timers, or coupons. Never mention COGS, margins, or formulas. Stay faithful to the provided summary and action.',
        input: JSON.stringify({
          actionType,
          reasonCode,
          customerFacingSummary,
          sourceBadge,
          personaName,
          archetypeLabel,
        }),
        generation_config: {
          thinking_level: 'minimal',
        },
      });

      const generated = interaction.output_text?.trim();
      if (!generated) {
        res.json({
          copy: fallback,
          copySource: 'template_fallback',
          copyNote: 'Model returned empty text; fell back to deterministic copy.',
        });
        return;
      }

      res.json({
        copy: generated,
        copySource: 'gemini',
        copyNote: `Generated by ${GEMINI_MODEL} from safe summary fields only.`,
      });
    } catch {
      res.json({
        copy: fallback,
        copySource: 'template_fallback',
        copyNote: 'Gemini edge call unavailable; safely fell back to deterministic copy.',
      });
    }
  });

  // Constrained Foodfolio Companion discovery endpoint
  app.post('/api/companion', async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const mood = typeof body.mood === 'string' ? body.mood.slice(0, 140) : 'comforting solo dinner';
    const tasteTags = Array.isArray(body.tasteTags)
      ? body.tasteTags.filter((t: unknown): t is string => typeof t === 'string').slice(0, 6)
      : [];
    const visibleMemoryTitles = Array.isArray(body.visibleMemoryTitles)
      ? body.visibleMemoryTitles.filter((t: unknown): t is string => typeof t === 'string').slice(0, 6)
      : [];
    const maxBudget = typeof body.maxBudget === 'number' && body.maxBudget > 0 ? body.maxBudget : 380;

    const fallback = buildFallbackSuggestions(tasteTags);
    const ai = getGeminiClient();

    if (!ai) {
      res.json({
        suggestions: fallback,
        source: 'template_fallback',
        note: 'Using curated fixture picks (GEMINI_API_KEY not configured).',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction:
          'You are Swiggy Foodfolio Companion. Return exactly 3 calm, realistic Indian student dish recommendations constrained to the user taste tags, visible fulfilled memories, and budget cap. Never suggest discounts, fake coupon codes, or hidden memories.',
        input: JSON.stringify({
          mood,
          tasteTags,
          visibleMemoryTitles,
          maxBudgetInr: maxBudget,
        }),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                restaurant: { type: 'string' },
                priceInr: { type: 'integer' },
                why: { type: 'string' },
                tag: { type: 'string' },
              },
              required: ['title', 'restaurant', 'priceInr', 'why', 'tag'],
            },
          },
        },
        generation_config: {
          thinking_level: 'minimal',
        },
      });

      const rawText = interaction.output_text?.trim() || '[]';
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        res.json({
          suggestions: fallback,
          source: 'template_fallback',
          note: 'Returned empty structured list; using curated fixture picks.',
        });
        return;
      }

      res.json({
        suggestions: parsed.slice(0, 3),
        source: 'gemini',
        note: `Constrained discovery powered by ${GEMINI_MODEL}.`,
      });
    } catch {
      res.json({
        suggestions: fallback,
        source: 'template_fallback',
        note: 'Gemini discovery unavailable; showing curated fixture picks.',
      });
    }
  });

  // History-grounded ARI insight endpoint (uses gemini-helium via Interactions API, store: false)
  app.post('/api/ari/insight', async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const firstName = typeof body.firstName === 'string' ? body.firstName.slice(0, 60) : 'Friend';
    const displayName =
      typeof body.displayName === 'string' ? body.displayName.slice(0, 80) : firstName;
    const archetypeLabel =
      typeof body.archetypeLabel === 'string' ? body.archetypeLabel.slice(0, 120) : 'Foodfolio member';
    const recencyDays = typeof body.recencyDays === 'number' ? body.recencyDays : 0;
    const frequency28d = typeof body.frequency28d === 'number' ? body.frequency28d : 0;
    const personalAov = typeof body.personalAov === 'number' ? body.personalAov : 0;
    const orderCountTotal = typeof body.orderCountTotal === 'number' ? body.orderCountTotal : 0;
    const spiceLevel = typeof body.spiceLevel === 'string' ? body.spiceLevel.slice(0, 30) : 'Medium';
    const favouriteFlavour =
      typeof body.favouriteFlavour === 'string' ? body.favouriteFlavour.slice(0, 60) : '';
    const typicalBudgetRange =
      typeof body.typicalBudgetRange === 'string' ? body.typicalBudgetRange.slice(0, 40) : '';

    const toStringArray = (val: unknown, limit = 6) =>
      Array.isArray(val)
        ? val
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .map((s) => s.trim().slice(0, 90))
            .slice(0, limit)
        : [];

    const topAffinities = toStringArray(body.topAffinities, 4);
    const favoriteTitles = toStringArray(body.favoriteTitles, 6);
    const recentJourney = toStringArray(body.recentJourney, 5);
    const earnedBadges = toStringArray(body.earnedBadges, 6);
    const inProgressBadges = toStringArray(body.inProgressBadges, 4);
    const discoverOptions = toStringArray(body.discoverOptions, 4);
    const dietaryNotes = toStringArray(body.dietaryNotes, 4);

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        code: 'GEMINI_KEY_MISSING',
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const insightModel = 'gemini-helium';
    try {
      const interaction = await ai.interactions.create({
        model: insightModel,
        store: false,
        system_instruction:
          'You are ARI (Adaptive Reward Intelligence), the calm, thoughtful intelligence layer inside Foodfolio. ' +
          'Generate a concise, warm, deeply personalized reflection grounded strictly in the provided user history. ' +
          'Rules: (1) Reference 1-2 concrete items from favoriteTitles, topAffinities, recentJourney, or recencyDays/frequency28d naturally. ' +
          '(2) Never invent dishes, restaurants, coupon codes, discounts, percentages, prices, or dietary restrictions not present in the input. ' +
          '(3) Keep headline to 3-5 warm editorial words (e.g. "A little more you."). ' +
          '(4) Keep message to 1-2 natural sentences (max 42 words). ' +
          '(5) historySignals must be 2-3 short grounded phrases naming the exact user-history evidence you used. ' +
          '(6) suggestedNext must be 1 calm exploration sentence mentioning a dish from discoverOptions or an in-progress badge if present. ' +
          '(7) rewardNote must be 1 short honest sentence noting this is an illustrative demo experience (never a live Swiggy coupon).',
        input: JSON.stringify({
          firstName,
          displayName,
          archetypeLabel,
          recencyDays,
          frequency28d,
          personalAovInr: personalAov,
          orderCountTotal,
          spiceLevel,
          favouriteFlavour,
          typicalBudgetRange,
          topAffinities,
          favoriteTitles,
          recentJourney,
          earnedBadges,
          inProgressBadges,
          discoverOptions,
          voluntaryDietaryNotes: dietaryNotes,
        }),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: { type: 'string' },
              message: { type: 'string' },
              historySignals: {
                type: 'array',
                items: { type: 'string' },
              },
              suggestedNext: { type: 'string' },
              rewardNote: { type: 'string' },
            },
            required: ['headline', 'message', 'historySignals', 'suggestedNext', 'rewardNote'],
          },
        },
        generation_config: {
          thinking_level: 'minimal',
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          ok: false,
          code: 'EMPTY_MODEL_OUTPUT',
          error: 'ARI returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const headline =
        typeof parsed.headline === 'string' && parsed.headline.trim()
          ? parsed.headline.trim()
          : 'A little more you.';
      const message = typeof parsed.message === 'string' ? parsed.message.trim() : '';
      const historySignals = toStringArray(parsed.historySignals, 4);
      const suggestedNext =
        typeof parsed.suggestedNext === 'string' ? parsed.suggestedNext.trim() : '';
      const rewardNote =
        typeof parsed.rewardNote === 'string'
          ? parsed.rewardNote.trim()
          : 'Illustrative demo insight only — no live Swiggy coupon is connected.';

      if (!message) {
        res.status(502).json({
          ok: false,
          code: 'INVALID_MODEL_OUTPUT',
          error: 'ARI response was missing summary text.',
        });
        return;
      }

      res.json({
        ok: true,
        headline,
        message,
        historySignals,
        suggestedNext,
        rewardNote,
        source: 'gemini',
        model: insightModel,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Upstream Gemini call failed.';
      res.status(502).json({
        ok: false,
        code: 'GEMINI_UPSTREAM_ERROR',
        error: detail,
      });
    }
  });

  // Hard-gated order placement route mirroring Swiggy MCP safety requirement
  app.post('/api/orders/confirm', (req: Request, res: Response) => {
    const confirmRealOrder = req.body?.confirmRealOrder === true;
    if (!confirmRealOrder) {
      res.status(403).json({
        allowed: false,
        status: 'BLOCKED_HUMAN_GATE',
        message:
          'Order placement is hard-gated OFF by default during judging to prevent accidental real Swiggy MCP charges.',
      });
      return;
    }

    res.json({
      allowed: true,
      status: 'SIMULATED_DRY_RUN_CONFIRMED',
      message:
        'Human gate passed. No real charge was placed because Swiggy Food MCP OAuth 2.1 credentials are not configured in this sandbox.',
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Startup environment validation (redacted — never prints token values)
  const mcpValidation = validateMcpEnvironment();
  console.log(
    `[Swiggy MCP] mode=${mcpValidation.mode} valid=${mcpValidation.valid} accessTokenSet=${mcpValidation.hasAccessToken} refreshTokenSet=${mcpValidation.hasRefreshToken}`
  );
  for (const warning of mcpValidation.warnings) {
    console.warn(`[Swiggy MCP warning] ${warning}`);
  }
  for (const error of mcpValidation.errors) {
    console.error(`[Swiggy MCP error] ${error}`);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Foodfolio & ARI server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
