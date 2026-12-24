import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Award,
  Bookmark,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Shield,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { deriveEligibleMemories } from '../lib/ariEngine';
import { getPersonaTheme } from '../lib/personaThemes';
import type {
  Achievement,
  CartPreset,
  Collection,
  ConfidenceDimensions,
  DecisionResult,
  FoodMemory,
  OrderEvent,
  PersonaProfile,
} from '../types/domain';
import { PersonaAvatar } from './PersonaAvatar';
import { TasteDnaCard } from './TasteDnaCard';

interface FoodfolioPortfolioPageProps {
  persona: PersonaProfile;
  orders: OrderEvent[];
  memories: FoodMemory[];
  collections: Collection[];
  achievements: Achievement[];
  confidence: ConfidenceDimensions;
  activeCartPreset: CartPreset;
  decision: DecisionResult;
  onToggleDpdpConsent: (userId: string) => void;
  onToggleMemoryHidden: (memoryId: string) => void;
  onUpdateMemoryNote: (memoryId: string, note: string) => void;
  onCreateCollection: (userId: string, title: string, subtitle: string) => void;
  onAddCollectionItem: (collectionId: string, itemName: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onOpenConsole: () => void;
}

const BURST_VECTORS = [
  { tx: '-34px', ty: '-26px' },
  { tx: '32px', ty: '-30px' },
  { tx: '-40px', ty: '14px' },
  { tx: '38px', ty: '18px' },
  { tx: '0px', ty: '-40px' },
  { tx: '12px', ty: '34px' },
];

export function FoodfolioPortfolioPage({
  persona,
  orders,
  memories,
  collections,
  achievements,
  confidence,
  activeCartPreset,
  decision,
  onToggleDpdpConsent,
  onToggleMemoryHidden,
  onUpdateMemoryNote,
  onCreateCollection,
  onAddCollectionItem,
  onDeleteCollection,
  onOpenConsole,
}: FoodfolioPortfolioPageProps) {
  const theme = getPersonaTheme(persona);
  const firstName = persona.displayName.split(' ')[0];

  const [selectedStamp, setSelectedStamp] = useState<Achievement | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [showHiddenMemories, setShowHiddenMemories] = useState(false);
  const [expandedCollectionId, setExpandedCollectionId] = useState<string | null>(
    () => collections.find((c) => c.userId === persona.userId)?.collectionId ?? null
  );
  const [showNewCollection, setShowNewCollection] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');
  const [newColSubtitle, setNewColSubtitle] = useState('');
  const [newItemDraft, setNewItemDraft] = useState('');

  const handleCreateColSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newColTitle.trim()) return;
    onCreateCollection(
      persona.userId,
      newColTitle.trim(),
      newColSubtitle.trim() || 'Personal saved list'
    );
    setNewColTitle('');
    setNewColSubtitle('');
    setShowNewCollection(false);
  };

  const handleAddItemSubmit = (e: FormEvent, collectionId: string) => {
    e.preventDefault();
    if (!newItemDraft.trim()) return;
    onAddCollectionItem(collectionId, newItemDraft.trim());
    setNewItemDraft('');
  };

  // Fulfilled-only memory gating
  const userOrders = orders.filter((o) => o.userId === persona.userId);
  const cancelledOrders = userOrders.filter((o) => o.status !== 'FULFILLED');
  const eligibleMemories = deriveEligibleMemories(memories, orders, persona.userId);
  const visibleMemories = eligibleMemories.filter((m) =>
    showHiddenMemories ? true : !m.isHidden
  );
  const hiddenCount = eligibleMemories.filter((m) => m.isHidden).length;

  const userCollections = collections.filter((c) => c.userId === persona.userId);
  const userAchievements = achievements.filter((a) => a.userId === persona.userId);
  const unlockedCount = userAchievements.filter((a) => a.unlocked).length;

  const handleStampClick = (stamp: Achievement) => {
    setSelectedStamp(stamp);
    if (stamp.unlocked) {
      setBurstKey((prev) => prev + 1);
    }
  };

  const startEditNote = (mem: FoodMemory) => {
    setEditingMemoryId(mem.memoryId);
    setDraftNote(mem.note);
  };

  const saveEditNote = (memoryId: string) => {
    if (draftNote.trim()) {
      onUpdateMemoryNote(memoryId, draftNote.trim());
    }
    setEditingMemoryId(null);
  };

  const confidenceRows = [
    { label: 'Taste', value: confidence.taste, detail: `${persona.tasteTags.length} saved notes` },
    { label: 'Frequency', value: confidence.frequency, detail: `${persona.frequency28d} orders in 28d` },
    { label: 'Spend', value: confidence.spend, detail: `₹${persona.personalAov} avg basket` },
  ];

  return (
    <div
      key={persona.userId}
      className="animate-profile-reveal space-y-12"
    >
      {/* Clean quiet edition kicker (mode & profile switching live in DualModeStrip above) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--p-hairline)] text-xs text-[#6B635B]">
        <div>
          <span className="font-semibold text-[#1C1917]">{persona.displayName}</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>{theme.moodName}</span>
        </div>
        <span>Foodfolio is the experience · ARI is the intelligence behind it</span>
      </div>

      {/* Section 1: First-Person Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p
              style={{ color: theme.accentText }}
              className="text-xs font-semibold tracking-wide"
            >
              {theme.greetingPrefix}
              <span aria-hidden="true" className="mx-2 text-[#6B635B] font-normal">·</span>
              <span className="text-[#6B635B] font-normal">{theme.chapterTitle}</span>
            </p>

            <h1 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] tracking-tight text-[#1C1917]">
              {theme.heroHeadline(firstName)}
            </h1>

            <p className="text-[16px] leading-relaxed text-[#6B635B] max-w-xl">
              {theme.heroVoice}
            </p>
          </div>

          <div className="space-y-5">
            {/* Clean quiet identity metadata (zero pills) */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B635B]">
              <span className="text-[#1C1917] font-medium">{persona.campus}</span>
              <span aria-hidden="true">·</span>
              <span>{persona.handle}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{theme.orderRhythmLabel}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenConsole}
                style={{ backgroundColor: theme.accent }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                {theme.cartBridgeCta}
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onToggleDpdpConsent(persona.userId)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#1C1917] bg-[#FFFFFF] border border-[var(--p-hairline)] hover:border-[#1C1917]/25 transition-all whitespace-nowrap shrink-0"
              >
                <Shield
                  className="w-3.5 h-3.5"
                  style={{ color: persona.dpdpConsent ? theme.accent : '#6B635B' }}
                  aria-hidden="true"
                />
                {persona.dpdpConsent ? 'Personalization on' : 'Personalization paused'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Hero Frame: Bespoke Editorial Monograph Portrait Card */}
        <div
          style={{ backgroundColor: theme.surfaceSubtle }}
          className="lg:col-span-5 rounded-3xl border border-[var(--p-hairline)] p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden"
        >
          <div className="flex items-start justify-between gap-4">
            <PersonaAvatar persona={persona} size="lg" />
            <div className="text-right space-y-1">
              <div className="text-xs text-[#6B635B]">Profile edition</div>
              <div className="font-mono text-xs font-medium text-[#1C1917] tabular-nums">
                {persona.orderCountTotal} fulfilled
              </div>
              <div className="text-[11px] text-[#6B635B]">
                {persona.recencyDays === 0 ? 'Ordered today' : `${persona.recencyDays}d since last`}
              </div>
            </div>
          </div>

          <p className="font-display italic text-lg leading-snug text-[#1C1917]">
            “{persona.bio}”
          </p>

          <div className="pt-4 border-t border-[var(--p-hairline)] flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] text-[#6B635B]">Active rhythm</div>
              <div className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                {persona.streakCount > 0 ? `${persona.streakCount}-order streak` : 'Paused rhythm'}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-[#6B635B]">Signature tone</div>
              <div className="text-xs font-medium text-[#1C1917]">{theme.voiceSignature}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width Personal Metric Ribbon (balanced below hero split) */}
      <section
        aria-label="Personal snapshot"
        className="grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--p-hairline)] py-6 gap-6"
      >
        <div>
          <div className="text-xs text-[#6B635B]">Fulfilled orders</div>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
            {persona.orderCountTotal}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#6B635B]">Personal median</div>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
            ₹{persona.personalMedian}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#6B635B]">Stamps unlocked</div>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
            {unlockedCount}/{userAchievements.length}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#6B635B]">Overall confidence</div>
          <div
            style={{ color: confidence.overall < 0.7 ? '#B45309' : theme.accentText }}
            className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums mt-1"
          >
            {Math.round(confidence.overall * 100)}%
          </div>
        </div>
      </section>

      {/* Section 2: Signature Dark ARI Reward Card (inspired by Slides 1 & 3) */}
      <section className="rounded-2xl bg-[#1C1917] text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/15 bg-white/5 shrink-0 animate-soft-float">
            <img
              src={
                decision.selectedAction === 'threshold_addon_nudge' ||
                decision.selectedAction === 'threshold_unlocked_gift'
                  ? activeCartPreset.rewardImageUrl
                  : activeCartPreset.imageUrl
              }
              alt={activeCartPreset.baseItem.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="font-semibold" style={{ color: '#FC8019' }}>
                My Reward
                <span aria-hidden="true" className="mx-1.5 text-white/40 font-normal">·</span>
                <span className="font-normal text-white/70">{theme.cartBridgeHeading}</span>
              </p>
              <span className="font-mono text-[11px] text-[#86EFAC] tabular-nums">
                Simulated
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-medium text-white">
              {decision.selectedAction === 'no_offer'
                ? 'No Offer — Margin Protected'
                : decision.selectedLabel}
            </h2>
            <p className="text-sm text-white/75 max-w-2xl">{decision.templateCopy}</p>
            <div className="pt-1 max-w-md space-y-1">
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  style={{
                    width: `${Math.min(100, Math.round((decision.cartTotal / decision.thresholdTarget) * 100))}%`,
                    backgroundColor: decision.thresholdUnlocked ? '#22C55E' : '#FC8019',
                  }}
                  className="h-full rounded-full transition-all duration-300"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-white/65 tabular-nums">
                <span className="font-mono">
                  ₹{decision.cartTotal} / ₹{decision.thresholdTarget}
                </span>
                <span>
                  {decision.selectedAction === 'no_offer'
                    ? 'Budget preserved for persuadable orders'
                    : decision.thresholdUnlocked
                      ? 'Threshold unlocked'
                      : `Add ₹${decision.amountToUnlock} on this cart`}
                </span>
              </div>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenConsole}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
        >
          Inspect in ARI Console
        </button>
      </section>

      {/* Section 3: Interactive Milestone Stamp Passport (Game-Like!) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs text-[#6B635B]">Collectible milestones</p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917]">
              {theme.milestoneHeadline}
            </h2>
          </div>
          <p className="text-xs text-[#6B635B]">
            Click any stamp to inspect progress
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {userAchievements.map((stamp, idx) => {
            const pct = Math.min(100, Math.round((stamp.progress / stamp.target) * 100));
            const isSelected = selectedStamp?.achievementId === stamp.achievementId;
            return (
              <button
                key={stamp.achievementId}
                type="button"
                onClick={() => handleStampClick(stamp)}
                style={{
                  animationDelay: `${idx * 90}ms`,
                  borderColor: isSelected
                    ? theme.accent
                    : stamp.unlocked
                      ? 'var(--p-hairline)'
                      : 'var(--p-hairline)',
                }}
                className="animate-stamp-pop relative text-left bg-[#FFFFFF] border rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1 flex flex-col justify-between gap-5 overflow-hidden"
              >
                {/* Celebratory ring burst when clicked */}
                {isSelected && stamp.unlocked && (
                  <div
                    key={burstKey}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-7 right-7 flex items-center justify-center"
                  >
                    <span
                      style={{ borderColor: theme.accent }}
                      className="absolute w-12 h-12 rounded-full border-2 animate-unlock-ring"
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
                        className="absolute w-1.5 h-1.5 rounded-full animate-burst-dot"
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div
                    style={
                      stamp.unlocked
                        ? {
                            backgroundColor: theme.accentSoft,
                            color: theme.accentText,
                            borderColor: theme.accent,
                          }
                        : undefined
                    }
                    className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 transition-transform ${
                      stamp.unlocked
                        ? 'border-dashed rotate-[-4deg]'
                        : 'bg-[#F3EFE9] border-[#E7E2DA] text-[#6B635B]'
                    }`}
                  >
                    {stamp.unlocked ? (
                      <Award className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Lock className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span className="font-mono text-[9px] font-semibold mt-0.5 tabular-nums">
                      {stamp.stampCode}
                    </span>
                  </div>

                  <span
                    style={stamp.unlocked ? { color: theme.accentText } : undefined}
                    className="text-xs font-medium text-[#6B635B]"
                  >
                    {stamp.unlocked ? 'Collected' : `${stamp.progress}/${stamp.target}`}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-medium text-[#1C1917]">
                    {stamp.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#6B635B]">{stamp.caption}</p>
                </div>

                <div className="w-full h-1.5 rounded-full bg-[#F3EFE9] overflow-hidden">
                  <div
                    style={{
                      width: `${pct}%`,
                      backgroundColor: stamp.unlocked ? theme.accent : '#A8A29E',
                    }}
                    className="h-full rounded-full animate-bar-grow"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean Stamp Inspector Strip */}
        {selectedStamp && (
          <div className="animate-card-settle bg-[#FFFFFF] border border-[var(--p-hairline)] rounded-2xl px-5 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm">
              <Sparkles className="w-4 h-4 shrink-0" style={{ color: theme.accent }} aria-hidden="true" />
              <div>
                <span className="font-semibold text-[#1C1917]">{selectedStamp.title}</span>
                <span aria-hidden="true" className="mx-2 text-[#6B635B]">·</span>
                <span className="text-[#6B635B]">
                  {selectedStamp.unlocked
                    ? 'Stamp archived in your Foodfolio passport.'
                    : `Complete ${selectedStamp.target - selectedStamp.progress} more fulfilled step(s) to earn this stamp.`}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedStamp(null)}
              className="p-1.5 text-[#6B635B] hover:text-[#1C1917] rounded-lg"
              aria-label="Close stamp detail"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Section 4: Taste Profile, Confidence Meters & DPDP Control */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Taste DNA Donut + Confidence & DPDP Control */}
        <div className="lg:col-span-5 space-y-6">
          <TasteDnaCard persona={persona} compact />

          <div className="bg-[#FFFFFF] border border-[var(--p-hairline)] rounded-2xl p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs text-[#6B635B]">Model confidence</p>
              <h2 className="font-display text-xl font-medium text-[#1C1917]">
                How well ARI knows {firstName}
              </h2>
            </div>

            <div className="space-y-4">
              {confidenceRows.map((row) => {
                const pct = Math.round(row.value * 100);
                return (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                      <span className="font-semibold text-[#1C1917]">{row.label}</span>
                      <span className="text-[#6B635B] tabular-nums">
                        {row.detail}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span className="font-mono font-semibold text-[#1C1917]">{pct}%</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F3EFE9] overflow-hidden">
                      <div
                        style={{
                          width: `${pct}%`,
                          backgroundColor:
                            persona.dpdpConsent && pct >= 70 ? theme.accent : '#A8A29E',
                        }}
                        className="h-full rounded-full animate-bar-grow"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[var(--p-hairline)] flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#1C1917]">
                  DPDP Act 2023 profiling consent
                </div>
                <p className="text-xs leading-relaxed text-[#6B635B]">
                  {persona.dpdpConsent
                    ? 'Active. Switch off anytime to pause personalization.'
                    : 'Paused. Rewards revert to neutral cohort stamps.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={persona.dpdpConsent}
                onClick={() => onToggleDpdpConsent(persona.userId)}
                style={{
                  backgroundColor: persona.dpdpConsent ? theme.accent : '#D6D3CD',
                }}
                className="relative w-11 h-6 rounded-full shrink-0 transition-colors duration-200 mt-0.5"
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                    persona.dpdpConsent ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Palate & Interactive Curated Collections */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#FFFFFF] border border-[var(--p-hairline)] rounded-2xl p-6 sm:p-7 space-y-4">
            <div className="space-y-1">
              <p className="text-xs text-[#6B635B]">Saved palate notes</p>
              <h3 className="font-display text-xl font-medium text-[#1C1917]">
                Flavors &amp; kitchens I return to
              </h3>
            </div>
            <div className="text-sm text-[#1C1917] leading-relaxed">
              {(persona.preferences?.preferredCuisines?.length
                ? persona.preferences.preferredCuisines
                : persona.tasteTags
              ).join('  ·  ')}
            </div>
            <div className="pt-3 border-t border-[var(--p-hairline)] text-xs text-[#6B635B]">
              Favorite kitchens:{' '}
              <span className="text-[#1C1917] font-medium">
                {persona.favoriteRestaurants.join(' · ')}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-medium text-[#1C1917]">
                  Curated collections
                </h3>
                <span className="text-xs text-[#6B635B]">{theme.collectionsSubtitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowNewCollection((v) => !v)}
                style={{ backgroundColor: theme.accentSoft, color: theme.accentText }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                {showNewCollection ? 'Close form' : 'New collection'}
              </button>
            </div>

            {showNewCollection && (
              <form
                onSubmit={handleCreateColSubmit}
                className="animate-card-settle bg-[#FFFFFF] border border-[var(--p-hairline)] rounded-2xl p-5 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newColTitle}
                    onChange={(e) => setNewColTitle(e.target.value)}
                    placeholder="Collection title (e.g., Rainy Day Cravings)"
                    maxLength={48}
                    required
                    className="px-3 py-2 text-xs bg-[#FAF8F5] border border-[var(--p-hairline)] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#FC8019]"
                  />
                  <input
                    type="text"
                    value={newColSubtitle}
                    onChange={(e) => setNewColSubtitle(e.target.value)}
                    placeholder="Short subtitle (optional)"
                    maxLength={64}
                    className="px-3 py-2 text-xs bg-[#FAF8F5] border border-[var(--p-hairline)] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#FC8019]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    style={{ backgroundColor: theme.accent }}
                    className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white hover:opacity-90"
                  >
                    Create list
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewCollection(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#6B635B] hover:text-[#1C1917]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {userCollections.map((col) => {
                const isOpen = expandedCollectionId === col.collectionId;
                return (
                  <div
                    key={col.collectionId}
                    className="bg-[#FFFFFF] border border-[var(--p-hairline)] rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedCollectionId(isOpen ? null : col.collectionId);
                          setNewItemDraft('');
                        }}
                        className="text-left min-w-0 flex-1"
                      >
                        <h4 className="font-display text-lg font-medium text-[#1C1917] truncate">
                          {col.title}
                        </h4>
                        <p className="text-xs text-[#6B635B]">{col.subtitle}</p>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <Bookmark
                          className="w-4 h-4"
                          style={{ color: isOpen ? theme.accent : '#A8A29E' }}
                          aria-hidden="true"
                        />
                        <button
                          type="button"
                          onClick={() => onDeleteCollection(col.collectionId)}
                          aria-label={`Delete collection ${col.title}`}
                          className="p-1 text-[#6B635B] hover:text-[#B91C1C] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[var(--p-hairline)] text-xs text-[#1C1917]">
                      {col.itemNames.length > 0
                        ? col.itemNames.join(' · ')
                        : 'No dishes bookmarked yet.'}
                    </div>
                    {isOpen && (
                      <form
                        onSubmit={(e) => handleAddItemSubmit(e, col.collectionId)}
                        className="flex items-center gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={newItemDraft}
                          onChange={(e) => setNewItemDraft(e.target.value)}
                          placeholder="Add dish or café..."
                          maxLength={48}
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-[11px] bg-[#FAF8F5] border border-[var(--p-hairline)] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#FC8019]"
                        />
                        <button
                          type="submit"
                          style={{ backgroundColor: theme.accent }}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-white shrink-0"
                        >
                          Save
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Fulfilled-Only Food Memories Gallery */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs text-[#6B635B]">Personal dining journal</p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917]">
              My Food Memories
            </h2>
            <p className="text-sm text-[#6B635B]">{theme.memoriesSubtitle}</p>
          </div>

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setShowHiddenMemories((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B635B] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              {showHiddenMemories ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  Hide archived ({hiddenCount})
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Show hidden ({hiddenCount})
                </>
              )}
            </button>
          )}
        </div>

        {visibleMemories.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[var(--p-hairline)] rounded-2xl p-10 text-center space-y-2">
            <UtensilsCrossed className="w-6 h-6 mx-auto text-[#6B635B]" aria-hidden="true" />
            <h3 className="font-display text-lg font-medium text-[#1C1917]">
              All memories are currently hidden
            </h3>
            <p className="text-xs text-[#6B635B]">
              Hidden dishes are excluded from Companion suggestions. Toggle show hidden to restore them.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleMemories.map((mem, idx) => {
              const isEditing = editingMemoryId === mem.memoryId;
              return (
                <article
                  key={mem.memoryId}
                  style={{ animationDelay: `${idx * 75}ms` }}
                  className={`animate-card-settle bg-[#FFFFFF] border border-[var(--p-hairline)] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 ${
                    mem.isHidden ? 'opacity-55' : ''
                  }`}
                >
                  {mem.imageUrl ? (
                    <div className="h-44 w-full bg-[#F3EFE9] overflow-hidden">
                      <img
                        src={mem.imageUrl}
                        alt={mem.dishTitle}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      style={{ backgroundColor: theme.surfaceSubtle }}
                      className="h-28 w-full px-6 flex items-end pb-4 border-b border-[var(--p-hairline)]"
                    >
                      <span className="font-display italic text-xl text-[#1C1917]/75 truncate">
                        {mem.restaurant}
                      </span>
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#6B635B]">
                        <span>{mem.restaurant}</span>
                        <span className="font-mono tabular-nums">{mem.dateLabel}</span>
                      </div>
                      <h3 className="font-display text-lg font-medium text-[#1C1917]">
                        {mem.dishTitle}
                      </h3>

                      {isEditing ? (
                        <div className="space-y-2 pt-1">
                          <textarea
                            value={draftNote}
                            onChange={(e) => setDraftNote(e.target.value)}
                            rows={2}
                            className="w-full text-xs text-[#1C1917] bg-[#FAF8F5] border border-[var(--p-hairline)] rounded-lg p-2.5 focus:outline-none focus:border-[#FC8019]"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => saveEditNote(mem.memoryId)}
                              style={{ backgroundColor: theme.accent }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white"
                            >
                              <Check className="w-3 h-3" aria-hidden="true" />
                              Save note
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingMemoryId(null)}
                              className="px-2.5 py-1 rounded-md text-[11px] font-medium text-[#6B635B] hover:text-[#1C1917]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed text-[#6B635B]">{mem.note}</p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[var(--p-hairline)] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#6B635B] truncate">
                        {mem.tags.join(' · ')}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditNote(mem)}
                          className="p-1 text-[#6B635B] hover:text-[#1C1917] transition-colors"
                          aria-label={`Edit note for ${mem.dishTitle}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleMemoryHidden(mem.memoryId)}
                          className="p-1 text-[#6B635B] hover:text-[#1C1917] transition-colors"
                          aria-label={
                            mem.isHidden
                              ? `Show ${mem.dishTitle} memory`
                              : `Hide ${mem.dishTitle} memory`
                          }
                        >
                          {mem.isHidden ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Fulfilled-order gate proof strip (especially highlighted for Cold Start / Cancelled orders) */}
        {cancelledOrders.length > 0 && (
          <div className="bg-[#FFFFFF] border border-[var(--p-hairline)] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-[#B91C1C]">
                Fulfilled-order gate active · Excluded from memories
              </div>
              <p className="text-sm text-[#1C1917]">
                {cancelledOrders[0].dishTitle}{' '}
                <span className="text-[#6B635B]">
                  ({cancelledOrders[0].restaurant} · ₹{cancelledOrders[0].amount} ·{' '}
                  {cancelledOrders[0].status})
                </span>
              </p>
              <p className="text-xs text-[#6B635B]">{cancelledOrders[0].note}</p>
            </div>
            <span className="font-mono text-xs text-[#B91C1C] shrink-0">
              {cancelledOrders[0].orderedAt}
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
