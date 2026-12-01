import { getEntry } from 'astro:content';
import type { APIRoute } from 'astro';
import { renderOgPng } from '../../lib/og';
import { DEFAULT_DESCRIPTION, resolveSiteUrl } from '../../lib/seo';

export const GET: APIRoute = async ({ site }) => {
  const homeEntry = await getEntry('home', 'home');
  if (!homeEntry) {
    throw new Error('Missing src/content/home.md entry');
  }

  const { data: home } = homeEntry;
  const png = await renderOgPng({
    kind: 'home',
    avatar: home.avatar,
    name: home.name,
    subtitle: home.subtitle,
    description: home.description ?? DEFAULT_DESCRIPTION,
    siteHost: resolveSiteUrl(site).host,
  });

  return new Response(png, {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
