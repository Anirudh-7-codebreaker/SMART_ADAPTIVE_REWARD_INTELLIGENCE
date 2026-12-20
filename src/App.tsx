/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SEED_CART_PRESETS } from './data/seedData';
import { buildSafeCopyPayload, evaluateAriDecision } from './lib/ariEngine';
import { getPersonaTheme } from './lib/personaThemes';
import {
  loadDemoState,
  resetDemoState,
  saveDemoState,
  type PersistedDemoState,
} from './lib/storage';
import { ArchetypeExplorer } from './components/ArchetypeExplorer';
import {
  CuratedOfferPanel,
  type AppliedCouponFeedback,
  type MockCouponItem,
} from './components/CuratedOfferPanel';
import { FoodfolioPortfolioPage } from './components/FoodfolioPortfolioPage';
import { TopBar } from './components/TopBar';
import type { AddonOption, AppView, CartPresetId, PersonaProfile } from './types/domain';

function mapPersonaToMockProfileKey(persona: PersonaProfile): string {
  if (persona.archetype === 'type2_frequent_high') return 'frequent_high_ticket';
  if (persona.archetype === 'cold_start') return 'empty_history_edge';
  return 'frequent_low_ticket';
}

export default function App() {
  const [demoState, setDemoState] = useState<PersistedDemoState>(() => loadDemoState());
  const [activeView, setActiveView] = useState<AppView>('console');
  const [selectedAddon, setSelectedAddon] = useState<AddonOption | null>(null);
  const [resetNotice, setResetNotice] = useState(false);

  // Live async recommendation edge state (protected against stale responses!)
  const [aiCopy, setAiCopy] = useState<string>('');
  const [copySource, setCopySource] = useState<'gemini' | 'template_fallback'>('template_fallback');
  const [copyNote, setCopyNote] = useState<string | undefined>(undefined);
  const [mcpCoupons, setMcpCoupons] = useState<MockCouponItem[]>([]);
  const [mcpDataSource, setMcpDataSource] = useState<string>('LOCAL_MOCK_ADAPTER');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const requestSeqRef = useRef(0);

  useEffect(() => {
    saveDemoState(demoState);
  }, [demoState]);

  const activePersona = useMemo(
    () =>
      demoState.personas.find((p) => p.userId === demoState.activePersonaId) ??
      demoState.personas[0],
    [demoState.personas, demoState.activePersonaId]
  );

  const activeTheme = useMemo(() => getPersonaTheme(activePersona), [activePersona]);

  const activeCartPreset = useMemo(
    () =>
      SEED_CART_PRESETS.find((c) => c.id === demoState.activeCartPresetId) ??
      SEED_CART_PRESETS[0],
    [demoState.activeCartPresetId]
  );

  const effectiveCartTotal = activeCartPreset.baseSubtotal + (selectedAddon?.price ?? 0);

  const decision = useMemo(
    () => evaluateAriDecision(activePersona, activeCartPreset, effectiveCartTotal),
    [activePersona, activeCartPreset, effectiveCartTotal]
  );

  // Real async backend evaluation: POST /api/copy (Gemini edge) + POST /api/mcp/call (fetch_food_coupons)
  useEffect(() => {
    const reqId = ++requestSeqRef.current;
    const controller = new AbortController();

    setIsEvaluating(true);
    setEvalError(null);
    setAiCopy(decision.templateCopy);
    setCopySource('template_fallback');

    const safePayload = buildSafeCopyPayload(decision, activePersona);
    const mockProfileKey = mapPersonaToMockProfileKey(activePersona);

    Promise.all([
      fetch('/api/copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(safePayload),
        signal: controller.signal,
      }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))),
      fetch('/api/mcp/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'fetch_food_coupons',
          mode: 'mock',
          mockProfileKey,
          args: {},
        }),
        signal: controller.signal,
      }).then((r) => r.json()),
    ])
      .then(([copyData, couponResult]) => {
        if (requestSeqRef.current !== reqId) return; // Ignore stale response!

        if (copyData?.copy) {
          setAiCopy(copyData.copy);
          setCopySource(copyData.copySource === 'gemini' ? 'gemini' : 'template_fallback');
          setCopyNote(copyData.copyNote);
        }

        if (couponResult?.ok && Array.isArray(couponResult.data?.coupons)) {
          setMcpCoupons(couponResult.data.coupons);
          setMcpDataSource(couponResult.dataSource || 'LOCAL_MOCK_ADAPTER');
        } else {
          setMcpCoupons([]);
          setMcpDataSource(couponResult?.dataSource || 'LOCAL_MOCK_ADAPTER');
        }
      })
      .catch((err) => {
        if (controller.signal.aborted || requestSeqRef.current !== reqId) return;
        setEvalError(err instanceof Error ? err.message : 'Unable to reach evaluation endpoint');
        setAiCopy(decision.templateCopy);
        setCopySource('template_fallback');
      })
      .finally(() => {
        if (requestSeqRef.current === reqId) {
          setIsEvaluating(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [
    activePersona.userId,
    activePersona.dpdpConsent,
    activeCartPreset.id,
    effectiveCartTotal,
    decision.selectedAction,
    decision.reasonCode,
    refreshCounter,
  ]);

  const handleSelectPersona = (userId: string) => {
    setDemoState((prev) => ({ ...prev, activePersonaId: userId }));
  };

  const handleSelectCartPreset = (cartPresetId: CartPresetId) => {
    setSelectedAddon(null);
    setDemoState((prev) => ({ ...prev, activeCartPresetId: cartPresetId }));
  };

  const handleToggleDpdpConsent = (userId: string) => {
    setDemoState((prev) => ({
      ...prev,
      personas: prev.personas.map((p) =>
        p.userId === userId ? { ...p, dpdpConsent: !p.dpdpConsent } : p
      ),
    }));
  };

  const handleToggleMemoryHidden = (memoryId: string) => {
    setDemoState((prev) => ({
      ...prev,
      memories: prev.memories.map((m) =>
        m.memoryId === memoryId ? { ...m, isHidden: !m.isHidden } : m
      ),
    }));
  };

  const handleUpdateMemoryNote = (memoryId: string, note: string) => {
    setDemoState((prev) => ({
      ...prev,
      memories: prev.memories.map((m) =>
        m.memoryId === memoryId ? { ...m, note } : m
      ),
    }));
  };

  const handleConfirmApplyCoupon = useCallback(
    async (code: string): Promise<AppliedCouponFeedback> => {
      const response = await fetch('/api/mcp/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'apply_food_coupon',
          mode: 'mock',
          mockProfileKey: mapPersonaToMockProfileKey(activePersona),
          userConfirmed: true,
          args: { code },
        }),
      });
      const json = await response.json();
      if (!json?.ok) {
        return {
          applied: false,
          code,
          message: json?.error?.message ?? 'Coupon test failed.',
          finalPayableInr: null,
          dataSource: json?.dataSource ?? 'LOCAL_MOCK_ADAPTER',
        };
      }
      return {
        applied: Boolean(json.data?.applied),
        code: String(json.data?.code ?? code),
        message: String(json.data?.message ?? 'Mock dry-run completed.'),
        finalPayableInr:
          typeof json.data?.finalPayableInr === 'number' ? json.data.finalPayableInr : null,
        dataSource: json.dataSource ?? 'LOCAL_MOCK_ADAPTER',
      };
    },
    [activePersona]
  );

  const handleResetDemo = () => {
    const fresh = resetDemoState();
    setSelectedAddon(null);
    setDemoState(fresh);
    setActiveView('console');
    setResetNotice(true);
    window.setTimeout(() => setResetNotice(false), 2400);
  };

  const themeVars = {
    '--p-canvas': activeTheme.canvas,
    '--p-surface': activeTheme.surface,
    '--p-surface-subtle': activeTheme.surfaceSubtle,
    '--p-hairline': activeTheme.hairline,
    '--p-accent': activeTheme.accent,
    '--p-accent-hover': activeTheme.accentHover,
    '--p-accent-soft': activeTheme.accentSoft,
    '--p-accent-text': activeTheme.accentText,
  } as CSSProperties;

  return (
    <div
      style={{
        ...themeVars,
        backgroundColor: activeTheme.canvas,
      }}
      className="persona-shell min-h-screen text-[#1C1917] flex flex-col"
    >
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onResetDemo={handleResetDemo}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-9 space-y-8">
        {resetNotice && (
          <div
            role="status"
            style={{ borderColor: activeTheme.hairline }}
            className="animate-card-settle bg-[#FFFFFF] border rounded-xl px-4 py-3 text-sm text-[#1C1917] flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
            <span>Demo state restored to initial 5 seeded archetypes and cart presets.</span>
          </div>
        )}

        {/* Default View: AI-Powered Personalised Offer & Reward Dashboard */}
        {activeView === 'console' && (
          <div className="space-y-8">
            <section className="space-y-2.5 max-w-3xl">
              <p className="text-xs font-medium text-[#6B635B] tracking-wide">
                Swiggy Food for Thought 2.0
                <span aria-hidden="true" className="mx-2">·</span>
                <span style={{ color: activeTheme.accentText }}>{activeTheme.moodName}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                SWIGGY_MCP_MODE=mock
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium leading-[1.12] tracking-tight text-[#1C1917]">
                AI-Powered Personalised Offer &amp; Reward Dashboard
              </h1>
              <p className="text-[15px] leading-relaxed text-[#6B635B] max-w-2xl">
                Select any customer archetype below to evaluate its ordering behaviour, inspect
                guardrails and alternatives, and compare real-time simulated offer decisions.
              </p>
            </section>

            <ArchetypeExplorer
              personas={demoState.personas}
              activePersonaId={activePersona.userId}
              onSelectPersona={handleSelectPersona}
              cartPresets={SEED_CART_PRESETS}
              activeCartPresetId={activeCartPreset.id}
              onSelectCartPreset={handleSelectCartPreset}
            />

            <CuratedOfferPanel
              persona={activePersona}
              cartPreset={activeCartPreset}
              selectedAddon={selectedAddon}
              onSelectAddon={setSelectedAddon}
              decision={decision}
              achievements={demoState.achievements}
              aiCopy={aiCopy || decision.templateCopy}
              copySource={copySource}
              copyNote={copyNote}
              isLoading={isEvaluating}
              errorMessage={evalError}
              mcpCoupons={mcpCoupons}
              mcpDataSource={mcpDataSource}
              onRefresh={() => setRefreshCounter((c) => c + 1)}
              onConfirmApplyCoupon={handleConfirmApplyCoupon}
              onOpenPortfolio={() => setActiveView('portfolios')}
            />
          </div>
        )}

        {/* Dedicated Full Foodfolio Page (Single-Profile Voice & Whole-UI Theme Shift) */}
        {activeView === 'portfolios' && (
          <FoodfolioPortfolioPage
            persona={activePersona}
            personas={demoState.personas}
            onSelectPersona={handleSelectPersona}
            orders={demoState.orders}
            memories={demoState.memories}
            collections={demoState.collections}
            achievements={demoState.achievements}
            confidence={decision.confidence}
            activeCartPreset={activeCartPreset}
            decision={decision}
            onToggleDpdpConsent={handleToggleDpdpConsent}
            onToggleMemoryHidden={handleToggleMemoryHidden}
            onUpdateMemoryNote={handleUpdateMemoryNote}
            onOpenConsole={() => setActiveView('console')}
          />
        )}

        {activeView === 'companion' && (
          <section
            style={{ borderColor: activeTheme.hairline }}
            className="animate-profile-reveal bg-[#FFFFFF] border rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div className="space-y-1.5">
              <p className="text-xs text-[#6B635B]">Companion discovery · Next checkpoint</p>
              <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                Mood-based discovery for {activePersona.displayName.split(' ')[0]}
              </h2>
              <p className="text-sm text-[#6B635B] max-w-xl">
                Server-side Gemini recommendations constrained to{' '}
                {activePersona.displayName.split(' ')[0]}’s taste tags and visible fulfilled
                memories will be connected here next.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('console')}
              style={{ backgroundColor: activeTheme.accentSoft, color: activeTheme.accentText }}
              className="px-4 py-2 text-xs font-semibold rounded-lg hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
            >
              Back to Console
            </button>
          </section>
        )}

        {activeView === 'audit' && (
          <section
            style={{ borderColor: activeTheme.hairline }}
            className="animate-profile-reveal bg-[#FFFFFF] border rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div className="space-y-1.5">
              <p className="text-xs text-[#6B635B]">Audit log &amp; safety · Next checkpoint</p>
              <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                Decision audit log &amp; resilience controls
              </h2>
              <p className="text-sm text-[#6B635B] max-w-xl">
                Full decision ledger (including No Offer events), simulated MCP 429/401
                fallback tests, and the human-gated order modal remain queued for the next phase.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('console')}
              style={{ backgroundColor: activeTheme.accentSoft, color: activeTheme.accentText }}
              className="px-4 py-2 text-xs font-semibold rounded-lg hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
            >
              Back to Console
            </button>
          </section>
        )}
      </main>

      <footer
        style={{ borderColor: activeTheme.hairline }}
        className="persona-shell border-t"
      >
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#6B635B]">
          <span>
            Swiggy Foodfolio &amp; ARI · {activeTheme.moodName}
          </span>
          <span>Deterministic engine · Simulated profiles &amp; mock MCP adapter</span>
        </div>
      </footer>
    </div>
  );
}
