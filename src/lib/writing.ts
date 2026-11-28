import { getCollection, type CollectionEntry } from 'astro:content';

export type WritingEntry = CollectionEntry<'writing'>;
export type HtmlLang = 'en' | 'id';

const HTML_LANG_BY_CONTENT_LANG: Record<WritingEntry['data']['lang'], HtmlLang> = {
  EN: 'en',
  ID: 'id',
};

const UTC_DATE_OPTIONS: Record<'short' | 'full', Intl.DateTimeFormatOptions> = {
  short: { timeZone: 'UTC', month: 'short', day: '2-digit' },
  full: { timeZone: 'UTC', year: 'numeric', month: 'short', day: '2-digit' },
};

export async function getPublishedWriting(): Promise<WritingEntry[]> {
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function writingPath(id: string): `/writing/${string}/` {
  return `/writing/${id}/`;
}

export function toHtmlLang(lang: WritingEntry['data']['lang']): HtmlLang {
  return HTML_LANG_BY_CONTENT_LANG[lang];
}

export function getUtcYear(date: Date): number {
  return date.getUTCFullYear();
}

export function formatUtcDate(date: Date, style: 'short' | 'full'): string {
  return date.toLocaleDateString('en-US', UTC_DATE_OPTIONS[style]);
}
