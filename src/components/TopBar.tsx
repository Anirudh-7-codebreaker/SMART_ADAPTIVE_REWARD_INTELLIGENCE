import type { AppView } from '../types/domain';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onResetDemo: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'console', label: 'Console' },
  { id: 'portfolios', label: 'Portfolios' },
  { id: 'companion', label: 'Companion' },
  { id: 'audit', label: 'Audit Log' },
];

export function TopBar({ activeView, onSelectView, onResetDemo }: TopBarProps) {
  return (
    <header
      style={{
        backgroundColor: 'var(--p-canvas, #FAF8F5)',
        borderColor: 'var(--p-hairline, #E7E2DA)',
      }}
      className="persona-shell sticky top-0 z-30 backdrop-blur-sm border-b"
    >
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('console')}
          className="font-display text-xl font-semibold tracking-tight text-[#1C1917] hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
        >
          Foodfolio
        </button>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 h-full text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative h-full flex items-center whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#1C1917] font-semibold'
                    : 'text-[#6B635B] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: 'var(--p-accent, #FC8019)' }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] transition-colors duration-300"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResetDemo}
            style={{ backgroundColor: 'var(--p-accent, #FC8019)' }}
            className="px-4 py-2 text-xs font-semibold text-white hover:opacity-90 active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0"
          >
            Reset Demo
          </button>
        </div>
      </div>

      {/* Compact mobile nav row kept clean and single-line */}
      <nav
        aria-label="Primary mobile"
        style={{ borderColor: 'var(--p-hairline, #E7E2DA)' }}
        className="md:hidden flex items-center gap-5 px-6 pb-2.5 overflow-x-auto text-xs font-medium border-t pt-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              style={
                isActive
                  ? {
                      color: 'var(--p-accent-text, #FC8019)',
                      borderColor: 'var(--p-accent, #FC8019)',
                    }
                  : undefined
              }
              className={`whitespace-nowrap shrink-0 pb-1 transition-colors ${
                isActive ? 'font-semibold border-b-2' : 'text-[#6B635B]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
