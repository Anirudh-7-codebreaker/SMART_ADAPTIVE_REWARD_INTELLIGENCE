import type {
  CandidateScore,
  CartPreset,
  ConfidenceDimensions,
  DecisionResult,
  FoodMemory,
  GuardrailStatus,
  OrderEvent,
  PersonaProfile,
  SafeCopyPayload,
} from '../types/domain';

function roundInr(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Per-dimension confidence calculation.
 * Never forces users with fewer than 5 fulfilled orders into a mature archetype.
 */
export function computeConfidence(persona: PersonaProfile): ConfidenceDimensions {
  const base = Math.min(1, persona.orderCountTotal / 5);
  const taste = roundInr(Math.min(1, base * (0.7 + Math.min(0.3, persona.tasteTags.length * 0.08))));
  const frequency = roundInr(Math.min(1, persona.orderCountTotal / 6));
  const spend = roundInr(Math.min(1, persona.orderCountTotal / 5));
  const overall = roundInr((taste + frequency + spend) / 3);
  return { taste, frequency, spend, overall };
}

/**
 * Fulfilled-order gate: strictly filters memories so CANCELLED/REFUNDED orders
 * never pollute a student's Foodfolio memories or taste profile.
 */
export function deriveEligibleMemories(
  memories: FoodMemory[],
  orders: OrderEvent[],
  userId: string
): FoodMemory[] {
  const fulfilledIds = new Set(
    orders
      .filter((o) => o.userId === userId && o.status === 'FULFILLED')
      .map((o) => o.orderId)
  );
  return memories.filter((m) => m.userId === userId && fulfilledIds.has(m.orderId));
}

function makeDecisionId(userId: string, cartId: string, cartTotal: number): string {
  const shortUser = userId.replace('usr-', '').slice(0, 6).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `ARI-${shortUser}-${cartId.slice(0, 3).toUpperCase()}-${cartTotal}-${stamp}`;
}

/**
 * Deterministic Margin-First ARI Decision Engine.
 * Evaluates persuadable Expected Incremental Value (EIV):
 *   EIV(a) = (P(a) - P0) * M_cart(a) - P(a) * C(a)
 * Simulated economics proxy — clearly labeled inside every output.
 */
export function evaluateAriDecision(
  persona: PersonaProfile,
  cartPreset: CartPreset,
  cartTotal: number,
  options?: { hasInProgressOrder?: boolean }
): DecisionResult {
  const confidence = computeConfidence(persona);
  const isColdStart = persona.orderCountTotal < 5 || persona.archetype === 'cold_start';
  const thresholdTarget = cartPreset.thresholdTarget;
  const amountToUnlock = Math.max(0, thresholdTarget - cartTotal);
  const thresholdUnlocked = cartTotal >= thresholdTarget;
  const p0 = persona.baselineConversionP0;
  const budgetRemaining = Math.max(0, persona.budgetCapPeriod - persona.budgetUsedPeriod);

  // Guardrails evaluated deterministically before finalizing
  const guardrails: GuardrailStatus[] = [
    {
      name: 'DPDP Act 2023 Consent',
      passed: persona.dpdpConsent,
      detail: persona.dpdpConsent
        ? 'Explicit profiling opt-in active'
        : 'User opted out — falls back to non-personalized default',
    },
    {
      name: 'Period Budget Cap',
      passed: budgetRemaining >= 28,
      detail: `₹${budgetRemaining} remaining of ₹${persona.budgetCapPeriod} period cap`,
    },
    {
      name: 'Offer Frequency Cap (7d)',
      passed: persona.offersShown7d < persona.maxOffersPer7d,
      detail: `${persona.offersShown7d} of ${persona.maxOffersPer7d} rewards shown in last 7 days`,
    },
    {
      name: 'Cooldown Window',
      passed: persona.cooldownDaysRemaining === 0,
      detail:
        persona.cooldownDaysRemaining === 0
          ? 'No active cooldown restriction'
          : `${persona.cooldownDaysRemaining}d cooldown remaining`,
    },
    {
      name: 'Order State Safety',
      passed: !options?.hasInProgressOrder,
      detail: options?.hasInProgressOrder
        ? 'Active in-progress order blocks stacked reward'
        : 'No stacked or cancelled-order eligibility conflict',
    },
    {
      name: 'Honest Urgency Rule',
      passed: true,
      detail: 'No misleading countdown timers or fake scarcity',
    },
  ];

  const allPromoGuardrailsOk =
    persona.dpdpConsent &&
    persona.offersShown7d < persona.maxOffersPer7d &&
    persona.cooldownDaysRemaining === 0 &&
    !options?.hasInProgressOrder;

  // Candidate 1: Baseline No Offer (always EIV = ₹0)
  const noOfferReasonCode =
    persona.archetype === 'type2_frequent_high'
      ? 'type2_frequent_highaov_protect_margin_no_offer'
      : persona.archetype === 'type5_deal_seeking' && !allPromoGuardrailsOk
        ? 'type5_frequency_cap_cooldown_no_offer'
        : 'baseline_zero_subsidy_no_offer';

  const noOfferCandidate: CandidateScore = {
    actionType: 'no_offer',
    label:
      persona.archetype === 'type5_deal_seeking' && !allPromoGuardrailsOk
        ? 'No Offer — Cooldown Active'
        : 'No Offer — Protect Margin',
    reasonCode: noOfferReasonCode,
    estimatedP0: p0,
    estimatedPa: p0,
    cartMarginInr: roundInr(cartTotal * persona.marginRateBase),
    incrementalBasketInr: 0,
    rewardCostInr: 0,
    eivInr: 0,
    eligible: true,
    selected: false,
  };

  // Candidate 2: Threshold Free Shake Nudge (or Unlocked Gift when threshold hit)
  // True Expected Contribution Bridge (matches Slide 4):
  //   EIV(a) = P(a) * (M_combo - C_reward) - P0 * M_base
  const baseMarginInr = cartTotal * persona.marginRateBase;
  const deltaBasket = amountToUnlock;
  const comboBasket = Math.max(cartTotal, thresholdTarget);
  const comboMargin = comboBasket * persona.marginRateCombo;
  const addonPa =
    persona.archetype === 'type1_frequent_small'
      ? thresholdUnlocked
        ? 0.91
        : 0.78
      : persona.archetype === 'type2_frequent_high'
        ? 0.9
        : persona.archetype === 'type4_dormant'
          ? 0.15
          : 0.48;
  const addonCost = cartPreset.rewardCogs;
  const addonEligible =
    allPromoGuardrailsOk &&
    !isColdStart &&
    persona.recencyDays < 30 &&
    budgetRemaining >= addonCost &&
    cartPreset.baseItem.inStock;

  const effectiveDeltaBasket = thresholdUnlocked
    ? Math.max(0, cartTotal - cartPreset.baseSubtotal)
    : deltaBasket;
  const effectiveCartMargin = thresholdUnlocked
    ? cartTotal * persona.marginRateCombo
    : persona.archetype === 'type2_frequent_high'
      ? baseMarginInr // Habitual high-ticket buyers already convert without stretching
      : comboMargin;
  const addonEiv = roundInr(
    addonPa * (effectiveCartMargin - addonCost) - p0 * baseMarginInr
  );

  const addonCandidate: CandidateScore = {
    actionType: thresholdUnlocked ? 'threshold_unlocked_gift' : 'threshold_addon_nudge',
    label: thresholdUnlocked
      ? `Unlocked · Free ${cartPreset.rewardName}`
      : `Add ₹${amountToUnlock} → Free Shake`,
    reasonCode: thresholdUnlocked
      ? 'type1_threshold_unlocked_merchant_gift'
      : 'type1_frequent_small_aov_margin_addon',
    estimatedP0: p0,
    estimatedPa: addonPa,
    cartMarginInr: roundInr(effectiveCartMargin),
    incrementalBasketInr: effectiveDeltaBasket,
    rewardCostInr: addonCost,
    eivInr: addonEiv,
    eligible: addonEligible,
    disqualifiedReason: !addonEligible
      ? isColdStart
        ? 'Insufficient history (<5 orders) for threshold stretch'
        : persona.recencyDays >= 30
          ? 'Dormant user (30+ days) routed to reactivation first'
          : !persona.dpdpConsent
            ? 'Blocked by DPDP profiling opt-out'
            : 'Blocked by budget/frequency guardrail'
      : undefined,
    selected: false,
  };

  // Candidate 3: Welcome-Back ₹40 Spark
  const sparkCost = 40;
  const sparkPa = persona.archetype === 'type4_dormant' ? 0.48 : Math.min(0.95, p0 + 0.03);
  const sparkMargin = cartTotal * persona.marginRateBase;
  const sparkEligible =
    allPromoGuardrailsOk &&
    !isColdStart &&
    persona.recencyDays >= 30 &&
    budgetRemaining >= sparkCost;
  const sparkEiv = roundInr(
    sparkPa * (sparkMargin - sparkCost) - p0 * baseMarginInr
  );

  const welcomeBackCandidate: CandidateScore = {
    actionType: 'welcome_back_spark',
    label: 'Welcome-Back ₹40 Spark',
    reasonCode: 'type4_dormant_onetime_reactivation_spark',
    estimatedP0: p0,
    estimatedPa: sparkPa,
    cartMarginInr: roundInr(sparkMargin),
    incrementalBasketInr: persona.archetype === 'type4_dormant' ? cartTotal : 0,
    rewardCostInr: sparkCost,
    eivInr: sparkEiv,
    eligible: sparkEligible,
    disqualifiedReason: !sparkEligible
      ? persona.recencyDays < 30
        ? `Not dormant (recency ${persona.recencyDays}d < 30d gate)`
        : !persona.dpdpConsent
          ? 'Blocked by DPDP profiling opt-out'
          : 'Guardrail restriction active'
      : undefined,
    selected: false,
  };

  // Candidate 4: Cold-Start Safe Cohort Default (zero subsidy milestone stamp)
  const coldStartCandidate: CandidateScore = {
    actionType: 'cold_start_cohort_default',
    label: 'Cohort Default · Milestone Stamp',
    reasonCode: isColdStart
      ? 'cold_start_low_confidence_cohort_default'
      : 'opt_out_non_personalized_default',
    estimatedP0: p0,
    estimatedPa: roundInr(Math.min(0.95, p0 + 0.03)),
    cartMarginInr: roundInr(cartTotal * persona.marginRateBase),
    incrementalBasketInr: 0,
    rewardCostInr: 0,
    eivInr: 2.1,
    eligible: isColdStart || !persona.dpdpConsent,
    disqualifiedReason:
      isColdStart || !persona.dpdpConsent
        ? undefined
        : 'Profile confidence >= 0.8 (mature archetype applies)',
    selected: false,
  };

  const candidates: CandidateScore[] = [
    addonCandidate,
    welcomeBackCandidate,
    coldStartCandidate,
    noOfferCandidate,
  ];

  // Select highest-EIV eligible candidate (with explicit safety restraint for Type 2 & opt-out)
  let winner: CandidateScore;
  if (!persona.dpdpConsent) {
    winner = coldStartCandidate;
    winner.reasonCode = 'dpdp_opt_out_safe_default';
    winner.label = 'Non-Personalized · Milestone Stamp';
  } else if (isColdStart) {
    winner = coldStartCandidate;
  } else {
    const eligible = candidates.filter((c) => c.eligible);
    winner = eligible.reduce((best, curr) => (curr.eivInr > best.eivInr ? curr : best), noOfferCandidate);
    if (winner.eivInr < 0) {
      winner = noOfferCandidate;
    }
  }

  candidates.forEach((c) => {
    c.selected = c.actionType === winner.actionType;
  });

  // Sort by EIV descending for clean score-race display
  candidates.sort((a, b) => b.eivInr - a.eivInr);

  const sourceBadge =
    winner.actionType === 'cold_start_cohort_default'
      ? 'COHORT_DEFAULT'
      : winner.actionType === 'no_offer'
        ? 'SIMULATED_FIXTURE'
        : 'SIMULATED_REWARD';

  const sourceLabel =
    sourceBadge === 'COHORT_DEFAULT'
      ? 'Cohort Default'
      : sourceBadge === 'SIMULATED_FIXTURE'
        ? 'Simulated Fixture'
        : 'Simulated Reward';

  const safeSummary = buildCustomerFacingSummary(winner, cartPreset, cartTotal, amountToUnlock);
  const templateCopy = buildDeterministicCopy(winner, persona, cartPreset, amountToUnlock);

  return {
    decisionId: makeDecisionId(persona.userId, cartPreset.id, cartTotal),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    userId: persona.userId,
    displayName: persona.displayName,
    archetype: persona.archetype,
    cartPresetId: cartPreset.id,
    cartTotal,
    thresholdTarget,
    amountToUnlock,
    thresholdUnlocked,
    selectedAction: winner.actionType,
    selectedLabel: winner.label,
    reasonCode: winner.reasonCode,
    sourceBadge,
    sourceLabel,
    confidence,
    isColdStartCohortDefault: isColdStart || !persona.dpdpConsent,
    rewardName: cartPreset.rewardName,
    rewardPerceivedValue: cartPreset.rewardPerceivedValue,
    candidateScores: candidates,
    guardrails,
    safeSummary,
    templateCopy,
    activeCopy: templateCopy,
    copySource: 'template_fallback',
  };
}

function buildCustomerFacingSummary(
  winner: CandidateScore,
  cartPreset: CartPreset,
  cartTotal: number,
  amountToUnlock: number
): string {
  switch (winner.actionType) {
    case 'threshold_addon_nudge':
      return `Cart is ₹${cartTotal}. Adding ₹${amountToUnlock} reaches ₹${cartPreset.thresholdTarget} and unlocks a complimentary ${cartPreset.rewardName}.`;
    case 'threshold_unlocked_gift':
      return `Cart reached ₹${cartTotal}, unlocking the complimentary ${cartPreset.rewardName} on this meal.`;
    case 'welcome_back_spark':
      return `One-time ₹40 welcome-back credit reserved to welcome a returning student back to ${cartPreset.restaurant}.`;
    case 'cold_start_cohort_default':
      return `Early-profile safe milestone stamp awarded while collecting 5 fulfilled orders to personalize future perks.`;
    case 'no_offer':
    default:
      return `No subsidy applied on this ₹${cartTotal} cart so promotional budget is preserved for persuadable meals.`;
  }
}

export function buildDeterministicCopy(
  winner: CandidateScore,
  persona: PersonaProfile,
  cartPreset: CartPreset,
  amountToUnlock: number
): string {
  switch (winner.actionType) {
    case 'threshold_addon_nudge':
      return `You are just ₹${amountToUnlock} away from unlocking a free ${cartPreset.rewardName}—add a quick side to turn tonight's bowl into a treat.`;
    case 'threshold_unlocked_gift':
      return `Threshold unlocked! Your complimentary ${cartPreset.rewardName} is paired with this order as a thank-you for building the combo.`;
    case 'welcome_back_spark':
      return `Good to see you back, ${persona.displayName.split(' ')[0]}—here is a one-time ₹40 welcome-back spark toward your next meal.`;
    case 'cold_start_cohort_default':
      return persona.dpdpConsent
        ? `Welcome aboard—collect your Foodfolio stamp today while we learn your real taste rhythm over your first 5 fulfilled orders.`
        : `Personalized profiling is paused per your preference, so you receive a neutral Foodfolio milestone stamp on this order.`;
    case 'no_offer':
    default:
      return `No coupon needed on this order—ARI holds back discounts on confident full-price carts so rewards go where they truly matter.`;
  }
}

/**
 * Architectural boundary helper:
 * Ensures Gemini ONLY receives customer-safe summary metadata,
 * never raw COGS, margin percentages, or internal eligibility rules.
 */
export function buildSafeCopyPayload(
  decision: DecisionResult,
  persona: PersonaProfile
): SafeCopyPayload {
  return {
    actionType: decision.selectedAction,
    reasonCode: decision.reasonCode,
    customerFacingSummary: decision.safeSummary,
    sourceBadge: decision.sourceBadge,
    personaName: persona.displayName.split(' ')[0],
    archetypeLabel: persona.archetypeLabel,
  };
}
