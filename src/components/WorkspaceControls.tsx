import { ArrowRightLeft, ShoppingBag } from 'lucide-react';
import type { CartPreset, CartPresetId, PersonaProfile } from '../types/domain';
import { PersonaAvatar } from './PersonaAvatar';

interface WorkspaceControlsProps {
  personas: PersonaProfile[];
  activePersonaId: string;
  onSelectPersona: (id: string) => void;
  cartPresets: CartPreset[];
  activeCartPresetId: CartPresetId;
  onSelectCartPreset: (id: CartPresetId) => void;
}

export function WorkspaceControls({
  personas,
  activePersonaId,
  onSelectPersona,
  cartPresets,
  activeCartPresetId,
  onSelectCartPreset,
}: WorkspaceControlsProps) {
  return (
    <section
      aria-label="Archetype and cart selection"
      style={{ borderColor: 'var(--p-hairline, #E7E2DA)' }}
      className="persona-shell bg-[#FFFFFF] border rounded-2xl p-5 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Archetype Switcher */}
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#6B635B]">
            <ArrowRightLeft
              className="w-3.5 h-3.5"
              style={{ color: 'var(--p-accent, #FC8019)' }}
              aria-hidden="true"
            />
            <span className="font-medium text-[#1C1917]">Compare student archetype</span>
            <span aria-hidden="true">·</span>
            <span>Transforms voice, palette &amp; decision</span>
          </div>

          <div
            role="tablist"
            aria-label="Student archetypes"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2"
          >
            {personas.map((persona) => {
              const isSelected = persona.userId === activePersonaId;
              const shortRole =
                persona.archetype === 'type1_frequent_small'
                  ? 'Type 1 · Small-Ticket'
                  : persona.archetype === 'type2_frequent_high'
                    ? 'Type 2 · High-Ticket'
                    : persona.archetype === 'type4_dormant'
                      ? 'Type 4 · Dormant'
                      : 'Cold Start · 2 Orders';
              return (
                <button
                  key={persona.userId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectPersona(persona.userId)}
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--p-accent-soft, #FFF1E5)',
                          borderColor: 'var(--p-accent, #FC8019)',
                        }
                      : undefined
                  }
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left border transition-all duration-200 ${
                    isSelected
                      ? 'text-[#1C1917] shadow-xs'
                      : 'bg-[#FAF8F5] border-transparent hover:border-[#E7E2DA] text-[#6B635B] hover:text-[#1C1917]'
                  }`}
                >
                  <PersonaAvatar persona={persona} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#1C1917] truncate">
                      {persona.displayName.split(' ')[0]}
                    </div>
                    <div className="text-xs text-[#6B635B] truncate">{shortRole}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline divider on wide screens */}
        <div
          style={{ backgroundColor: 'var(--p-hairline, #E7E2DA)' }}
          className="hidden lg:block w-px self-stretch"
          aria-hidden="true"
        />

        {/* Dual Preset Cart Switcher */}
        <div className="space-y-2 lg:w-[320px] shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#6B635B]">
            <ShoppingBag
              className="w-3.5 h-3.5"
              style={{ color: 'var(--p-accent, #FC8019)' }}
              aria-hidden="true"
            />
            <span className="font-medium text-[#1C1917]">Preset cart fixture</span>
          </div>

          <div
            role="tablist"
            aria-label="Preset carts"
            style={{ backgroundColor: 'var(--p-surface-subtle, #F3EFE9)' }}
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl"
          >
            {cartPresets.map((preset) => {
              const isSelected = preset.id === activeCartPresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCartPreset(preset.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 tabular-nums ${
                    isSelected
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                      : 'text-[#6B635B] hover:text-[#1C1917]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#6B635B] tabular-nums">
            Target threshold:{' '}
            <span className="font-mono text-[#1C1917]">
              ₹
              {cartPresets.find((p) => p.id === activeCartPresetId)?.thresholdTarget ?? 349}
            </span>{' '}
            · Simulated free shake
          </p>
        </div>
      </div>
    </section>
  );
}
