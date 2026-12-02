import { createHash } from 'node:crypto';
import { sanitizeExternalHttpsUrl } from './security.ts';
import type {
  MigratedBlockStyle,
  MigratedPortableTextBlock,
  MigratedPortableTextLinkDef,
  MigratedPortableTextSpan,
  SanityPostSeoField,
} from './types.ts';

export const ALLOWED_MIGRATED_BLOCK_STYLES: ReadonlySet<string> = new Set([
  'normal',
  'h2',
  'h3',
  'h4',
  'blockquote',
]);

const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  bull: '•',
  copy: '©',
  reg: '®',
  trade: '™',
  middot: '·',
  deg: '°',
  times: '×',
  plusmn: '±',
  eacute: 'é',
  aacute: 'á',
  iacute: 'í',
  oacute: 'ó',
  uacute: 'ú',
  ntilde: 'ñ',
};

const DANGEROUS_TAG_BLOCKS = [
  'script',
  'style',
  'iframe',
  'noscript',
  'svg',
  'object',
  'embed',
  'form',
  'template',
] as const;

const WP_SHORTCODE_PATTERN =
  /\[\/?(?:vc|elementor|et_pb|wp|rev_slider|contact-form-7|gallery|caption|embed|audio|video|playlist|fusion|su|trx|tm|mk|kingcomposer|wpcf7|mc4wp)[a-z0-9_-]*(?:\s[^\]]*)?\]/gi;

const STRUCTURAL_BOUNDARY_TAGS: ReadonlySet<string> = new Set([
  'div',
  'section',
  'article',
  'main',
  'header',
  'footer',
  'aside',
  'nav',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tr',
  'td',
  'th',
  'hr',
  'address',
  'pre',
]);

function deterministicKey(prefix: string, seed: string): string {
  const hash = createHash('sha256').update(seed).digest('hex').slice(0, 12);
  return `${prefix}-${hash}`;
}

/**
 * Decodes common named, decimal, and hexadecimal HTML entities safely.
 */
export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const codePoint = Number.parseInt(entity.slice(2), 16);
      if (Number.isInteger(codePoint) && codePoint > 0 && codePoint <= 0x10ffff) {
        try {
          return String.fromCodePoint(codePoint);
        } catch {
          return match;
        }
      }
      return match;
    }

    if (entity.startsWith('#')) {
      const codePoint = Number.parseInt(entity.slice(1), 10);
      if (Number.isInteger(codePoint) && codePoint > 0 && codePoint <= 0x10ffff) {
        try {
          return String.fromCodePoint(codePoint);
        } catch {
          return match;
        }
      }
      return match;
    }

    const mapped = NAMED_HTML_ENTITIES[entity.toLowerCase()];
    return mapped !== undefined ? mapped : match;
  });
}

/**
 * Removes dangerous HTML blocks, comments, and WordPress/Elementor shortcodes.
 */
export function stripDangerousHtml(rawHtml: string): string {
  let cleaned = rawHtml.replace(/<!--[\s\S]*?-->/g, ' ');

  for (const tag of DANGEROUS_TAG_BLOCKS) {
    const pairedPattern = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, 'gi');
    cleaned = cleaned.replace(pairedPattern, ' ');
    const selfClosingPattern = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    cleaned = cleaned.replace(selfClosingPattern, ' ');
  }

  cleaned = cleaned.replace(WP_SHORTCODE_PATTERN, ' ');
  return cleaned;
}

/**
 * Strips all HTML tags, decodes entities, and collapses whitespace into clean plain text.
 */
export function htmlToPlainText(rawHtml: string): string {
  const withoutDangerous = stripDangerousHtml(rawHtml);
  const withoutTags = withoutDangerous
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6]|blockquote|tr|section|article)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

export function truncateAtWordBoundary(text: string, maxLength: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }

  const budget = Math.max(1, maxLength - 1);
  const slice = normalized.slice(0, budget);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace >= Math.floor(budget * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[\s,.;:!?-]+$/g, '')}…`.slice(0, maxLength);
}

export function computeReadTimeMinutes(plainText: string): number {
  const words = plainText.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function normalizeExcerpt(
  rawExcerptHtml: string | undefined,
  bodyPlainText: string,
  cleanTitle: string,
): string {
  const candidates = [
    rawExcerptHtml ? htmlToPlainText(rawExcerptHtml) : '',
    bodyPlainText,
    `${cleanTitle} — clinical guide from 7 Dimensions Medical Centre.`,
  ];

  for (const candidate of candidates) {
    if (candidate.length >= 10) {
      return truncateAtWordBoundary(candidate, 320);
    }
  }

  const padded = `${cleanTitle || 'Medical article'} — 7 Dimensions Medical Centre Dubai.`;
  return truncateAtWordBoundary(padded, 320);
}

export function buildSeoMetadata(
  cleanTitle: string,
  excerpt: string,
): SanityPostSeoField {
  return {
    metaTitle: truncateAtWordBoundary(cleanTitle, 70),
    metaDescription: truncateAtWordBoundary(excerpt, 165),
  };
}

interface RawSpanSegment {
  readonly text: string;
  readonly strong: boolean;
  readonly em: boolean;
  readonly href: string | null;
}

interface ActiveBlockBuffer {
  style: MigratedBlockStyle;
  listItem?: 'bullet' | 'number';
  segments: RawSpanSegment[];
}

function extractHrefAttribute(rawAttributes: string): string | null {
  const doubleQuoted = /(?:^|\s)href\s*=\s*"([^"]*)"/i.exec(rawAttributes);
  if (doubleQuoted?.[1] !== undefined) {
    return decodeHtmlEntities(doubleQuoted[1]);
  }

  const singleQuoted = /(?:^|\s)href\s*=\s*'([^']*)'/i.exec(rawAttributes);
  if (singleQuoted?.[1] !== undefined) {
    return decodeHtmlEntities(singleQuoted[1]);
  }

  const unquoted = /(?:^|\s)href\s*=\s*([^\s"'=<>`]+)/i.exec(rawAttributes);
  if (unquoted?.[1] !== undefined) {
    return decodeHtmlEntities(unquoted[1]);
  }

  return null;
}

function mapHeadingStyle(tagName: string): MigratedBlockStyle {
  switch (tagName) {
    case 'h1':
    case 'h2':
      return 'h2';
    case 'h3':
      return 'h3';
    case 'h4':
    case 'h5':
    case 'h6':
      return 'h4';
    case 'blockquote':
      return 'blockquote';
    default:
      return 'normal';
  }
}

function finalizeBlockBuffer(
  buffer: ActiveBlockBuffer,
  blockIndex: number,
): MigratedPortableTextBlock | null {
  if (buffer.segments.length === 0) {
    return null;
  }

  // Merge adjacent segments with identical marks and collapse internal whitespace.
  const merged: RawSpanSegment[] = [];
  for (const segment of buffer.segments) {
    const normalizedText = segment.text.replace(/\s+/g, ' ');
    if (!normalizedText) {
      continue;
    }

    const previous = merged[merged.length - 1];
    if (
      previous &&
      previous.strong === segment.strong &&
      previous.em === segment.em &&
      previous.href === segment.href
    ) {
      merged[merged.length - 1] = {
        ...previous,
        text: `${previous.text}${normalizedText}`.replace(/\s{2,}/g, ' '),
      };
    } else {
      merged.push({ ...segment, text: normalizedText });
    }
  }

  // Trim leading whitespace from first segment and trailing whitespace from last segment.
  while (merged.length > 0 && merged[0]!.text.trim() === '') {
    merged.shift();
  }
  while (merged.length > 0 && merged[merged.length - 1]!.text.trim() === '') {
    merged.pop();
  }

  if (merged.length === 0) {
    return null;
  }

  merged[0] = { ...merged[0]!, text: merged[0]!.text.replace(/^\s+/, '') };
  const lastIndex = merged.length - 1;
  merged[lastIndex] = {
    ...merged[lastIndex]!,
    text: merged[lastIndex]!.text.replace(/\s+$/, ''),
  };

  const fullText = merged.map((seg) => seg.text).join('');
  if (!fullText.trim()) {
    return null;
  }

  const blockSeed = `${blockIndex}|${buffer.style}|${buffer.listItem ?? ''}|${fullText}`;
  const blockKey = deterministicKey('blk', blockSeed);

  const linkHrefToKey = new Map<string, string>();
  const markDefs: MigratedPortableTextLinkDef[] = [];
  const children: MigratedPortableTextSpan[] = [];

  for (let spanIndex = 0; spanIndex < merged.length; spanIndex += 1) {
    const seg = merged[spanIndex]!;
    if (!seg.text) {
      continue;
    }

    const marks: string[] = [];
    if (seg.strong) {
      marks.push('strong');
    }
    if (seg.em) {
      marks.push('em');
    }
    if (seg.href) {
      let linkKey = linkHrefToKey.get(seg.href);
      if (!linkKey) {
        linkKey = deterministicKey('lnk', `${blockKey}|${markDefs.length}|${seg.href}`);
        linkHrefToKey.set(seg.href, linkKey);
        markDefs.push({
          _type: 'link',
          _key: linkKey,
          href: seg.href,
        });
      }
      marks.push(linkKey);
    }

    const spanKey = deterministicKey(
      'spn',
      `${blockKey}|${spanIndex}|${marks.join(',')}|${seg.text}`,
    );

    children.push({
      _type: 'span',
      _key: spanKey,
      text: seg.text,
      marks,
    });
  }

  if (children.length === 0) {
    return null;
  }

  const baseBlock: MigratedPortableTextBlock = {
    _type: 'block',
    _key: blockKey,
    style: ALLOWED_MIGRATED_BLOCK_STYLES.has(buffer.style) ? buffer.style : 'normal',
    ...(buffer.listItem ? { listItem: buffer.listItem, level: 1 } : {}),
    markDefs,
    children,
  };

  return baseBlock;
}

export function createDeterministicFallbackBlock(
  text: string,
): MigratedPortableTextBlock {
  const safeText = text.trim() || 'Clinical article from 7 Dimensions Medical Centre.';
  const blockKey = deterministicKey('blk', `fallback|normal|${safeText}`);
  const spanKey = deterministicKey('spn', `${blockKey}|0|${safeText}`);

  return {
    _type: 'block',
    _key: blockKey,
    style: 'normal',
    markDefs: [],
    children: [
      {
        _type: 'span',
        _key: spanKey,
        text: safeText,
        marks: [],
      },
    ],
  };
}

/**
 * Converts WordPress/Elementor HTML into sanitized, deterministic Sanity Portable Text blocks
 * compatible with `src/components/ui/richText.helpers.ts` and `src/sanity/schemaTypes/post.ts`.
 */
export function convertWordPressHtmlToPortableText(
  rawHtml: string,
  fallbackExcerpt: string,
): readonly MigratedPortableTextBlock[] {
  const cleanedHtml = stripDangerousHtml(rawHtml);
  const blocks: MigratedPortableTextBlock[] = [];

  let currentBlock: ActiveBlockBuffer | null = null;
  let strongDepth = 0;
  let emDepth = 0;
  const linkStack: (string | null)[] = [];
  const listStack: ('bullet' | 'number')[] = [];
  let inBlockquote = false;
  let inListItem = false;

  function flushCurrentBlock(): void {
    if (!currentBlock) {
      return;
    }

    const built = finalizeBlockBuffer(currentBlock, blocks.length);
    if (built) {
      blocks.push(built);
    }
    currentBlock = null;
  }

  function ensureBlock(style?: MigratedBlockStyle): ActiveBlockBuffer {
    if (!currentBlock) {
      const activeList = inListItem ? listStack[listStack.length - 1] : undefined;
      currentBlock = {
        style: style ?? (inBlockquote && !activeList ? 'blockquote' : 'normal'),
        ...(activeList ? { listItem: activeList } : {}),
        segments: [],
      };
    }
    return currentBlock;
  }

  function appendText(rawText: string): void {
    const decoded = decodeHtmlEntities(rawText);
    if (!decoded) {
      return;
    }

    // Skip pure whitespace between block elements when no block is open yet.
    if (!currentBlock && decoded.trim() === '') {
      return;
    }

    const activeHref = linkStack.length > 0 ? (linkStack[linkStack.length - 1] ?? null) : null;
    const target = ensureBlock();
    target.segments.push({
      text: decoded,
      strong: strongDepth > 0,
      em: emDepth > 0,
      href: activeHref,
    });
  }

  const tokenRegex = /(<\/?[a-zA-Z][a-zA-Z0-9:-]*(?:\s[^<>]*?)?\/?>)|([^<]+)/g;
  let match: RegExpExecArray | null = null;

  while ((match = tokenRegex.exec(cleanedHtml)) !== null) {
    const tagToken = match[1];
    const textToken = match[2];

    if (textToken !== undefined) {
      appendText(textToken);
      continue;
    }

    if (!tagToken) {
      continue;
    }

    const isClosing = tagToken.startsWith('</');
    const nameMatch = /^<\/?\s*([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tagToken);
    if (!nameMatch?.[1]) {
      continue;
    }

    const tagName = nameMatch[1].toLowerCase();
    const rawAttrs = tagToken.slice(nameMatch[0].length, tagToken.endsWith('/>') ? -2 : -1);

    if (tagName === 'br') {
      if (currentBlock) {
        appendText(' ');
      }
      continue;
    }

    if (tagName === 'strong' || tagName === 'b') {
      strongDepth = isClosing ? Math.max(0, strongDepth - 1) : strongDepth + 1;
      continue;
    }

    if (tagName === 'em' || tagName === 'i') {
      emDepth = isClosing ? Math.max(0, emDepth - 1) : emDepth + 1;
      continue;
    }

    if (tagName === 'a') {
      if (isClosing) {
        linkStack.pop();
      } else {
        const rawHref = extractHrefAttribute(rawAttrs);
        const safeHref = sanitizeExternalHttpsUrl(rawHref);
        linkStack.push(safeHref);
      }
      continue;
    }

    if (tagName === 'ul' || tagName === 'ol') {
      flushCurrentBlock();
      if (isClosing) {
        listStack.pop();
      } else {
        listStack.push(tagName === 'ol' ? 'number' : 'bullet');
      }
      continue;
    }

    if (tagName === 'li') {
      flushCurrentBlock();
      if (isClosing) {
        inListItem = false;
      } else {
        inListItem = true;
        const activeList = listStack[listStack.length - 1] ?? 'bullet';
        currentBlock = {
          style: 'normal',
          listItem: activeList,
          segments: [],
        };
      }
      continue;
    }

    if (tagName === 'blockquote') {
      flushCurrentBlock();
      inBlockquote = !isClosing;
      continue;
    }

    if (
      tagName === 'h1' ||
      tagName === 'h2' ||
      tagName === 'h3' ||
      tagName === 'h4' ||
      tagName === 'h5' ||
      tagName === 'h6'
    ) {
      flushCurrentBlock();
      if (!isClosing) {
        currentBlock = {
          style: mapHeadingStyle(tagName),
          segments: [],
        };
      }
      continue;
    }

    if (tagName === 'p') {
      if (inListItem) {
        // Keep paragraphs inside <li> in the same list item separated by a space.
        if (isClosing && currentBlock && currentBlock.segments.length > 0) {
          appendText(' ');
        }
        continue;
      }

      flushCurrentBlock();
      if (!isClosing) {
        currentBlock = {
          style: inBlockquote ? 'blockquote' : 'normal',
          segments: [],
        };
      }
      continue;
    }

    if (STRUCTURAL_BOUNDARY_TAGS.has(tagName)) {
      if (!inListItem) {
        flushCurrentBlock();
      }
    }
  }

  flushCurrentBlock();

  if (blocks.length === 0) {
    return [createDeterministicFallbackBlock(fallbackExcerpt)];
  }

  return blocks;
}

export function extractPortableTextPlainString(
  blocks: readonly MigratedPortableTextBlock[],
): string {
  return blocks
    .map((block) => block.children.map((span) => span.text).join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
