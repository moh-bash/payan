import type { CharacterAccent } from '../../types/scenarios';

export const CHARACTER_ACCENT_STYLES: Record<
  CharacterAccent,
  {
    border: string;
    dot: string;
    badgeBg: string;
    highlightRing: string;
  }
> = {
  teal: {
    border: 'border-s-4 border-s-[#0F6A73]',
    dot: 'bg-[#0F6A73]',
    badgeBg: 'bg-[#0F6A73]/12 text-[#0F6A73] dark:text-[#53BAC4]',
    highlightRing: 'ring-2 ring-[#0F6A73]/40 bg-[#0F6A73]/5',
  },
  terracotta: {
    border: 'border-s-4 border-s-[#C85A38]',
    dot: 'bg-[#C85A38]',
    badgeBg: 'bg-[#C85A38]/12 text-[#A84326] dark:text-[#F09A7F]',
    highlightRing: 'ring-2 ring-[#C85A38]/40 bg-[#C85A38]/5',
  },
  sky: {
    border: 'border-s-4 border-s-[#1E6C93]',
    dot: 'bg-[#1E6C93]',
    badgeBg: 'bg-[#1E6C93]/12 text-[#1E6C93] dark:text-[#70B7DC]',
    highlightRing: 'ring-2 ring-[#1E6C93]/40 bg-[#1E6C93]/5',
  },
  plum: {
    border: 'border-s-4 border-s-[#7A4988]',
    dot: 'bg-[#7A4988]',
    badgeBg: 'bg-[#7A4988]/12 text-[#6B3D78] dark:text-[#C99FD4]',
    highlightRing: 'ring-2 ring-[#7A4988]/40 bg-[#7A4988]/5',
  },
  sage: {
    border: 'border-s-4 border-s-[#3D7A5A]',
    dot: 'bg-[#3D7A5A]',
    badgeBg: 'bg-[#3D7A5A]/12 text-[#2E6146] dark:text-[#86C7A3]',
    highlightRing: 'ring-2 ring-[#3D7A5A]/40 bg-[#3D7A5A]/5',
  },
};
