import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { InlineTheoryGuide } from '../data/theoryCompendium';
import type { Locale } from '../types/slovo';
import { audioEngine } from '../lib/audioEngine';
import { InteractiveText } from './InteractiveText';
import { StudioAudioButton } from './StudioAudioButton';

interface InlineTheoryPanelProps {
  guide: InlineTheoryGuide;
  locale: Locale;
  defaultOpen?: boolean;
  compact?: boolean;
}

/**
 * Contextual, zero-clutter scholarly theory accordion embedded inside workspaces.
 * Uses clean hairline border + calm surface tint (no thick left borders, no static pills).
 */
export const InlineTheoryPanel: React.FC<InlineTheoryPanelProps> = ({
  guide,
  locale,
  defaultOpen = false,
  compact = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  const title = locale === 'zh-CN' ? guide.titleZh : guide.titleRu;
  const summary = locale === 'zh-CN' ? guide.summaryZh : guide.summaryRu;
  const badgeText = locale === 'zh-CN' ? '理论精讲' : 'Теория и методика';
  const toggleLabel = open
    ? locale === 'zh-CN'
      ? '收起'
      : 'Свернуть'
    : locale === 'zh-CN'
      ? '展开精讲'
      : 'Открыть';

  return (
    <section
      data-testid={`theory-panel-${guide.id}`}
      className={`rounded-[18px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)]/90 transition ${
        compact ? 'p-4' : 'p-4 md:p-5'
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          audioEngine.playTaptic('switch');
          setOpen((v) => !v);
        }}
        className="w-full flex items-start justify-between gap-4 text-left group"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-xs text-[var(--slovo-primary)] font-medium">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span>{badgeText}</span>
            <span aria-hidden="true" className="text-[var(--slovo-ink-faint)]">·</span>
            <span className="text-[var(--slovo-ink)] font-semibold">{title}</span>
          </div>
          <p className="text-xs text-[var(--slovo-ink-muted)] leading-relaxed">{summary}</p>
        </div>

        <span className="shrink-0 h-8 px-2.5 rounded-[10px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[11px] font-medium text-[var(--slovo-ink-muted)] group-hover:text-[var(--slovo-ink)] flex items-center gap-1 whitespace-nowrap">
          <span>{toggleLabel}</span>
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open && (
        <div className="mt-4 pt-4 border-t border-[var(--slovo-border)] grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {guide.points.map((pt, idx) => (
            <div
              key={idx}
              className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3.5 space-y-1.5"
            >
              <div className="text-xs font-semibold text-[var(--slovo-ink)]">
                {idx + 1}. {locale === 'zh-CN' ? pt.labelZh : pt.labelRu}
              </div>
              <p className="text-xs text-[var(--slovo-ink-muted)] leading-relaxed">
                {locale === 'zh-CN' ? pt.bodyZh : pt.bodyRu}
              </p>
              {pt.exampleEn && (
                <div className="pt-1.5 flex items-start justify-between gap-2 border-t border-[var(--slovo-border)]/70">
                  <p className="text-xs text-[var(--slovo-ink)] font-medium leading-relaxed">
                    <InteractiveText text={pt.exampleEn} />
                  </p>
                  <StudioAudioButton
                    text={pt.exampleEn}
                    mode="passage"
                    locale={locale}
                    size="xs"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
