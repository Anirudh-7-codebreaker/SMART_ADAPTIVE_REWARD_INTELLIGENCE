import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  ChevronDown,
  Compass,
  Gift,
  Heart,
  Home,
  RotateCcw,
  Route,
  SlidersHorizontal,
  Sparkles,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import type { FoodfolioUserProfile } from '../data/foodfolioData';
import type { AppView } from '../types/domain';

interface FoodfolioHeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  users: FoodfolioUserProfile[];
  activeUser: FoodfolioUserProfile;
  onSwitchUser: (userId: string) => void;
  onResetSession: () => void;
}

const NAV_ITEMS: Array<{
  id: Exclude<AppView, 'profile'>;
  label: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'likings', label: 'My Likings', icon: SlidersHorizontal },
  { id: 'favorites', label: 'My Favorites', icon: Heart },
  { id: 'journey', label: 'My Journey', icon: Route },
  { id: 'badges', label: 'My Badges', icon: Award },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'rewards', label: 'My Rewards', icon: Gift },
];

export function FoodfolioHeader({
  activeView,
  onSelectView,
  users,
  activeUser,
  onSwitchUser,
  onResetSession,
}: FoodfolioHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#EAE2D8]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
        {/* Left Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectView('home')}
          className="flex items-center gap-2.5 shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019]"
          aria-label="Go to foodfolio home"
        >
          <span className="w-8 h-8 rounded-[10px] bg-[#B44318] text-white flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-4 h-4" strokeWidth={2.1} aria-hidden="true" />
          </span>
          <span className="font-display text-[22px] font-bold tracking-[-0.03em] text-[#1F1915] leading-none">
            foodfolio<span className="text-[#B44318]">.</span>
          </span>
        </button>

        {/* Center 7 Navigation Tabs (Desktop) */}
        <nav
          aria-label="Primary Foodfolio navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectView(item.id)}
                className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#FBF0E7] text-[#B44318] font-semibold'
                    : 'text-[#4D423A] hover:text-[#1F1915] hover:bg-[#FAF6F0] font-medium'
                }`}
              >
                <Icon
                  className="w-3.5 h-3.5 shrink-0"
                  strokeWidth={isActive ? 2.1 : 1.75}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-3 right-3 -bottom-[11px] h-[2.5px] rounded-full bg-[#B44318]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Profile & Persona Switcher Dropdown */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-[#FCF9F5] border border-[#EAE2D8] hover:border-[#D8CBC0] transition-colors whitespace-nowrap"
          >
            {activeUser.avatarUrl ? (
              <img
                src={activeUser.avatarUrl}
                alt={activeUser.displayName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover shrink-0"
              />
            ) : (
              <span
                style={{
                  backgroundColor: activeUser.monogramBg,
                  color: activeUser.monogramInk,
                }}
                className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
              >
                {activeUser.monogram}
              </span>
            )}
            <span className="text-[13px] font-semibold text-[#1F1915] max-w-[96px] truncate">
              {activeUser.firstName}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#6E6259] transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Profile and demo persona switcher"
              className="animate-card-settle absolute right-0 mt-2 w-[300px] rounded-2xl bg-[#FFFFFF] border border-[#EAE2D8] shadow-[0_14px_38px_rgba(31,25,21,0.10)] py-2 z-50"
            >
              {/* Active User Summary */}
              <div className="px-4 py-2.5 border-b border-[#F1EAE1]">
                <p className="text-[13px] font-semibold text-[#1F1915] truncate">
                  {activeUser.displayName}
                </p>
                <p className="text-[11px] text-[#6E6259] truncate mt-0.5">
                  {activeUser.contextLabel}
                </p>
              </div>

              {/* My Profile & ARI Insights */}
              <div className="py-1 border-b border-[#F1EAE1]">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectView('profile');
                    setMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 text-left flex items-center gap-2.5 text-[13px] transition-colors ${
                    activeView === 'profile'
                      ? 'bg-[#FBF0E7] text-[#B44318] font-semibold'
                      : 'text-[#1F1915] hover:bg-[#FCF9F5] font-medium'
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">My Profile &amp; ARI Insights</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#5B3E96] shrink-0" aria-hidden="true" />
                </button>
              </div>

              {/* Demo Profile Switcher */}
              <div className="px-4 pt-2.5 pb-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6E6259]">
                  Switch demo profile ({users.length})
                </p>
              </div>
              <div className="max-h-[260px] overflow-y-auto px-1.5 pb-1.5 space-y-0.5">
                {users.map((u) => {
                  const selected = u.userId === activeUser.userId;
                  return (
                    <button
                      key={u.userId}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSwitchUser(u.userId);
                        setMenuOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-left transition-colors ${
                        selected ? 'bg-[#FBF0E7]' : 'hover:bg-[#FCF9F5]'
                      }`}
                    >
                      {u.avatarUrl ? (
                        <img
                          src={u.avatarUrl}
                          alt={u.displayName}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <span
                          style={{ backgroundColor: u.monogramBg, color: u.monogramInk }}
                          className="w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0"
                        >
                          {u.monogram}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-[12.5px] font-semibold text-[#1F1915] truncate">
                          {u.displayName}
                          {u.isDefaultRiya && (
                            <span className="ml-1.5 text-[10px] font-medium text-[#B44318]">
                              Default
                            </span>
                          )}
                        </p>
                        <p className="text-[10.5px] text-[#6E6259] truncate">
                          {u.archetypeLabel}
                        </p>
                      </div>
                      {selected && (
                        <Check className="w-3.5 h-3.5 text-[#B44318] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Reset Session */}
              <div className="pt-1 border-t border-[#F1EAE1] px-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onResetSession();
                    setMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl flex items-center gap-2 text-[12.5px] font-medium text-[#6E6259] hover:text-[#1F1915] hover:bg-[#FCF9F5] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset Demo Session</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tablet & Mobile Horizontal Tab Strip */}
      <nav
        aria-label="Mobile Foodfolio navigation"
        className="lg:hidden border-t border-[#F1EAE1] overflow-x-auto px-4 py-2 flex items-center gap-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectView(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12.5px] whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-[#FBF0E7] text-[#B44318] font-semibold'
                  : 'text-[#5A4F45] hover:bg-[#FAF6F0] font-medium'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
