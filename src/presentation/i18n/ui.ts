import type { Locale } from '../../domain/models';

/**
 * Interface text (labels, buttons, headings). Portfolio facts live in data/content;
 * this file only holds the words the UI itself needs, in both languages.
 */
export interface UiStrings {
  dir: 'ltr' | 'rtl';
  metaTitle: string;
  metaDescription: string;
  skip: string;
  nav: { about: string; work: string; ai: string; skills: string; journey: string; certificates: string; contact: string };
  menuOpen: string;
  menuClose: string;
  langSwitch: string;
  langSwitchLabel: string;
  themeToggle: string;
  letsTalk: string;
  heroSeeWork: string;
  heroAskAi: string;
  heroScroll: string;
  heroPhoneAlt: string;
  aboutEyebrow: string;
  aboutTitle: string;
  workEyebrow: string;
  workTitle: string;
  caseStudy: string;
  architectureTitle: string;
  architectureLayers: { name: string; body: string }[];
  fallbackTitle: string;
  fallbackOffline: string;
  data: {
    title: string;
    lead: string;
    tap: string;
    viewModel: string;
    repository: string;
    room: string;
    roomNote: string;
    flow: string;
    sync: string;
    cloud: string;
    syncNote: string;
    signedIn: string;
  };
  screensTitle: string;
  screensHint: string;
  moreWorkTitle: string;
  aiEyebrow: string;
  aiTitle: string;
  aiLead: string;
  aiTry: string;
  skillsEyebrow: string;
  skillsTitle: string;
  journeyEyebrow: string;
  journeyTitle: string;
  work: string;
  education: string;
  certsEyebrow: string;
  certsTitle: string;
  certView: string;
  certSoon: string;
  contactEyebrow: string;
  contactTitle: string;
  contactLead: string;
  copyEmail: string;
  copied: string;
  footer: string;
  backToTop: string;
  assistant: {
    open: string;
    close: string;
    title: string;
    subtitle: string;
    greeting: string;
    placeholder: string;
    send: string;
    thinking: string;
    offlineNote: string;
    limitNote: string;
    suggestions: string[];
    disclaimer: string;
  };
}

const en: UiStrings = {
  dir: 'ltr',
  metaTitle: 'Adham Elgendy · Android Developer',
  metaDescription:
    'Android developer in Alexandria, Egypt. Kotlin, Jetpack Compose and Kotlin Multiplatform apps that work offline, in English and Arabic, with AI where it helps.',
  skip: 'Skip to content',
  nav: { about: 'About', work: 'Work', ai: 'AI', skills: 'Skills', journey: 'Journey', certificates: 'Certificates', contact: 'Contact' },
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  langSwitch: 'ع',
  langSwitchLabel: 'اقرأ الموقع بالعربية',
  themeToggle: 'Switch light and dark theme',
  letsTalk: 'Let’s talk',
  heroSeeWork: 'See my work',
  heroAskAi: 'Ask my AI assistant',
  heroScroll: 'Scroll',
  heroPhoneAlt: 'NixUra running on a phone',
  aboutEyebrow: 'About',
  aboutTitle: 'Developer first, people person always.',
  workEyebrow: 'Selected work',
  workTitle: 'Apps I’ve built.',
  caseStudy: 'Case study',
  architectureTitle: 'How NixUra is built',
  architectureLayers: [
    { name: 'Presentation', body: 'Compose UI and ViewModels (MVVM)' },
    { name: 'Domain', body: 'Pure Kotlin: rules, use cases, interfaces' },
    { name: 'Data', body: 'Room, Firestore, Worker clients' },
  ],
  fallbackTitle: 'One AI request, many chances to answer',
  fallbackOffline: 'Offline coach',
  data: {
    title: 'How NixUra saves your data',
    lead: 'Everything is saved on the phone first, so the app works without internet. An account adds a cloud copy that keeps your phones in step.',
    tap: 'You tap “+1” on a habit',
    viewModel: 'ViewModel',
    repository: 'Repository',
    room: 'Room · on the phone',
    roomNote: 'SQLite · v10 · tested migrations',
    flow: 'Room sends the change back to the screen at once (Flow), even offline',
    sync: 'SyncEngine',
    cloud: 'Firestore · cloud',
    syncNote: 'Your changes are uploaded and changes from your other phones are downloaded. If two phones edit the same habit, the later edit is kept. A deleted item is marked, not erased, so the delete reaches every phone.',
    signedIn: 'Only with an account',
  },
  screensTitle: 'Inside the app',
  screensHint: 'Keep scrolling to slide through the real screens.',
  moreWorkTitle: 'More projects',
  aiEyebrow: 'AI in my work',
  aiTitle: 'I use AI to ship, not to show off.',
  aiLead: 'From an AI coach inside a real app to the assistant on this page, here’s where AI does real work in what I build.',
  aiTry: 'Try the assistant',
  skillsEyebrow: 'Skills',
  skillsTitle: 'What I work with.',
  journeyEyebrow: 'Journey',
  journeyTitle: 'Experience and education.',
  work: 'Work',
  education: 'Education',
  certsEyebrow: 'Credentials',
  certsTitle: 'Certificates and awards.',
  certView: 'View credential',
  certSoon: 'Credential on request',
  contactEyebrow: 'Contact',
  contactTitle: 'Let’s build something people use every day.',
  contactLead: 'Hiring for an Android role, or need an app built? Email me. I answer within a day.',
  copyEmail: 'Copy email',
  copied: 'Copied',
  footer: 'Designed and built by Adham Elgendy with Astro and three.js.',
  backToTop: 'Back to top',
  assistant: {
    open: 'Ask my AI assistant',
    close: 'Close the assistant',
    title: 'Adham’s assistant',
    subtitle: 'Answers from my CV and projects',
    greeting: 'Hi! I can answer questions about Adham’s skills, projects, experience and how to reach him. What would you like to know?',
    placeholder: 'Ask about skills, NixUra, experience…',
    send: 'Send',
    thinking: 'Thinking…',
    offlineNote: 'Answered offline from the portfolio.',
    limitNote: 'Daily AI limit reached, so this answer comes straight from the portfolio.',
    suggestions: ['What is NixUra?', 'What are his main skills?', 'How does he use AI?', 'How can I contact him?'],
    disclaimer: 'AI can make mistakes. The facts on this page come first.',
  },
};

const ar: UiStrings = {
  dir: 'rtl',
  metaTitle: 'أدهم الجندي · مطوّر تطبيقات أندرويد',
  metaDescription:
    'مطوّر أندرويد في الإسكندرية، مصر. تطبيقات Kotlin و Jetpack Compose و Kotlin Multiplatform تعمل بدون إنترنت، بالعربية والإنجليزية، مع ذكاء اصطناعي حيث يفيد.',
  skip: 'انتقل إلى المحتوى',
  nav: { about: 'عني', work: 'أعمالي', ai: 'الذكاء الاصطناعي', skills: 'المهارات', journey: 'المسيرة', certificates: 'الشهادات', contact: 'تواصل' },
  menuOpen: 'افتح القائمة',
  menuClose: 'أغلق القائمة',
  langSwitch: 'EN',
  langSwitchLabel: 'Read this site in English',
  themeToggle: 'التبديل بين الوضع الفاتح والداكن',
  letsTalk: 'لنتحدث',
  heroSeeWork: 'شاهد أعمالي',
  heroAskAi: 'اسأل مساعدي الذكي',
  heroScroll: 'مرّر',
  heroPhoneAlt: 'تطبيق NixUra يعمل على هاتف',
  aboutEyebrow: 'عني',
  aboutTitle: 'مطوّر أولًا، وقريب من الناس دائمًا.',
  workEyebrow: 'أعمال مختارة',
  workTitle: 'تطبيقات بنيتها.',
  caseStudy: 'دراسة حالة',
  architectureTitle: 'كيف بُني NixUra',
  architectureLayers: [
    { name: 'Presentation', body: 'واجهات Compose و ViewModels (MVVM)' },
    { name: 'Domain', body: 'Kotlin خالص: القواعد وحالات الاستخدام والواجهات' },
    { name: 'Data', body: 'Room و Firestore وعملاء الـ Worker' },
  ],
  fallbackTitle: 'طلب ذكاء اصطناعي واحد، وفرص كثيرة للرد',
  fallbackOffline: 'مدرب بدون إنترنت',
  data: {
    title: 'كيف يحفظ NixUra بياناتك',
    lead: 'كل شيء يُحفظ على الهاتف أولًا، فيعمل التطبيق بدون إنترنت. والحساب يضيف نسخة على السحابة تُبقي هواتفك متطابقة.',
    tap: 'تضغط «+1» على عادة',
    viewModel: 'ViewModel',
    repository: 'Repository',
    room: 'Room · على الهاتف',
    roomNote: 'SQLite · الإصدار 10 · ترحيلات مختبَرة',
    flow: 'Room يعيد التغيير إلى الشاشة فورًا (Flow)، حتى بدون إنترنت',
    sync: 'SyncEngine',
    cloud: 'Firestore · السحابة',
    syncNote: 'تُرفع تغييراتك وتُنزَّل تغييرات هواتفك الأخرى. وإذا عدّل هاتفان نفس العادة، يُحفظ التعديل الأحدث. والعنصر المحذوف يُعلَّم ولا يُمسح، حتى يصل الحذف لكل الهواتف.',
    signedIn: 'مع الحساب فقط',
  },
  screensTitle: 'من داخل التطبيق',
  screensHint: 'واصل التمرير لتشاهد الشاشات الحقيقية.',
  moreWorkTitle: 'مشاريع أخرى',
  aiEyebrow: 'الذكاء الاصطناعي في عملي',
  aiTitle: 'أستخدم الذكاء الاصطناعي لأُنجز، لا لأستعرض.',
  aiLead: 'من مدرب ذكي داخل تطبيق حقيقي إلى المساعد في هذه الصفحة، هنا يقوم الذكاء الاصطناعي بعمل حقيقي فيما أبنيه.',
  aiTry: 'جرّب المساعد',
  skillsEyebrow: 'المهارات',
  skillsTitle: 'الأدوات التي أعمل بها.',
  journeyEyebrow: 'المسيرة',
  journeyTitle: 'الخبرة والتعليم.',
  work: 'عمل',
  education: 'تعليم',
  certsEyebrow: 'الاعتمادات',
  certsTitle: 'الشهادات والجوائز.',
  certView: 'عرض الشهادة',
  certSoon: 'الشهادة متاحة عند الطلب',
  contactEyebrow: 'تواصل',
  contactTitle: 'لنبنِ شيئًا يستخدمه الناس كل يوم.',
  contactLead: 'تبحث عن مطوّر أندرويد، أو تحتاج تطبيقًا؟ راسلني، وأرد خلال يوم.',
  copyEmail: 'انسخ البريد',
  copied: 'تم النسخ',
  footer: 'صمّمه وبناه أدهم الجندي باستخدام Astro و three.js.',
  backToTop: 'العودة للأعلى',
  assistant: {
    open: 'اسأل مساعدي الذكي',
    close: 'أغلق المساعد',
    title: 'مساعد أدهم',
    subtitle: 'يجيب من سيرتي الذاتية ومشاريعي',
    greeting: 'أهلًا! أستطيع الإجابة عن مهارات أدهم ومشاريعه وخبرته وطريقة التواصل معه. ماذا تريد أن تعرف؟',
    placeholder: 'اسأل عن المهارات، NixUra، الخبرة…',
    send: 'إرسال',
    thinking: 'أفكر…',
    offlineNote: 'إجابة من محتوى الموقع بدون إنترنت.',
    limitNote: 'انتهى الحد اليومي للذكاء الاصطناعي، فهذه الإجابة من محتوى الموقع مباشرة.',
    suggestions: ['ما هو NixUra؟', 'ما أهم مهاراته؟', 'كيف يستخدم الذكاء الاصطناعي؟', 'كيف أتواصل معه؟'],
    disclaimer: 'قد يخطئ الذكاء الاصطناعي. الحقائق في هذه الصفحة هي المرجع.',
  },
};

export const UI: Record<Locale, UiStrings> = { en, ar };

export const ALT_LOCALE: Record<Locale, { locale: Locale; path: string }> = {
  en: { locale: 'ar', path: '/ar/' },
  ar: { locale: 'en', path: '/' },
};
