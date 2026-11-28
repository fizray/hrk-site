import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';

export async function GET(context: APIContext) {
  const posts = (await getCollection('writing', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  return rss({
    title: 'Hafiz Rayan — Writing',
    description: 'Notes on systems, Kubernetes, mobile dev, and tinkering.',
    site: context.site ?? 'https://hrk.my.id',
    items: posts.map((post) => ({
      title: `[${post.data.lang}] ${post.data.title}`,
      pubDate: post.data.date,
      description: post.data.summary,
      link: `/writing/${post.id}/`,
    })),
  });
}
