import { ArrowUpRight } from 'lucide-react';

interface ToolCreditProps {
  name: string;
  url: string;
  description: string;
  creator?: string;
}

export function ToolCredit({ name, url, description, creator }: ToolCreditProps) {
  return (
    <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3 border-t border-[var(--border)] pt-4 text-[12px]">
      <div className="max-w-[65ch] leading-[1.55] text-[var(--ink-secondary)]">
        <span className="mr-2 font-medium text-[var(--ink-muted)]">Colophon / credit:</span>
        Inspired by{' '}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[var(--ink)] underline decoration-[var(--accent)]/60 hover:text-[var(--accent)]"
        >
          {name}
        </a>
        {creator ? ` (${creator})` : ''}. {description}
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <span>Visit {name}</span>
        <ArrowUpRight className="h-3 w-3" />
      </a>
    </div>
  );
}
