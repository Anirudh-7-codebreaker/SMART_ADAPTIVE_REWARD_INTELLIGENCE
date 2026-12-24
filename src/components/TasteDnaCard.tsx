import { getPersonaTheme } from '../lib/personaThemes';
import type { PersonaProfile } from '../types/domain';

interface TasteDnaCardProps {
  persona: PersonaProfile;
  compact?: boolean;
}

/**
 * Pure inline SVG Taste DNA donut + Usual Ordering Times bars (inspired by Slide 3).
 * Zero external chart library, zero pill clutter, tabular numerals.
 */
export function TasteDnaCard({ persona, compact = false }: TasteDnaCardProps) {
  const theme = getPersonaTheme(persona);
  const segments = persona.tasteMix ?? [
    { label: 'Core Favorites', pct: 60, color: theme.accent },
    { label: 'Secondary Picks', pct: 40, color: '#1C1917' },
  ];
  const totalPct = Math.max(
    1,
    segments.reduce((acc, s) => acc + s.pct, 0)
  );
  const meals = persona.mealTimeMix ?? { lunch: 40, snacks: 45, dinner: 75 };

  // Build SVG stroke-dasharray rings
  const size = compact ? 104 : 124;
  const strokeWidth = compact ? 16 : 19;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const arcs = segments.map((seg) => {
    const fraction = seg.pct / totalPct;
    const dash = Math.max(2, fraction * circumference - 3);
    const offset = -cumulativeOffset * circumference;
    cumulativeOffset += fraction;
    return { ...seg, dash, offset };
  });

  const mealRows = [
    { label: 'Lunch', value: meals.lunch, color: '#1C1917' },
    { label: 'Snacks', value: meals.snacks, color: '#D97706' },
    { label: 'Dinner', value: meals.dinner, color: theme.accent },
  ];

  const budgetText =
    persona.preferences?.budgetMinInr !== undefined &&
    persona.preferences?.budgetMaxInr !== undefined
      ? `₹${persona.preferences.budgetMinInr}–₹${persona.preferences.budgetMaxInr}`
      : `~₹${persona.personalAov} avg`;

  const spiceText = persona.preferences?.spiceLevel
    ? `${persona.preferences.spiceLevel} Spice`
    : 'No spice note';

  return (
    <section
      style={{ borderColor: theme.hairline }}
      className="bg-[#FFFFFF] border rounded-2xl p-6 space-y-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs text-[#6B635B]">Taste DNA &amp; rhythm</p>
          <h3 className="font-display text-xl font-medium text-[#1C1917]">
            {persona.displayName.split(' ')[0]}’s flavor mix
          </h3>
        </div>
        <span className="text-[11px] text-[#B45309] shrink-0">Simulated</span>
      </div>

      {/* Donut + Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-6">
        <div className="relative shrink-0 self-start sm:self-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label={`Taste DNA breakdown for ${persona.displayName}`}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#F3EFE9"
              strokeWidth={strokeWidth}
            />
            <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
              {arcs.map((arc) => (
                <circle
                  key={arc.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${arc.dash} ${circumference}`}
                  strokeDashoffset={arc.offset}
                  strokeLinecap="butt"
                  className="transition-all duration-500"
                />
              ))}
            </g>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
              {segments[0]?.pct ?? 0}%
            </span>
            <span className="text-[10px] text-[#6B635B]">Top</span>
          </div>
        </div>

        <ul className="flex-1 space-y-2 text-xs min-w-0">
          {segments.map((seg) => (
            <li key={seg.label} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: seg.color }}
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                />
                <span className="text-[#1C1917] font-medium truncate">{seg.label}</span>
              </div>
              <span className="font-mono font-semibold text-[#6B635B] tabular-nums shrink-0">
                {seg.pct}%
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Usual Ordering Times */}
      <div className="pt-5 border-t border-[var(--p-hairline)] space-y-3">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="font-semibold text-[#1C1917]">Usual ordering times</span>
          <span className="text-[#6B635B]">{persona.studentContext ?? 'Campus'}</span>
        </div>

        <div className="space-y-2.5">
          {mealRows.map((row) => (
            <div key={row.label} className="grid grid-cols-12 items-center gap-3 text-xs">
              <span className="col-span-3 text-[#6B635B]">{row.label}</span>
              <div className="col-span-7 h-2 rounded-full bg-[#F3EFE9] overflow-hidden">
                <div
                  style={{
                    width: `${Math.max(4, Math.min(100, row.value))}%`,
                    backgroundColor: row.color,
                  }}
                  className="h-full rounded-full animate-bar-grow"
                />
              </div>
              <span className="col-span-2 text-right font-mono text-[11px] text-[#6B635B] tabular-nums">
                {row.value}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Quiet Budget & Spice summary */}
      <div className="pt-4 border-t border-[var(--p-hairline)] grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-center">
          <div className="text-[10px] text-[#6B635B]">Comfort budget</div>
          <div className="font-mono font-semibold text-[#1C1917] tabular-nums mt-0.5">
            {budgetText}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-center">
          <div className="text-[10px] text-[#6B635B]">Spice preference</div>
          <div className="font-semibold text-[#1C1917] mt-0.5">{spiceText}</div>
        </div>
      </div>
    </section>
  );
}
