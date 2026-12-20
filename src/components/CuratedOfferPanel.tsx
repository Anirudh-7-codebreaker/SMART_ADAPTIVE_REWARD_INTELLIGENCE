import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gift,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { getPersonaTheme } from '../lib/personaThemes';
import type {
  Achievement,
  AddonOption,
  CartPreset,
  DecisionResult,
  PersonaProfile,
} from '../types/domain';

export interface MockCouponItem {
  code: string;
  title: string;
  description: string;
  minOrderValueInr: number | null;
  maxDiscountInr: number | null;
  paymentConstraints?: string[];
  expiryLabel?: string;
  eligible: boolean;
  origin: 'VERIFIED_SWIGGY_COUPON' | 'MOCK_COUPON_FIXTURE';
}

export interface AppliedCouponFeedback {
  applied: boolean;
  code: string;
  message: string;
  finalPayableInr: number | null;
  dataSource: string;
}

interface CuratedOfferPanelProps {
  persona: PersonaProfile;
  cartPreset: CartPreset;
  selectedAddon: AddonOption | null;
  onSelectAddon: (addon: AddonOption | null) => void;
  decision: DecisionResult;
  achievements: Achievement[];
  aiCopy: string;
  copySource: 'gemini' | 'template_fallback';
  copyNote?: string;
  isLoading: boolean;
  errorMessage: string | null;
  mcpCoupons: MockCouponItem[];
  mcpDataSource: string;
  onRefresh: () => void;
  onConfirmApplyCoupon: (code: string) => Promise<AppliedCouponFeedback>;
  onOpenPortfolio: () => void;
}

const BURST_VECTORS = [
  { tx: '-36px', ty: '-24px' },
  { tx: '34px', ty: '-26px' },
  { tx: '-42px', ty: '12px' },
  { tx: '40px', ty: '14px' },
  { tx: '0px', ty: '-40px' },
  { tx: '12px', ty: '34px' },
];

function getOfferMetadata(decision: DecisionResult, cartPreset: CartPreset, persona: PersonaProfile) {
  switch (decision.selectedAction) {
    case 'threshold_addon_nudge':
      return {
        category: 'Non-monetary add-on (Threshold nudge)',
        value: `Free ${cartPreset.rewardName} (est. ₹${cartPreset.rewardPerceivedValue} value)`,
        minOrder: `₹${cartPreset.thresholdTarget}`,
        maxDiscount: `₹${cartPreset.rewardCogs} simulated merchant COGS`,
        conditions: `Add ₹${decision.amountToUnlock}+ side from ${cartPreset.restaurant}; no stacked coupon`,
        validity: 'Current cart session (simulated)',
        eligibleFor: `${cartPreset.restaurant} · ${persona.tasteTags[0]}`,
        outcome: 'Expand basket profitably without flat cash discount burn.',
        provenance: 'AI-supported proposal · Simulated economics (not a redeemable Swiggy coupon)',
      };
    case 'threshold_unlocked_gift':
      return {
        category: 'Non-monetary reward (Unlocked)',
        value: `Complimentary ${cartPreset.rewardName}`,
        minOrder: `₹${cartPreset.thresholdTarget} (met)`,
        maxDiscount: `₹${cartPreset.rewardCogs} simulated merchant COGS`,
        conditions: 'Threshold reached on this simulated cart session',
        validity: 'Current cart session (simulated)',
        eligibleFor: `${cartPreset.restaurant}`,
        outcome: 'Reinforce rewarding basket expansion without eroding baseline margin.',
        provenance: 'Simulated reward — not a live Swiggy coupon',
      };
    case 'welcome_back_spark':
      return {
        category: 'Flat discount (Reactivation)',
        value: '₹40 flat welcome-back credit',
        minOrder: '₹199',
        maxDiscount: '₹40',
        conditions: 'One-time offer for 30+ days inactive accounts; cooldown applied after use',
        validity: '7 days from activation (simulated)',
        eligibleFor: `${persona.favoriteRestaurants[0] ?? cartPreset.restaurant}`,
        outcome: 'Recover an incremental order from a dormant student.',
        provenance: 'Simulated offer proposal (not issued by Swiggy MCP)',
      };
    case 'cold_start_cohort_default':
      return {
        category: 'Non-monetary reward (Milestone stamp)',
        value: '1 Foodfolio calibration stamp (₹0 subsidy)',
        minOrder: 'No minimum',
        maxDiscount: '₹0',
        conditions: persona.dpdpConsent
          ? 'Collects fulfilled order signal until 5 orders establish real confidence'
          : 'DPDP profiling paused — neutral non-personalized default',
        validity: 'No expiry (simulated)',
        eligibleFor: 'All Foodfolio orders',
        outcome: 'Avoid premature discounting while building reliable taste history.',
        provenance: 'Cohort default — simulated non-monetary perk',
      };
    case 'no_offer':
    default:
      return {
        category: 'No Incentive (Restraint)',
        value: '₹0 discount applied',
        minOrder: 'Not applicable',
        maxDiscount: '₹0',
        conditions:
          persona.archetype === 'type5_deal_seeking'
            ? 'Frequency cap (3/7d) and 2d cooldown currently active'
            : 'Baseline conversion confidence is already high',
        validity: 'Current cart session',
        eligibleFor: 'All items at standard price',
        outcome:
          persona.archetype === 'type5_deal_seeking'
            ? 'Prevent coupon dependency and protect promotional budget.'
            : 'Preserve promotional margin for genuinely persuadable orders.',
        provenance: 'Deterministic ARI engine decision (simulated economics)',
      };
  }
}

export function CuratedOfferPanel({
  persona,
  cartPreset,
  selectedAddon,
  onSelectAddon,
  decision,
  achievements,
  aiCopy,
  copySource,
  copyNote,
  isLoading,
  errorMessage,
  mcpCoupons,
  mcpDataSource,
  onRefresh,
  onConfirmApplyCoupon,
  onOpenPortfolio,
}: CuratedOfferPanelProps) {
  const theme = getPersonaTheme(persona);
  const meta = getOfferMetadata(decision, cartPreset, persona);
  const winnerScore = decision.candidateScores.find((c) => c.selected);
  const runnerUp = decision.candidateScores.find((c) => !c.selected && c.eivInr !== winnerScore?.eivInr) ?? decision.candidateScores.find((c) => !c.selected);
  const userAchievements = achievements.filter((a) => a.userId === persona.userId);
  const nextMilestone =
    userAchievements.find((a) => !a.unlocked) ?? userAchievements[0] ?? null;

  const [showAllCandidates, setShowAllCandidates] = useState(true);
  const [confirmingCode, setConfirmingCode] = useState<string | null>(null);
  const [applyingCode, setApplyingCode] = useState(false);
  const [appliedFeedback, setAppliedFeedback] = useState<AppliedCouponFeedback | null>(null);
  const [unlockBurstKey, setUnlockBurstKey] = useState(0);

  const progressPct = Math.min(100, Math.round((decision.cartTotal / decision.thresholdTarget) * 100));
  const maxAbsEiv = Math.max(
    1,
    ...decision.candidateScores.map((c) => Math.abs(c.eivInr))
  );

  const handleToggleAddon = (addon: AddonOption) => {
    const isRemoving = selectedAddon?.sku === addon.sku;
    const next = isRemoving ? null : addon;
    onSelectAddon(next);
    if (next && cartPreset.baseSubtotal + next.price >= cartPreset.thresholdTarget) {
      setUnlockBurstKey((k) => k + 1);
    }
  };

  const handleConfirmApply = async (code: string) => {
    setApplyingCode(true);
    try {
      const res = await onConfirmApplyCoupon(code);
      setAppliedFeedback(res);
    } finally {
      setApplyingCode(false);
      setConfirmingCode(null);
    }
  };

  const isNoOffer = decision.selectedAction === 'no_offer';

  return (
    <div className="space-y-6">
      {/* Main Split: Cart Progress Track (Left) + AI-Curated Offer & Reward Panel (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Cart & Threshold Track */}
        <section
          style={{ borderColor: theme.hairline }}
          className="lg:col-span-5 bg-[#FFFFFF] border rounded-2xl overflow-hidden flex flex-col"
        >
          <div className="relative h-52 w-full bg-[#F3EFE9] overflow-hidden">
            <img
              src={cartPreset.imageUrl}
              alt={cartPreset.baseItem.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {decision.thresholdUnlocked && unlockBurstKey > 0 && (
              <div
                key={unlockBurstKey}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <span
                  style={{ borderColor: theme.accent }}
                  className="absolute w-20 h-20 rounded-full border-2 animate-unlock-ring"
                />
                {BURST_VECTORS.map((v, i) => (
                  <span
                    key={i}
                    style={
                      {
                        backgroundColor: i % 2 === 0 ? theme.accent : '#15803D',
                        '--tx': v.tx,
                        '--ty': v.ty,
                      } as React.CSSProperties
                    }
                    className="absolute w-2 h-2 rounded-full animate-burst-dot"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="p-6 flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="text-xs text-[#6B635B]">
                {cartPreset.restaurant} · {cartPreset.locality} · Simulated cart
              </div>
              <h3 className="font-display text-xl font-medium text-[#1C1917]">
                {cartPreset.baseItem.name}
              </h3>
              {selectedAddon && (
                <div className="flex items-center justify-between text-xs text-[#15803D] pt-1">
                  <span>+ {selectedAddon.name}</span>
                  <span className="font-mono tabular-nums">+₹{selectedAddon.price}</span>
                </div>
              )}
            </div>

            {/* Threshold Progress Track */}
            <div className="space-y-2.5 pt-4 border-t border-[var(--p-hairline)]">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <span className="font-mono text-2xl font-semibold text-[#1C1917] tabular-nums">
                    ₹{decision.cartTotal}
                  </span>
                  <span className="text-xs text-[#6B635B] ml-2">
                    of ₹{decision.thresholdTarget} shake target
                  </span>
                </div>
                <span
                  style={{ color: decision.thresholdUnlocked ? '#15803D' : theme.accentText }}
                  className="font-mono text-xs font-semibold tabular-nums"
                >
                  {decision.thresholdUnlocked ? 'Unlocked' : `₹${decision.amountToUnlock} away`}
                </span>
              </div>

              <div className="relative h-2.5 rounded-full bg-[#F3EFE9] overflow-hidden">
                <div
                  style={{
                    width: `${progressPct}%`,
                    backgroundColor: decision.thresholdUnlocked ? '#15803D' : theme.accent,
                  }}
                  className="h-full rounded-full transition-all duration-300"
                />
              </div>

              {/* Interactive side-dish simulator (relevant for Type 1 / exploring threshold) */}
              <div className="pt-2 space-y-2">
                <div className="text-[11px] text-[#6B635B]">
                  Test adding a side to see live re-evaluation:
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {cartPreset.addons.map((addon) => {
                    const active = selectedAddon?.sku === addon.sku;
                    return (
                      <button
                        key={addon.sku}
                        type="button"
                        onClick={() => handleToggleAddon(addon)}
                        style={
                          active
                            ? { borderColor: theme.accent, backgroundColor: theme.accentSoft }
                            : undefined
                        }
                        className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-[var(--p-hairline)] text-left text-xs transition-all hover:border-[#1C1917]/25"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-[#1C1917] truncate">{addon.name}</div>
                          <div className="text-[11px] text-[#6B635B] truncate">
                            {active ? 'Added — click to remove' : addon.description}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#1C1917] shrink-0 tabular-nums">
                          {active ? 'Remove' : (
                            <>
                              <Plus className="w-3 h-3" aria-hidden="true" />₹{addon.price}
                            </>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right: AI-Curated Offer & Reward Panel */}
        <section
          key={`${persona.userId}-${decision.cartTotal}-${decision.selectedAction}`}
          style={{ borderColor: isNoOffer ? '#15803D' : theme.hairline }}
          className="animate-profile-reveal lg:col-span-7 bg-[#FFFFFF] border rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div className="space-y-5">
            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  {isNoOffer ? (
                    <ShieldCheck className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Sparkles className="w-4 h-4" style={{ color: theme.accent }} aria-hidden="true" />
                  )}
                  <span
                    style={{ color: isNoOffer ? '#15803D' : theme.accentText }}
                    className="font-semibold"
                  >
                    AI-Curated Offer &amp; Reward
                  </span>
                  <span aria-hidden="true" className="text-[#6B635B]">·</span>
                  <span className="text-[#6B635B]">{persona.displayName}</span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917]">
                  {isNoOffer ? 'No Offer Recommended' : decision.selectedLabel}
                </h2>
              </div>

              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--p-hairline)] text-xs font-semibold text-[#1C1917] hover:bg-[#FAF8F5] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {isLoading ? 'Evaluating…' : 'Refresh recommendation'}
              </button>
            </div>

            {/* Loading / Error / Provenance Banner */}
            {errorMessage && (
              <div
                role="alert"
                className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#991B1B]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-semibold">Live copy request failed:</span> {errorMessage}{' '}
                  Showing deterministic engine explanation safely.
                </div>
              </div>
            )}

            {/* AI Explanation Prose */}
            <div
              style={{
                backgroundColor: isNoOffer ? '#ECFDF3' : theme.accentSoft,
              }}
              className="rounded-xl p-4 space-y-2"
            >
              {isLoading ? (
                <div className="space-y-2 py-1" aria-label="Loading recommendation explanation">
                  <div className="h-3.5 w-3/4 rounded bg-[#1C1917]/10 animate-pulse" />
                  <div className="h-3.5 w-1/2 rounded bg-[#1C1917]/10 animate-pulse" />
                </div>
              ) : (
                <p className="text-[15px] leading-relaxed text-[#1C1917]">{aiCopy}</p>
              )}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#6B635B]">
                <span className="font-medium text-[#1C1917]">
                  {copySource === 'gemini' ? 'Gemini edge explanation' : 'Deterministic fallback copy'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{meta.provenance}</span>
                {copyNote && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[260px]">{copyNote}</span>
                  </>
                )}
              </div>
            </div>

            {/* Structured Offer Details Grid */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 pt-2 text-xs">
              <div className="space-y-0.5">
                <dt className="text-[#6B635B]">Offer category</dt>
                <dd className="font-medium text-[#1C1917]">{meta.category}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="text-[#6B635B]">Discount / reward value</dt>
                <dd className="font-mono font-semibold text-[#1C1917] tabular-nums">{meta.value}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="text-[#6B635B]">Minimum order value</dt>
                <dd className="font-mono text-[#1C1917] tabular-nums">{meta.minOrder}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="text-[#6B635B]">Maximum discount / cost</dt>
                <dd className="font-mono text-[#1C1917] tabular-nums">{meta.maxDiscount}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="text-[#6B635B]">Validity period</dt>
                <dd className="text-[#1C1917]">{meta.validity}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="text-[#6B635B]">Eligible kitchen / cuisine</dt>
                <dd className="text-[#1C1917]">{meta.eligibleFor}</dd>
              </div>
              <div className="sm:col-span-2 space-y-0.5">
                <dt className="text-[#6B635B]">Applicable conditions</dt>
                <dd className="text-[#1C1917]">{meta.conditions}</dd>
              </div>
            </dl>
          </div>

          {/* Outcome & Confidence Footer */}
          <div
            style={{ borderColor: theme.hairline }}
            className="pt-4 border-t grid grid-cols-3 gap-4 items-center"
          >
            <div>
              <div className="text-[11px] text-[#6B635B]">Expected outcome</div>
              <div className="text-xs font-medium text-[#1C1917] mt-0.5">{meta.outcome}</div>
            </div>
            <div className="text-center">
              <div className="text-[11px] text-[#6B635B]">Confidence</div>
              <div className="font-mono text-lg font-semibold text-[#1C1917] tabular-nums">
                {Math.round(decision.confidence.overall * 100)}%
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-[#6B635B]">Simulated EIV</div>
              <div
                className={`font-mono text-lg font-semibold tabular-nums ${
                  (winnerScore?.eivInr ?? 0) > 0 ? 'text-[#15803D]' : 'text-[#1C1917]'
                }`}
              >
                {(winnerScore?.eivInr ?? 0) >= 0 ? '+' : ''}₹
                {(winnerScore?.eivInr ?? 0).toFixed(1)}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Why This Offer? (Reasoning, Guardrails & Candidate Comparison) */}
      <section
        style={{ borderColor: theme.hairline }}
        className="bg-[#FFFFFF] border rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h3 className="font-display text-xl font-medium text-[#1C1917]">Why This Offer?</h3>
            <p className="text-xs text-[#6B635B]">
              Deterministic economics proxy · Comparing top decision against alternatives ·{' '}
              <span className="font-mono">{decision.reasonCode}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllCandidates((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B635B] hover:text-[#1C1917] whitespace-nowrap shrink-0"
          >
            {showAllCandidates ? 'Collapse details' : 'Expand details'}
            {showAllCandidates ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Always-visible 2-line comparison summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2 border-t border-[var(--p-hairline)]">
          <div className="space-y-1">
            <div className="text-[#6B635B]">Driving behaviour</div>
            <p className="text-[#1C1917] leading-relaxed">
              {persona.frequency28d} orders/28d, ₹{persona.personalAov} AOV, {persona.recencyDays}d
              recency{persona.couponUsagePct !== undefined ? `, ${persona.couponUsagePct}% coupon usage` : ''}.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-[#6B635B]">Selected vs. alternative</div>
            <p className="text-[#1C1917] leading-relaxed">
              Chose <strong>{decision.selectedLabel}</strong> (
              <span className="font-mono tabular-nums">
                {(winnerScore?.eivInr ?? 0) >= 0 ? '+' : ''}₹{(winnerScore?.eivInr ?? 0).toFixed(1)}
              </span>
              ) over{' '}
              <strong>{runnerUp?.label ?? 'Baseline'}</strong> (
              <span className="font-mono tabular-nums">
                {(runnerUp?.eivInr ?? 0) >= 0 ? '+' : ''}₹{(runnerUp?.eivInr ?? 0).toFixed(1)}
              </span>
              ).
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-[#6B635B]">Intended outcome</div>
            <p className="text-[#1C1917] leading-relaxed">{meta.outcome}</p>
          </div>
        </div>

        {showAllCandidates && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[var(--p-hairline)]">
            {/* Score-race bar comparison */}
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-semibold text-[#1C1917]">
                Candidate comparison (Simulated EIV proxy)
              </div>
              <div className="space-y-3">
                {decision.candidateScores.map((cand) => {
                  const barPct = Math.max(4, Math.round((Math.abs(cand.eivInr) / maxAbsEiv) * 100));
                  return (
                    <div key={cand.actionType} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span
                          className={`truncate ${
                            cand.selected ? 'font-semibold text-[#1C1917]' : 'text-[#6B635B]'
                          }`}
                        >
                          {cand.label}
                          {cand.selected ? ' · Selected' : !cand.eligible ? ' · Guardrail blocked' : ''}
                        </span>
                        <span
                          className={`font-mono font-semibold tabular-nums shrink-0 ${
                            cand.eivInr > 0
                              ? 'text-[#15803D]'
                              : cand.eivInr < 0
                                ? 'text-[#B91C1C]'
                                : 'text-[#6B635B]'
                          }`}
                        >
                          {cand.eivInr >= 0 ? '+' : ''}₹{cand.eivInr.toFixed(1)}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F3EFE9] overflow-hidden">
                        <div
                          style={{
                            width: `${barPct}%`,
                            backgroundColor: cand.selected
                              ? isNoOffer
                                ? '#15803D'
                                : theme.accent
                              : cand.eivInr < 0
                                ? '#FCA5A5'
                                : '#D6D3CD',
                          }}
                          className="h-full rounded-full animate-bar-grow"
                        />
                      </div>
                      {cand.disqualifiedReason && (
                        <div className="text-[11px] text-[#6B635B]">{cand.disqualifiedReason}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Guardrails */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-semibold text-[#1C1917]">Deterministic guardrails</div>
              <ul className="space-y-2 text-xs">
                {decision.guardrails.map((g) => (
                  <li
                    key={g.name}
                    className="flex items-start justify-between gap-3 py-1.5 border-b border-[#E7E2DA]/70 last:border-b-0"
                  >
                    <div>
                      <div className="font-medium text-[#1C1917]">{g.name}</div>
                      <div className="text-[11px] text-[#6B635B]">{g.detail}</div>
                    </div>
                    <span
                      className={`font-semibold shrink-0 ${
                        g.passed ? 'text-[#15803D]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {g.passed ? 'Pass' : 'Blocked'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Separate Reward Experience + Mock MCP Coupon Tray */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Reward Experience (STRICTLY SEPARATE from coupons/discounts) */}
        <section
          style={{ borderColor: theme.hairline }}
          className="lg:col-span-6 bg-[#FFFFFF] border rounded-2xl p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <Gift className="w-4 h-4" style={{ color: theme.accent }} aria-hidden="true" />
                <span className="font-semibold text-[#1C1917]">Reward Experience</span>
                <span aria-hidden="true" className="text-[#6B635B]">·</span>
                <span className="text-[#6B635B]">Non-monetary milestones</span>
              </div>
              <span className="text-[11px] text-[#B45309]">Simulated</span>
            </div>

            {nextMilestone ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-medium text-[#1C1917]">
                      {nextMilestone.title}
                    </h3>
                    <p className="text-xs text-[#6B635B] mt-0.5">{nextMilestone.caption}</p>
                  </div>
                  <div
                    style={{ backgroundColor: theme.accentSoft, color: theme.accentText }}
                    className="px-2.5 py-1 rounded-lg font-mono text-xs font-semibold shrink-0 tabular-nums"
                  >
                    {nextMilestone.stampCode}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[#6B635B] tabular-nums">
                    <span>Progress toward next stamp</span>
                    <span className="font-mono font-semibold text-[#1C1917]">
                      {nextMilestone.progress}/{nextMilestone.target}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F3EFE9] overflow-hidden">
                    <div
                      style={{
                        width: `${Math.min(100, Math.round((nextMilestone.progress / nextMilestone.target) * 100))}%`,
                        backgroundColor: theme.accent,
                      }}
                      className="h-full rounded-full animate-bar-grow"
                    />
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 pt-2 text-xs">
                  <div>
                    <dt className="text-[#6B635B]">Redemption status</dt>
                    <dd className="text-[#1C1917] font-medium">
                      Not cash-redeemable (milestone only)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6B635B]">Expiry</dt>
                    <dd className="text-[#1C1917] font-medium">No expiry while simulated</dd>
                  </div>
                </dl>
              </div>
            ) : (
              <p className="text-sm text-[#6B635B]">No milestones configured for this profile.</p>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPortfolio}
            style={{ color: theme.accentText }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-75 transition-opacity self-start"
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            Open {persona.displayName.split(' ')[0]}’s full stamp passport
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* Separate MCP Coupon Inventory Tray (Real shape via backend /api/mcp/call) */}
        <section
          style={{ borderColor: theme.hairline }}
          className="lg:col-span-6 bg-[#FFFFFF] border rounded-2xl p-6 flex flex-col justify-between gap-4"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <Tag className="w-4 h-4 text-[#6B635B]" aria-hidden="true" />
                <span className="font-semibold text-[#1C1917]">MCP Coupon Check</span>
                <span aria-hidden="true" className="text-[#6B635B]">·</span>
                <span className="text-[#6B635B]">fetch_food_coupons</span>
              </div>
              <span className="font-mono text-[10px] text-[#B45309]">{mcpDataSource}</span>
            </div>

            {mcpCoupons.length === 0 ? (
              <div className="rounded-xl bg-[#FAF8F5] p-4 text-xs text-[#6B635B]">
                No coupons returned by adapter for this profile. Live Swiggy coupons require
                OAuth 2.1 staging/live access.
              </div>
            ) : (
              <div className="space-y-2.5">
                {mcpCoupons.map((coupon) => (
                  <div
                    key={coupon.code}
                    className="rounded-xl border border-[var(--p-hairline)] p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#1C1917]">
                          {coupon.code}
                        </span>
                        <span className="text-[10px] text-[#B45309]">
                          {coupon.origin === 'VERIFIED_SWIGGY_COUPON'
                            ? 'Verified Swiggy'
                            : 'Mock fixture'}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-[#1C1917]">{coupon.title}</div>
                      <div className="text-[11px] text-[#6B635B]">
                        MOV ₹{coupon.minOrderValueInr ?? 0} · Max ₹{coupon.maxDiscountInr ?? 0} ·{' '}
                        {coupon.eligible ? 'Eligible in mock' : 'Ineligible'}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!coupon.eligible || applyingCode}
                      onClick={() => setConfirmingCode(coupon.code)}
                      className="px-3 py-1.5 rounded-lg border border-[var(--p-hairline)] text-[11px] font-semibold text-[#1C1917] hover:bg-[#FAF8F5] disabled:opacity-45 whitespace-nowrap shrink-0"
                    >
                      Review apply
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Explicit Human Confirmation Prompt before apply_food_coupon */}
            {confirmingCode && (
              <div className="rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 p-3.5 space-y-2.5 text-xs">
                <div className="font-semibold text-[#92400E]">
                  Confirm coupon test: {confirmingCode}
                </div>
                <p className="text-[#78350F]">
                  Applying coupons requires explicit user confirmation. In mock mode, this runs a
                  local dry-run only—no real Swiggy cart is changed.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={applyingCode}
                    onClick={() => handleConfirmApply(confirmingCode)}
                    className="px-3 py-1.5 rounded-lg bg-[#1C1917] text-white font-semibold disabled:opacity-60"
                  >
                    {applyingCode ? 'Testing…' : 'Confirm mock apply'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingCode(null)}
                    className="px-3 py-1.5 rounded-lg text-[#78350F] font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {appliedFeedback && (
              <div className="rounded-xl bg-[#FAF8F5] border border-[var(--p-hairline)] p-3 flex items-start gap-2 text-xs">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    appliedFeedback.applied ? 'text-[#15803D]' : 'text-[#B91C1C]'
                  }`}
                  aria-hidden="true"
                />
                <div className="text-[#1C1917]">
                  <span className="font-semibold">{appliedFeedback.code}:</span>{' '}
                  {appliedFeedback.message}
                  {appliedFeedback.finalPayableInr !== null && (
                    <span className="font-mono ml-1.5 tabular-nums">
                      (Mock payable ₹{appliedFeedback.finalPayableInr})
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <p className="text-[11px] text-[#6B635B]">
            Real coupons and simulated offers remain strictly separated. Live application is
            disabled until Swiggy OAuth 2.1 credentials are connected.
          </p>
        </section>
      </div>
    </div>
  );
}
