import { Check, ShoppingBag, Users } from 'lucide-react';
import { getPersonaTheme } from '../lib/personaThemes';
import type { CartPreset, CartPresetId, PersonaProfile } from '../types/domain';
import { PersonaAvatar } from './PersonaAvatar';

interface ArchetypeExplorerProps {
  personas: PersonaProfile[];
  activePersonaId: string;
  onSelectPersona: (userId: string) => void;
  cartPresets: CartPreset[];
  activeCartPresetId: CartPresetId;
  onSelectCartPreset: (id: CartPresetId) => void;
}

function getEngagementMeta(persona: PersonaProfile): { label: string; color: string } {
  if (persona.engagementLabel) {
    if (persona.archetype === 'type2_frequent_high') {
      return { label: persona.engagementLabel, color: '#15803D' };
    }
    if (persona.archetype === 'type5_deal_seeking') {
      return { label: persona.engagementLabel, color: '#C2410C' };
    }
    return { label: persona.engagementLabel, color: '#6B635B' };
  }
  if (persona.recencyDays >= 30) {
    return { label: 'At-Risk / Inactive', color: '#B45309' };
  }
  if (persona.frequency28d >= 9 && persona.personalAov >= 500) {
    return { label: 'High-Value Habitual', color: '#15803D' };
  }
  if (persona.frequency28d >= 6) {
    return { label: 'Active Regular', color: '#C25600' };
  }
  return { label: 'Early / Occasional', color: '#6B635B' };
}

function getShortDescription(persona: PersonaProfile): string {
  switch (persona.archetype) {
    case 'type1_frequent_small':
      return 'Orders frequently with a smaller basket; responds well to attainable add-on stretch goals.';
    case 'type2_frequent_high':
      return 'Places high-ticket orders reliably at full price; flat discounts cannibalize margin.';
    case 'type4_dormant':
      return 'Previously active customer paused for 42 days; candidate for a disciplined reactivation spark.';
    case 'type5_deal_seeking':
      return 'Heavily coupon-engaged (83% usage); guarded by cooldown and frequency caps.';
    case 'cold_start':
    default:
      return 'Only two fulfilled meals logged so far; routed to a neutral cohort default.';
  }
}

export function ArchetypeExplorer({
  personas,
  activePersonaId,
  onSelectPersona,
  cartPresets,
  activeCartPresetId,
  onSelectCartPreset,
}: ArchetypeExplorerProps) {
  const activeCart = cartPresets.find((c) => c.id === activeCartPresetId) ?? cartPresets[0];

  return (
    <section aria-label="Archetype Explorer" className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#6B635B]">
            <Users className="w-3.5 h-3.5 text-[#FC8019]" aria-hidden="true" />
            <span className="font-medium text-[#1C1917]">Archetype Explorer</span>
            <span aria-hidden="true">·</span>
            <span>Simulated profiles for real-time evaluation</span>
          </div>
          <h2 className="font-display text-2xl font-medium text-[#1C1917]">
            Select a customer archetype
          </h2>
        </div>

        {/* Dual Preset Cart Switcher */}
        <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[#6B635B]">
            <ShoppingBag className="w-3 h-3 text-[#FC8019]" aria-hidden="true" />
            <span>Shared cart fixture</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#1C1917]">
              Target ₹{activeCart.thresholdTarget}
            </span>
          </div>
          <div
            role="tablist"
            aria-label="Preset carts"
            style={{ backgroundColor: 'var(--p-surface-subtle, #F3EFE9)' }}
            className="inline-flex items-center gap-1 p-1 rounded-xl"
          >
            {cartPresets.map((preset) => {
              const selected = preset.id === activeCartPresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectCartPreset(preset.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 tabular-nums ${
                    selected
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                      : 'text-[#6B635B] hover:text-[#1C1917]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive 5-Archetype Card Grid */}
      <div
        role="radiogroup"
        aria-label="Customer archetypes"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 items-stretch"
      >
        {personas.map((persona) => {
          const isSelected = persona.userId === activePersonaId;
          const theme = getPersonaTheme(persona);
          const engagement = getEngagementMeta(persona);

          return (
            <button
              key={persona.userId}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectPersona(persona.userId)}
              style={{
                borderColor: isSelected ? theme.accent : 'var(--p-hairline, #E7E2DA)',
                backgroundColor: isSelected ? theme.accentSoft : '#FFFFFF',
              }}
              className={`group relative text-left border rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 ${
                isSelected ? 'shadow-xs' : 'hover:border-[#1C1917]/20'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PersonaAvatar persona={persona} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1C1917] truncate">
                        {persona.displayName}
                      </div>
                      <div className="text-[11px] text-[#6B635B] truncate">
                        {persona.archetypeLabel}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <span
                      style={{ backgroundColor: theme.accent }}
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-white"
                      aria-hidden="true"
                    >
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-[#6B635B]">
                  {getShortDescription(persona)}
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#1C1917]/10">
                <div className="grid grid-cols-3 gap-2 text-left">
                  <div>
                    <div className="text-[10px] text-[#6B635B]">Freq</div>
                    <div className="font-mono text-xs font-semibold text-[#1C1917] tabular-nums">
                      {persona.frequency28d}/28d
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#6B635B]">AOV</div>
                    <div className="font-mono text-xs font-semibold text-[#1C1917] tabular-nums">
                      ₹{persona.personalAov}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#6B635B]">Last</div>
                    <div className="font-mono text-xs font-semibold text-[#1C1917] tabular-nums">
                      {persona.recencyDays}d ago
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-[#6B635B] truncate">
                  {persona.tasteTags[0]} · {persona.favoriteRestaurants[0]}
                </div>

                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span style={{ color: engagement.color }} className="font-semibold truncate">
                    {engagement.label}
                  </span>
                  <span className="text-[#6B635B] shrink-0">Simulated</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
