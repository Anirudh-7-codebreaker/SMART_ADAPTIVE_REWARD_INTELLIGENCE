/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Gift,
  Heart,
  History,
  RefreshCw,
  Sparkles,
  User,
} from 'lucide-react';
import {
  loadFoodfolioState,
  resetFoodfolioState,
  saveFoodfolioState,
  type FoodfolioStoreState,
} from './data/foodfolioData';
import { buildLocalAriInsight } from './lib/ariInsightFallback';
import { AriInsightCard } from './components/AriInsightCard';
import { BadgeSeal } from './components/BadgeSeal';
import { FoodfolioHeader } from './components/FoodfolioHeader';
import { HomePage } from './components/HomePage';
import type { AppView, AriGeneratedInsight } from './types/domain';

const TAB_PHASE_COPY: Record<
  Exclude<AppView, 'home'>,
  { kicker: string; title: string; subtitle: string; nextPhase: string }
> = {
  likings: {
    kicker: 'Your Food Identity',
    title: 'My Likings',
    subtitle: 'Illustrative affinity scores. Full taste-profile editing rolls out in Phase 3.',
    nextPhase: 'Phase 3 · My Likings & Taste Editor',
  },
  favorites: {
    kicker: 'Your Personal Scrapbook',
    title: 'My Favorites',
    subtitle: 'Saved dishes, restaurants, and custom collections. Full CRUD rolls out in Phase 4.',
    nextPhase: 'Phase 4 · My Favorites & Collections',
  },
  journey: {
    kicker: 'A Taste of Your History',
    title: 'My Food Journey',
    subtitle: 'Chronological food milestones linked to your Foodfolio graph. Interactive filters roll out in Phase 5.',
    nextPhase: 'Phase 5 · My Food Journey Timeline',
  },
  badges: {
    kicker: 'The Trophy Shelf',
    title: 'My Badges',
    subtitle: 'Explore and collect at your own pace — no ordering required. Unlock drawers roll out in Phase 6.',
    nextPhase: 'Phase 6 · My Badges Trophy Shelf',
  },
  discover: {
    kicker: 'Your Next Discovery',
    title: 'Made for You',
    subtitle: 'Personalized dishes and cafés inspired by your tastes. Live search, filters, and saving roll out in Phase 7.',
    nextPhase: 'Phase 7 · Discover & ARI Recommendations',
  },
  rewards: {
    kicker: 'Little Extras',
    title: 'My Rewards',
    subtitle: 'Illustrative offers only. No Swiggy account, coupon or redemption is connected. Save & details flow rolls out in Phase 8.',
    nextPhase: 'Phase 8 · My Rewards & ARI Rule Reasoning',
  },
  profile: {
    kicker: 'Foodfolio × ARI',
    title: 'My Profile & ARI Insights',
    subtitle: 'Understand how ARI generates responses from your Foodfolio history with clear privacy and demo controls.',
    nextPhase: 'Phase 8–9 · Full Profile & Live Sync',
  },
};

function formatTodayShort(): string {
  const now = new Date();
  const day = now.getDate();
  const month = now.toLocaleString('en-US', { month: 'short' });
  return `${day} ${month}`;
}

export default function App() {
  const [store, setStore] = useState<FoodfolioStoreState>(() => loadFoodfolioState());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Live history-grounded ARI insight state
  const [ariInsight, setAriInsight] = useState<AriGeneratedInsight | null>(null);
  const [ariLoading, setAriLoading] = useState(false);
  const [ariRefreshTick, setAriRefreshTick] = useState(0);
  const ariRequestSeqRef = useRef(0);

  useEffect(() => {
    saveFoodfolioState(store);
  }, [store]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const activeUser = useMemo(
    () =>
      store.users.find((u) => u.userId === store.activeUserId) ?? store.users[0],
    [store.users, store.activeUserId]
  );

  const userAffinities = useMemo(
    () => store.affinitiesByUser[activeUser.userId] ?? [],
    [store.affinitiesByUser, activeUser.userId]
  );

  const userFavoriteIdList = useMemo(
    () => store.favoriteIdsByUser[activeUser.userId] ?? [],
    [store.favoriteIdsByUser, activeUser.userId]
  );

  const userFavoriteIds = useMemo(
    () => new Set(userFavoriteIdList),
    [userFavoriteIdList]
  );

  const userFavoriteItems = useMemo(
    () => store.catalog.filter((item) => userFavoriteIds.has(item.id)),
    [store.catalog, userFavoriteIds]
  );

  const userCollections = useMemo(
    () => store.collections.filter((c) => c.userId === activeUser.userId),
    [store.collections, activeUser.userId]
  );

  const userJourney = useMemo(
    () => store.journeyEvents.filter((e) => e.userId === activeUser.userId),
    [store.journeyEvents, activeUser.userId]
  );

  const userBadges = useMemo(
    () => store.badges.filter((b) => b.userId === activeUser.userId),
    [store.badges, activeUser.userId]
  );

  const userRewards = useMemo(
    () => store.rewards.filter((r) => r.userId === activeUser.userId),
    [store.rewards, activeUser.userId]
  );

  const userAriActivity = useMemo(
    () => store.ariActivity.filter((e) => e.userId === activeUser.userId),
    [store.ariActivity, activeUser.userId]
  );

  const discoverItems = useMemo(() => {
    const remaining = store.catalog.filter((item) => !userFavoriteIds.has(item.id));
    // Keep screenshot order for Riya: Smoky Butter Chicken, The Slow Brew, Seoul Market Bowl, Old Town Pani Puri
    const priorityIds = [
      'cat-butter-chicken',
      'cat-slow-brew',
      'cat-seoul-bowl',
      'cat-pani-puri',
    ];
    return [...remaining].sort((a, b) => {
      const ia = priorityIds.indexOf(a.id);
      const ib = priorityIds.indexOf(b.id);
      if (ia === -1 && ib === -1) return 0;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [store.catalog, userFavoriteIds]);

  const localFallbackInsight = useMemo(
    () =>
      buildLocalAriInsight({
        user: activeUser,
        affinities: userAffinities,
        favorites: userFavoriteItems,
        journey: userJourney,
        badges: userBadges,
        discoverItems,
      }),
    [activeUser, userAffinities, userFavoriteItems, userJourney, userBadges, discoverItems]
  );

  // Trigger live history-grounded ARI insight generation on user switch, history update, or manual refresh
  const favSignature = userFavoriteIdList.join(',');
  const journeySignature = userJourney.slice(0, 3).map((j) => j.id).join(',');

  useEffect(() => {
    const seq = ++ariRequestSeqRef.current;
    const controller = new AbortController();
    setAriLoading(true);

    const payload = {
      firstName: activeUser.firstName,
      displayName: activeUser.displayName,
      archetypeLabel: activeUser.archetypeLabel,
      recencyDays: activeUser.recencyDays,
      frequency28d: activeUser.frequency28d,
      personalAov: activeUser.personalAov,
      orderCountTotal: activeUser.orderCountTotal,
      spiceLevel: activeUser.spiceLevel,
      favouriteFlavour: activeUser.favouriteFlavour,
      typicalBudgetRange: activeUser.typicalBudgetRange,
      topAffinities: [...userAffinities]
        .sort((a, b) => b.affinityPct - a.affinityPct)
        .map((a) => `${a.title} (${a.affinityPct}%)`),
      favoriteTitles: userFavoriteItems.map((i) => i.title),
      recentJourney: userJourney
        .slice(0, 5)
        .map((e) => `${e.verbLabel}: ${e.title} (${e.dateLabel})`),
      earnedBadges: userBadges.filter((b) => b.earned).map((b) => b.title),
      inProgressBadges: userBadges
        .filter((b) => !b.earned)
        .map((b) => `${b.title} (${b.progress}/${b.target})`),
      discoverOptions: discoverItems.slice(0, 4).map((i) => `${i.title} (${i.cuisine})`),
      dietaryNotes: activeUser.dietaryNotes,
    };

    fetch('/api/ari/insight', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (ariRequestSeqRef.current !== seq) return;
        if (!res.ok || !json?.ok) {
          setAriInsight(
            buildLocalAriInsight(
              {
                user: activeUser,
                affinities: userAffinities,
                favorites: userFavoriteItems,
                journey: userJourney,
                badges: userBadges,
                discoverItems,
              },
              json?.error || `HTTP ${res.status}`
            )
          );
          return;
        }
        setAriInsight({
          headline: String(json.headline),
          message: String(json.message),
          historySignals: Array.isArray(json.historySignals) ? json.historySignals : [],
          suggestedNext: String(json.suggestedNext ?? ''),
          rewardNote: String(json.rewardNote ?? ''),
          source: 'gemini',
          model: typeof json.model === 'string' ? json.model : 'gemini-helium',
          generatedAt:
            typeof json.generatedAt === 'string'
              ? json.generatedAt
              : new Date().toISOString(),
        });
      })
      .catch((err) => {
        if (controller.signal.aborted || ariRequestSeqRef.current !== seq) return;
        setAriInsight(
          buildLocalAriInsight(
            {
              user: activeUser,
              affinities: userAffinities,
              favorites: userFavoriteItems,
              journey: userJourney,
              badges: userBadges,
              discoverItems,
            },
            err instanceof Error ? err.message : 'Unable to reach ARI endpoint'
          )
        );
      })
      .finally(() => {
        if (ariRequestSeqRef.current === seq) {
          setAriLoading(false);
        }
      });

    return () => controller.abort();
  }, [activeUser.userId, favSignature, journeySignature, ariRefreshTick]);

  const effectiveInsight = ariInsight ?? localFallbackInsight;

  const handleSelectView = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchUser = (userId: string) => {
    const target = store.users.find((u) => u.userId === userId);
    if (!target || target.userId === store.activeUserId) return;
    setAriInsight(null);
    setStore((prev) => ({ ...prev, activeUserId: userId }));
    showToast(`Switched demo profile to ${target.displayName}`);
  };

  const handleToggleFavorite = (itemId: string) => {
    const item = store.catalog.find((c) => c.id === itemId);
    if (!item) return;

    const uid = activeUser.userId;
    const currentFavs = store.favoriteIdsByUser[uid] ?? [];
    const exists = currentFavs.includes(itemId);
    const today = formatTodayShort();

    setStore((prev) => {
      const nextFavs = exists
        ? (prev.favoriteIdsByUser[uid] ?? []).filter((id) => id !== itemId)
        : [itemId, ...(prev.favoriteIdsByUser[uid] ?? [])];

      const nextJourney = exists
        ? prev.journeyEvents
        : [
            {
              id: `jrn-${Date.now().toString(36)}`,
              userId: uid,
              kind: 'favourite' as const,
              verbLabel:
                item.kind === 'Restaurant' ? 'Saved a restaurant' : 'Saved a dish',
              title: item.title,
              dateLabel: today,
              imageUrl: item.imageUrl,
              ariObservation: `Signals interest in ${item.cuisine}.`,
            },
            ...prev.journeyEvents,
          ];

      const nextActivity = [
        {
          id: `ari-${Date.now().toString(36)}`,
          userId: uid,
          category: 'Behaviour' as const,
          title: exists ? `Removed ${item.title}` : `Saved ${item.title}`,
          detail: exists
            ? `Updated favourites list — ARI refreshed taste context.`
            : `Added ${item.cuisine} (${item.kind}) to favourites — ARI refreshed recommendations.`,
          origin: 'behaviour_signal' as const,
          timestampLabel: 'Just now',
        },
        ...prev.ariActivity,
      ];

      return {
        ...prev,
        favoriteIdsByUser: {
          ...prev.favoriteIdsByUser,
          [uid]: nextFavs,
        },
        journeyEvents: nextJourney,
        ariActivity: nextActivity,
      };
    });

    showToast(
      exists
        ? `Removed ${item.title} from My Favorites`
        : `Saved ${item.title} to My Favorites`
    );
  };

  const handleAddItemToCollection = (collectionId: string, itemId: string) => {
    const col = store.collections.find((c) => c.collectionId === collectionId);
    const item = store.catalog.find((c) => c.id === itemId);
    if (!col || !item) return;

    if (col.itemIds.includes(itemId)) {
      showToast(`${item.title} is already in ${col.title}`);
      return;
    }

    setStore((prev) => ({
      ...prev,
      collections: prev.collections.map((c) =>
        c.collectionId === collectionId
          ? { ...c, itemIds: [...c.itemIds, itemId] }
          : c
      ),
      ariActivity: [
        {
          id: `ari-${Date.now().toString(36)}`,
          userId: activeUser.userId,
          category: 'Profile',
          title: `Collected ${item.title}`,
          detail: `Organized into "${col.title}" collection.`,
          origin: 'user_input',
          timestampLabel: 'Just now',
        },
        ...prev.ariActivity,
      ],
    }));

    showToast(`Added ${item.title} to ${col.title}`);
  };

  const handleResetSession = () => {
    const fresh = resetFoodfolioState();
    setAriInsight(null);
    setStore(fresh);
    setActiveView('home');
    showToast('Demo session reset to Riya Sharma and initial Foodfolio state.');
  };

  const handleRefreshAri = () => {
    setAriRefreshTick((t) => t + 1);
  };

  return (
    <div className="min-h-screen bg-[#FCF9F5] text-[#1F1915] flex flex-col">
      <FoodfolioHeader
        activeView={activeView}
        onSelectView={handleSelectView}
        users={store.users}
        activeUser={activeUser}
        onSwitchUser={handleSwitchUser}
        onResetSession={handleResetSession}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-10">
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-card-settle rounded-xl bg-[#FFFFFF] border border-[#EAE2D8] px-4 py-3 text-[13px] text-[#1F1915] flex items-center gap-2.5 shadow-[0_6px_22px_rgba(31,25,21,0.06)]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
            <span>{toast}</span>
          </div>
        )}

        {/* HOME — Full Phase 2 Editorial Layout + History-Grounded ARI Card */}
        {activeView === 'home' && (
          <HomePage
            activeUser={activeUser}
            affinities={userAffinities}
            favoriteItems={userFavoriteItems}
            favoriteIds={userFavoriteIds}
            collections={userCollections}
            journeyEvents={userJourney}
            badges={userBadges}
            discoverItems={discoverItems}
            ariInsight={effectiveInsight}
            ariLoading={ariLoading}
            onRefreshAri={handleRefreshAri}
            onSelectView={handleSelectView}
            onToggleFavorite={handleToggleFavorite}
            onAddItemToCollection={handleAddItemToCollection}
          />
        )}

        {/* Remaining 7 Views */}
        {activeView !== 'home' && (
          <section className="space-y-7 animate-profile-reveal">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#B44318]">
                  {TAB_PHASE_COPY[activeView].kicker}
                </p>
                <h1 className="font-display text-[36px] sm:text-[42px] font-semibold tracking-[-0.02em] leading-tight text-[#1F1915]">
                  {TAB_PHASE_COPY[activeView].title}
                </h1>
                <p className="text-[14.5px] text-[#6E6259] leading-relaxed">
                  {TAB_PHASE_COPY[activeView].subtitle}
                </p>
              </div>
              <span className="rounded-full bg-[#F3EEFB] border border-[#E4DAF5] px-3.5 py-1.5 text-[11.5px] font-semibold text-[#5B3E96] whitespace-nowrap self-start sm:self-auto">
                Queued: {TAB_PHASE_COPY[activeView].nextPhase}
              </span>
            </div>

            {activeView === 'likings' && (
              <div className="rounded-[22px] bg-[#FFFFFF] border border-[#EAE2D8] p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {userAffinities.map((aff) => (
                    <div key={aff.id} className="space-y-2.5">
                      <div className="relative aspect-[4/3] rounded-[16px] overflow-hidden border border-[#EAE2D8]">
                        <img
                          src={aff.imageUrl}
                          alt={aff.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#16100C]/85 via-transparent to-transparent"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-3 space-y-1.5">
                          <p className="font-display text-[16px] font-semibold text-white">
                            {aff.title}
                          </p>
                          <p className="font-mono text-[11px] text-white/85 tabular-nums">
                            {aff.affinityPct}% affinity
                          </p>
                          <div className="h-[3px] w-full rounded-full bg-white/25 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#E87A35]"
                              style={{ width: `${aff.affinityPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <p className="text-[12.5px] leading-relaxed text-[#5A4F45]">
                        <span className="font-semibold text-[#1F1915]">{aff.subtitleLabel}:</span>{' '}
                        {aff.description}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl bg-[#F6EFE6] px-5 py-4">
                  <p className="font-display text-[18px] font-semibold text-[#1F1915]">
                    Favourite flavour
                  </p>
                  <p className="text-[13.5px] text-[#6E6259] mt-0.5">
                    {activeUser.favouriteFlavour}
                  </p>
                </div>
              </div>
            )}

            {activeView === 'favorites' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {userFavoriteItems.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-[20px] bg-[#FFFFFF] border border-[#EAE2D8] overflow-hidden"
                    >
                      <div className="aspect-[16/10] bg-[#1F1915] relative">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(item.id)}
                          aria-label={`Remove ${item.title} from favorites`}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white text-[#B44318] flex items-center justify-center shadow-sm"
                        >
                          <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="p-4 space-y-1">
                        <p className="text-[11px] font-semibold text-[#B44318]">{item.tagLabel}</p>
                        <h3 className="font-display text-[19px] font-semibold text-[#1F1915]">
                          {item.title}
                        </h3>
                        <p className="text-[12.5px] text-[#6E6259]">
                          {item.cuisine} · {item.kind}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {userCollections.map((col) => (
                    <div
                      key={col.collectionId}
                      className="rounded-2xl bg-[#FFFFFF] border border-[#EAE2D8] px-5 py-4 flex items-center justify-between"
                    >
                      <span className="font-display text-[18px] font-semibold text-[#1F1915]">
                        {col.title}
                      </span>
                      <span className="text-[12.5px] text-[#6E6259] tabular-nums">
                        {col.itemIds.length} saved
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeView === 'journey' && (
              <div className="relative pl-7 space-y-3.5">
                <div
                  aria-hidden="true"
                  className="absolute left-[9px] top-4 bottom-4 w-[1.5px] bg-[#E8D5C5]"
                />
                {userJourney.map((evt) => (
                  <div
                    key={evt.id}
                    className="relative rounded-2xl bg-[#FFFFFF] border border-[#EAE2D8] p-4 flex items-center gap-4"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[24px] w-2.5 h-2.5 rounded-full bg-[#C85A26]"
                    />
                    <img
                      src={evt.imageUrl}
                      alt={evt.title}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover shrink-0 border border-[#EAE2D8]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-[#B44318]">{evt.verbLabel}</p>
                      <p className="font-display text-[18px] font-semibold text-[#1F1915] truncate">
                        {evt.title}
                      </p>
                      {evt.ariObservation && (
                        <p className="text-[12px] text-[#5B3E96] mt-0.5 truncate">
                          ARI: {evt.ariObservation}
                        </p>
                      )}
                    </div>
                    <span className="font-mono text-[12px] text-[#6E6259] whitespace-nowrap shrink-0 tabular-nums">
                      {evt.dateLabel}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeView === 'badges' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {userBadges.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-[#FFFFFF] border border-[#EAE2D8] p-4 flex items-center gap-4"
                  >
                    <BadgeSeal
                      icon={b.icon}
                      accentTint={b.accentTint}
                      accentInk={b.accentInk}
                      earned={b.earned}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-display text-[17px] font-semibold text-[#1F1915] truncate">
                        {b.title}
                      </p>
                      <p className="text-[12px] text-[#6E6259] tabular-nums">
                        {b.earned ? '✓ Earned' : `${b.progress} of ${b.target} explored`}
                      </p>
                      {!b.earned && (
                        <div className="h-1.5 w-full rounded-full bg-[#EFE7DD] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#15803D]"
                            style={{ width: `${Math.round((b.progress / Math.max(1, b.target)) * 100)}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeView === 'discover' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {discoverItems.slice(0, 4).map((item) => (
                  <article
                    key={item.id}
                    className="rounded-[20px] bg-[#FFFFFF] border border-[#EAE2D8] overflow-hidden"
                  >
                    <div className="relative aspect-[16/10] bg-[#1F1915]">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item.id)}
                        aria-label={`Save ${item.title} to favorites`}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white text-[#6E6259] hover:text-[#B44318] flex items-center justify-center shadow-sm"
                      >
                        <Heart className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="p-4 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#B44318]">{item.tagLabel}</p>
                      <h3 className="font-display text-[19px] font-semibold text-[#1F1915]">
                        {item.title}
                      </h3>
                      <p className="text-[12px] text-[#6E6259]">
                        {item.cuisine} · {item.kind}
                      </p>
                      <p className="text-[12.5px] leading-relaxed text-[#5A4F45] pt-0.5">
                        {item.personalizationReason}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeView === 'rewards' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {userRewards.map((rw) => (
                    <article
                      key={rw.id}
                      className="rounded-[22px] bg-[#F3EEFB] border border-[#E4DAF5] p-6 space-y-3"
                    >
                      <span className="w-10 h-10 rounded-full bg-[#E6DDF7] text-[#5B3E96] flex items-center justify-center">
                        <Gift className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="space-y-1">
                        <p className="text-[11.5px] font-semibold text-[#5B3E96]">{rw.kicker}</p>
                        <h3 className="font-display text-[22px] font-semibold text-[#1F1915]">
                          {rw.title}
                        </h3>
                        <p className="text-[13px] text-[#554770]">{rw.subtitle}</p>
                        <p className="text-[12px] text-[#6E6259] pt-1">{rw.reason}</p>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="lg:col-span-4">
                  <AriInsightCard
                    insight={effectiveInsight}
                    isLoading={ariLoading}
                    onRefresh={handleRefreshAri}
                    rewardTitle={activeUser.ariFeaturedRewardTitle}
                    rewardSubtitle={activeUser.ariFeaturedRewardSubtitle}
                    onOpenReward={() =>
                      showToast('Reward details drawer unlocks in Phase 8 (demo only).')
                    }
                  />
                </div>
              </div>
            )}

            {activeView === 'profile' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* User Identity Summary */}
                <div className="lg:col-span-5 rounded-[22px] bg-[#FFFFFF] border border-[#EAE2D8] p-6 space-y-5">
                  <div className="flex items-center gap-3.5">
                    {activeUser.avatarUrl ? (
                      <img
                        src={activeUser.avatarUrl}
                        alt={activeUser.displayName}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-full object-cover border border-[#EAE2D8]"
                      />
                    ) : (
                      <span
                        style={{
                          backgroundColor: activeUser.monogramBg,
                          color: activeUser.monogramInk,
                        }}
                        className="w-14 h-14 rounded-full text-xl font-bold flex items-center justify-center shrink-0"
                      >
                        {activeUser.monogram}
                      </span>
                    )}
                    <div>
                      <h2 className="font-display text-[22px] font-semibold text-[#1F1915]">
                        {activeUser.displayName}
                      </h2>
                      <p className="text-[12.5px] text-[#6E6259]">{activeUser.contextLabel}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#F1EAE1] text-[12.5px]">
                    <div>
                      <p className="text-[#6E6259]">Spice preference</p>
                      <p className="font-semibold text-[#1F1915]">{activeUser.spiceLevel}</p>
                    </div>
                    <div>
                      <p className="text-[#6E6259]">Typical spend</p>
                      <p className="font-semibold text-[#1F1915] tabular-nums">
                        {activeUser.typicalBudgetRange}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#6E6259]">Order cadence (28d)</p>
                      <p className="font-semibold text-[#1F1915] tabular-nums">
                        {activeUser.frequency28d} orders
                      </p>
                    </div>
                    <div>
                      <p className="text-[#6E6259]">Average order</p>
                      <p className="font-semibold text-[#1F1915] tabular-nums">
                        ₹{activeUser.personalAov}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#6E6259]">Last order recency</p>
                      <p className="font-semibold text-[#1F1915] tabular-nums">
                        {activeUser.recencyDays} days ago
                      </p>
                    </div>
                    <div>
                      <p className="text-[#6E6259]">Saved favourites</p>
                      <p className="font-semibold text-[#1F1915] tabular-nums">
                        {userFavoriteItems.length} items
                      </p>
                    </div>
                  </div>

                  {/* Voluntary Dietary Notes */}
                  <div className="pt-3 border-t border-[#F1EAE1] space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6E6259]">
                      Voluntary dietary notes
                    </p>
                    <p className="text-[12.5px] text-[#5A4F45]">
                      {activeUser.dietaryNotes.length > 0
                        ? activeUser.dietaryNotes.join(', ')
                        : 'None entered — ARI never infers dietary preferences automatically.'}
                    </p>
                  </div>
                </div>

                {/* Live History-Grounded ARI Reflection + Activity Log */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="rounded-[22px] bg-[#F3EEFB] border border-[#E4DAF5] p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.09em] text-[#5B3E96]">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>ARI History-Grounded Reflection</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFFFFF]/85 border border-[#D7C9F0] text-[#5B3E96]">
                          {effectiveInsight.source === 'gemini'
                            ? `AI Live · ${effectiveInsight.model ?? 'gemini-helium'}`
                            : 'Local History Fallback'}
                        </span>
                        <button
                          type="button"
                          onClick={handleRefreshAri}
                          disabled={ariLoading}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#D7C9F0] text-[11.5px] font-semibold text-[#5B3E96] hover:bg-[#F9F6FE] transition-colors disabled:opacity-50"
                        >
                          <RefreshCw
                            className={`w-3 h-3 ${ariLoading ? 'animate-spin' : ''}`}
                            aria-hidden="true"
                          />
                          <span>Regenerate</span>
                        </button>
                      </div>
                    </div>

                    {ariLoading ? (
                      <div className="space-y-2 py-2">
                        <div className="h-6 w-2/3 rounded bg-[#E6DDF7] animate-pulse" />
                        <div className="h-4 w-full rounded bg-[#E6DDF7]/80 animate-pulse" />
                        <div className="h-4 w-5/6 rounded bg-[#E6DDF7]/70 animate-pulse" />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <h3 className="font-display text-[24px] font-semibold text-[#281E40]">
                          {effectiveInsight.headline}
                        </h3>
                        <p className="text-[14px] leading-relaxed text-[#463861]">
                          {effectiveInsight.message}
                        </p>

                        {effectiveInsight.historySignals.length > 0 && (
                          <div className="rounded-xl bg-[#FFFFFF]/85 border border-[#E6DCF5] p-3.5 space-y-2">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-[#5B3E96]">
                              <History className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>User history signals referenced</span>
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {effectiveInsight.historySignals.map((sig, i) => (
                                <span
                                  key={i}
                                  className="rounded-lg bg-[#F5F0FC] border border-[#E4DAF5] px-2.5 py-1 text-[11.5px] text-[#3E2B66]"
                                >
                                  {sig}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {effectiveInsight.suggestedNext && (
                          <p className="text-[12.5px] text-[#5B3E96] font-medium">
                            Suggested exploration: {effectiveInsight.suggestedNext}
                          </p>
                        )}
                        <p className="text-[11.5px] text-[#6E6259]">
                          {effectiveInsight.rewardNote}
                        </p>
                        {effectiveInsight.errorMessage && (
                          <p className="rounded-lg bg-[#FEF3C7] border border-[#F5D08A] px-3 py-2 text-[11.5px] text-[#8A4F07]">
                            Live Gemini API unavailable ({effectiveInsight.errorMessage}). Showing a deterministic summary generated from your local history instead.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* ARI Activity Feed */}
                  <div className="rounded-[22px] bg-[#FFFFFF] border border-[#EAE2D8] p-6 space-y-3.5">
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.09em] text-[#5B3E96]">
                      <User className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Recent ARI Activity</span>
                    </div>
                    {userAriActivity.length === 0 ? (
                      <p className="text-[12.5px] text-[#6E6259]">
                        Save a dish or add an item to a collection to log live ARI observations for{' '}
                        {activeUser.firstName}.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {userAriActivity.slice(0, 6).map((evt) => (
                          <div
                            key={evt.id}
                            className="rounded-xl bg-[#FCF9F5] border border-[#EAE2D8] px-4 py-3 flex items-start justify-between gap-3"
                          >
                            <div>
                              <p className="text-[12.5px] font-semibold text-[#1F1915]">
                                {evt.title}
                              </p>
                              <p className="text-[12px] text-[#6E6259] mt-0.5">{evt.detail}</p>
                            </div>
                            <span className="font-mono text-[11px] text-[#5B3E96] whitespace-nowrap tabular-nums">
                              {evt.timestampLabel}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-[#EAE2D8] bg-[#FCF9F5]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span className="font-display text-[17px] font-bold tracking-[-0.02em] text-[#1F1915]">
            foodfolio<span className="text-[#B44318]">.</span>
          </span>
          <span className="text-[12px] text-[#6E6259]">
            Interactive concept demo · Session only · Not an official Swiggy integration
          </span>
        </div>
      </footer>
    </div>
  );
}
