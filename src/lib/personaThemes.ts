import type { ArchetypeId, PersonaProfile } from '../types/domain';

export interface PersonaThemeTokens {
  id: ArchetypeId;
  moodName: string;
  canvas: string;
  surface: string;
  surfaceSubtle: string;
  hairline: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentText: string;
  greetingPrefix: string;
  heroHeadline: (firstName: string) => string;
  heroVoice: string;
  chapterTitle: string;
  milestoneHeadline: string;
  memoriesSubtitle: string;
  collectionsSubtitle: string;
  cartBridgeHeading: string;
  cartBridgeCta: string;
  voiceSignature: string;
  orderRhythmLabel: string;
}

export const PERSONA_THEMES: Record<ArchetypeId, PersonaThemeTokens> = {
  type1_frequent_small: {
    id: 'type1_frequent_small',
    moodName: 'Saffron Campus Edition',
    canvas: '#FAF6F0',
    surface: '#FFFFFF',
    surfaceSubtle: '#F5EDE2',
    hairline: '#E8DDD0',
    accent: '#FC8019',
    accentHover: '#E56E0C',
    accentSoft: '#FFF0E2',
    accentText: '#C25600',
    greetingPrefix: 'Good evening',
    heroHeadline: (firstName) => `Hey ${firstName}, your next shake is close.`,
    heroVoice:
      'You know the rhythm between late labs and hot biryani. Every small stretch you make here earns real value—never filler coupons.',
    chapterTitle: 'The Smart Stretcher Journal',
    milestoneHeadline: 'Your reward stamp passport',
    memoriesSubtitle: 'Saved automatically from fulfilled meals only. Hide anything anytime.',
    collectionsSubtitle: 'Quick pairings built around your favorite solo comfort meals.',
    cartBridgeHeading: 'Live in your bag right now',
    cartBridgeCta: 'See your shake progress',
    voiceSignature: 'Energetic · Value-smart · Streak-ready',
    orderRhythmLabel: 'Orders every 2–3 days · Avg ₹260',
  },
  type2_frequent_high: {
    id: 'type2_frequent_high',
    moodName: 'Forest Atelier Edition',
    canvas: '#F5F7F5',
    surface: '#FFFFFF',
    surfaceSubtle: '#EAEFEA',
    hairline: '#DCE3DC',
    accent: '#1B6B46',
    accentHover: '#145336',
    accentSoft: '#E8F3ED',
    accentText: '#145336',
    greetingPrefix: 'Welcome back',
    heroHeadline: (firstName) => `A calm table awaits, ${firstName}.`,
    heroVoice:
      'No noisy pop-ups or unnecessary coupon banners. You dine at full conviction, so your Foodfolio stays quiet, curated, and uncluttered.',
    chapterTitle: 'The Curator’s Monograph',
    milestoneHeadline: 'Patron recognition ledger',
    memoriesSubtitle: 'A quiet archive of studio dinners and weekend tables you chose to keep.',
    collectionsSubtitle: 'Thoughtfully grouped orders ready for your next critique night.',
    cartBridgeHeading: 'Quiet checkout posture',
    cartBridgeCta: 'Inspect margin protection',
    voiceSignature: 'Calm · Curated · Distraction-free',
    orderRhythmLabel: 'Consistent regular · Avg ₹620',
  },
  type4_dormant: {
    id: 'type4_dormant',
    moodName: 'Amber Dusk Edition',
    canvas: '#FBF7F0',
    surface: '#FFFFFF',
    surfaceSubtle: '#F3EBDD',
    hairline: '#E6DAC6',
    accent: '#B45309',
    accentHover: '#92400E',
    accentSoft: '#FEF2DA',
    accentText: '#92400E',
    greetingPrefix: 'It’s been a while',
    heroHeadline: (firstName) => `Good to see you again, ${firstName}.`,
    heroVoice:
      'Forty-two days is a long break from late-night dum biryani. Your old favorites are still warm, and a one-time welcome spark is waiting whenever you’re ready.',
    chapterTitle: 'The Returning Table',
    milestoneHeadline: 'Pick up where you left off',
    memoriesSubtitle: 'Highlights saved from your last exam sprint before you paused.',
    collectionsSubtitle: 'Comfort picks we kept tucked away for your comeback meal.',
    cartBridgeHeading: 'One-time welcome spark ready',
    cartBridgeCta: 'Open your welcome offer',
    voiceSignature: 'Warm · Nostalgic · Unhurried',
    orderRhythmLabel: '42 days since last order · Returning',
  },
  type5_deal_seeking: {
    id: 'type5_deal_seeking',
    moodName: 'Terracotta Savvy Edition',
    canvas: '#FAF6F4',
    surface: '#FFFFFF',
    surfaceSubtle: '#F3EAE6',
    hairline: '#E6D8D1',
    accent: '#C2410C',
    accentHover: '#9A3412',
    accentSoft: '#FFEDD5',
    accentText: '#9A3412',
    greetingPrefix: 'Smart picks today',
    heroHeadline: (firstName) => `Value without guesswork, ${firstName}.`,
    heroVoice:
      'You spot great deals quickly—so instead of flat coupon addiction, your feed highlights capped value combos and clear eligibility checks.',
    chapterTitle: 'The Savvy Value Ledger',
    milestoneHeadline: 'Non-monetary perk tracker',
    memoriesSubtitle: 'Orders saved with transparent discount history and fair terms.',
    collectionsSubtitle: 'Best-value pairings under your typical ticket size.',
    cartBridgeHeading: 'Guarded offer posture',
    cartBridgeCta: 'Inspect discount guardrail',
    voiceSignature: 'Transparent · Value-led · Guarded',
    orderRhythmLabel: 'Coupon-active · Avg ₹285',
  },
  cold_start: {
    id: 'cold_start',
    moodName: 'Porcelain First-Chapter Edition',
    canvas: '#F7F5F2',
    surface: '#FFFFFF',
    surfaceSubtle: '#EFECE7',
    hairline: '#E4DFD7',
    accent: '#D96514',
    accentHover: '#B8520E',
    accentSoft: '#FDF0E6',
    accentText: '#9E450A',
    greetingPrefix: 'Welcome to Foodfolio',
    heroHeadline: (firstName) => `Your taste story begins here, ${firstName}.`,
    heroVoice:
      'With two fulfilled meals logged so far, we’re still listening—not guessing. Three more completed orders unlock your personalized rhythm.',
    chapterTitle: 'First Campus Chapter',
    milestoneHeadline: 'Calibration stamp progress',
    memoriesSubtitle:
      'Only fulfilled orders become memories—cancelled attempts are automatically excluded.',
    collectionsSubtitle: 'Starter shelves waiting to grow with your favorite campus finds.',
    cartBridgeHeading: 'Neutral starter perk',
    cartBridgeCta: 'View calibration cart',
    voiceSignature: 'Gentle · Transparent · Early chapter',
    orderRhythmLabel: '2 of 5 fulfilled orders · Learning palate',
  },
};

export function getPersonaTheme(persona: PersonaProfile): PersonaThemeTokens {
  return PERSONA_THEMES[persona.archetype] ?? PERSONA_THEMES.type1_frequent_small;
}
