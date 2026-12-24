import type { FoodfolioUserProfile } from '../data/foodfolioData';
import type {
  AffinityItem,
  AriGeneratedInsight,
  BadgeItem,
  CatalogItem,
  JourneyEvent,
} from '../types/domain';

export interface AriInsightInputContext {
  user: FoodfolioUserProfile;
  affinities: AffinityItem[];
  favorites: CatalogItem[];
  journey: JourneyEvent[];
  badges: BadgeItem[];
  discoverItems: CatalogItem[];
}

/**
 * Deterministic history-grounded fallback used while the server request resolves
 * or when Gemini is unavailable (always transparently labeled 'local_fallback').
 */
export function buildLocalAriInsight(
  ctx: AriInsightInputContext,
  errorMessage?: string
): AriGeneratedInsight {
  const { user, affinities, favorites, journey, badges, discoverItems } = ctx;
  const topAff = [...affinities].sort((a, b) => b.affinityPct - a.affinityPct)[0];
  const secondAff = [...affinities].sort((a, b) => b.affinityPct - a.affinityPct)[1];
  const latestFav = favorites[0];
  const latestJourney = journey[0];
  const inProgressBadge = badges.find((b) => !b.earned);
  const nextDiscover = discoverItems[0];

  let headline = user.ariCardTitle;
  let message = user.ariCardBody;

  if (user.archetypeKey === 'type4_dormant') {
    headline = `Welcome back, ${user.firstName}.`;
    message = latestFav
      ? `It has been ${user.recencyDays} days since your last visit, and ${latestFav.title} is still saved in your Foodfolio. ${topAff ? `Your ${topAff.title} preference (${topAff.affinityPct}%)` : 'Your taste profile'} shapes your calm return picks.`
      : `It has been ${user.recencyDays} days since your last order. ARI kept your taste profile warm with zero spam.`;
  } else if (user.archetypeKey === 'cold_start') {
    headline = 'Getting to know you.';
    message = `With ${user.orderCountTotal} completed orders so far, ARI keeps suggestions broad and gentle${latestFav ? ` around ${latestFav.title}` : ''} until your personal rhythm settles.`;
  } else if (user.archetypeKey === 'type2_frequent_high') {
    headline = 'Steady taste, no nudge.';
    message = `Your ${user.frequency28d} orders in 28 days${latestFav ? ` and love for ${latestFav.title}` : ''} show strong full-price habits — so ARI leans on fresh discovery over coupon prompts.`;
  } else if (user.archetypeKey === 'type5_deal_seeking') {
    headline = 'Smarter value, less noise.';
    message = `Across ${user.frequency28d} recent orders${topAff ? ` leaning toward ${topAff.title}` : ''}, ARI paces promotions and highlights balanced pairings instead of flat discount alerts.`;
  } else if (topAff && latestFav) {
    message = `Because you keep returning to ${latestFav.title} and lean ${topAff.affinityPct}% toward ${topAff.title}${secondAff ? ` (plus ${secondAff.title})` : ''}, ARI tuned these picks around warm, familiar flavours.`;
  }

  const historySignals: string[] = [];
  if (topAff) {
    historySignals.push(`${topAff.title} affinity (${topAff.affinityPct}%)`);
  }
  if (latestFav) {
    historySignals.push(`Saved favourite: ${latestFav.title}`);
  }
  if (latestJourney) {
    historySignals.push(`Recent journey: ${latestJourney.verbLabel} — ${latestJourney.title} (${latestJourney.dateLabel})`);
  } else {
    historySignals.push(`Activity: ${user.frequency28d} orders in 28d · ₹${user.personalAov} avg`);
  }

  const suggestedNext = nextDiscover
    ? inProgressBadge
      ? `Try exploring ${nextDiscover.title} (${nextDiscover.cuisine}) to advance your ${inProgressBadge.title} badge (${inProgressBadge.progress}/${inProgressBadge.target}).`
      : `Explore ${nextDiscover.title} in Discover — picked for your ${nextDiscover.cuisine} curiosity.`
    : 'Save a dish from Discover to keep sharpening your Foodfolio profile.';

  const rewardNote =
    user.archetypeKey === 'type2_frequent_high'
      ? 'No promotional offer is applied — illustrative margin-protection rule.'
      : 'Illustrative demo insight only — no live Swiggy coupon or redemption is connected.';

  return {
    headline,
    message,
    historySignals: historySignals.slice(0, 3),
    suggestedNext,
    rewardNote,
    source: 'local_fallback',
    generatedAt: new Date().toISOString(),
    errorMessage,
  };
}
