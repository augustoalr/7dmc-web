import type { ReactNode } from 'react';
import type { PortableTextBlock } from '@/lib/cms';
import { parsePortableTextNodes, type RichTextSpan } from './richText.helpers';

export interface RichTextBlocksProps {
  readonly blocks: readonly PortableTextBlock[];
  readonly className?: string;
}

function renderSpan(span: RichTextSpan): ReactNode {
  let content: ReactNode = span.text;

  if (span.em) {
    content = <em className="italic">{content}</em>;
  }

  if (span.strong) {
    content = (
      <strong className="font-medium text-ink-primary">{content}</strong>
    );
  }

  if (span.href) {
    return (
      <a
        key={span.key}
        href={span.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-ink-primary underline decoration-border-strong underline-offset-4 transition-colors hover:text-brand-accent hover:decoration-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
      >
        {content}
      </a>
    );
  }

  return <span key={span.key}>{content}</span>;
}

export function RichTextBlocks({ blocks, className = '' }: RichTextBlocksProps) {
  const nodes = parsePortableTextNodes(blocks);
  if (nodes.length === 0) {
    return null;
  }

  return (
    <div className={`flex min-w-0 flex-col gap-5 ${className}`.trim()}>
      {nodes.map((node) => {
        if (node.kind === 'list') {
          const ListTag = node.listType === 'number' ? 'ol' : 'ul';
          const listClass =
            node.listType === 'number'
              ? 'flex list-decimal flex-col gap-2.5 ps-5 text-base font-light leading-relaxed text-ink-secondary'
              : 'flex list-disc flex-col gap-2.5 ps-5 text-base font-light leading-relaxed text-ink-secondary';

          return (
            <ListTag key={node.key} className={listClass}>
              {node.items.map((item) => (
                <li key={item.key} className="text-overflow-safe">
                  {item.spans.map(renderSpan)}
                </li>
              ))}
            </ListTag>
          );
        }

        const renderedSpans = node.spans.map(renderSpan);

        if (node.style === 'h2' || node.style === 'h3') {
          return (
            <h3
              key={node.key}
              className="text-overflow-safe pt-2 font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl"
            >
              {renderedSpans}
            </h3>
          );
        }

        if (node.style === 'h4') {
          return (
            <h4
              key={node.key}
              className="text-overflow-safe pt-1 font-serif text-xl font-normal leading-snug text-ink-primary"
            >
              {renderedSpans}
            </h4>
          );
        }

        if (node.style === 'blockquote') {
          return (
            <blockquote
              key={node.key}
              className="text-overflow-safe border-s-2 border-brand-accent ps-5 font-serif text-xl font-normal italic leading-relaxed text-ink-primary"
            >
              {renderedSpans}
            </blockquote>
          );
        }

        return (
          <p
            key={node.key}
            className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary"
          >
            {renderedSpans}
          </p>
        );
      })}
    </div>
  );
}
