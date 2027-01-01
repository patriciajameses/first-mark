import { Wrench, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ColorPalette } from '../../types';
import { ArtAroundYouTool } from './ArtAroundYouTool';
import { BrushPadTool } from './BrushPadTool';
import { CharacterLabTool } from './CharacterLabTool';
import { ColorLabTool } from './ColorLabTool';
import { DailyArtTool } from './DailyArtTool';
import { DrawaboxStudioTool } from './DrawaboxStudioTool';
import { FormViewer3DTool } from './FormViewer3DTool';
import { MotionSequenceTool } from './MotionSequenceTool';
import { ScaleComposerTool } from './ScaleComposerTool';

export type StudioToolId =
  | 'dailyart'
  | 'local'
  | 'color'
  | 'viewer3d'
  | 'motion'
  | 'scale'
  | 'character'
  | 'drawabox'
  | 'brush';

interface PracticeStudioModalProps {
  open: boolean;
  initialTool?: StudioToolId;
  onApplyPalette: (palette: ColorPalette) => void;
  onSendCharacterToCard: (promptText: string, constraint: string) => void;
  onSendDailyStudyToCard: (
    promptText: string,
    constraint: string,
    palette: ColorPalette,
    title: string
  ) => void;
  onClose: () => void;
  asPage?: boolean;
}

const TOOL_TABS: Array<{ id: StudioToolId; label: string }> = [
  { id: 'dailyart', label: 'Daily Art' },
  { id: 'local', label: 'Art Around You' },
  { id: 'color', label: 'Color Lab' },
  { id: 'viewer3d', label: '3D Inspector' },
  { id: 'motion', label: 'Motion & Gesture' },
  { id: 'scale', label: 'Scene Scale' },
  { id: 'character', label: 'Character Lab' },
  { id: 'drawabox', label: '250-Box Studio' },
  { id: 'brush', label: 'Brush Pad' },
];

export function PracticeStudioModal({
  open,
  initialTool = 'dailyart',
  onApplyPalette,
  onSendCharacterToCard,
  onSendDailyStudyToCard,
  onClose,
  asPage = false,
}: PracticeStudioModalProps) {
  const [activeTool, setActiveTool] = useState<StudioToolId>(initialTool);

  useEffect(() => {
    if (open) setActiveTool(initialTool);
  }, [open, initialTool]);

  if (!open) return null;

  const inner = (
    <div
      className={
        asPage
          ? 'relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-7 sm:py-10'
          : 'relative z-10 flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl'
      }
    >
        {/* Header */}
        <div
          className={`flex items-start justify-between gap-4 border-b border-[var(--border)] ${
            asPage ? 'pb-5' : 'px-6 py-5 sm:px-8'
          }`}
        >
          <div>
            <span className="font-mono-meta inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] text-[var(--accent)] uppercase">
              <Wrench className="h-3.5 w-3.5" />
              DIY Art School · Studio
            </span>
            {asPage ? (
              <h1 className="font-serif-display mt-1 text-balance text-2xl text-[var(--ink)] sm:text-[32px]">
                Interactive Practice Studio
              </h1>
            ) : (
              <h2 className="font-serif-display mt-1 text-balance text-2xl text-[var(--ink)] sm:text-[28px]">
                Interactive Practice Studio
              </h2>
            )}
          </div>
          {!asPage && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close practice studio"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Tool Tabs */}
        <div
          className={`subtle-scroll overflow-x-auto border-b border-[var(--border)] ${
            asPage ? 'py-3.5' : 'px-6 py-3 sm:px-8'
          }`}
        >
          <div className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] p-1">
            {TOOL_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  activeTool === t.id
                    ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Tool Workspace */}
        <div
          className={
            asPage
              ? 'flex-1 py-7'
              : 'subtle-scroll flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8'
          }
        >
          {activeTool === 'dailyart' && (
            <DailyArtTool
              onSendStudyToCard={(promptText, constraint, palette, title) => {
                onSendDailyStudyToCard(promptText, constraint, palette, title);
                onClose();
              }}
            />
          )}
          {activeTool === 'local' && <ArtAroundYouTool />}
          {activeTool === 'color' && (
            <ColorLabTool
              onApplyPalette={(pal) => {
                onApplyPalette(pal);
                onClose();
              }}
            />
          )}
          {activeTool === 'viewer3d' && <FormViewer3DTool />}
          {activeTool === 'motion' && <MotionSequenceTool />}
          {activeTool === 'scale' && <ScaleComposerTool />}
          {activeTool === 'character' && (
            <CharacterLabTool
              onSendToCard={(promptText, constraint) => {
                onSendCharacterToCard(promptText, constraint);
                onClose();
              }}
            />
          )}
          {activeTool === 'drawabox' && <DrawaboxStudioTool />}
          {activeTool === 'brush' && <BrushPadTool />}
        </div>
      </div>
  );

  if (asPage) return inner;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-label="DIY Art School Practice Tools Studio"
    >
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      {inner}
    </div>
  );
}
