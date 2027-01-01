import { ArrowRight, ImagePlus } from 'lucide-react';
import { useState } from 'react';
import {
  MEDIUM_GUIDES,
  type MediumGuide,
  type MediumGuideId,
} from '../data/mediums';

interface MediumsViewProps {
  onPracticeExercise: (guide: MediumGuide) => void;
  onOpenWarmups?: () => void;
}

export function MediumsView({ onPracticeExercise, onOpenWarmups }: MediumsViewProps) {
  const [selectedId, setSelectedId] = useState<MediumGuideId>('acrylic');
  const active = MEDIUM_GUIDES.find((m) => m.id === selectedId) ?? MEDIUM_GUIDES[0];

  return (
    <div className="folio-sheet relative mx-auto my-5 flex w-[calc(100%-2rem)] max-w-5xl flex-1 flex-col px-5 py-6 sm:my-7 sm:w-[calc(100%-3rem)] sm:px-8 sm:py-9">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4">
        <div>
          <h1 className="font-serif-display text-balance text-[28px] leading-[1.2] text-[var(--ink)] sm:text-[34px]">
            Mediums, styles &amp; techniques
          </h1>
          <p className="mt-1.5 max-w-[62ch] text-pretty text-[14px] leading-[1.5] text-[var(--ink-secondary)]">
            Practical guides for choosing surfaces, mixing paint, exploring signature styles, and mastering each medium.
          </p>
        </div>

        {onOpenWarmups && (
          <button
            type="button"
            onClick={onOpenWarmups}
            className="inline-flex cursor-pointer items-center gap-1.5 border-b border-[var(--accent)]/60 pb-0.5 text-[12.5px] font-medium text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
          >
            <span>Open live technique demos</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Underlined 9-medium selector */}
      <div className="no-scrollbar overflow-x-auto border-b border-[var(--border)]">
        <div className="inline-flex items-center gap-x-4 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-1">
          {MEDIUM_GUIDES.map((m) => {
            const isActive = m.id === active.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-3 text-[13px] transition-colors focus-visible:outline-offset-2 sm:pb-2.5 ${
                  isActive
                    ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                    : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                }`}
              >
                {m.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Medium Guide Body */}
      <article key={active.id} className="animate-prompt-reveal flex-1 space-y-8 py-7">
        {/* Hero Plate + Overview + Colophon */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(260px,360px)_1fr]">
          {/* Dedicated image plate slot (ready for user's artwork photos) */}
          <figure className="space-y-2">
            <div className="reg-marks relative overflow-hidden rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
              {active.imageSrc ? (
                <img
                  src={active.imageSrc}
                  alt={active.imageCaption ?? `${active.name} example study`}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div
                  className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 p-6 text-center"
                  style={{
                    background: `radial-gradient(circle at 22% 24%, ${active.platePalette[0]}45, transparent 62%), radial-gradient(circle at 80% 76%, ${active.platePalette[1]}55, transparent 64%), linear-gradient(145deg, ${active.platePalette[2]}55, ${active.platePalette[1]}25)`,
                  }}
                >
                  <ImagePlus className="h-5 w-5 text-[var(--ink-muted)]" />
                  <span className="font-serif-display text-[17px] italic text-[var(--ink-secondary)]">
                    {active.name} plate
                  </span>
                  <span className="max-w-[24ch] text-[11.5px] leading-[1.45] text-[var(--ink-muted)]">
                    Image slot ready — drop your photo into <code className="font-mono-meta text-[11px]">public/mediums/</code>
                  </span>
                </div>
              )}
            </div>
            {active.imageCaption && (
              <figcaption className="text-[12px] text-[var(--ink-muted)]">
                {active.imageCaption}
              </figcaption>
            )}

            {/* Medium pigment strip */}
            <div className="flex gap-1.5 pt-1">
              {active.platePalette.map((hex) => (
                <div
                  key={hex}
                  className="h-3 flex-1 rounded-[1px] border border-[var(--border)]"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
          </figure>

          {/* Medium title, overview & colophon specs */}
          <div className="space-y-5">
            <div>
              <h2 className="font-serif-display text-balance text-[28px] leading-[1.18] text-[var(--ink)] sm:text-[34px]">
                {active.name}
              </h2>
              <p className="mt-1 text-[15px] font-medium text-[var(--accent)]">
                {active.tagline}
              </p>
              <p className="mt-3 max-w-[65ch] text-pretty text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                {active.overview}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-b border-[var(--border)] py-4 text-[13px]">
              <div>
                <dt className="text-[11.5px] font-medium text-[var(--ink-muted)]">Drying time</dt>
                <dd className="mt-0.5 text-[var(--ink)]">{active.colophon.drying}</dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-medium text-[var(--ink-muted)]">Opacity</dt>
                <dd className="mt-0.5 text-[var(--ink)]">{active.colophon.opacity}</dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-medium text-[var(--ink-muted)]">Best surfaces</dt>
                <dd className="mt-0.5 text-[var(--ink)]">{active.colophon.surface}</dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-medium text-[var(--ink-muted)]">Clean-up</dt>
                <dd className="mt-0.5 text-[var(--ink)]">{active.colophon.cleanup}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Essentials / Starter Setup */}
        <section>
          <h3 className="font-serif-display text-[22px] text-[var(--ink)]">
            Starter kit &amp; surface guidance
          </h3>
          <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2.5 border-t border-b border-[var(--border)] py-4 text-[13.5px] leading-[1.55] text-[var(--ink)] sm:grid-cols-2">
            {active.essentials.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="text-[var(--accent)]">–</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Styles suited to this medium (each with optional image slot!) */}
        <section>
          <h3 className="font-serif-display text-[22px] text-[var(--ink)]">
            Styles to explore
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-6 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
            {active.styles.map((st, idx) => (
              <article key={st.name} className="flex flex-col space-y-2.5">
                {st.imageSrc ? (
                  <img
                    src={st.imageSrc}
                    alt={st.name}
                    className="aspect-[4/3] w-full rounded-[3px] border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div
                    className="flex aspect-[4/3] w-full items-end rounded-[3px] border border-[var(--border)] p-3"
                    style={{
                      background: `linear-gradient(155deg, ${active.platePalette[idx % 3]}38, ${active.platePalette[(idx + 1) % 3]}28)`,
                    }}
                  >
                    <span className="font-mono-meta text-[11px] tabular-nums text-[var(--ink-muted)]">
                      Style 0{idx + 1} · image slot
                    </span>
                  </div>
                )}
                <div>
                  <h4 className="font-serif-display text-[19px] leading-[1.25] text-[var(--ink)]">
                    {st.name}
                  </h4>
                  <p className="mt-1 text-pretty text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                    {st.description}
                  </p>
                  <p className="mt-1.5 text-[12px] text-[var(--ink-muted)]">
                    Study: <span className="text-[var(--ink)]">{st.artists}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Core Techniques */}
        <section>
          <h3 className="font-serif-display text-[22px] text-[var(--ink)]">
            Core techniques
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-x-8 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] sm:grid-cols-2">
            {active.techniques.map((tech, idx) => (
              <div key={tech.name} className="py-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-meta text-[11px] tabular-nums text-[var(--accent)]">
                    0{idx + 1}
                  </span>
                  <h4 className="font-serif-display text-[19px] text-[var(--ink)]">
                    {tech.name}
                  </h4>
                </div>
                <p className="mt-1.5 text-pretty text-[13.5px] leading-[1.55] text-[var(--ink)]">
                  {tech.howTo}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[var(--ink-secondary)]">
                  <span className="font-medium text-[var(--ink)]">Best for: </span>
                  {tech.bestFor}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-[1.5] text-[var(--ink-secondary)]">
                  <span className="font-medium text-[var(--cedar)]">Watch out: </span>
                  {tech.watchOut}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pitfalls + Starter Exercise */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1.2fr_1fr]">
          <section>
            <h3 className="font-serif-display text-[21px] text-[var(--ink)]">
              Common pitfalls &amp; fixes
            </h3>
            <ul className="mt-3 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {active.pitfalls.map((p) => (
                <li key={p.symptom} className="py-3.5 text-[13px] leading-[1.55]">
                  <p>
                    <span className="font-medium text-[var(--ink)]">Symptom: </span>
                    <span className="text-[var(--ink-secondary)]">{p.symptom}</span>
                  </p>
                  <p className="mt-1">
                    <span className="font-medium text-[var(--accent)]">Fix: </span>
                    <span className="text-[var(--ink)]">{p.fix}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="self-start border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] p-5">
            <span className="text-[12px] font-medium text-[var(--accent)] tabular-nums">
              Starter practice · {active.starterExercise.minutes} min
            </span>
            <h3 className="font-serif-display mt-1 text-[21px] leading-[1.25] text-[var(--ink)]">
              {active.starterExercise.title}
            </h3>
            <p className="mt-2 text-pretty text-[13.5px] leading-[1.55] text-[var(--ink)]">
              {active.starterExercise.instructions}
            </p>
            <p className="mt-2 text-[12.5px] text-[var(--ink-secondary)]">
              Constraint: <span className="text-[var(--ink)]">{active.starterExercise.constraint}</span>
            </p>
            <button
              type="button"
              onClick={() => onPracticeExercise(active)}
              className="mt-4 cursor-pointer rounded-[3px] bg-[var(--accent)] px-4 py-2 text-[12.5px] font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
            >
              Try on prompt card
            </button>
          </section>
        </div>
      </article>
    </div>
  );
}
