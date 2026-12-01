import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori, { type Font } from 'satori';
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from './seo';
import type { WritingEntry } from './writing';

export type OgCardInput =
  | {
      kind: 'home';
      avatar: string;
      name: string;
      subtitle: string;
      description: string;
      siteHost: string;
    }
  | {
      kind: 'article';
      avatar: string;
      title: string;
      summary: string;
      lang: WritingEntry['data']['lang'];
      dateLabel: string;
      authorName: string;
      siteHost: string;
    };

type OgNode =
  | string
  | {
      type: string;
      props: {
        style?: Record<string, string | number>;
        children?: OgNode | OgNode[];
      };
    };

const COLORS = {
  bg: '#faf9f6',
  text: '#222220',
  muted: '#68665f',
  border: '#e4e1d8',
  pillBg: '#efede6',
  pillBorder: '#dcd8cc',
} as const;

const require = createRequire(import.meta.url);

let fontsPromise: Promise<Font[]> | undefined;

function loadFonts(): Promise<Font[]> {
  if (!fontsPromise) {
    const regularPath = require.resolve(
      '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff',
    );
    const semiBoldPath = require.resolve(
      '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff',
    );

    fontsPromise = Promise.all([readFile(regularPath), readFile(semiBoldPath)]).then(
      ([regular, semiBold]) => [
        { name: 'JetBrains Mono', data: regular, weight: 400, style: 'normal' },
        { name: 'JetBrains Mono', data: semiBold, weight: 600, style: 'normal' },
      ],
    );
  }
  return fontsPromise;
}

function truncate(text: string, maxChars: number): string {
  const normalized = text.trim().replace(/\s+/g, ' ');
  if (normalized.length <= maxChars) return normalized;
  return `${normalized.slice(0, maxChars - 1).trimEnd()}…`;
}

function el(
  type: string,
  style: Record<string, string | number>,
  children?: OgNode | OgNode[],
): OgNode {
  return { type, props: { style, children } };
}

function buildAvatarBadge(avatar: string): OgNode {
  return el(
    'div',
    {
      width: 64,
      height: 64,
      borderRadius: 999,
      backgroundColor: COLORS.pillBg,
      border: `2px solid ${COLORS.pillBorder}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 24,
      fontWeight: 600,
      color: COLORS.text,
      flexShrink: 0,
    },
    avatar,
  );
}

function buildCardTree(input: OgCardInput): OgNode {
  const headerChildren: OgNode[] =
    input.kind === 'home'
      ? [
          el(
            'div',
            { display: 'flex', alignItems: 'center', gap: 20 },
            [
              buildAvatarBadge(input.avatar),
              el(
                'div',
                { display: 'flex', flexDirection: 'column', gap: 4 },
                [
                  el('div', { fontSize: 22, fontWeight: 600, color: COLORS.text }, input.siteHost),
                  el('div', { fontSize: 18, fontWeight: 400, color: COLORS.muted }, input.subtitle),
                ],
              ),
            ],
          ),
        ]
      : [
          el(
            'div',
            { display: 'flex', alignItems: 'center', gap: 18 },
            [
              buildAvatarBadge(input.avatar),
              el(
                'div',
                { display: 'flex', flexDirection: 'column', gap: 4 },
                [
                  el('div', { fontSize: 22, fontWeight: 600, color: COLORS.text }, input.authorName),
                  el('div', { fontSize: 18, fontWeight: 400, color: COLORS.muted }, input.siteHost),
                ],
              ),
            ],
          ),
          el(
            'div',
            {
              display: 'flex',
              alignItems: 'center',
              padding: '10px 18px',
              borderRadius: 999,
              backgroundColor: COLORS.pillBg,
              border: `1.5px solid ${COLORS.pillBorder}`,
              fontSize: 18,
              fontWeight: 400,
              color: COLORS.muted,
            },
            `[${input.lang}] · ${input.dateLabel}`,
          ),
        ];

  const mainTitle =
    input.kind === 'home' ? truncate(input.name, 60) : truncate(input.title, 95);
  const mainBody =
    input.kind === 'home' ? truncate(input.description, 150) : truncate(input.summary, 170);
  const titleFontSize =
    input.kind === 'home' ? 54 : mainTitle.length > 52 ? 42 : 48;

  return el(
    'div',
    {
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
      boxSizing: 'border-box',
      backgroundColor: COLORS.bg,
      color: COLORS.text,
      fontFamily: 'JetBrains Mono',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: 64,
    },
    [
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        },
        headerChildren,
      ),
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          maxWidth: 1040,
        },
        [
          el(
            'div',
            {
              fontSize: titleFontSize,
              fontWeight: 600,
              lineHeight: 1.24,
              letterSpacing: '-0.03em',
              color: COLORS.text,
            },
            mainTitle,
          ),
          el(
            'div',
            {
              fontSize: 25,
              fontWeight: 400,
              lineHeight: 1.5,
              color: COLORS.muted,
            },
            mainBody,
          ),
        ],
      ),
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: `1.5px solid ${COLORS.border}`,
          paddingTop: 24,
          fontSize: 18,
          color: COLORS.muted,
        },
        [
          el('div', { display: 'flex' }, input.kind === 'home' ? 'index' : 'writing'),
          el('div', { display: 'flex' }, `https://${input.siteHost}`),
        ],
      ),
    ],
  );
}

export async function renderOgPng(input: OgCardInput): Promise<Uint8Array<ArrayBuffer>> {
  const fonts = await loadFonts();
  const tree = buildCardTree(input);

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    fonts,
  });

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: OG_IMAGE_WIDTH },
    font: { loadSystemFonts: false },
  });

  return new Uint8Array(resvg.render().asPng());
}
