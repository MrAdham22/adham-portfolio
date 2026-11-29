import { describe, expect, it } from 'vitest';
import { ar } from '../src/data/content/ar';
import { en } from '../src/data/content/en';
import { detectTopic, featuredProject, knowledgeText, offlineAnswer, otherProjects } from '../src/domain/usecases';
import { UI } from '../src/presentation/i18n/ui';

describe('portfolio content', () => {
  it('has exactly one featured project in each language', () => {
    for (const p of [en, ar]) expect(p.projects.filter((x) => x.featured)).toHaveLength(1);
  });

  it('keeps English and Arabic in step (same ids, same order)', () => {
    const ids = (xs: { id: string }[]) => xs.map((x) => x.id);
    expect(ids(ar.projects)).toEqual(ids(en.projects));
    expect(ids(ar.skills)).toEqual(ids(en.skills));
    expect(ids(ar.timeline)).toEqual(ids(en.timeline));
    expect(ids(ar.certificates)).toEqual(ids(en.certificates));
    expect(ids(ar.ai)).toEqual(ids(en.ai));
    expect(ar.profile.stats).toHaveLength(en.profile.stats.length);
    expect(ar.projects[0].highlights).toHaveLength(en.projects[0].highlights.length);
  });

  it('never publishes a phone number', () => {
    const all = JSON.stringify([en, ar]);
    expect(all).not.toMatch(/\+?20\s?1\d{2}\s?\d{3}\s?\d{4}/);
    expect(all).not.toMatch(/869\s?2882/);
  });

  it('has the same interface strings in both languages', () => {
    const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v).map((s) => `${k}.${s}`) : [k]));
    expect(keys(UI.ar).sort()).toEqual(keys(UI.en).sort());
  });
});

describe('use cases', () => {
  it('splits featured and other projects', () => {
    expect(featuredProject(en).id).toBe('nixura');
    expect(otherProjects(en).map((p) => p.id)).not.toContain('nixura');
  });

  it('writes every section into the assistant knowledge', () => {
    const k = knowledgeText(en);
    for (const needle of ['NixUra', 'Autimate', 'Route Academy', 'Intelcia', 'adhamelgendydev@gmail.com', 'Kotlin']) expect(k).toContain(needle);
  });

  it('detects topics in English and Arabic', () => {
    expect(detectTopic('How can I contact him?')).toBe('contact');
    expect(detectTopic('Tell me about NixUra')).toBe('nixura');
    expect(detectTopic('ما أهم مهاراته؟')).toBe('skills');
    expect(detectTopic('كيف أتواصل معه؟')).toBe('contact');
    expect(detectTopic('hello')).toBe('about');
  });

  it('answers offline from the content', () => {
    expect(offlineAnswer('email?', en)).toContain('adhamelgendydev@gmail.com');
    expect(offlineAnswer('what skills', en)).toContain('Jetpack Compose');
    expect(offlineAnswer('certificates', ar)).toContain('Route Academy');
  });
});
