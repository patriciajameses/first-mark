import { Wrench, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ColorPalette } from '../../types';
import { BrushPadTool } from './BrushPadTool';
import { CharacterLabTool } from './CharacterLabTool';
import { ColorLabTool } from './ColorLabTool';
import { DrawaboxStudioTool } from './DrawaboxStudioTool';
import { FormViewer3DTool } from './FormViewer3DTool';
import { MotionSequenceTool } from './MotionSequenceTool';
import { ScaleComposerTool } from './ScaleComposerTool';

export type StudioToolId =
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
  onClose: () => void;
}

const TOOL_TABS: Array<{ id: StudioToolId; label: string; source: string }> = [
  { id: 'color', label: 'Color Lab', source: 'Adobe Color' },
  { id: 'viewer3d', label: '3D Inspector', source: 'Sketchfab' },
  { id: 'motion', label: 'Motion & Gesture', source: 'Bodies in Motion' },
  { id: 'scale', label: 'Scene Scale', source: 'Vishopper' },
  { id: 'character', label: 'Character Lab', source: 'CDR' },
  { id: 'drawabox', label: '250-Box Studio', source: 'Drawabox' },
  { id: 'brush', label: 'Brush Pad', source: 'Ctrl+Paint' },
];

export function PracticeStudioModal({
  open,
  initialTool = 'color',
  onApplyPalette,
  onSendCharacterToCard,
  onClose,
}: PracticeStudioModalProps) {
  const [activeTool, setActiveTool] = useState<StudioToolId>(initialTool);

  useEffect(() => {
    if (open) setActiveTool(initialTool);
  }, [open, initialTool]);

  if (!open) return null;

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
      <div className="relative z-10 flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-6 py-5 sm:px-8">
          <div>
            <span className="font-mono-meta inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-[var(--accent)] uppercase">
              <Wrench className="h-3.5 w-3.5" />
              DIY Art School · Practice Tools
            </span>
            <h2 className="font-serif-display mt-1 text-2xl text-[var(--ink)] sm:text-[28px]">
              Interactive Practice Studio
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close practice studio"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tool Tabs */}
        <div className="subtle-scroll overflow-x-auto border-b border-[var(--border)] px-6 py-3 sm:px-8">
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
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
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
    </div>
  );
}
