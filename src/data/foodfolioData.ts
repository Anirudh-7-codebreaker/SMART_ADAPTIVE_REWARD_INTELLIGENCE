import { SEED_PERSONAS } from './seedData';
import type {
  AffinityItem,
  ArchetypeId,
  AriActivityEvent,
  BadgeItem,
  CatalogItem,
  Collection,
  DemoRewardCard,
  JourneyEvent,
  RewardHistoryRecord,
} from '../types/domain';

export const FOODFOLIO_STORAGE_KEY = 'foodfolio_ari_state_v2';

export const FOODFOLIO_ASSETS = {
  biryaniMeal: '/src/assets/images/biryani_meal_1797749146051.jpg',
  studentBowl: '/src/assets/images/student_bowl_1797749143779.jpg',
  chocolateShake: '/src/assets/images/chocolate_shake_1797749145821.jpg',
  avatarType1: '/src/assets/images/avatar_type1_1797749145524.jpg',
  avatarType2: '/src/assets/images/avatar_type2_1797749145337.jpg',
  smokyButterChicken: '/src/assets/images/smoky_butter_chicken_1797874393186.jpg',
  dalMakhaniNaan: '/src/assets/images/dal_makhani_naan_1797874394458.jpg',
  sundayPancakes: '/src/assets/images/sunday_pancakes_1797874394583.jpg',
  seoulBibimbapBowl: '/src/assets/images/seoul_bibimbap_bowl_1797874393826.jpg',
  oldTownPaniPuri: '/src/assets/images/old_town_pani_puri_1797874393513.jpg',
  slowBrewLatte: '/src/assets/images/slow_brew_latte_1797874396774.jpg',
} as const;

export interface FoodfolioUserProfile {
  userId: string;
  firstName: string;
  displayName: string;
  monogram: string;
  monogramBg: string;
  monogramInk: string;
  avatarUrl: string | null;
  handle: string;
  contextLabel: string;
  archetypeLabel: string;
  archetypeKey: ArchetypeId | 'foodfolio_primary';
  heroKicker: string;
  heroHeadingLine1: string;
  heroHeadingLine2: string;
  heroSubcopy: string;
  heroTags: string[];
  heroFeaturedLabel: string;
  heroFeaturedTitle: string;
  heroFeaturedEdition: string;
  heroImageUrl: string;
  favouriteFlavour: string;
  favouriteFlavourNote: string;
  spiceLevel: 'Mild' | 'Medium' | 'Spicy';
  typicalBudgetRange: string;
  recencyDays: number;
  frequency28d: number;
  personalAov: number;
  orderCountTotal: number;
  dpdpConsent: boolean;
  isDefaultRiya: boolean;
  ariCardTitle: string;
  ariCardBody: string;
  ariFeaturedRewardId: string;
  ariFeaturedRewardTitle: string;
  ariFeaturedRewardSubtitle: string;
  /** Voluntary dietary notes entered by user; never inferred automatically. */
  dietaryNotes: string[];
}

export interface FoodfolioCollection {
  collectionId: string;
  userId: string;
  title: string;
  subtitle: string;
  itemIds: string[];
}

export interface FoodfolioStoreState {
  version: 2;
  activeUserId: string;
  users: FoodfolioUserProfile[];
  catalog: CatalogItem[];
  affinitiesByUser: Record<string, AffinityItem[]>;
  favoriteIdsByUser: Record<string, string[]>;
  collections: FoodfolioCollection[];
  journeyEvents: JourneyEvent[];
  badges: BadgeItem[];
  rewards: DemoRewardCard[];
  rewardHistory: RewardHistoryRecord[];
  ariActivity: AriActivityEvent[];
}

/** Shared catalog matching all 8 uploaded foodfolio. screenshots */
export const FOODFOLIO_CATALOG: CatalogItem[] = [
  {
    id: 'cat-hyd-biryani',
    title: 'Hyderabadi Dum Biryani',
    kind: 'Dish',
    cuisine: 'Hyderabadi',
    tagLabel: 'All-time favourite',
    description: 'Slow-cooked saffron basmati layered with spiced herbs and crisp fried onions.',
    personalizationReason: 'Matches your highest affinity (96%) for fragrant, slow-cooked biryani.',
    signalNote: 'Strongest repeat preference in your taste edit.',
    imageUrl: FOODFOLIO_ASSETS.biryaniMeal,
    priceInr: 299,
  },
  {
    id: 'cat-dal-makhani',
    title: 'Dal Makhani & Naan',
    kind: 'Dish',
    cuisine: 'North Indian',
    tagLabel: 'Comfort pick',
    description: 'Velvety black lentils simmered overnight, served alongside blistered garlic naan.',
    personalizationReason: 'Aligned with your love for rich North Indian gravies and warm spices.',
    signalNote: 'Saved as a go-to weekend comfort staple.',
    imageUrl: FOODFOLIO_ASSETS.dalMakhaniNaan,
    priceInr: 279,
  },
  {
    id: 'cat-sunday-table',
    title: 'The Sunday Table',
    kind: 'Restaurant',
    cuisine: 'Brunch',
    tagLabel: 'Weekend ritual',
    description: 'Sunlit brunch café famous for stacked blueberry pancakes and slow pour-overs.',
    personalizationReason: 'Pairs with your high Café Food affinity and relaxed weekend habits.',
    signalNote: 'Saved café spot in your Cafés I Love collection.',
    imageUrl: FOODFOLIO_ASSETS.sundayPancakes,
    priceInr: 340,
  },
  {
    id: 'cat-butter-chicken',
    title: 'Smoky Butter Chicken',
    kind: 'Dish',
    cuisine: 'North Indian',
    tagLabel: 'Recommended dish',
    description: 'Char-grilled tikka folded into smoky tomato gravy with toasted kasuri methi.',
    personalizationReason: 'Picked for you because you love North Indian flavours.',
    signalNote: 'ARI matched this to your 92% North Indian affinity.',
    imageUrl: FOODFOLIO_ASSETS.smokyButterChicken,
    priceInr: 329,
  },
  {
    id: 'cat-slow-brew',
    title: 'The Slow Brew',
    kind: 'Restaurant',
    cuisine: 'Coffee',
    tagLabel: 'Café discovery',
    description: 'A quiet new spot for your next coffee-and-brunch outing.',
    personalizationReason: 'A quiet new spot tailored to your 85% Café Food affinity.',
    signalNote: 'Matches your relaxed meal style preference.',
    imageUrl: FOODFOLIO_ASSETS.slowBrewLatte,
    priceInr: 220,
  },
  {
    id: 'cat-seoul-bowl',
    title: 'Seoul Market Bowl',
    kind: 'Dish',
    cuisine: 'Korean',
    tagLabel: 'New cuisine',
    description: 'A new cuisine to try if you like the bold, tangy contrasts of street food.',
    personalizationReason: 'Bridges your street food curiosity into an emerging Korean bowl.',
    signalNote: 'ARI detected emerging interest in Korean flavours.',
    imageUrl: FOODFOLIO_ASSETS.seoulBibimbapBowl,
    priceInr: 349,
    isEmergingCuisine: true,
  },
  {
    id: 'cat-pani-puri',
    title: 'Old Town Pani Puri',
    kind: 'Dish',
    cuisine: 'Street food',
    tagLabel: 'Local discovery',
    description: 'A crisp, tangy bite for your street food trail.',
    personalizationReason: 'Recommended from your 78% Street Food exploration score.',
    signalNote: 'Fits quick evening cravings and tangy spice contrasts.',
    imageUrl: FOODFOLIO_ASSETS.oldTownPaniPuri,
    priceInr: 140,
  },
  {
    id: 'cat-tandoor-bowl',
    title: 'Charred Paneer Grain Bowl',
    kind: 'Dish',
    cuisine: 'Modern Bowls',
    tagLabel: 'Campus pick',
    description: 'Balanced smoky paneer, seasoned rice, pickled slaw, and mint yogurt drizzle.',
    personalizationReason: 'Popular solo lunch pick for balanced campus meal routines.',
    signalNote: 'Frequent weekday bowl choice across demo profiles.',
    imageUrl: FOODFOLIO_ASSETS.studentBowl,
    priceInr: 310,
  },
  {
    id: 'cat-chocolate-shake',
    title: 'Thick Dark Chocolate Shake',
    kind: 'Dish',
    cuisine: 'Café',
    tagLabel: 'Demo pairing',
    description: 'Rich cold-blended cocoa shake featured in the illustrative side-pairing reward.',
    personalizationReason: 'Classic low-friction pairing for café and biryani orders.',
    signalNote: 'Featured in the demo A shake on the side perk.',
    imageUrl: FOODFOLIO_ASSETS.chocolateShake,
    priceInr: 110,
  },
];

function mapArchetypeUsers(): FoodfolioUserProfile[] {
  const tints: Record<string, { bg: string; ink: string; heroImg: string; flavour: string }> = {
    'usr-type1-aarav': {
      bg: '#FDE8D8',
      ink: '#B44318',
      heroImg: FOODFOLIO_ASSETS.studentBowl,
      flavour: 'Bold & smoky',
    },
    'usr-type2-meera': {
      bg: '#E8F3EC',
      ink: '#156A3B',
      heroImg: FOODFOLIO_ASSETS.sundayPancakes,
      flavour: 'Fresh & coastal',
    },
    'usr-type4-kabir': {
      bg: '#FBF1D9',
      ink: '#9A5B0A',
      heroImg: FOODFOLIO_ASSETS.dalMakhaniNaan,
      flavour: 'Classic & homestyle',
    },
    'usr-cold-diya': {
      bg: '#EFEBE4',
      ink: '#5A4F45',
      heroImg: FOODFOLIO_ASSETS.slowBrewLatte,
      flavour: 'Mild & balanced',
    },
    'usr-type5-rohan': {
      bg: '#FBE6DC',
      ink: '#9A3412',
      heroImg: FOODFOLIO_ASSETS.oldTownPaniPuri,
      flavour: 'Crisp & tangy',
    },
  };

  return SEED_PERSONAS.map((p) => {
    const firstName = p.displayName.split(' ')[0];
    const style = tints[p.userId] ?? {
      bg: '#FBF0E7',
      ink: '#B44318',
      heroImg: FOODFOLIO_ASSETS.biryaniMeal,
      flavour: 'Warm & spiced',
    };

    const ariMeta =
      p.archetype === 'type2_frequent_high'
        ? {
            title: 'Habitual, no nudge needed.',
            body: 'You already dine at full margin consistently. ARI protects reward equity and focuses on curated discovery instead.',
            rewardTitle: 'No offer · Margin protected',
            rewardSub: 'Discovery mode active',
          }
        : p.archetype === 'type4_dormant'
          ? {
              title: 'Welcome back, gently.',
              body: `It has been ${p.recencyDays} days since your last order. ARI prepared one calm reactivation note with zero clutter.`,
              rewardTitle: 'Welcome-back demo spark',
              rewardSub: 'Demo eligible (once)',
            }
          : p.archetype === 'cold_start'
            ? {
                title: 'Still learning your palate.',
                body: 'With only 2 completed orders, ARI avoids premature guessing and offers safe cohort-first picks while you explore.',
                rewardTitle: 'Explorer starter guide',
                rewardSub: 'No spend required',
              }
            : p.archetype === 'type5_deal_seeking'
              ? {
                  title: 'Balanced value, less noise.',
                  body: 'ARI notices heavy coupon checks (83%) and paces promotions with structured pairings instead of flat discount alerts.',
                  rewardTitle: 'Smart combo pairing',
                  rewardSub: 'Frequency-guarded demo',
                }
              : {
                  title: 'A little more value.',
                  body: 'You love solo bowls and biryani nights. Here is an illustrative threshold pairing matched to your usual comfort order.',
                  rewardTitle: 'A shake on the side',
                  rewardSub: 'Demo reward',
                };

    return {
      userId: p.userId,
      firstName,
      displayName: p.displayName,
      monogram: p.monogram,
      monogramBg: style.bg,
      monogramInk: style.ink,
      avatarUrl: p.avatarUrl,
      handle: p.handle,
      contextLabel: p.campus,
      archetypeLabel: p.archetypeLabel,
      archetypeKey: p.archetype,
      heroKicker: 'DEMO ARCHETYPE FOODFOLIO',
      heroHeadingLine1: `Hey, ${firstName}.`,
      heroHeadingLine2: 'This is your taste.',
      heroSubcopy: p.bio,
      heroTags: p.tasteTags.slice(0, 3),
      heroFeaturedLabel: 'FROM YOUR ARCHETYPE',
      heroFeaturedTitle: p.preferences?.favouriteDishes[0] ?? 'Signature Bowl',
      heroFeaturedEdition: '01 / DEMO PROFILE',
      heroImageUrl: style.heroImg,
      favouriteFlavour: style.flavour,
      favouriteFlavourNote: `${p.preferences?.spiceLevel ?? 'Medium'} spice · Typical ₹${p.preferences?.budgetMinInr ?? 220}–₹${p.preferences?.budgetMaxInr ?? 380}`,
      spiceLevel: p.preferences?.spiceLevel ?? 'Medium',
      typicalBudgetRange: `₹${p.preferences?.budgetMinInr ?? 220}–₹${p.preferences?.budgetMaxInr ?? 380}`,
      recencyDays: p.recencyDays,
      frequency28d: p.frequency28d,
      personalAov: p.personalAov,
      orderCountTotal: p.orderCountTotal,
      dpdpConsent: p.dpdpConsent,
      isDefaultRiya: false,
      ariCardTitle: ariMeta.title,
      ariCardBody: ariMeta.body,
      ariFeaturedRewardId: `rw-${p.userId}-1`,
      ariFeaturedRewardTitle: ariMeta.rewardTitle,
      ariFeaturedRewardSubtitle: ariMeta.rewardSub,
      dietaryNotes: [...(p.preferences?.dietaryNotes ?? [])],
    };
  });
}

export const RIYA_DEFAULT_PROFILE: FoodfolioUserProfile = {
  userId: 'usr-riya',
  firstName: 'Riya',
  displayName: 'Riya Sharma',
  monogram: 'R',
  monogramBg: '#F4DFD1',
  monogramInk: '#B44318',
  avatarUrl: null,
  handle: '@riya.foodfolio',
  contextLabel: 'Campus Explorer · Hostel',
  archetypeLabel: 'Primary Foodfolio · Biryani & Café Explorer',
  archetypeKey: 'foodfolio_primary',
  heroKicker: 'YOUR PERSONAL FOOD WORLD',
  heroHeadingLine1: 'Hey, Riya.',
  heroHeadingLine2: 'This is your taste.',
  heroSubcopy:
    'Your favourites, discoveries and little food adventures — all in one place that feels like you.',
  heroTags: ['Biryani Lover', 'North Indian', 'Café Explorer'],
  heroFeaturedLabel: 'FROM YOUR FAVOURITES',
  heroFeaturedTitle: 'Hyderabadi Dum Biryani',
  heroFeaturedEdition: '01 / THE TASTE EDIT',
  heroImageUrl: FOODFOLIO_ASSETS.biryaniMeal,
  favouriteFlavour: 'Warm & spiced',
  favouriteFlavourNote: 'Rich saffron rice, tandoor warmth, slow weekend coffee.',
  spiceLevel: 'Medium',
  typicalBudgetRange: '₹250–₹400',
  recencyDays: 2,
  frequency28d: 8,
  personalAov: 318,
  orderCountTotal: 24,
  dpdpConsent: true,
  isDefaultRiya: true,
  ariCardTitle: 'A little more you.',
  ariCardBody: "You love a good café discovery. Here's a little something for the next one.",
  ariFeaturedRewardId: 'rw-riya-shake',
  ariFeaturedRewardTitle: 'A shake on the side',
  ariFeaturedRewardSubtitle: 'Demo reward',
  dietaryNotes: [],
};

export function createSeedAffinities(): Record<string, AffinityItem[]> {
  const riyaAffinities: AffinityItem[] = [
    {
      id: 'aff-riya-north',
      title: 'North Indian',
      subtitleLabel: 'Cuisine',
      description: 'Rich gravies, smoky tandoor and warm spices',
      affinityPct: 92,
      imageUrl: FOODFOLIO_ASSETS.smokyButterChicken,
      source: 'user',
      cuisineKey: 'North Indian',
    },
    {
      id: 'aff-riya-biryani',
      title: 'Biryani',
      subtitleLabel: 'Food category',
      description: 'Fragrant rice, saffron and slow-cooked layers',
      affinityPct: 96,
      imageUrl: FOODFOLIO_ASSETS.biryaniMeal,
      source: 'user',
      cuisineKey: 'Hyderabadi',
    },
    {
      id: 'aff-riya-cafe',
      title: 'Café Food',
      subtitleLabel: 'Meal style',
      description: 'Slow brunches and a good cup of coffee',
      affinityPct: 85,
      imageUrl: FOODFOLIO_ASSETS.slowBrewLatte,
      source: 'ari_inferred',
      cuisineKey: 'Coffee',
    },
    {
      id: 'aff-riya-street',
      title: 'Street Food',
      subtitleLabel: 'Exploration',
      description: 'Tangy, crispy bites and market discoveries',
      affinityPct: 78,
      imageUrl: FOODFOLIO_ASSETS.oldTownPaniPuri,
      source: 'ari_inferred',
      cuisineKey: 'Street food',
    },
  ];

  const baseArchetypeAffinities: Record<string, AffinityItem[]> = {
    'usr-type1-aarav': [
      { ...riyaAffinities[1], id: 'aff-a-1', affinityPct: 94 },
      {
        id: 'aff-a-2',
        title: 'Tandoor Bowls',
        subtitleLabel: 'Meal style',
        description: 'Fast solo bowls between classes and labs',
        affinityPct: 88,
        imageUrl: FOODFOLIO_ASSETS.studentBowl,
        source: 'user',
        cuisineKey: 'Modern Bowls',
      },
      { ...riyaAffinities[0], id: 'aff-a-3', affinityPct: 81 },
      {
        id: 'aff-a-4',
        title: 'Thick Shakes',
        subtitleLabel: 'Add-on favourite',
        description: 'Cold cocoa shakes unlocked on combo stretches',
        affinityPct: 76,
        imageUrl: FOODFOLIO_ASSETS.chocolateShake,
        source: 'ari_inferred',
        cuisineKey: 'Café',
      },
    ],
    'usr-type2-meera': [
      { ...riyaAffinities[2], id: 'aff-m-1', title: 'Specialty Coffee', affinityPct: 95 },
      {
        id: 'aff-m-2',
        title: 'Sunday Brunch',
        subtitleLabel: 'Weekend ritual',
        description: 'Relaxed table shareables and warm bakes',
        affinityPct: 90,
        imageUrl: FOODFOLIO_ASSETS.sundayPancakes,
        source: 'user',
        cuisineKey: 'Brunch',
      },
      {
        id: 'aff-m-3',
        title: 'Grain Bowls',
        subtitleLabel: 'Studio dinner',
        description: 'Fresh, well-balanced dinners for late critiques',
        affinityPct: 84,
        imageUrl: FOODFOLIO_ASSETS.studentBowl,
        source: 'ari_inferred',
        cuisineKey: 'Modern Bowls',
      },
      {
        id: 'aff-m-4',
        title: 'Korean Bowls',
        subtitleLabel: 'Exploration',
        description: 'Bright umami contrasts worth trying next',
        affinityPct: 68,
        imageUrl: FOODFOLIO_ASSETS.seoulBibimbapBowl,
        source: 'ari_inferred',
        cuisineKey: 'Korean',
      },
    ],
    'usr-type4-kabir': [
      {
        id: 'aff-k-1',
        title: 'North Indian',
        subtitleLabel: 'Comfort staple',
        description: 'Slow-cooked dals and buttery breads',
        affinityPct: 89,
        imageUrl: FOODFOLIO_ASSETS.dalMakhaniNaan,
        source: 'user',
        cuisineKey: 'North Indian',
      },
      { ...riyaAffinities[1], id: 'aff-k-2', affinityPct: 79 },
      { ...riyaAffinities[2], id: 'aff-k-3', affinityPct: 71 },
      { ...riyaAffinities[3], id: 'aff-k-4', affinityPct: 64 },
    ],
    'usr-cold-diya': [
      {
        id: 'aff-d-1',
        title: 'Light Bowls',
        subtitleLabel: 'Starter pick',
        description: 'Mild everyday meals while your taste profile grows',
        affinityPct: 72,
        imageUrl: FOODFOLIO_ASSETS.studentBowl,
        source: 'user',
        cuisineKey: 'Modern Bowls',
      },
      { ...riyaAffinities[2], id: 'aff-d-2', affinityPct: 66 },
      {
        id: 'aff-d-3',
        title: 'Brunch Plates',
        subtitleLabel: 'Cohort pick',
        description: 'Gentle weekend favourites across campus',
        affinityPct: 58,
        imageUrl: FOODFOLIO_ASSETS.sundayPancakes,
        source: 'ari_inferred',
        cuisineKey: 'Brunch',
      },
      {
        id: 'aff-d-4',
        title: 'Mild Curries',
        subtitleLabel: 'Exploring',
        description: 'Soft creamy sauces before branching spicier',
        affinityPct: 54,
        imageUrl: FOODFOLIO_ASSETS.dalMakhaniNaan,
        source: 'ari_inferred',
        cuisineKey: 'North Indian',
      },
    ],
    'usr-type5-rohan': [
      { ...riyaAffinities[3], id: 'aff-r-1', affinityPct: 91 },
      { ...riyaAffinities[1], id: 'aff-r-2', affinityPct: 84 },
      { ...riyaAffinities[0], id: 'aff-r-3', affinityPct: 79 },
      {
        id: 'aff-r-4',
        title: 'Shake Combos',
        subtitleLabel: 'Value add-on',
        description: 'Paired beverage value without steep markups',
        affinityPct: 74,
        imageUrl: FOODFOLIO_ASSETS.chocolateShake,
        source: 'ari_inferred',
        cuisineKey: 'Café',
      },
    ],
  };

  return {
    'usr-riya': riyaAffinities,
    ...baseArchetypeAffinities,
  };
}

export function createSeedFavorites(): Record<string, string[]> {
  return {
    'usr-riya': ['cat-hyd-biryani', 'cat-dal-makhani', 'cat-sunday-table'],
    'usr-type1-aarav': ['cat-hyd-biryani', 'cat-tandoor-bowl', 'cat-chocolate-shake'],
    'usr-type2-meera': ['cat-sunday-table', 'cat-slow-brew', 'cat-tandoor-bowl'],
    'usr-type4-kabir': ['cat-dal-makhani', 'cat-hyd-biryani'],
    'usr-cold-diya': ['cat-tandoor-bowl', 'cat-slow-brew'],
    'usr-type5-rohan': ['cat-pani-puri', 'cat-hyd-biryani', 'cat-chocolate-shake'],
  };
}

export function createSeedCollections(): FoodfolioCollection[] {
  return [
    {
      collectionId: 'col-riya-comfort',
      userId: 'usr-riya',
      title: 'My Comfort Food',
      subtitle: 'Warm classics for quiet evenings',
      itemIds: ['cat-dal-makhani'],
    },
    {
      collectionId: 'col-riya-weekend',
      userId: 'usr-riya',
      title: 'Weekend Cravings',
      subtitle: 'Dishes saved for slow Saturdays',
      itemIds: [],
    },
    {
      collectionId: 'col-riya-biryani',
      userId: 'usr-riya',
      title: 'Biryani Collection',
      subtitle: 'Fragrant saffron & dum favourites',
      itemIds: ['cat-hyd-biryani'],
    },
    {
      collectionId: 'col-riya-cafes',
      userId: 'usr-riya',
      title: 'Cafés I Love',
      subtitle: 'Coffee & brunch corners worth returning to',
      itemIds: ['cat-sunday-table'],
    },
    {
      collectionId: 'col-a-postlab',
      userId: 'usr-type1-aarav',
      title: 'Post-Lab Reset',
      subtitle: 'Solo comfort under 30 mins',
      itemIds: ['cat-hyd-biryani', 'cat-tandoor-bowl'],
    },
    {
      collectionId: 'col-m-studio',
      userId: 'usr-type2-meera',
      title: 'Critique Night Table',
      subtitle: 'Calm studio dinner favourites',
      itemIds: ['cat-sunday-table', 'cat-slow-brew'],
    },
    {
      collectionId: 'col-k-nostalgia',
      userId: 'usr-type4-kabir',
      title: 'Exam Season Classics',
      subtitle: 'Dishes remembered from last term',
      itemIds: ['cat-dal-makhani'],
    },
    {
      collectionId: 'col-d-starter',
      userId: 'usr-cold-diya',
      title: 'First Campus Week',
      subtitle: 'Starter bowls and gentle flavours',
      itemIds: ['cat-tandoor-bowl'],
    },
    {
      collectionId: 'col-r-value',
      userId: 'usr-type5-rohan',
      title: 'Smart Value Picks',
      subtitle: 'Crispy bites and fair combos',
      itemIds: ['cat-pani-puri', 'cat-chocolate-shake'],
    },
  ];
}

export function createSeedJourneyEvents(): JourneyEvent[] {
  return [
    {
      id: 'jrn-riya-1',
      userId: 'usr-riya',
      kind: 'favourite',
      verbLabel: 'Saved a restaurant',
      title: 'The Sunday Table',
      dateLabel: '19 Dec',
      note: 'Added to Cafés I Love for weekend brunch plans.',
      imageUrl: FOODFOLIO_ASSETS.sundayPancakes,
      ariObservation: 'Reinforces weekend café affinity (+4%).',
    },
    {
      id: 'jrn-riya-2',
      userId: 'usr-riya',
      kind: 'discovery',
      verbLabel: 'Explored a dish',
      title: 'Hyderabadi Dum Biryani',
      dateLabel: '16 Dec',
      note: 'Top saffron dum biryani saved in your taste edit.',
      imageUrl: FOODFOLIO_ASSETS.biryaniMeal,
      ariObservation: 'Confirms Biryani as your highest affinity (96%).',
    },
    {
      id: 'jrn-riya-3',
      userId: 'usr-riya',
      kind: 'milestone',
      verbLabel: 'Earned a milestone',
      title: 'Biryani Enthusiast',
      dateLabel: '14 Dec',
      note: 'Unlocked for celebrating regional rice dishes across Foodfolio.',
      imageUrl: FOODFOLIO_ASSETS.biryaniMeal,
      ariObservation: 'Added to your Trophy Shelf without spend pressure.',
    },
    {
      id: 'jrn-riya-4',
      userId: 'usr-riya',
      kind: 'discovery',
      verbLabel: 'Discovered a cuisine',
      title: 'North Indian',
      dateLabel: '11 Dec',
      note: 'Explored smoky tandoor classics and rich dal gravies.',
      imageUrl: FOODFOLIO_ASSETS.smokyButterChicken,
      ariObservation: 'Lifted North Indian recommendation ranking.',
    },
    {
      id: 'jrn-riya-5',
      userId: 'usr-riya',
      kind: 'collection',
      verbLabel: 'Created a collection',
      title: 'My Comfort Food',
      dateLabel: '8 Dec',
      note: 'Started a personal scrapbook of warm evening favourites.',
      imageUrl: FOODFOLIO_ASSETS.dalMakhaniNaan,
      ariObservation: 'Signals preference for comforting, familiar gravies.',
    },
    // Archetype entries
    {
      id: 'jrn-a-1',
      userId: 'usr-type1-aarav',
      kind: 'order',
      verbLabel: 'Completed a solo meal',
      title: 'Chicken Biryani Meal',
      dateLabel: '17 Dec',
      imageUrl: FOODFOLIO_ASSETS.biryaniMeal,
      ariObservation: 'Frequent small-ticket rhythm verified.',
    },
    {
      id: 'jrn-m-1',
      userId: 'usr-type2-meera',
      kind: 'favourite',
      verbLabel: 'Saved a café ritual',
      title: 'The Slow Brew',
      dateLabel: '18 Dec',
      imageUrl: FOODFOLIO_ASSETS.slowBrewLatte,
      ariObservation: 'Consistent full-price patron profile.',
    },
    {
      id: 'jrn-k-1',
      userId: 'usr-type4-kabir',
      kind: 'order',
      verbLabel: 'Last recorded meal',
      title: 'Dal Makhani & Naan',
      dateLabel: '7 Nov',
      imageUrl: FOODFOLIO_ASSETS.dalMakhaniNaan,
      ariObservation: '42 days inactive — calm reactivation eligible.',
    },
    {
      id: 'jrn-d-1',
      userId: 'usr-cold-diya',
      kind: 'discovery',
      verbLabel: 'First fulfilled bowl',
      title: 'Charred Paneer Grain Bowl',
      dateLabel: '14 Dec',
      imageUrl: FOODFOLIO_ASSETS.studentBowl,
      ariObservation: 'Cancelled orders excluded from memory timeline.',
    },
    {
      id: 'jrn-r-1',
      userId: 'usr-type5-rohan',
      kind: 'discovery',
      verbLabel: 'Explored a bite',
      title: 'Old Town Pani Puri',
      dateLabel: '15 Dec',
      imageUrl: FOODFOLIO_ASSETS.oldTownPaniPuri,
      ariObservation: 'Frequency guardrail active for coupon cooldown.',
    },
  ];
}

export function createSeedBadges(): BadgeItem[] {
  const riyaBadges: BadgeItem[] = [
    {
      id: 'bdg-riya-biryani',
      userId: 'usr-riya',
      title: 'Biryani Enthusiast',
      description: 'Celebrated fragrant saffron & dum rice traditions in your Foodfolio.',
      condition: 'Save or explore a favourite biryani dish.',
      progress: 1,
      target: 1,
      earned: true,
      unlockedDate: '14 Dec',
      icon: 'biryani',
      accentTint: '#FBF0E4',
      accentInk: '#B45318',
    },
    {
      id: 'bdg-riya-cafe',
      userId: 'usr-riya',
      title: 'Café Explorer',
      description: 'Discovered calm brunch tables and specialty coffee corners.',
      condition: 'Save a café or coffee spot to your favourites.',
      progress: 1,
      target: 1,
      earned: true,
      unlockedDate: '10 Dec',
      icon: 'cafe',
      accentTint: '#F5EDE4',
      accentInk: '#78563A',
    },
    {
      id: 'bdg-riya-street',
      userId: 'usr-riya',
      title: 'Street Food Adventurer',
      description: 'Embraced tangy market bites and evening snack trails.',
      condition: 'Build strong street food affinity (75%+).',
      progress: 1,
      target: 1,
      earned: true,
      unlockedDate: '6 Dec',
      icon: 'street',
      accentTint: '#EDF4E8',
      accentInk: '#4A7336',
    },
    {
      id: 'bdg-riya-cuisine',
      userId: 'usr-riya',
      title: 'Cuisine Explorer',
      description: 'Branch out into a fourth distinct cuisine across Discover.',
      condition: 'Explore 4 unique cuisines (try Korean next).',
      progress: 3,
      target: 4,
      earned: false,
      icon: 'compass',
      accentTint: '#F1ECF9',
      accentInk: '#5B3E96',
    },
    {
      id: 'bdg-riya-trailblazer',
      userId: 'usr-riya',
      title: 'Taste Trailblazer',
      description: 'Try 2 fresh recommendations curated specifically by ARI.',
      condition: 'Save or mark 2 Discover items as tried.',
      progress: 0,
      target: 2,
      earned: false,
      icon: 'heart',
      accentTint: '#FBECEF',
      accentInk: '#A3485E',
    },
    {
      id: 'bdg-riya-early',
      userId: 'usr-riya',
      title: 'Early Food Explorer',
      description: 'One of the first to craft a personal taste world on foodfolio.',
      condition: 'Start your Foodfolio profile.',
      progress: 1,
      target: 1,
      earned: true,
      unlockedDate: '1 Dec',
      icon: 'spark',
      accentTint: '#FAF3E1',
      accentInk: '#9C7125',
    },
  ];

  // Provide matching trophy shelf summaries for the 5 demo archetypes too
  const extraUsers = SEED_PERSONAS.flatMap((p): BadgeItem[] => [
    {
      id: `bdg-${p.userId}-1`,
      userId: p.userId,
      title: p.archetype === 'type2_frequent_high' ? 'Full-Price Steward' : 'Biryani Enthusiast',
      description: 'Core milestone anchored to fulfilled Foodfolio history.',
      condition: 'Unlocked automatically from demo history.',
      progress: 1,
      target: 1,
      earned: true,
      unlockedDate: '12 Dec',
      icon: 'biryani',
      accentTint: '#FBF0E4',
      accentInk: '#B45318',
    },
    {
      id: `bdg-${p.userId}-2`,
      userId: p.userId,
      title: 'Cuisine Explorer',
      description: 'Try a new regional dish from Discover.',
      condition: 'Explore 4 unique cuisines.',
      progress: p.archetype === 'cold_start' ? 1 : 3,
      target: 4,
      earned: false,
      icon: 'compass',
      accentTint: '#F1ECF9',
      accentInk: '#5B3E96',
    },
    {
      id: `bdg-${p.userId}-3`,
      userId: p.userId,
      title: 'Early Food Explorer',
      description: 'Part of the Foodfolio concept cohort.',
      condition: 'Create a taste profile.',
      progress: 1,
      target: 1,
      earned: true,
      unlockedDate: '1 Dec',
      icon: 'spark',
      accentTint: '#FAF3E1',
      accentInk: '#9C7125',
    },
  ]);

  return [...riyaBadges, ...extraUsers];
}

export function createSeedRewards(): DemoRewardCard[] {
  const riyaRewards: DemoRewardCard[] = [
    {
      id: 'rw-riya-shake',
      userId: 'usr-riya',
      kicker: 'Demo eligible',
      title: 'A shake on the side',
      subtitle: 'A little extra for your next discovery.',
      reason: 'Matched to your 85% Café Food affinity and recent brunch interest.',
      conditions: 'Illustrative demo reward only. No Swiggy coupon or redemption is connected.',
      status: 'eligible',
      icon: 'coffee',
    },
    {
      id: 'rw-riya-cuisine',
      userId: 'usr-riya',
      kicker: 'Explore Korean cuisine',
      title: 'The new cuisine perk',
      subtitle: 'Make your next first taste a memorable one.',
      reason: 'ARI spotted emerging Korean curiosity linked to your tangy street food affinity.',
      conditions: 'Unlock progress by exploring Seoul Market Bowl in Discover. Simulated only.',
      status: 'eligible',
      icon: 'compass',
      requiresCuisine: 'Korean',
    },
  ];

  const extraRewards: DemoRewardCard[] = SEED_PERSONAS.map((p) => {
    if (p.archetype === 'type2_frequent_high') {
      return {
        id: `rw-${p.userId}-1`,
        userId: p.userId,
        kicker: 'Margin protection rule',
        title: 'No offer · Margin protected',
        subtitle: 'Your full-price rhythm keeps reward spend disciplined.',
        reason: 'High baseline conversion probability means discounts would waste subsidy.',
        conditions: 'Rules engine holds promotional spend at ₹0 for this archetype.',
        status: 'none',
        icon: 'shield',
      };
    }
    if (p.archetype === 'type4_dormant') {
      return {
        id: `rw-${p.userId}-1`,
        userId: p.userId,
        kicker: 'Welcome back (demo)',
        title: 'Welcome-back demo spark',
        subtitle: 'One-time calm reactivation after 42 days away.',
        reason: 'Dormant student archetype eligible under strict cooldown guards.',
        conditions: 'Simulated illustrative concept only. Never redeemable on Swiggy.',
        status: 'eligible',
        icon: 'gift',
      };
    }
    if (p.archetype === 'cold_start') {
      return {
        id: `rw-${p.userId}-1`,
        userId: p.userId,
        kicker: 'Cohort guide',
        title: 'Explorer starter guide',
        subtitle: 'Save 3 favourites to sharpen your personal Foodfolio.',
        reason: 'Insufficient fulfilled orders (<5) to issue targeted incentives.',
        conditions: 'Zero-subsidy engagement milestone only.',
        status: 'eligible',
        icon: 'compass',
      };
    }
    if (p.archetype === 'type5_deal_seeking') {
      return {
        id: `rw-${p.userId}-1`,
        userId: p.userId,
        kicker: 'Frequency guard active',
        title: 'Smart combo pairing',
        subtitle: 'Structured value instead of repeated flat coupon alerts.',
        reason: '83% coupon sensitivity triggers a 2-day pacing cooldown.',
        conditions: 'Simulated pairing preview only.',
        status: 'eligible',
        icon: 'shield',
      };
    }
    return {
      id: `rw-${p.userId}-1`,
      userId: p.userId,
      kicker: 'Demo eligible',
      title: 'A shake on the side',
      subtitle: 'Add a small pairing to hit the demo threshold.',
      reason: 'Frequent small-ticket archetype responds best to attainable value perks.',
      conditions: 'Illustrative demo reward only. No Swiggy coupon connected.',
      status: 'eligible',
      icon: 'coffee',
    };
  });

  return [...riyaRewards, ...extraRewards];
}

export function createSeedAriActivity(): AriActivityEvent[] {
  return [
    {
      id: 'ari-evt-1',
      userId: 'usr-riya',
      category: 'Profile',
      title: 'Built initial Taste Edit',
      detail: 'Biryani (96%) and North Indian (92%) anchored as primary affinities.',
      origin: 'user_input',
      timestampLabel: '16 Dec',
    },
    {
      id: 'ari-evt-2',
      userId: 'usr-riya',
      category: 'Behaviour',
      title: 'Detected emerging Café rhythm',
      detail: 'Saved The Sunday Table and raised Café Food affinity to 85%.',
      origin: 'behaviour_signal',
      timestampLabel: '19 Dec',
    },
    {
      id: 'ari-evt-3',
      userId: 'usr-riya',
      category: 'Discovery',
      title: 'Surfaced Seoul Market Bowl',
      detail: 'Linked tangy street food preference to Korean cuisine exploration.',
      origin: 'ari_inference',
      timestampLabel: 'Today',
    },
    {
      id: 'ari-evt-4',
      userId: 'usr-riya',
      category: 'Reward',
      title: 'Queued demo side-pairing perk',
      detail: 'Held strictly in illustrative demo state with no live Swiggy redemption.',
      origin: 'business_rule',
      timestampLabel: 'Today',
    },
  ];
}

export function createInitialFoodfolioState(): FoodfolioStoreState {
  const users = [RIYA_DEFAULT_PROFILE, ...mapArchetypeUsers()];
  return {
    version: 2,
    activeUserId: RIYA_DEFAULT_PROFILE.userId,
    users,
    catalog: structuredClone(FOODFOLIO_CATALOG),
    affinitiesByUser: createSeedAffinities(),
    favoriteIdsByUser: createSeedFavorites(),
    collections: createSeedCollections(),
    journeyEvents: createSeedJourneyEvents(),
    badges: createSeedBadges(),
    rewards: createSeedRewards(),
    rewardHistory: [],
    ariActivity: createSeedAriActivity(),
  };
}

export function loadFoodfolioState(): FoodfolioStoreState {
  try {
    const raw = window.localStorage.getItem(FOODFOLIO_STORAGE_KEY);
    if (!raw) return createInitialFoodfolioState();
    const parsed = JSON.parse(raw) as Partial<FoodfolioStoreState>;
    if (
      parsed.version !== 2 ||
      !Array.isArray(parsed.users) ||
      parsed.users.length === 0 ||
      !Array.isArray(parsed.catalog)
    ) {
      return createInitialFoodfolioState();
    }
    const seed = createInitialFoodfolioState();
    return {
      ...seed,
      ...parsed,
      activeUserId:
        parsed.users.some((u) => u.userId === parsed.activeUserId)
          ? (parsed.activeUserId as string)
          : seed.activeUserId,
    };
  } catch {
    return createInitialFoodfolioState();
  }
}

export function saveFoodfolioState(state: FoodfolioStoreState): void {
  try {
    window.localStorage.setItem(FOODFOLIO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues inside restricted iframes.
  }
}

export function resetFoodfolioState(): FoodfolioStoreState {
  const fresh = createInitialFoodfolioState();
  saveFoodfolioState(fresh);
  return fresh;
}

export type { Collection };
