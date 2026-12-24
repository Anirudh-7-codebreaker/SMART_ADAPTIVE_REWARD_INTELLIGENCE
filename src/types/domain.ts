export type ArchetypeId =
  | 'type1_frequent_small'
  | 'type2_frequent_high'
  | 'type4_dormant'
  | 'type5_deal_seeking'
  | 'cold_start';

export type CartPresetId = 'biryani_239' | 'bowl_380';

export type ActionType =
  | 'threshold_addon_nudge'
  | 'threshold_unlocked_gift'
  | 'no_offer'
  | 'welcome_back_spark'
  | 'cold_start_cohort_default';

export type SourceBadge = 'SIMULATED_FIXTURE' | 'SIMULATED_REWARD' | 'COHORT_DEFAULT';

export type OrderStatus = 'PLACED' | 'FULFILLED' | 'CANCELLED' | 'REFUNDED';

export type McpSimulationMode = 'normal' | 'rate_limited_429' | 'unauth_401';

export type AppMode = 'foodfolio' | 'ari_console';

export type AppView =
  | 'home'
  | 'likings'
  | 'favorites'
  | 'journey'
  | 'badges'
  | 'discover'
  | 'rewards'
  | 'profile';

export type CatalogItemKind = 'Dish' | 'Restaurant';

export interface AffinityItem {
  id: string;
  title: string;
  subtitleLabel: string;
  description: string;
  affinityPct: number;
  imageUrl: string;
  source: 'user' | 'ari_inferred';
  cuisineKey: string;
}

export interface CatalogItem {
  id: string;
  title: string;
  kind: CatalogItemKind;
  cuisine: string;
  tagLabel: string;
  description: string;
  personalizationReason: string;
  signalNote: string;
  imageUrl: string;
  priceInr?: number;
  isEmergingCuisine?: boolean;
}

export type JourneyEventKind = 'order' | 'discovery' | 'favourite' | 'milestone' | 'collection';

export interface JourneyEvent {
  id: string;
  userId: string;
  kind: JourneyEventKind;
  verbLabel: string;
  title: string;
  dateLabel: string;
  note?: string;
  imageUrl: string;
  ariObservation?: string;
}

export type BadgeIconKind = 'biryani' | 'cafe' | 'street' | 'compass' | 'heart' | 'spark';

export interface BadgeItem {
  id: string;
  userId: string;
  title: string;
  description: string;
  condition: string;
  progress: number;
  target: number;
  earned: boolean;
  unlockedDate?: string;
  icon: BadgeIconKind;
  accentTint: string;
  accentInk: string;
}

export type DemoRewardStatus = 'eligible' | 'unlocked' | 'saved' | 'redeemed' | 'expired' | 'none';

export interface DemoRewardCard {
  id: string;
  userId: string;
  kicker: string;
  title: string;
  subtitle: string;
  reason: string;
  conditions: string;
  status: DemoRewardStatus;
  icon: 'coffee' | 'compass' | 'gift' | 'shield';
  requiresCuisine?: string;
}

export interface RewardHistoryRecord {
  id: string;
  userId: string;
  rewardId: string;
  title: string;
  status: 'Saved (Demo)' | 'Redeemed (Demo)';
  timestampLabel: string;
  note: string;
}

export interface AriActivityEvent {
  id: string;
  userId: string;
  category: 'Profile' | 'Behaviour' | 'Discovery' | 'Reward' | 'Engagement';
  title: string;
  detail: string;
  origin: 'user_input' | 'behaviour_signal' | 'ari_inference' | 'business_rule';
  timestampLabel: string;
}

export interface AriGeneratedInsight {
  headline: string;
  message: string;
  historySignals: string[];
  suggestedNext: string;
  rewardNote: string;
  source: 'gemini' | 'local_fallback';
  model?: string;
  generatedAt: string;
  errorMessage?: string;
}

export interface ConfidenceDimensions {
  taste: number;
  frequency: number;
  spend: number;
  overall: number;
}

export type SpiceLevel = 'Mild' | 'Medium' | 'Spicy';

export interface FoodPreferences {
  preferredCuisines: string[];
  favouriteDishes: string[];
  /** Strictly voluntary user-entered dietary notes; never inferred automatically. */
  dietaryNotes: string[];
  restaurantCategories: string[];
  budgetMinInr?: number;
  budgetMaxInr?: number;
  spiceLevel: SpiceLevel;
  discoveryInterests: string[];
}

export interface TasteMixSegment {
  label: string;
  pct: number;
  color: string;
}

export interface MealTimeMix {
  lunch: number;
  snacks: number;
  dinner: number;
}

export interface PersonaProfile {
  userId: string;
  displayName: string;
  handle: string;
  archetype: ArchetypeId;
  archetypeLabel: string;
  shortTag: string;
  campus: string;
  studentContext?: string;
  bio: string;
  avatarUrl: string | null;
  monogram: string;
  monogramTint: string;
  recencyDays: number;
  frequency28d: number;
  personalAov: number;
  personalMedian: number;
  personalP75: number;
  orderCountTotal: number;
  baselineConversionP0: number;
  marginRateBase: number;
  marginRateCombo: number;
  tasteTags: string[];
  favoriteRestaurants: string[];
  budgetUsedPeriod: number;
  budgetCapPeriod: number;
  offersShown7d: number;
  maxOffersPer7d: number;
  cooldownDaysRemaining: number;
  dpdpConsent: boolean;
  streakCount: number;
  milestoneCount: number;
  milestoneTarget: number;
  couponUsagePct?: number;
  engagementLabel?: string;
  tasteMix?: TasteMixSegment[];
  mealTimeMix?: MealTimeMix;
  preferences?: FoodPreferences;
}

export interface CartItem {
  sku: string;
  name: string;
  restaurant: string;
  price: number;
  qty: number;
  isAddon?: boolean;
  inStock: boolean;
}

export interface AddonOption {
  sku: string;
  name: string;
  description: string;
  price: number;
  inStock: boolean;
}

export interface CartPreset {
  id: CartPresetId;
  label: string;
  restaurant: string;
  locality: string;
  baseSubtotal: number;
  thresholdTarget: number;
  imageUrl: string;
  rewardName: string;
  rewardImageUrl: string;
  rewardPerceivedValue: number;
  rewardCogs: number;
  baseItem: CartItem;
  addons: AddonOption[];
}

export interface RewardCatalogItem {
  rewardId: string;
  label: string;
  actionType: ActionType;
  fundingParty: 'merchant' | 'platform' | 'cofunded' | 'none';
  estimatedCogsInr: number;
  perceivedValueInr: number;
  minCartValue: number;
  isLiveMcp: boolean;
  description: string;
}

export interface OrderEvent {
  orderId: string;
  userId: string;
  restaurant: string;
  dishTitle: string;
  amount: number;
  status: OrderStatus;
  orderedAt: string;
  note: string;
}

export interface FoodMemory {
  memoryId: string;
  userId: string;
  orderId: string;
  restaurant: string;
  dishTitle: string;
  dateLabel: string;
  note: string;
  tags: string[];
  isHidden: boolean;
  imageUrl?: string;
}

export interface Collection {
  collectionId: string;
  userId: string;
  title: string;
  subtitle: string;
  itemNames: string[];
}

export interface Achievement {
  achievementId: string;
  userId: string;
  title: string;
  caption: string;
  progress: number;
  target: number;
  unlocked: boolean;
  stampCode: string;
}

export interface CandidateScore {
  actionType: ActionType;
  label: string;
  reasonCode: string;
  estimatedP0: number;
  estimatedPa: number;
  cartMarginInr: number;
  incrementalBasketInr: number;
  rewardCostInr: number;
  eivInr: number;
  eligible: boolean;
  disqualifiedReason?: string;
  selected: boolean;
}

export interface GuardrailStatus {
  name: string;
  passed: boolean;
  detail: string;
}

export interface DecisionResult {
  decisionId: string;
  timestamp: string;
  userId: string;
  displayName: string;
  archetype: ArchetypeId;
  cartPresetId: CartPresetId;
  cartTotal: number;
  thresholdTarget: number;
  amountToUnlock: number;
  thresholdUnlocked: boolean;
  selectedAction: ActionType;
  selectedLabel: string;
  reasonCode: string;
  sourceBadge: SourceBadge;
  sourceLabel: string;
  confidence: ConfidenceDimensions;
  isColdStartCohortDefault: boolean;
  rewardName: string;
  rewardPerceivedValue: number;
  candidateScores: CandidateScore[];
  guardrails: GuardrailStatus[];
  safeSummary: string;
  templateCopy: string;
  activeCopy: string;
  copySource: 'gemini' | 'template_fallback';
  copyNote?: string;
}

export interface AuditLogEntry {
  decisionId: string;
  timestamp: string;
  userId: string;
  displayName: string;
  archetypeLabel: string;
  cartPresetLabel: string;
  cartTotal: number;
  selectedAction: ActionType;
  selectedLabel: string;
  reasonCode: string;
  topEivInr: number;
  sourceLabel: string;
  copySource: 'gemini' | 'template_fallback';
  guardrailsPassed: number;
  guardrailsTotal: number;
  uiCopy: string;
  candidateScores: CandidateScore[];
}

export interface CompanionSuggestion {
  title: string;
  restaurant: string;
  priceInr: number;
  why: string;
  tag: string;
}

export interface SafeCopyPayload {
  actionType: ActionType;
  reasonCode: string;
  customerFacingSummary: string;
  sourceBadge: SourceBadge;
  personaName: string;
  archetypeLabel: string;
}
