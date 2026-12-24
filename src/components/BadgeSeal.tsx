import { Coffee, Compass, Flame, Heart, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { BadgeIconKind } from '../types/domain';

interface BadgeSealProps {
  icon: BadgeIconKind;
  accentTint: string;
  accentInk: string;
  earned: boolean;
  size?: 'sm' | 'md';
}

export function BadgeSeal({
  icon,
  accentTint,
  accentInk,
  earned,
  size = 'md',
}: BadgeSealProps) {
  const Icon =
    icon === 'biryani'
      ? UtensilsCrossed
      : icon === 'cafe'
        ? Coffee
        : icon === 'street'
          ? Flame
          : icon === 'compass'
            ? Compass
            : icon === 'heart'
              ? Heart
              : Sparkles;

  const dims = size === 'sm' ? 'w-12 h-12' : 'w-14 h-14';
  const innerDims = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const iconDims = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div
      style={{ backgroundColor: accentTint, borderColor: `${accentInk}30` }}
      className={`${dims} rounded-full border flex items-center justify-center shrink-0 transition-transform ${
        earned ? '' : 'opacity-90'
      }`}
    >
      <div
        style={{ borderColor: `${accentInk}45`, color: accentInk }}
        className={`${innerDims} rounded-full border border-dashed flex items-center justify-center`}
      >
        <Icon className={iconDims} strokeWidth={1.85} aria-hidden="true" />
      </div>
    </div>
  );
}
