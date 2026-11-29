/**
 * Domain entities: the portfolio as plain data. No framework, no I/O.
 * The site (presentation) and the AI assistant (worker) both read these shapes.
 */

export type Locale = 'en' | 'ar';

export type LinkKind = 'linkedin' | 'github' | 'email' | 'cv';

export interface ExternalLink {
  kind: LinkKind;
  label: string;
  href: string;
  /** Short text shown next to the icon, e.g. "linkedin.com/in/adham-elgendy". */
  display: string;
}

export interface Stat {
  value: string;
  label: string;
  /** Shown in the numbers row under the hero name. */
  hero?: boolean;
}

export interface Profile {
  name: string;
  role: string;
  headline: string;
  location: string;
  availability: string;
  summary: string[];
  photo: { src: string; alt: string };
  stats: Stat[];
  /** The three highlights floating around the 3D phone. */
  heroTags: string[];
  links: ExternalLink[];
  languages: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  skills: string[];
}

export type ProjectStatus = 'coming-soon' | 'completed' | 'award';

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Screenshot {
  src: string;
  alt: string;
}

/** A highlight in a case study: one decision or result, told in two lines. */
export interface Highlight {
  title: string;
  body: string;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  year: string;
  status: ProjectStatus;
  statusLabel: string;
  summary: string;
  stack: string[];
  highlights: Highlight[];
  links: ProjectLink[];
  screenshots: Screenshot[];
  featured: boolean;
}

export interface TimelineEntry {
  id: string;
  kind: 'work' | 'education';
  title: string;
  org: string;
  period: string;
  body: string;
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  year: string;
  /** Link to the official credential page; null until the owner provides it. */
  credentialUrl: string | null;
}

/** One way AI is used in Adham's work, shown in the "AI in my work" section. */
export interface AiCapability {
  id: string;
  title: string;
  body: string;
}

export interface Portfolio {
  locale: Locale;
  profile: Profile;
  skills: SkillGroup[];
  projects: Project[];
  ai: AiCapability[];
  timeline: TimelineEntry[];
  certificates: Certificate[];
}
