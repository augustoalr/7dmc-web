import { sanitizeHttpsUrl, type PortableTextBlock } from '@/lib/cms';

export interface RichTextSpan {
  readonly key: string;
  readonly text: string;
  readonly strong: boolean;
  readonly em: boolean;
  readonly href: string | null;
}

export type RichTextBlockStyle = 'normal' | 'h2' | 'h3' | 'h4' | 'blockquote';

export interface RichTextParagraphNode {
  readonly kind: 'block';
  readonly key: string;
  readonly style: RichTextBlockStyle;
  readonly spans: readonly RichTextSpan[];
}

export interface RichTextListNode {
  readonly kind: 'list';
  readonly key: string;
  readonly listType: 'bullet' | 'number';
  readonly items: readonly {
    readonly key: string;
    readonly spans: readonly RichTextSpan[];
  }[];
}

export type RichTextNode = RichTextParagraphNode | RichTextListNode;

const ALLOWED_BLOCK_STYLES: ReadonlySet<string> = new Set([
  'normal',
  'h2',
  'h3',
  'h4',
  'blockquote',
]);

function normalizeBlockStyle(raw: unknown): RichTextBlockStyle {
  if (typeof raw === 'string' && ALLOWED_BLOCK_STYLES.has(raw)) {
    return raw as RichTextBlockStyle;
  }

  return 'normal';
}

function buildLinkMap(rawMarkDefs: unknown): ReadonlyMap<string, string> {
  const linkMap = new Map<string, string>();
  if (!Array.isArray(rawMarkDefs)) {
    return linkMap;
  }

  for (const item of rawMarkDefs) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }

    const record = item as Record<string, unknown>;
    if (record._type !== 'link' || typeof record._key !== 'string') {
      continue;
    }

    const safeHref = sanitizeHttpsUrl(record.href);
    if (safeHref) {
      linkMap.set(record._key, safeHref);
    }
  }

  return linkMap;
}

function parseBlockSpans(
  block: PortableTextBlock,
  blockKey: string,
): readonly RichTextSpan[] {
  const rawChildren = block.children;
  if (!Array.isArray(rawChildren)) {
    return [];
  }

  const linkMap = buildLinkMap(block.markDefs);
  const spans: RichTextSpan[] = [];

  for (let index = 0; index < rawChildren.length; index += 1) {
    const child = rawChildren[index];
    if (typeof child !== 'object' || child === null) {
      continue;
    }

    const record = child as Record<string, unknown>;
    if (record._type !== 'span' || typeof record.text !== 'string') {
      continue;
    }

    if (record.text.length === 0) {
      continue;
    }

    const marks = Array.isArray(record.marks)
      ? record.marks.filter((mark): mark is string => typeof mark === 'string')
      : [];

    let href: string | null = null;
    for (const mark of marks) {
      const candidate = linkMap.get(mark);
      if (candidate) {
        href = candidate;
        break;
      }
    }

    const spanKey =
      typeof record._key === 'string' && record._key.trim().length > 0
        ? record._key
        : `${blockKey}-span-${index}`;

    spans.push({
      key: spanKey,
      text: record.text,
      strong: marks.includes('strong'),
      em: marks.includes('em'),
      href,
    });
  }

  return spans;
}

export function parsePortableTextNodes(
  blocks: readonly PortableTextBlock[],
): readonly RichTextNode[] {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return [];
  }

  const nodes: RichTextNode[] = [];
  let pendingList: {
    readonly key: string;
    readonly listType: 'bullet' | 'number';
    readonly items: { readonly key: string; readonly spans: readonly RichTextSpan[] }[];
  } | null = null;

  function flushList(): void {
    if (!pendingList) {
      return;
    }

    nodes.push({
      kind: 'list',
      key: pendingList.key,
      listType: pendingList.listType,
      items: pendingList.items,
    });
    pendingList = null;
  }

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (!block || block._type !== 'block') {
      continue;
    }

    const blockKey =
      typeof block._key === 'string' && block._key.trim().length > 0
        ? block._key
        : `pt-block-${index}`;

    const spans = parseBlockSpans(block, blockKey);
    const plainText = spans.map((span) => span.text).join('').trim();
    if (!plainText) {
      continue;
    }

    const listItem = block.listItem;
    if (listItem === 'bullet' || listItem === 'number') {
      if (!pendingList || pendingList.listType !== listItem) {
        flushList();
        pendingList = {
          key: `pt-list-${blockKey}`,
          listType: listItem,
          items: [],
        };
      }

      pendingList.items.push({ key: blockKey, spans });
      continue;
    }

    flushList();
    nodes.push({
      kind: 'block',
      key: blockKey,
      style: normalizeBlockStyle(block.style),
      spans,
    });
  }

  flushList();
  return nodes;
}

export function extractPlainParagraphs(
  blocks: readonly PortableTextBlock[],
): readonly string[] {
  const nodes = parsePortableTextNodes(blocks);
  const paragraphs: string[] = [];

  for (const node of nodes) {
    if (node.kind === 'block') {
      const text = node.spans.map((span) => span.text).join('').trim();
      if (text) {
        paragraphs.push(text);
      }
      continue;
    }

    for (const item of node.items) {
      const text = item.spans.map((span) => span.text).join('').trim();
      if (text) {
        paragraphs.push(text);
      }
    }
  }

  return paragraphs;
}
