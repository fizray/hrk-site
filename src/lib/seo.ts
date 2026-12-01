import type { HtmlLang } from './writing';

export const SITE_URL = 'https://hrk.my.id';
export const SITE_NAME = 'Hafiz Rayan Kurniawan';
export const AUTHOR_NAME = 'Hafiz Rayan Kurniawan';
export const DEFAULT_TITLE = 'Hafiz Rayan Kurniawan — Developer & Infra Tinkerer';
export const DEFAULT_DESCRIPTION = 'Developer & infra/DevOps tinkerer in Kota Magelang.';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export type OgImageMeta = {
  path: string;
  alt: string;
};

export type JsonLdDocument = Record<string, unknown>;

const OG_LOCALE_BY_LANG: Record<HtmlLang, 'en_US' | 'id_ID'> = {
  en: 'en_US',
  id: 'id_ID',
};

export function resolveSiteUrl(site: URL | undefined): URL {
  return site ?? new URL(SITE_URL);
}

export function ogLocaleFromHtmlLang(lang: HtmlLang): 'en_US' | 'id_ID' {
  return OG_LOCALE_BY_LANG[lang];
}

export function ogImagePathForHome(): '/og/index.png' {
  return '/og/index.png';
}

export function ogImagePathForWriting(id: string): `/og/writing/${string}.png` {
  return `/og/writing/${id}.png`;
}

export function serializeJsonLd(doc: JsonLdDocument): string {
  // Escape HTML-significant characters so inline JSON-LD cannot break out of <script>.
  return JSON.stringify(doc)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildHomeJsonLd(params: {
  site: URL;
  name: string;
  description: string;
  email: string;
  sameAs: string[];
}): JsonLdDocument {
  const siteHref = params.site.href;
  const personId = `${siteHref}#person`;
  const websiteId = `${siteHref}#website`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: params.name,
        alternateName: ['@fizray', 'fizray'],
        url: siteHref,
        description: params.description,
        email: `mailto:${params.email}`,
        sameAs: params.sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: siteHref,
        name: SITE_NAME,
        description: params.description,
        inLanguage: ['en', 'id'],
        author: { '@id': personId },
      },
    ],
  };
}

export function buildArticleJsonLd(params: {
  site: URL;
  articleUrl: string;
  title: string;
  description: string;
  publishedTime: Date;
  modifiedTime?: Date;
  lang: HtmlLang;
  imageUrl: string;
}): JsonLdDocument {
  const siteHref = params.site.href;
  const personRef = {
    '@type': 'Person',
    '@id': `${siteHref}#person`,
    name: AUTHOR_NAME,
    url: siteHref,
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${params.articleUrl}#article`,
    headline: params.title,
    description: params.description,
    datePublished: params.publishedTime.toISOString(),
    dateModified: (params.modifiedTime ?? params.publishedTime).toISOString(),
    inLanguage: params.lang,
    url: params.articleUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': params.articleUrl,
    },
    image: {
      '@type': 'ImageObject',
      url: params.imageUrl,
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
    },
    author: personRef,
    publisher: personRef,
  };
}
