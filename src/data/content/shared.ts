import type { Screenshot } from '../../domain/models';

/** Facts that are the same in every language. */
export const LINKS = {
  email: 'mailto:adhamelgendydev@gmail.com',
  linkedin: 'https://www.linkedin.com/in/adham-elgendy',
  github: 'https://github.com/MrAdham22',
  cv: '/Adham-Elgendy-CV.pdf',
} as const;

const shot = (file: string, alt: string): Screenshot => ({ src: `/img/nixura/${file}.webp`, alt });

export const SHOTS = {
  en: [
    shot('home', 'NixUra home screen with the momentum ring and today’s habits'),
    shot('quit', 'Quit habits with live streak counters'),
    shot('build', 'Good habits with streaks and quick logging'),
    shot('coach-chat', 'The AI coach answering in a chat'),
    shot('events', 'Event countdowns with reminders'),
    shot('home-ar', 'NixUra home screen in Arabic, right to left'),
  ],
  ar: [
    shot('home-ar', 'الشاشة الرئيسية لتطبيق NixUra بالعربية'),
    shot('quit-ar', 'عادات الإقلاع مع عدادات حية'),
    shot('coach-ar', 'المدرب الذكي بالعربية'),
    shot('home', 'الشاشة الرئيسية بالإنجليزية'),
    shot('build', 'العادات الجيدة مع السلاسل والتسجيل السريع'),
    shot('events', 'العد التنازلي للمناسبات مع التذكيرات'),
  ],
} as const satisfies Record<string, Screenshot[]>;

/** Screens the 3D phone in the hero cycles through. */
export const HERO_SCREENS = ['home', 'quit', 'build', 'coach-chat'] as const;
