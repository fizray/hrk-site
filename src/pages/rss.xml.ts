import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_NAME } from '../lib/seo';
import { getPublishedWriting, writingPath } from '../lib/writing';

export async function GET(context: APIContext) {
  const posts = await getPublishedWriting();

  return rss({
    title: `${SITE_NAME} — Writing`,
    description: 'Notes on systems, Kubernetes, mobile dev, and tinkering.',
    site: context.site ?? 'https://hrk.my.id',
    items: posts.map((post) => ({
      title: `[${post.data.lang}] ${post.data.title}`,
      pubDate: post.data.date,
      description: post.data.summary,
      link: writingPath(post.id),
    })),
  });
}
