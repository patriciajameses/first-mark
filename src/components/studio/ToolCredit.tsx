import { ArrowUpRight } from 'lucide-react';

interface ToolCreditProps {
  name: string;
  url: string;
  description: string;
  creator?: string;
}

export function ToolCredit({ name, url, description, creator }: ToolCreditProps) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-4 py-3 text-[12px]">
      <div className="max-w-2xl leading-relaxed text-[var(--ink-secondary)]">
        <span className="font-mono-meta mr-2 text-[9.5px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
          Credit
        </span>
        Inspired by{' '}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[var(--ink)] underline decoration-[var(--accent)]/60 underline-offset-2 hover:text-[var(--accent)]"
        >
          {name}
        </a>
        {creator ? ` (${creator})` : ''}. {description}
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1 text-[11.5px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <span>Visit {name}</span>
        <ArrowUpRight className="h-3 w-3" />
      </a>
    </div>
  );
}
