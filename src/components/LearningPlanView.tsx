import {
  ArrowRight,
  Check,
  Download,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ART_FUNDAMENTALS, type FundamentalId } from '../data/fundamentals';

type GoalStatus = 'planned' | 'active' | 'achieved';

export interface LearningGoal {
  id: string;
  text: string;
  month: number | null; // 1..12 or null ("Anytime")
  status: GoalStatus;
  linkedFundamental?: FundamentalId;
  smartCheck: {
    specific: boolean;
    measurable: boolean;
    achievable: boolean;
    relevant: boolean;
    timebound: boolean;
  };
  note: string;
}

const STORAGE_PLAN = 'diy-art-school:learning-plan:v1';
const STORAGE_YEAR_LABEL = 'diy-art-school:plan-start:v1';

const SUGGESTED_GOALS: Array<{ text: string; fundamental: FundamentalId }> = [
  { text: 'Learn the theory of colour mixing', fundamental: 'color' },
  { text: 'Learn common compositional principles', fundamental: 'composition' },
  { text: 'Build confident, varied ink line weight', fundamental: 'line' },
  { text: 'Separate light and shadow values cleanly', fundamental: 'value' },
  { text: 'Draw rooms and cafés in comfortable perspective', fundamental: 'perspective' },
  { text: 'Turn flat shapes into solid 3D forms', fundamental: 'form' },
  { text: 'Capture loose gesture and human proportion', fundamental: 'figure' },
  { text: 'Design clear silhouettes before adding detail', fundamental: 'shape' },
  { text: 'Use soft and lost edges with restraint', fundamental: 'edges' },
];

const PLACEHOLDERS = [
  'e.g. Learn the theory of colour mixing',
  'e.g. Draw 10-minute studies from life each week',
  'e.g. Learn common compositional principles',
  'e.g. Get comfortable painting warm lamp light',
];

function makeGoal(partial?: Partial<LearningGoal>): LearningGoal {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    text: '',
    month: null,
    status: 'planned',
    smartCheck: {
      specific: false,
      measurable: false,
      achievable: false,
      relevant: false,
      timebound: false,
    },
    note: '',
    ...partial,
  };
}

function loadGoals(): LearningGoal[] {
  try {
    const raw = localStorage.getItem(STORAGE_PLAN);
    if (raw) {
      const parsed = JSON.parse(raw) as LearningGoal[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  // Start with 3 clean fill-in lines just like the workbook slide
  return [
    makeGoal({ month: 1 }),
    makeGoal({ month: 2 }),
    makeGoal({ month: 3 }),
  ];
}

interface LearningPlanViewProps {
  onOpenFundamental: (id: FundamentalId) => void;
}

export function LearningPlanView({ onOpenFundamental }: LearningPlanViewProps) {
  const [goals, setGoals] = useState<LearningGoal[]>(loadGoals);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const pendingFocusRef = useRef<string | null>(null);
  const [startMonth, setStartMonth] = useState<string>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_YEAR_LABEL) ||
        new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(
          new Date()
        )
      );
    } catch {
      return 'This year';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLAN, JSON.stringify(goals));
    } catch {
      // ignore
    }
  }, [goals]);

  useEffect(() => {
    const id = pendingFocusRef.current;
    if (!id) return;
    pendingFocusRef.current = null;
    requestAnimationFrame(() => {
      rowRefs.current[id]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const target = goals.find((g) => g.id === id);
      if (target && target.text.trim() === '') {
        inputRefs.current[id]?.focus();
      }
    });
  }, [goals, expandedId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_YEAR_LABEL, startMonth);
    } catch {
      // ignore
    }
  }, [startMonth]);

  const updateGoal = (id: string, patch: Partial<LearningGoal>) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  };

  const toggleSmartKey = (
    id: string,
    key: keyof LearningGoal['smartCheck']
  ) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              smartCheck: { ...g.smartCheck, [key]: !g.smartCheck[key] },
            }
          : g
      )
    );
  };

  const cycleStatus = (id: string) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const next: GoalStatus =
          g.status === 'planned'
            ? 'active'
            : g.status === 'active'
              ? 'achieved'
              : 'planned';
        return { ...g, status: next };
      })
    );
  };

  const addBlankGoal = () => {
    const usedMonths = new Set(goals.map((g) => g.month).filter(Boolean));
    let suggestedMonth: number | null = null;
    for (let m = 1; m <= 12; m++) {
      if (!usedMonths.has(m)) {
        suggestedMonth = m;
        break;
      }
    }
    const created = makeGoal({ month: suggestedMonth });
    setGoals((prev) => [...prev, created]);
  };

  const addSuggestedGoal = (item: { text: string; fundamental: FundamentalId }) => {
    // Fill the first empty line if there is one so the sheet stays tidy!
    const emptyIdx = goals.findIndex((g) => g.text.trim() === '');
    if (emptyIdx !== -1) {
      const target = goals[emptyIdx];
      updateGoal(target.id, {
        text: item.text,
        linkedFundamental: item.fundamental,
      });
      return;
    }
    const usedMonths = new Set(goals.map((g) => g.month).filter(Boolean));
    let suggestedMonth: number | null = null;
    for (let m = 1; m <= 12; m++) {
      if (!usedMonths.has(m)) {
        suggestedMonth = m;
        break;
      }
    }
    setGoals((prev) => [
      ...prev,
      makeGoal({
        text: item.text,
        linkedFundamental: item.fundamental,
        month: suggestedMonth,
      }),
    ]);
  };

  const removeGoal = (id: string) => {
    setGoals((prev) => (prev.length <= 1 ? [makeGoal({ month: 1 })] : prev.filter((g) => g.id !== id)));
  };

  const filledGoals = goals.filter((g) => g.text.trim().length > 0);
  const achievedCount = filledGoals.filter((g) => g.status === 'achieved').length;
  const activeCount = filledGoals.filter((g) => g.status === 'active').length;

  const handleExportTxt = () => {
    const lines = [
      'DIY ART SCHOOL — ART 101: LEARNING OUTCOMES',
      `12-month period starting: ${startMonth}`,
      `Progress: ${achievedCount} achieved / ${filledGoals.length} written goals`,
      '',
      ...goals.map((g, i) => {
        const monthTag = g.month ? `Month ${g.month}` : 'Anytime';
        const statusTag =
          g.status === 'achieved' ? '[DONE]' : g.status === 'active' ? '[IN PROGRESS]' : '[PLANNED]';
        const smartCount = Object.values(g.smartCheck).filter(Boolean).length;
        return `${i + 1}. ${statusTag} (${monthTag}) ${g.text || '(blank)'}${smartCount > 0 ? ` — SMART ${smartCount}/5` : ''}${g.note ? `\n   Note: ${g.note}` : ''}`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'diy-art-school-12-month-plan.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Unified Printed Studio Workbook Sheet (replaces banner + separate goal cards) */}
      <div className="folio-sheet reg-marks">
        <div className="border-b border-[var(--border)] bg-sage-soft p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-[12px] font-medium text-sage-ink">
                Workbook sheet 01
              </span>
              <h3 className="font-serif-display mt-1 text-balance text-[26px] leading-[1.2] text-[var(--ink)] sm:text-[30px]">
                Learning Outcomes
              </h3>
              <p className="mt-2 max-w-[60ch] text-pretty text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
                Set a few SMART goals you can reach over the next twelve months. About <strong className="font-medium text-[var(--ink)]">1 per month</strong> is a calm pace, or adjust as you go.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2.5 sm:items-end">
              <label className="text-[12px] text-[var(--ink-muted)] sm:text-right">
                Starting period
                <input
                  type="text"
                  value={startMonth}
                  onChange={(e) => setStartMonth(e.target.value)}
                  className="mt-0.5 block w-40 border-b border-[var(--border-strong)] bg-transparent px-1 py-1 text-base text-[var(--ink)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-right sm:text-[13px]"
                />
              </label>
              <button
                type="button"
                onClick={handleExportTxt}
                className="flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Download className="h-3.5 w-3.5" />
                Download .txt
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--ink-secondary)]">
            <span className="tabular-nums">
              <strong className="font-medium text-[var(--ink)]">{achievedCount}</strong> achieved,{' '}
              <strong className="font-medium text-[var(--ink)]">{activeCount}</strong> active,{' '}
              <strong className="font-medium text-[var(--ink)]">{filledGoals.length}</strong> written
            </span>
            <span className="text-[12px] text-[var(--ink-muted)]">
              Saved locally in this browser
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden bg-[var(--border)]">
            <div
              className="h-full bg-sage transition-[width] duration-300"
              style={{
                width: `${filledGoals.length > 0 ? (achievedCount / filledGoals.length) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        {/* Continuous Ruled Workbook Lines */}
        <div className="divide-y divide-[var(--border)]">
          {goals.map((goal, idx) => {
            const isExpanded = expandedId === goal.id;
            const smartScore = Object.values(goal.smartCheck).filter(Boolean).length;
            const linkedFund = ART_FUNDAMENTALS.find((f) => f.id === goal.linkedFundamental);

            return (
              <div
                key={goal.id}
                ref={(el) => {
                  rowRefs.current[goal.id] = el;
                }}
                className={`px-5 py-4 transition-colors sm:px-7 ${
                  goal.status === 'achieved'
                    ? 'bg-sage-soft/55'
                    : goal.status === 'active'
                      ? 'bg-[var(--accent-soft)]/35'
                      : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
                  <button
                    type="button"
                    onClick={() => cycleStatus(goal.id)}
                    title="Click to cycle status: Planned, Active, Achieved"
                    className={`font-mono-meta flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border text-[11px] font-medium tabular-nums transition-colors ${
                      goal.status === 'achieved'
                        ? 'border-sage bg-sage text-[var(--accent-ink)]'
                        : goal.status === 'active'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-strong)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {goal.status === 'achieved' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      String(idx + 1).padStart(2, '0')
                    )}
                  </button>

                  <input
                    ref={(el) => {
                      inputRefs.current[goal.id] = el;
                    }}
                    type="text"
                    value={goal.text}
                    onChange={(e) => updateGoal(goal.id, { text: e.target.value })}
                    placeholder={PLACEHOLDERS[idx % PLACEHOLDERS.length]}
                    className={`font-serif-display min-w-[180px] flex-1 border-b border-[var(--border)] bg-transparent pb-1 text-[18px] text-[var(--ink)] placeholder:text-[var(--ink-muted)]/75 focus-visible:border-[var(--accent)] focus-visible:outline-none ${
                      goal.status === 'achieved' ? 'line-through decoration-[var(--ink-muted)]/60' : ''
                    }`}
                  />

                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      aria-label={`Target month for goal ${idx + 1}`}
                      value={goal.month ?? ''}
                      onChange={(e) =>
                        updateGoal(goal.id, {
                          month: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-base text-[var(--ink-secondary)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[12px]"
                    >
                      <option value="">Anytime</option>
                      {Array.from({ length: 12 }, (_, m) => m + 1).map((m) => (
                        <option key={m} value={m}>
                          Month {m}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : goal.id)}
                      className={`cursor-pointer border-b pb-0.5 text-[12px] font-medium tabular-nums transition-colors ${
                        isExpanded || smartScore > 0
                          ? 'border-[var(--accent)] text-[var(--accent)]'
                          : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                      }`}
                    >
                      SMART{smartScore > 0 ? ` ${smartScore}/5` : ''}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeGoal(goal.id)}
                      aria-label="Remove goal"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {linkedFund && (
                  <div className="mt-2 ml-10 flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="text-[var(--ink-muted)]">Lesson:</span>
                    <button
                      type="button"
                      onClick={() => onOpenFundamental(linkedFund.id)}
                      className="inline-flex cursor-pointer items-center gap-1 border-b border-[var(--accent)]/40 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                    >
                      {linkedFund.title}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {isExpanded && (
                  <div className="mt-4 ml-0 space-y-3 border-t border-[var(--border)] pt-3.5 sm:ml-10">
                    <div>
                      <span className="mb-2 block text-[12px] font-medium text-[var(--ink-muted)]">
                        SMART stamp check
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            { key: 'specific', label: 'Specific', letter: 'S' },
                            { key: 'measurable', label: 'Measurable', letter: 'M' },
                            { key: 'achievable', label: 'Achievable', letter: 'A' },
                            { key: 'relevant', label: 'Relevant', letter: 'R' },
                            { key: 'timebound', label: 'Time-bound', letter: 'T' },
                          ] as const
                        ).map(({ key, label, letter }) => {
                          const checked = goal.smartCheck[key];
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => toggleSmartKey(goal.id, key)}
                              className={`flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[12px] transition-colors ${
                                checked
                                  ? 'border-sage bg-sage-soft font-medium text-[var(--ink)]'
                                  : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                              }`}
                            >
                              <span
                                className={`font-mono-meta flex h-4 w-4 items-center justify-center border text-[11px] ${
                                  checked
                                    ? 'border-sage bg-sage text-[var(--accent-ink)]'
                                    : 'border-[var(--border-strong)] text-[var(--ink-muted)]'
                                }`}
                              >
                                {letter}
                              </span>
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="text-[12px] text-[var(--ink-muted)]">
                        Link fundamental:
                        <select
                          value={goal.linkedFundamental ?? ''}
                          onChange={(e) =>
                            updateGoal(goal.id, {
                              linkedFundamental: (e.target.value || undefined) as
                                | FundamentalId
                                | undefined,
                            })
                          }
                          className="ml-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-base text-[var(--ink)] sm:text-[12px]"
                        >
                          <option value="">None</option>
                          {ART_FUNDAMENTALS.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.order}. {f.title}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <input
                      type="text"
                      value={goal.note}
                      onChange={(e) => updateGoal(goal.id, { note: e.target.value })}
                      placeholder="How will you measure progress? (e.g. 6 mixing pages in sketchbook)"
                      className="w-full border-b border-[var(--border-strong)] bg-transparent px-0.5 py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
                    />
                  </div>
                )}
              </div>
            );
          })}

          <div className="px-5 py-3.5 sm:px-7">
            <button
              type="button"
              onClick={addBlankGoal}
              className="inline-flex cursor-pointer items-center gap-1.5 border-b border-transparent pb-0.5 text-[13px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add blank line
            </button>
          </div>
        </div>
      </div>

      {/* Slash-separated editorial prompt ideas (zero pill chip soup) */}
      <div className="border-t border-b border-[var(--border)] py-4">
        <span className="mb-2 flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-muted)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
          Prompts to borrow (click to add)
        </span>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] leading-[1.5]">
          {SUGGESTED_GOALS.map((item, i) => (
            <span key={item.text} className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => addSuggestedGoal(item)}
                className="cursor-pointer border-b border-transparent text-left text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {item.text}
              </button>
              {i < SUGGESTED_GOALS.length - 1 && (
                <span aria-hidden="true" className="text-[var(--border-strong)]">
                  /
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Collapsed-border 6x2 Annual Ledger Table */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-[var(--ink-muted)]">
            Annual ledger (click any month to focus or add)
          </span>
          <span className="flex flex-wrap items-center gap-3.5 text-[12px] text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 border border-[var(--ink-muted)]" />
              Blank
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 bg-[var(--ink-secondary)]" />
              Planned
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 bg-[var(--cedar)]" />
              Active
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 bg-sage" />
              Achieved
            </span>
          </span>
        </div>

        <div className="grid grid-cols-3 border-t border-l border-[var(--border-strong)] bg-[var(--surface-elevated)] sm:grid-cols-6">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
            const assignedGoals = goals.filter((g) => g.month === m);
            const filledMonthGoals = assignedGoals.filter((g) => g.text.trim().length > 0);
            const allDone =
              filledMonthGoals.length > 0 &&
              filledMonthGoals.every((g) => g.status === 'achieved');
            const handleMonthClick = () => {
              const existing = goals.find((g) => g.month === m);
              if (existing) {
                setExpandedId(existing.id);
                pendingFocusRef.current = existing.id;
              } else {
                const empty = goals.find((g) => g.text.trim() === '' && g.month === null);
                if (empty) {
                  updateGoal(empty.id, { month: m });
                  setExpandedId(empty.id);
                  pendingFocusRef.current = empty.id;
                } else {
                  const created = makeGoal({ month: m });
                  setGoals((prev) => [...prev, created]);
                  setExpandedId(created.id);
                  pendingFocusRef.current = created.id;
                }
              }
            };
            const ariaDesc =
              assignedGoals.length === 0
                ? `Month ${m}: no goal yet, click to add`
                : filledMonthGoals.length === 0
                  ? `Month ${m}: ${assignedGoals.length} blank slot assigned`
                  : `Month ${m}: ${filledMonthGoals.length} goal${filledMonthGoals.length > 1 ? 's' : ''}, ${filledMonthGoals.filter((g) => g.status === 'achieved').length} achieved`;
            return (
              <button
                key={m}
                type="button"
                onClick={handleMonthClick}
                aria-label={ariaDesc}
                title={
                  filledMonthGoals.length > 0
                    ? filledMonthGoals.map((g) => g.text).join('; ')
                    : assignedGoals.length > 0
                      ? `Month ${m}: blank goal slot`
                      : `Add a goal for Month ${m}`
                }
                className={`flex cursor-pointer flex-col items-center justify-center border-r border-b border-[var(--border-strong)] p-3 text-center transition-colors hover:bg-[var(--accent-soft)] ${
                  allDone
                    ? 'bg-sage-soft'
                    : assignedGoals.length > 0
                      ? 'bg-[var(--surface)]'
                      : 'bg-transparent'
                }`}
              >
                <span className="font-mono-meta block text-[12px] tabular-nums text-[var(--ink-secondary)]">
                  M{m}
                </span>
                <span className="mt-1.5 flex min-h-[16px] items-center justify-center gap-1">
                  {assignedGoals.length === 0 ? (
                    <span className="text-[12px] text-[var(--ink-muted)]">+</span>
                  ) : (
                    assignedGoals.map((g) => {
                      const isBlank = g.text.trim().length === 0;
                      return (
                        <span
                          key={g.id}
                          className={`h-2 w-2 ${
                            isBlank
                              ? 'border border-[var(--ink-muted)] bg-transparent'
                              : g.status === 'achieved'
                                ? 'bg-sage'
                                : g.status === 'active'
                                  ? 'bg-[var(--cedar)]'
                                  : 'bg-[var(--ink-secondary)]'
                          }`}
                        />
                      );
                    })
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
