import { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Pencil,
  Plus,
  Sparkles,
} from 'lucide-react';
import type {
  FoodfolioCollection,
  FoodfolioUserProfile,
} from '../data/foodfolioData';
import type {
  AffinityItem,
  AppView,
  AriGeneratedInsight,
  BadgeItem,
  CatalogItem,
  JourneyEvent,
} from '../types/domain';
import { AriInsightCard } from './AriInsightCard';
import { BadgeSeal } from './BadgeSeal';

interface HomePageProps {
  activeUser: FoodfolioUserProfile;
  affinities: AffinityItem[];
  favoriteItems: CatalogItem[];
  favoriteIds: Set<string>;
  collections: FoodfolioCollection[];
  journeyEvents: JourneyEvent[];
  badges: BadgeItem[];
  discoverItems: CatalogItem[];
  ariInsight: AriGeneratedInsight;
  ariLoading: boolean;
  onRefreshAri: () => void;
  onSelectView: (view: AppView) => void;
  onToggleFavorite: (itemId: string) => void;
  onAddItemToCollection: (collectionId: string, itemId: string) => void;
}

interface HomeDishCardProps {
  item: CatalogItem;
  isFavorite: boolean;
  showReason?: boolean;
  collections: FoodfolioCollection[];
  openPickerKey: string | null;
  pickerKey: string;
  onSetOpenPicker: (key: string | null) => void;
  onToggleFavorite: (itemId: string) => void;
  onAddItemToCollection: (collectionId: string, itemId: string) => void;
}

function HomeDishCard({
  item,
  isFavorite,
  showReason = false,
  collections,
  openPickerKey,
  pickerKey,
  onSetOpenPicker,
  onToggleFavorite,
  onAddItemToCollection,
}: HomeDishCardProps) {
  const isPickerOpen = openPickerKey === pickerKey;

  return (
    <article className="group relative rounded-[20px] bg-[#FFFFFF] border border-[#EAE2D8] hover:border-[#D9CBBF] overflow-visible flex flex-col transition-colors">
      <div className="relative aspect-[16/10] bg-[#1F1915] overflow-hidden rounded-t-[19px]">
        <img
          src={item.imageUrl}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Save ${item.title} to favorites`}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-95 ${
            isFavorite
              ? 'bg-[#FFFFFF] text-[#B44318]'
              : 'bg-[#FFFFFF]/95 text-[#6E6259] hover:text-[#B44318]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#B44318]">{item.tagLabel}</p>
          <h3 className="font-display text-[19px] font-semibold tracking-[-0.01em] text-[#1F1915] leading-snug">
            {item.title}
          </h3>
          <p className="text-[12px] text-[#6E6259]">
            {item.cuisine} · {item.kind}
          </p>
          {showReason && (
            <p className="text-[12px] leading-[1.48] text-[#5A4F45] pt-1">
              {item.personalizationReason}
            </p>
          )}
        </div>

        <div className="relative pt-1">
          <button
            type="button"
            onClick={() => onSetOpenPicker(isPickerOpen ? null : pickerKey)}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#B44318] hover:text-[#8E3210] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add to collection</span>
          </button>

          {isPickerOpen && (
            <div className="animate-card-settle absolute left-0 bottom-8 z-30 w-56 rounded-xl bg-[#FFFFFF] border border-[#EAE2D8] shadow-[0_12px_30px_rgba(31,25,21,0.12)] py-1.5">
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.07em] text-[#6E6259]">
                Save to collection
              </p>
              {collections.length === 0 ? (
                <p className="px-3 py-2 text-[12px] text-[#6E6259]">No collections yet.</p>
              ) : (
                collections.map((col) => {
                  const alreadyIn = col.itemIds.includes(item.id);
                  return (
                    <button
                      key={col.collectionId}
                      type="button"
                      onClick={() => {
                        onAddItemToCollection(col.collectionId, item.id);
                        onSetOpenPicker(null);
                      }}
                      className="w-full px-3 py-2 text-left text-[12.5px] text-[#1F1915] hover:bg-[#FCF9F5] flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="truncate">{col.title}</span>
                      {alreadyIn && (
                        <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function HomePage({
  activeUser,
  affinities,
  favoriteItems,
  favoriteIds,
  collections,
  journeyEvents,
  badges,
  discoverItems,
  ariInsight,
  ariLoading,
  onRefreshAri,
  onSelectView,
  onToggleFavorite,
  onAddItemToCollection,
}: HomePageProps) {
  const likingsRef = useRef<HTMLElement | null>(null);
  const [openPickerKey, setOpenPickerKey] = useState<string | null>(null);

  const earnedBadgesCount = badges.filter((b) => b.earned).length;
  // Match screenshot 225743: 2 earned badges + 1 in-progress badge
  const homeBadges = [
    ...badges.filter((b) => b.earned).slice(0, 2),
    ...badges.filter((b) => !b.earned).slice(0, 1),
  ].slice(0, 3);

  const homeFavorites = favoriteItems.slice(0, 3);
  const homeJourney = journeyEvents.slice(0, 3);
  const homeDiscover = discoverItems.slice(0, 3);

  return (
    <div className="space-y-12 animate-profile-reveal">
      {/* 1. Split Editorial Hero (Screenshot 225644) */}
      <section className="rounded-[26px] overflow-hidden border border-[#EAE2D8] bg-[#F6EFE6] grid grid-cols-1 lg:grid-cols-12 min-h-[380px] shadow-[0_12px_36px_rgba(31,25,21,0.04)]">
        <div className="relative lg:col-span-6 p-8 sm:p-11 lg:p-12 flex flex-col justify-center gap-5 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full border-[18px] border-[#ECE1D3]/70"
          />
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF]/85 border border-[#EAE2D8] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.09em] text-[#B44318]">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>{activeUser.heroKicker}</span>
            </div>

            <h1 className="font-display text-[40px] sm:text-[52px] lg:text-[56px] leading-[1.03] tracking-[-0.025em] font-semibold text-[#1F1915]">
              {activeUser.heroHeadingLine1}
              <br />
              <span className="italic font-normal text-[#B44318]">
                {activeUser.heroHeadingLine2}
              </span>
            </h1>

            <p className="text-[15px] leading-[1.6] text-[#6E6259] max-w-[440px]">
              {activeUser.heroSubcopy}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {activeUser.heroTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#FFFFFF]/85 border border-[#EAE2D8] px-3 py-1 text-[12px] font-medium text-[#3F352E]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => likingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="inline-flex items-center gap-2 rounded-full bg-[#B44318] hover:bg-[#963612] text-white px-5 py-2.5 text-[13.5px] font-semibold transition-colors shadow-[0_6px_18px_rgba(180,67,24,0.22)]"
              >
                <span>Explore my Foodfolio</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-6 min-h-[280px] lg:min-h-full bg-[#1F1915]">
          <img
            src={activeUser.heroImageUrl}
            alt={activeUser.heroFeaturedTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#19120D]/80 via-[#19120D]/15 to-transparent"
          />
          <button
            type="button"
            onClick={() => onSelectView('discover')}
            aria-label="Open Discover recommendations"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#1F1915]/55 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center hover:bg-[#1F1915]/75 transition-colors"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </button>
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.11em] text-white/80">
                {activeUser.heroFeaturedLabel}
              </p>
              <p className="font-display text-[22px] sm:text-[26px] font-semibold text-white leading-tight mt-0.5 truncate">
                {activeUser.heroFeaturedTitle}
              </p>
            </div>
            <span className="font-mono text-[10.5px] font-semibold tracking-[0.08em] text-white/85 whitespace-nowrap shrink-0 tabular-nums">
              {activeUser.heroFeaturedEdition}
            </span>
          </div>
        </div>
      </section>

      {/* 2. My Likings Row + History-Grounded Lavender ARI Card (Screenshot 225644) */}
      <section ref={likingsRef} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#B44318]">
                The Taste Profile
              </p>
              <h2 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[#1F1915] leading-tight mt-0.5">
                My Likings
              </h2>
              <p className="text-[13.5px] text-[#6E6259] mt-0.5">
                A little bit of everything you love.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectView('likings')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] border border-[#EAE2D8] hover:border-[#D4C5B6] px-4 py-2 text-[12.5px] font-semibold text-[#1F1915] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5 text-[#6E6259]" aria-hidden="true" />
              <span>Edit my taste profile</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {affinities.map((aff) => (
              <button
                key={aff.id}
                type="button"
                onClick={() => onSelectView('likings')}
                className="group relative aspect-[4/3] rounded-[16px] overflow-hidden border border-[#EAE2D8] text-left bg-[#1F1915]"
              >
                <img
                  src={aff.imageUrl}
                  alt={aff.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#16100C]/85 via-[#16100C]/20 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 space-y-1.5">
                  <div>
                    <p className="font-display text-[15px] font-semibold text-white leading-tight truncate">
                      {aff.title}
                    </p>
                    <p className="font-mono text-[10.5px] text-white/85 tabular-nums">
                      {aff.affinityPct}% affinity
                    </p>
                  </div>
                  <div className="h-[3px] w-full rounded-full bg-white/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#E87A35] animate-bar-grow"
                      style={{ width: `${aff.affinityPct}%` }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 flex">
          <AriInsightCard
            insight={ariInsight}
            isLoading={ariLoading}
            onRefresh={onRefreshAri}
            rewardTitle={activeUser.ariFeaturedRewardTitle}
            rewardSubtitle={activeUser.ariFeaturedRewardSubtitle}
            onOpenReward={() => onSelectView('rewards')}
            className="w-full"
          />
        </div>
      </section>

      {/* 3. Lower Row A: My Favorites + My Badges (Screenshot 225743 Upper) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#B44318]">
                The Good Stuff
              </p>
              <h2 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[#1F1915] leading-tight mt-0.5">
                My Favorites
              </h2>
              <p className="text-[13.5px] text-[#6E6259] mt-0.5">
                Your personal collection of delicious things.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectView('favorites')}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#B44318] hover:text-[#8E3210] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <span>View all favourites</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {homeFavorites.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFFFF] border border-dashed border-[#DFD4C8] p-8 text-center space-y-2">
              <p className="font-display text-[20px] font-semibold text-[#1F1915]">
                No saved favourites yet
              </p>
              <p className="text-[13px] text-[#6E6259]">
                Tap the heart on any dish in Made for You or Discover to build your scrapbook.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {homeFavorites.map((item) => (
                <HomeDishCard
                  key={item.id}
                  item={item}
                  isFavorite={favoriteIds.has(item.id)}
                  collections={collections}
                  pickerKey={`fav-${item.id}`}
                  openPickerKey={openPickerKey}
                  onSetOpenPicker={setOpenPickerKey}
                  onToggleFavorite={onToggleFavorite}
                  onAddItemToCollection={onAddItemToCollection}
                />
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#B44318]">
              Small Wins, Big Flavour
            </p>
            <h2 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[#1F1915] leading-tight">
              My Badges
            </h2>
            <p className="text-[13.5px] text-[#6E6259] tabular-nums">
              {earnedBadgesCount} earned · A little celebration of your curiosity.
            </p>
            <button
              type="button"
              onClick={() => onSelectView('badges')}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#B44318] hover:text-[#8E3210] transition-colors pt-1"
            >
              <span>View badges</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3">
            {homeBadges.map((b) => {
              const pct = Math.min(100, Math.round((b.progress / Math.max(1, b.target)) * 100));
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectView('badges')}
                  className="group w-full rounded-[18px] bg-[#FFFFFF] border border-[#EAE2D8] hover:border-[#D4C5B6] px-4 py-3.5 flex items-center gap-3.5 text-left transition-colors"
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
                      <div className="h-[5px] w-full rounded-full bg-[#EFE7DD] overflow-hidden pt-0">
                        <div
                          className="h-full rounded-full bg-[#15803D] animate-bar-grow"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-[#A09488] group-hover:text-[#1F1915] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Lower Row B: My Food Journey + Made for You (Screenshot 225743 Lower) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#B44318]">
                A Taste of Your History
              </p>
              <h2 className="font-display text-[30px] font-semibold tracking-[-0.02em] text-[#1F1915] leading-tight mt-0.5">
                My Food Journey
              </h2>
              <p className="text-[13px] text-[#6E6259] mt-0.5">
                Little discoveries worth remembering.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectView('journey')}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#B44318] hover:text-[#8E3210] transition-colors whitespace-nowrap mt-7 shrink-0"
            >
              <span>See full journey</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative pl-6 space-y-3">
            <div
              aria-hidden="true"
              className="absolute left-[7px] top-4 bottom-4 w-[1.5px] bg-[#E8D5C5]"
            />
            {homeJourney.map((evt) => (
              <button
                key={evt.id}
                type="button"
                onClick={() => onSelectView('journey')}
                className="group relative w-full rounded-[16px] bg-[#FFFFFF] border border-[#EAE2D8] hover:border-[#D4C5B6] p-3 flex items-center gap-3 text-left transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] w-2.5 h-2.5 rounded-full bg-[#C85A26]"
                />
                <img
                  src={evt.imageUrl}
                  alt={evt.title}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover shrink-0 border border-[#EAE2D8]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-semibold text-[#B44318] truncate">
                    {evt.verbLabel}
                  </p>
                  <p className="font-display text-[15.5px] font-semibold text-[#1F1915] truncate">
                    {evt.title}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#6E6259] whitespace-nowrap shrink-0 tabular-nums">
                  {evt.dateLabel}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#B44318]">
                Your Next Discovery
              </p>
              <h2 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[#1F1915] leading-tight mt-0.5">
                Made for You
              </h2>
              <p className="text-[13.5px] text-[#6E6259] mt-0.5">
                Good things to try, inspired by what you already love.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectView('discover')}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#B44318] hover:text-[#8E3210] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <span>See all discoveries</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {homeDiscover.map((item) => (
              <HomeDishCard
                key={item.id}
                item={item}
                isFavorite={favoriteIds.has(item.id)}
                showReason
                collections={collections}
                pickerKey={`disc-${item.id}`}
                openPickerKey={openPickerKey}
                onSetOpenPicker={setOpenPickerKey}
                onToggleFavorite={onToggleFavorite}
                onAddItemToCollection={onAddItemToCollection}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
