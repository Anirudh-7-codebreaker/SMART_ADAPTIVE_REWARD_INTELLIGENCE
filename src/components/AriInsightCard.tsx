import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Gift,
  History,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { AriGeneratedInsight } from '../types/domain';

interface AriInsightCardProps {
  insight: AriGeneratedInsight;
  isLoading?: boolean;
  onRefresh?: () => void;
  rewardTitle: string;
  rewardSubtitle: string;
  onOpenReward: () => void;
  className?: string;
}

export function AriInsightCard({
  insight,
  isLoading = false,
  onRefresh,
  rewardTitle,
  rewardSubtitle,
  onOpenReward,
  className = '',
}: AriInsightCardProps) {
  const [showSignals, setShowSignals] = useState(false);

  return (
    <aside
      aria-label="Personalized by ARI"
      className={`relative overflow-hidden rounded-[22px] bg-[#F3EEFB] border border-[#E4DAF5] p-6 ${className}`}
    >
      {/* Decorative concentric purple rings matching Figma screenshots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full border-[14px] border-[#E7DCF7]/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -right-2 w-24 h-24 rounded-full border-[10px] border-[#E7DCF7]/55"
      />

      <div className="relative z-10 flex flex-col h-full justify-between gap-4">
        <div className="space-y-2.5">
          {/* Header Row: Kicker + Source + Refresh */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.09em] text-[#5B3E96]">
              <span className="w-6 h-6 rounded-full bg-[#E6DDF7] flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-[#5B3E96]" aria-hidden="true" />
              </span>
              <span>Personalized by ARI</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span
                title={
                  insight.source === 'gemini'
                    ? `Generated live by ${insight.model ?? 'Gemini'} from user history`
                    : insight.errorMessage
                      ? `Local history summary (${insight.errorMessage})`
                      : 'Local history summary'
                }
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${
                  insight.source === 'gemini'
                    ? 'bg-[#FFFFFF]/85 border-[#D7C9F0] text-[#5B3E96]'
                    : 'bg-[#FFFFFF]/70 border-[#E2D9EE] text-[#6E6259]'
                }`}
              >
                {insight.source === 'gemini' ? 'AI Live' : 'History Note'}
              </span>
              {onRefresh && (
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={isLoading}
                  aria-label="Regenerate ARI insight from history"
                  title="Regenerate from history"
                  className="w-6 h-6 rounded-full bg-[#FFFFFF]/80 border border-[#E2D9EE] text-[#5B3E96] flex items-center justify-center hover:bg-[#FFFFFF] transition-colors disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-2 py-1" aria-busy="true">
              <div className="h-6 w-3/4 rounded-lg bg-[#E6DDF7] animate-pulse" />
              <div className="h-3.5 w-full rounded bg-[#E6DDF7]/80 animate-pulse" />
              <div className="h-3.5 w-5/6 rounded bg-[#E6DDF7]/70 animate-pulse" />
            </div>
          ) : (
            <>
              <h3 className="font-display text-[22px] leading-[1.18] font-semibold tracking-[-0.015em] text-[#281E40]">
                {insight.headline}
              </h3>

              <p className="text-[13px] leading-[1.55] text-[#554770]">
                {insight.message}
              </p>
            </>
          )}

          {/* Expandable History Signals */}
          {!isLoading && insight.historySignals.length > 0 && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setShowSignals((prev) => !prev)}
                aria-expanded={showSignals}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#5B3E96] hover:text-[#422B70] transition-colors"
              >
                <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Why ARI said this</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    showSignals ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {showSignals && (
                <div className="animate-card-settle mt-2 rounded-xl bg-[#FFFFFF]/80 border border-[#E6DCF5] p-3 space-y-2 text-[11.5px] text-[#4B3D68]">
                  <ul className="space-y-1">
                    {insight.historySignals.map((sig, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#7A59B5] shrink-0"
                        />
                        <span>{sig}</span>
                      </li>
                    ))}
                  </ul>
                  {insight.suggestedNext && (
                    <p className="pt-1.5 border-t border-[#EFE8F9] text-[#5B3E96] font-medium">
                      Next: {insight.suggestedNext}
                    </p>
                  )}
                  {insight.errorMessage && (
                    <p className="text-[10.5px] text-[#9A5B0A]">
                      Live Gemini note: {insight.errorMessage}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clickable Reward Entry */}
        <button
          type="button"
          onClick={onOpenReward}
          className="group w-full rounded-[14px] bg-[#FFFFFF] border border-[#E8E0F5] hover:border-[#D2C2EE] px-3.5 py-3 flex items-center gap-3 text-left transition-colors shadow-[0_2px_10px_rgba(91,62,150,0.05)]"
        >
          <span className="w-9 h-9 rounded-[10px] bg-[#F1EAF9] text-[#5B3E96] flex items-center justify-center shrink-0">
            <Gift className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-[#1F1915] truncate">
              {rewardTitle}
            </p>
            <p className="text-[11.5px] text-[#6E6259] truncate">
              {rewardSubtitle}
            </p>
          </div>
          <ArrowRight
            className="w-4 h-4 text-[#5B3E96] transition-transform duration-150 group-hover:translate-x-0.5 shrink-0"
            aria-hidden="true"
          />
        </button>
      </div>
    </aside>
  );
}
