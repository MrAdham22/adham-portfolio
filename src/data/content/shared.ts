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
  // Ordered like a visitor's path through the app: welcome, home, quit (list, details, milestones),
  // build (list, prayer details), events, coach, then Arabic, light theme, widgets and settings.
  en: [
    shot('welcome', 'NixUra welcome screen: Let’s Nix the bad Aura'),
    shot('home', 'NixUra home screen with the momentum ring and today’s habits'),
    shot('quit', 'Quit habits with live streak counters'),
    shot('quit-detail', 'A quit habit in detail: streaks, relapses and money saved'),
    shot('quit-milestones', 'Recovery milestones of a quit habit: 10 of 13 reached'),
    shot('slip-support', 'Kind support right after a slip: feelings, talk it through, breathe'),
    shot('build', 'Good habits with streaks and quick logging'),
    shot('prayer-detail', 'Prayer habit detail with streaks and a golden calendar'),
    shot('events', 'Event countdowns with reminders'),
    shot('event-detail', 'An event in detail: category, date and reminders'),
    shot('coach-chat', 'The AI coach answering in a chat'),
    shot('home-ar', 'NixUra home screen in Arabic, right to left'),
    shot('home-light', 'The home screen in the light theme'),
    shot('widgets', 'NixUra home-screen widgets: event countdown, quit counter with money saved, prayer with its five prayers, and water'),
    shot('settings', 'Settings: account, calendars, theme, language and digits'),
  ],
  ar: [
    shot('welcome', 'شاشة الترحيب في NixUra'),
    shot('home-ar', 'الشاشة الرئيسية لتطبيق NixUra بالعربية'),
    shot('quit-ar', 'عادات الإقلاع مع عدادات حية'),
    shot('quit-detail', 'تفاصيل عادة إقلاع: السلاسل والانتكاسات والمال الموفَّر'),
    shot('quit-milestones', 'مراحل التعافي لعادة إقلاع: 10 من 13'),
    shot('slip-support', 'دعم لطيف بعد الانتكاسة: المشاعر والحديث والتنفس'),
    shot('build-ar', 'العادات الجيدة مع السلاسل والتسجيل السريع'),
    shot('prayer-detail', 'تفاصيل عادة الصلاة مع السلاسل وتقويم ذهبي'),
    shot('events-ar', 'العد التنازلي للمناسبات مع التذكيرات'),
    shot('event-detail', 'تفاصيل مناسبة: الفئة والتاريخ والتذكيرات'),
    shot('coach-ar', 'المدرب الذكي بالعربية'),
    shot('home', 'الشاشة الرئيسية بالإنجليزية'),
    shot('home-light', 'الشاشة الرئيسية في الوضع الفاتح'),
    shot('widgets', 'ودجات NixUra على شاشة أندرويد الرئيسية'),
    shot('settings-ar', 'الإعدادات: الحساب والتقويمات والمظهر واللغة والأرقام'),
  ],
} as const satisfies Record<string, Screenshot[]>;

/** Screens the 3D phone in the hero cycles through. */
export const HERO_SCREENS = ['home', 'quit', 'build', 'coach-chat'] as const;
