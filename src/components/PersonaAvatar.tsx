import { useState } from 'react';
import type { PersonaProfile } from '../types/domain';

interface PersonaAvatarProps {
  persona: PersonaProfile;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-20 h-20 text-2xl',
};

export function PersonaAvatar({ persona, size = 'md' }: PersonaAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (persona.avatarUrl && !failed) {
    return (
      <img
        src={persona.avatarUrl}
        alt={persona.displayName}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-xl object-cover shrink-0 border border-[#E7E2DA]`}
      />
    );
  }

  return (
    <div
      style={{ backgroundColor: persona.monogramTint }}
      className={`${SIZE_CLASSES[size]} rounded-xl shrink-0 border border-[#E7E2DA] flex items-center justify-center font-display font-semibold text-[#1C1917] select-none`}
      aria-label={persona.displayName}
    >
      {persona.monogram}
    </div>
  );
}
