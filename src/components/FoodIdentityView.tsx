import { useState, type FormEvent } from 'react';
import {
  CalendarClock,
  Check,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  UserRound,
  UtensilsCrossed,
} from 'lucide-react';
import { getPersonaTheme } from '../lib/personaThemes';
import type {
  Achievement,
  FoodPreferences,
  OrderEvent,
  PersonaProfile,
  SpiceLevel,
} from '../types/domain';
import { TasteDnaCard } from './TasteDnaCard';

interface FoodIdentityViewProps {
  persona: PersonaProfile;
  orders: OrderEvent[];
  achievements: Achievement[];
  onUpdatePreferences: (userId: string, prefs: FoodPreferences) => void;
  onResetPreferences: (userId: string) => void;
  onToggleDpdpConsent: (userId: string) => void;
  onOpenPortfolio: () => void;
}

const DEFAULT_PREFS: FoodPreferences = {
  preferredCuisines: [],
  favouriteDishes: [],
  dietaryNotes: [],
  restaurantCategories: [],
  budgetMinInr: 200,
  budgetMaxInr: 400,
  spiceLevel: 'Medium',
  discoveryInterests: [],
};

interface EditableListFieldProps {
  label: string;
  helper: string;
  placeholder: string;
  values: string[];
  accentColor: string;
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
}

function EditableListField({
  label,
  helper,
  placeholder,
  values,
  accentColor,
  onAdd,
  onRemove,
}: EditableListFieldProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim();
    if (!cleaned) return;
    if (values.some((v) => v.toLowerCase() === cleaned.toLowerCase())) {
      setInput('');
      return;
    }
    onAdd(cleaned);
    setInput('');
  };

  return (
    <div className="space-y-2.5">
      <div>
        <div className="text-xs font-semibold text-[#1C1917]">{label}</div>
        <p className="text-[11px] text-[#6B635B]">{helper}</p>
      </div>

      {values.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
          {values.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 font-medium text-[#1C1917] border-b border-[var(--p-hairline)] pb-0.5"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onRemove(item)}
                aria-label={`Remove ${item} from ${label}`}
                className="text-[#6B635B] hover:text-[#B91C1C] transition-colors"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#6B635B] italic">None added yet.</p>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          maxLength={48}
          className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#FAF8F5] border border-[var(--p-hairline)] rounded-lg text-[#1C1917] placeholder:text-[#6B635B]/70 focus:outline-none focus:border-[#FC8019]"
        />
        <button
          type="submit"
          style={{ backgroundColor: accentColor }}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add
        </button>
      </form>
    </div>
  );
}

const SPICE_OPTIONS: SpiceLevel[] = ['Mild', 'Medium', 'Spicy'];

export function FoodIdentityView({
  persona,
  orders,
  achievements,
  onUpdatePreferences,
  onResetPreferences,
  onToggleDpdpConsent,
  onOpenPortfolio,
}: FoodIdentityViewProps) {
  const theme = getPersonaTheme(persona);
  const firstName = persona.displayName.split(' ')[0];
  const prefs: FoodPreferences = persona.preferences ?? DEFAULT_PREFS;

  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const flashSaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const patchPrefs = (next: Partial<FoodPreferences>) => {
    onUpdatePreferences(persona.userId, { ...prefs, ...next });
    flashSaved();
  };

  // Food Journey computations strictly separated into fulfilled vs excluded
  const userOrders = orders.filter((o) => o.userId === persona.userId);
  const fulfilledOrders = userOrders.filter((o) => o.status === 'FULFILLED');
  const excludedOrders = userOrders.filter((o) => o.status !== 'FULFILLED');
  const totalFulfilledSpend = fulfilledOrders.reduce((sum, o) => sum + o.amount, 0);
  const uniqueRestaurants = new Set(fulfilledOrders.map((o) => o.restaurant));
  const userAchievements = achievements.filter((a) => a.userId === persona.userId);
  const unlockedAchievements = userAchievements.filter((a) => a.unlocked);

  return (
    <div key={persona.userId} className="animate-profile-reveal space-y-10">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#6B635B]">
            Foodfolio · My Food Identity &amp; Journey · {theme.moodName}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium leading-[1.12] tracking-tight text-[#1C1917]">
            {firstName}’s food identity &amp; preferences
          </h1>
          <p className="text-[15px] leading-relaxed text-[#6B635B]">
            Everything here is explicitly editable and saved locally for this demo profile. We never
            infer dietary restrictions or health traits unless you choose to enter them.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {savedNotice && (
            <span
              role="status"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Saved
            </span>
          )}
          <button
            type="button"
            onClick={onOpenPortfolio}
            style={{ backgroundColor: theme.accentSoft, color: theme.accentText }}
            className="px-4 py-2 rounded-xl text-xs font-semibold hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
          >
            Back to Portfolio
          </button>
        </div>
      </section>

      {/* Main Split: Editable Preferences (Left) + Taste DNA & Privacy (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          style={{ borderColor: theme.hairline }}
          className="lg:col-span-7 bg-[#FFFFFF] border rounded-2xl p-6 sm:p-7 space-y-6"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--p-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
              <UserRound className="w-4 h-4" style={{ color: theme.accent }} aria-hidden="true" />
              <span>Editable food preferences</span>
            </div>
            <button
              type="button"
              onClick={() => setConfirmReset((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6B635B] hover:text-[#1C1917] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset defaults
            </button>
          </div>

          {confirmReset && (
            <div className="rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#78350F]">
                Restore {firstName}’s initial seeded cuisines, dishes, budget, and voluntary dietary
                notes?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetPreferences(persona.userId);
                    setConfirmReset(false);
                    flashSaved();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#1C1917] text-white font-semibold"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1.5 text-[#78350F] font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <EditableListField
            label="Preferred cuisines"
            helper="Guides personalized discovery and flavour grouping."
            placeholder="e.g., Kerala, Korean, Mughlai"
            values={prefs.preferredCuisines}
            accentColor={theme.accent}
            onAdd={(item) => patchPrefs({ preferredCuisines: [...prefs.preferredCuisines, item] })}
            onRemove={(item) =>
              patchPrefs({
                preferredCuisines: prefs.preferredCuisines.filter((v) => v !== item),
              })
            }
          />

          <div className="border-t border-[var(--p-hairline)] pt-5">
            <EditableListField
              label="Favourite dishes & ingredients"
              helper="Helps surface relevant pairings and familiar comfort picks."
              placeholder="e.g., Masala Dosa, Paneer Tikka"
              values={prefs.favouriteDishes}
              accentColor={theme.accent}
              onAdd={(item) => patchPrefs({ favouriteDishes: [...prefs.favouriteDishes, item] })}
              onRemove={(item) =>
                patchPrefs({
                  favouriteDishes: prefs.favouriteDishes.filter((v) => v !== item),
                })
              }
            />
          </div>

          <div className="border-t border-[var(--p-hairline)] pt-5">
            <EditableListField
              label="Voluntary dietary preferences"
              helper="Optional and strictly user-entered — never inferred from past orders."
              placeholder="e.g., Vegetarian, Jain, No peanuts"
              values={prefs.dietaryNotes}
              accentColor={theme.accent}
              onAdd={(item) => patchPrefs({ dietaryNotes: [...prefs.dietaryNotes, item] })}
              onRemove={(item) =>
                patchPrefs({ dietaryNotes: prefs.dietaryNotes.filter((v) => v !== item) })
              }
            />
          </div>

          <div className="border-t border-[var(--p-hairline)] pt-5">
            <EditableListField
              label="Preferred restaurant categories"
              helper="Choose the styles of kitchens you like exploring."
              placeholder="e.g., Homestyle, Specialty Cafés"
              values={prefs.restaurantCategories}
              accentColor={theme.accent}
              onAdd={(item) =>
                patchPrefs({ restaurantCategories: [...prefs.restaurantCategories, item] })
              }
              onRemove={(item) =>
                patchPrefs({
                  restaurantCategories: prefs.restaurantCategories.filter((v) => v !== item),
                })
              }
            />
          </div>

          <div className="border-t border-[var(--p-hairline)] pt-5">
            <EditableListField
              label="Discovery interests"
              helper="Themes you want Foodfolio to highlight when browsing."
              placeholder="e.g., Regional Thalis, Late-Night Bakes"
              values={prefs.discoveryInterests}
              accentColor={theme.accent}
              onAdd={(item) =>
                patchPrefs({ discoveryInterests: [...prefs.discoveryInterests, item] })
              }
              onRemove={(item) =>
                patchPrefs({
                  discoveryInterests: prefs.discoveryInterests.filter((v) => v !== item),
                })
              }
            />
          </div>

          {/* Optional Budget & Spice Row */}
          <div className="border-t border-[var(--p-hairline)] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1C1917]">
                Comfort budget per meal (optional)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1 text-[11px] text-[#6B635B]">
                  <span>Min ₹</span>
                  <input
                    type="number"
                    min={50}
                    max={2000}
                    value={prefs.budgetMinInr ?? ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : undefined;
                      patchPrefs({ budgetMinInr: val });
                    }}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#FAF8F5] border border-[var(--p-hairline)] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#FC8019]"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-[#6B635B]">
                  <span>Max ₹</span>
                  <input
                    type="number"
                    min={50}
                    max={3000}
                    value={prefs.budgetMaxInr ?? ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : undefined;
                      patchPrefs({ budgetMaxInr: val });
                    }}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#FAF8F5] border border-[var(--p-hairline)] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#FC8019]"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1C1917]">Spice comfort level</div>
              <div
                role="radiogroup"
                aria-label="Spice comfort level"
                style={{ backgroundColor: theme.surfaceSubtle }}
                className="grid grid-cols-3 gap-1 p-1 rounded-xl"
              >
                {SPICE_OPTIONS.map((level) => {
                  const selected = prefs.spiceLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => patchPrefs({ spiceLevel: level })}
                      className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                        selected
                          ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                          : 'text-[#6B635B] hover:text-[#1C1917]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Taste DNA Donut + Privacy Controls */}
        <div className="lg:col-span-5 space-y-6">
          <TasteDnaCard persona={persona} />

          <section
            style={{ borderColor: theme.hairline }}
            className="bg-[#FFFFFF] border rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
                  <Shield className="w-4 h-4" style={{ color: theme.accent }} aria-hidden="true" />
                  <span>DPDP Act 2023 personalization consent</span>
                </div>
                <p className="text-xs leading-relaxed text-[#6B635B]">
                  {persona.dpdpConsent
                    ? 'Active. Your explicit preferences personalize discovery and reward matching.'
                    : 'Paused. All tailored profiling halts immediately and falls back to neutral milestones.'}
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
          </section>
        </div>
      </section>

      {/* Section: My Food Journey Timeline */}
      <section className="space-y-5 pt-4 border-t border-[var(--p-hairline)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[#6B635B]">
              <CalendarClock className="w-3.5 h-3.5" style={{ color: theme.accent }} aria-hidden="true" />
              <span>My Food Journey</span>
              <span aria-hidden="true">·</span>
              <span>Simulated demo order history</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917]">
              Completed meals &amp; discovery milestones
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#6B635B] tabular-nums">
            <span>
              <strong className="font-mono text-[#1C1917]">{fulfilledOrders.length}</strong> fulfilled
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-mono text-[#1C1917]">₹{totalFulfilledSpend}</strong> logged spend
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-mono text-[#1C1917]">{uniqueRestaurants.size}</strong> kitchens
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chronological fulfilled order timeline */}
          <div
            style={{ borderColor: theme.hairline }}
            className="lg:col-span-8 bg-[#FFFFFF] border rounded-2xl p-6 space-y-4"
          >
            {fulfilledOrders.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <UtensilsCrossed className="w-6 h-6 mx-auto text-[#6B635B]" aria-hidden="true" />
                <p className="text-sm font-medium text-[#1C1917]">No fulfilled orders logged yet</p>
                <p className="text-xs text-[#6B635B]">
                  Only completed meals enter your journey and taste history.
                </p>
              </div>
            ) : (
              <ol className="divide-y divide-[#E7E2DA]/70">
                {fulfilledOrders.map((order) => (
                  <li
                    key={order.orderId}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#6B635B]">
                        <span className="font-mono tabular-nums">{order.orderedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{order.restaurant}</span>
                      </div>
                      <div className="text-sm font-semibold text-[#1C1917]">{order.dishTitle}</div>
                      <p className="text-xs text-[#6B635B]">{order.note}</p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <div className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                        ₹{order.amount}
                      </div>
                      <div className="text-[11px] text-[#15803D] font-medium">Fulfilled</div>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {excludedOrders.length > 0 && (
              <div className="pt-4 border-t border-[var(--p-hairline)] text-xs text-[#6B635B]">
                <span className="font-semibold text-[#B91C1C]">
                  {excludedOrders.length} non-fulfilled order excluded:
                </span>{' '}
                {excludedOrders[0].dishTitle} ({excludedOrders[0].status}) does not enter spending
                insights or taste learning.
              </div>
            )}
          </div>

          {/* Discovery milestones summary */}
          <div
            style={{ borderColor: theme.hairline }}
            className="lg:col-span-4 bg-[#FFFFFF] border rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
              <Sparkles className="w-4 h-4" style={{ color: theme.accent }} aria-hidden="true" />
              <span>Discovery milestones</span>
            </div>
            <div className="text-xs text-[#6B635B]">
              {unlockedAchievements.length} of {userAchievements.length} stamps unlocked — optional,
              with zero spend pressure.
            </div>
            <ul className="space-y-3 pt-2 border-t border-[var(--p-hairline)]">
              {userAchievements.map((ach) => {
                const pct = Math.min(100, Math.round((ach.progress / ach.target) * 100));
                return (
                  <li key={ach.achievementId} className="space-y-1.5 text-xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-[#1C1917]">{ach.title}</span>
                      <span className="font-mono text-[11px] text-[#6B635B] tabular-nums">
                        {ach.unlocked ? 'Unlocked' : `${ach.progress}/${ach.target}`}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F3EFE9] overflow-hidden">
                      <div
                        style={{
                          width: `${pct}%`,
                          backgroundColor: ach.unlocked ? theme.accent : '#A8A29E',
                        }}
                        className="h-full rounded-full animate-bar-grow"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
