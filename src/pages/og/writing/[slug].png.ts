import { getEntry } from 'astro:content';
import type { APIRoute } from 'astro';
import { renderOgPng } from '../../../lib/og';
import { resolveSiteUrl, SITE_NAME } from '../../../lib/seo';
import { formatUtcDate, getPublishedWriting, type WritingEntry } from '../../../lib/writing';

type RouteProps = {
  post: WritingEntry;
  avatar: string;
};

export async function getStaticPaths() {
  const [posts, homeEntry] = await Promise.all([
    getPublishedWriting(),
    getEntry('home', 'home'),
  ]);
  if (!homeEntry) {
    throw new Error('Missing src/content/home.md entry');
  }

  return posts.map((post) => ({
    params: { slug: post.id },
    props: {
      post,
      avatar: homeEntry.data.avatar,
    } satisfies RouteProps,
  }));
}

export const GET: APIRoute = async ({ props, site }) => {
  const { post, avatar } = props as RouteProps;
  const png = await renderOgPng({
    kind: 'article',
    avatar,
    title: post.data.title,
    summary: post.data.summary,
    lang: post.data.lang,
    dateLabel: formatUtcDate(post.data.date, 'full'),
    authorName: SITE_NAME,
    siteHost: resolveSiteUrl(site).host,
  });

  return new Response(png, {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
