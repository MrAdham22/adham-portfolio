import type { Portfolio, Project } from './models';

/** The one project the page tells as a full case study. */
export function featuredProject(p: Portfolio): Project {
  const found = p.projects.find((x) => x.featured);
  if (!found) throw new Error('Portfolio content needs exactly one featured project');
  return found;
}

export function otherProjects(p: Portfolio): Project[] {
  return p.projects.filter((x) => !x.featured);
}

/**
 * The portfolio written as plain text for the AI assistant's system prompt.
 * Everything the assistant may say comes from here, so it cannot drift from the page.
 */
export function knowledgeText(p: Portfolio): string {
  const { profile } = p;
  const lines: string[] = [
    `NAME: ${profile.name}`,
    `ROLE: ${profile.role}`,
    `HEADLINE: ${profile.headline}`,
    `LOCATION: ${profile.location}`,
    `AVAILABILITY: ${profile.availability}`,
    `LANGUAGES: ${profile.languages.join(', ')}`,
    `ABOUT: ${profile.summary.join(' ')}`,
    `CONTACT: ${profile.links.filter((l) => l.kind !== 'cv').map((l) => `${l.label}: ${l.display}`).join(' | ')}`,
    '',
    'SKILLS:',
    ...p.skills.map((g) => `- ${g.title}: ${g.skills.join(', ')}`),
    '',
    'PROJECTS:',
    ...p.projects.flatMap((x) => [
      `- ${x.name} (${x.year}, ${x.statusLabel}): ${x.summary} Stack: ${x.stack.join(', ')}.`,
      ...x.highlights.map((h) => `  * ${h.title}: ${h.body}`),
    ]),
    '',
    'HOW HE USES AI:',
    ...p.ai.map((a) => `- ${a.title}: ${a.body}`),
    '',
    'EXPERIENCE AND EDUCATION:',
    ...p.timeline.map((t) => `- ${t.title}, ${t.org} (${t.period}): ${t.body}`),
    '',
    'CERTIFICATES:',
    ...p.certificates.map((c) => `- ${c.name}, ${c.issuer} (${c.year})`),
  ];
  return lines.join('\n');
}

/** Topics the offline assistant recognises. Order matters: the first match wins. */
const TOPICS: { id: Topic; words: string[] }[] = [
  { id: 'contact', words: ['contact', 'email', 'mail', 'hire', 'reach', 'talk', 'تواصل', 'ايميل', 'إيميل', 'بريد', 'توظيف'] },
  { id: 'ai', words: [' ai', 'ai ', 'llm', 'gemini', 'coach', 'artificial', 'ذكاء', 'مدرب'] },
  { id: 'nixura', words: ['nixura', 'habit', 'نيكسورا', 'عادات', 'العادات'] },
  { id: 'projects', words: ['project', 'built', 'build', 'work', 'app', 'مشروع', 'مشاريع', 'تطبيق'] },
  { id: 'skills', words: ['skill', 'stack', 'kotlin', 'compose', 'tech', 'know', 'مهارات', 'مهارة', 'تقنيات'] },
  { id: 'experience', words: ['experience', 'job', 'career', 'worked', 'خبرة', 'خبرات', 'عمل', 'وظيفة'] },
  { id: 'education', words: ['education', 'study', 'degree', 'university', 'diploma', 'تعليم', 'دراسة', 'جامعة', 'دبلومة'] },
  { id: 'certificates', words: ['certificate', 'certif', 'course', 'شهادة', 'شهادات', 'كورس'] },
  { id: 'location', words: ['where', 'location', 'relocat', 'remote', 'live', 'based', 'فين', 'أين', 'مكان', 'انتقال', 'عن بعد'] },
];

export type Topic = 'contact' | 'ai' | 'nixura' | 'projects' | 'skills' | 'experience' | 'education' | 'certificates' | 'location' | 'about';

export function detectTopic(question: string): Topic {
  const q = ` ${question.toLowerCase()} `;
  return TOPICS.find((t) => t.words.some((w) => q.includes(w)))?.id ?? 'about';
}

/**
 * Answers from the portfolio alone, with no network. Used when the AI service is
 * unreachable or over its daily limit, so the assistant never shows a dead end.
 */
export function offlineAnswer(question: string, p: Portfolio): string {
  const { profile } = p;
  const email = profile.links.find((l) => l.kind === 'email');
  const nix = featuredProject(p);
  switch (detectTopic(question)) {
    case 'contact':
      return `${email?.label}: ${email?.display}. ${profile.links.filter((l) => l.kind === 'linkedin' || l.kind === 'github').map((l) => `${l.label}: ${l.display}`).join(' · ')}`;
    case 'ai':
      return p.ai.map((a) => `${a.title}: ${a.body}`).join('\n\n');
    case 'nixura':
      return `${nix.name}: ${nix.summary}\n\n${nix.highlights.map((h) => `• ${h.title}: ${h.body}`).join('\n')}`;
    case 'projects':
      return p.projects.map((x) => `• ${x.name} (${x.statusLabel}): ${x.tagline}`).join('\n');
    case 'skills':
      return p.skills.map((g) => `• ${g.title}: ${g.skills.join(', ')}`).join('\n');
    case 'experience':
      return p.timeline.filter((t) => t.kind === 'work').map((t) => `• ${t.title}, ${t.org} (${t.period}): ${t.body}`).join('\n');
    case 'education':
      return p.timeline.filter((t) => t.kind === 'education').map((t) => `• ${t.title}, ${t.org} (${t.period})`).join('\n');
    case 'certificates':
      return p.certificates.map((c) => `• ${c.name}, ${c.issuer} (${c.year})`).join('\n');
    case 'location':
      return `${profile.location}. ${profile.availability}.`;
    default:
      return profile.summary.join(' ');
  }
}
