import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ColorPalette } from '../../types';
import { AnimalRefTool } from './AnimalRefTool';
import { ArtAroundYouTool } from './ArtAroundYouTool';
import { BrushPadTool } from './BrushPadTool';
import { CharacterLabTool } from './CharacterLabTool';
import { ColorLabTool } from './ColorLabTool';
import { DailyArtTool } from './DailyArtTool';
import { DrawaboxStudioTool } from './DrawaboxStudioTool';
import { FormViewer3DTool } from './FormViewer3DTool';
import { GuidedWarmupsTool } from './GuidedWarmupsTool';
import { MapCrunchTool } from './MapCrunchTool';
import { MotionSequenceTool } from './MotionSequenceTool';
import { ScaleComposerTool } from './ScaleComposerTool';

export type StudioToolId =
  | 'warmups'
  | 'dailyart'
  | 'local'
  | 'mapcrunch'
  | 'animals'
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
  { id: 'warmups', label: 'Guided Warmups' },
  { id: 'dailyart', label: 'Daily Art' },
  { id: 'local', label: 'Art Around You' },
  { id: 'mapcrunch', label: 'Virtual Plein Air' },
  { id: 'animals', label: 'Animal Lab' },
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
  initialTool = 'warmups',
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
          ? 'folio-sheet relative mx-auto my-5 flex w-[calc(100%-2rem)] max-w-5xl flex-1 flex-col px-5 py-6 sm:my-7 sm:w-[calc(100%-3rem)] sm:px-8 sm:py-9'
          : 'folio-sheet relative z-10 flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden'
      }
    >
      {/* Header */}
      <div
        className={`flex items-start justify-between gap-4 ${
          asPage ? 'pb-4' : 'px-6 py-5 sm:px-8'
        }`}
      >
        <div>
          {asPage ? (
            <h1 className="font-serif-display text-balance text-[28px] leading-[1.2] text-[var(--ink)] sm:text-[34px]">
              Practice studio
            </h1>
          ) : (
            <h2 className="font-serif-display text-balance text-[24px] leading-[1.2] text-[var(--ink)] sm:text-[28px]">
              Practice studio
            </h2>
          )}
        </div>
        {!asPage && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close practice studio"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Underlined studio shelf navigation (no pill capsule) */}
      <div
        className={`no-scrollbar overflow-x-auto border-b border-[var(--border)] ${
          asPage ? 'pb-0' : 'px-6 sm:px-8'
        }`}
      >
      <div className="inline-flex items-center gap-x-4 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-1">
          {TOOL_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className={`-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-3 text-[12.5px] transition-colors focus-visible:outline-offset-[-2px] sm:pb-2.5 ${
                activeTool === t.id
                  ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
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
        {activeTool === 'warmups' && <GuidedWarmupsTool />}
        {activeTool === 'dailyart' && (
          <DailyArtTool
            onSendStudyToCard={(promptText, constraint, palette, title) => {
              onSendDailyStudyToCard(promptText, constraint, palette, title);
              onClose();
            }}
          />
        )}
        {activeTool === 'local' && <ArtAroundYouTool />}
        {activeTool === 'mapcrunch' && (
          <MapCrunchTool
            onSendStudyToCard={(promptText, constraint) => {
              onSendCharacterToCard(promptText, constraint);
              onClose();
            }}
          />
        )}
        {activeTool === 'animals' && (
          <AnimalRefTool
            onSendStudyToCard={(promptText, constraint) => {
              onSendCharacterToCard(promptText, constraint);
              onClose();
            }}
          />
        )}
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
      aria-label="DIY Art School Practice Studio"
    >
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      {inner}
    </div>
  );
}
