import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Download, FileCode2, X } from 'lucide-react';
import type {
  AtomicCard,
  CustomWordList,
  Locale,
  MajorDomain,
  MaterialMode,
} from '../types/slovo';
import {
  ALL_PROMPT_SECTIONS,
  applyPresetToSections,
  buildLiveCorpusSnapshot,
  compileMasterPrompt,
  createDefaultPromptConfig,
  type PromptBuilderConfig,
  type PromptOutputLang,
  type PromptPreset,
  type PromptSectionId,
} from '../lib/promptCompiler';
import { todayDateKey } from '../lib/db';
import { audioEngine } from '../lib/audioEngine';
import { tCopy } from '../lib/i18n';
import { getSurfaceClass } from '../lib/materials';
import { LISTENING_DRILLS } from '../data/cet6DrillBank';

interface PromptBuilderDrawerProps {
  open: boolean;
  locale: Locale;
  material: MaterialMode;
  activeDomain: MajorDomain;
  allCards: AtomicCard[];
  customLists: CustomWordList[];
  onClose: () => void;
}

const DOMAIN_ORDER: MajorDomain[] = ['psychology', 'cet6', 'economics', 'philosophy', 'physics'];

const OUTPUT_LANG_OPTIONS: Array<{ key: PromptOutputLang; label: string }> = [
  { key: 'en', label: 'English' },
  { key: 'zh-CN', label: '中文' },
  { key: 'ru-RU', label: 'Русский' },
];

export const PromptBuilderDrawer: React.FC<PromptBuilderDrawerProps> = ({
  open,
  locale,
  material,
  activeDomain,
  allCards,
  customLists,
  onClose,
}) => {
  const copy = tCopy(locale);
  const pb = copy.promptBuilder;

  const [config, setConfig] = useState<PromptBuilderConfig>(() =>
    createDefaultPromptConfig(activeDomain)
  );
  const [copied, setCopied] = useState(false);

  // Keep Vocab Batch default domain gently aligned when switching majors if drawer is closed
  useEffect(() => {
    if (!open) {
      setConfig((prev) => ({ ...prev, vocabBatchDomain: activeDomain }));
    }
  }, [activeDomain, open]);

  const snapshot = useMemo(
    () => buildLiveCorpusSnapshot(allCards, customLists, LISTENING_DRILLS.length, 6),
    [allCards, customLists]
  );

  const compiled = useMemo(
    () => compileMasterPrompt(config, snapshot, todayDateKey()),
    [config, snapshot]
  );

  const handleSelectPreset = (preset: PromptPreset) => {
    audioEngine.playTaptic('switch');
    setConfig((prev) => ({
      ...prev,
      preset,
      selectedSections:
        preset === 'vocab-batch' ? prev.selectedSections : applyPresetToSections(preset),
    }));
  };

  const handleToggleSection = (id: PromptSectionId) => {
    audioEngine.playTaptic('switch');
    setConfig((prev) => ({
      ...prev,
      selectedSections: {
        ...prev.selectedSections,
        [id]: !prev.selectedSections[id],
      },
    }));
  };

  const handleSelectAll = (val: boolean) => {
    audioEngine.playTaptic('switch');
    const next = { ...config.selectedSections };
    for (const id of ALL_PROMPT_SECTIONS) next[id] = val;
    setConfig((prev) => ({ ...prev, selectedSections: next }));
  };

  const handleCopy = async () => {
    if (compiled.isEmpty) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(compiled.markdown);
      } else {
        throw new Error('clipboard-fallback');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = compiled.markdown;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    audioEngine.playTaptic('success');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (compiled.isEmpty) return;
    audioEngine.playTaptic('success');
    const blob = new Blob([compiled.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = compiled.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const panelSurface = getSurfaceClass(material);

  const presetItems: Array<{ key: PromptPreset; label: string }> = [
    { key: 'full', label: pb.presetFull },
    { key: 'vocab-batch', label: pb.presetVocab },
    { key: 'core', label: pb.presetCore },
  ];

  const existingInBatchDomain = snapshot.domainCounts[config.vocabBatchDomain] ?? 0;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={pb.title}
        >
          <motion.button
            type="button"
            aria-label={copy.controls.close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 border-0 cursor-default"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.9 }}
            className={`relative z-10 w-full max-h-[90dvh] md:max-h-full md:w-[640px] md:m-3 flex flex-col overflow-hidden rounded-t-[28px] md:rounded-[28px] ${panelSurface}`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[var(--slovo-border)]">
              <div className="min-w-0">
                <div className="flex items-start gap-2">
                  <FileCode2 className="h-4 w-4 mt-1 text-[var(--slovo-emerald)] shrink-0" />
                  <h2 className="font-display text-lg sm:text-xl leading-snug font-semibold text-[var(--slovo-ink)]">
                    {pb.title}
                  </h2>
                </div>
                <p className="text-xs text-[var(--slovo-ink-muted)] mt-1 leading-relaxed">
                  {pb.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.controls.close}
                className="h-10 w-10 shrink-0 flex items-center justify-center rounded-[12px] border border-[var(--slovo-border)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Preset Segmented Control + Output Language */}
              <div className="space-y-2.5">
                <div
                  role="tablist"
                  aria-label={pb.title}
                  className="grid grid-cols-3 gap-1 w-full p-1 rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]"
                >
                  {presetItems.map((item) => {
                    const active = config.preset === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSelectPreset(item.key)}
                        className={`h-9 px-2.5 rounded-[9px] text-xs font-medium whitespace-nowrap text-center transition ${
                          active
                            ? 'bg-[var(--slovo-emerald)] text-[#F7F5F0]'
                            : 'text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--slovo-ink-muted)] whitespace-nowrap">
                    {pb.outputLangLabel}
                  </span>
                  <div className="inline-flex items-center gap-0.5 p-1 rounded-[10px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]">
                    {OUTPUT_LANG_OPTIONS.map((opt) => {
                      const active = config.outputLang === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => {
                            audioEngine.playTaptic('switch');
                            setConfig((prev) => ({ ...prev, outputLang: opt.key }));
                          }}
                          className={`h-7 px-2.5 rounded-[7px] text-xs font-medium whitespace-nowrap transition ${
                            active
                              ? 'bg-[var(--slovo-surface-solid)] text-[var(--slovo-ink)] shadow-xs'
                              : 'text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mode-Specific Controls */}
              {config.preset === 'vocab-batch' ? (
                <section className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="sm:col-span-2 block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--slovo-ink-muted)]">
                        {pb.vocabDomainLabel}
                      </span>
                      <select
                        value={config.vocabBatchDomain}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            vocabBatchDomain: e.target.value as MajorDomain,
                          }))
                        }
                        className="w-full h-10 px-3 rounded-[10px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] text-xs text-[var(--slovo-ink)]"
                      >
                        {DOMAIN_ORDER.map((d) => (
                          <option key={d} value={d}>
                            {copy.domains[d].label} ({snapshot.domainCounts[d]})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--slovo-ink-muted)]">
                        {pb.batchNumberLabel}
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={config.batchNumber}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            batchNumber: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                          }))
                        }
                        className="w-full h-10 px-3 rounded-[10px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] text-xs font-mono-tabular text-[var(--slovo-ink)]"
                      />
                    </label>
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-[var(--slovo-ink)] cursor-pointer select-none py-1">
                    <input
                      type="checkbox"
                      checked={config.includeExcludeList}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, includeExcludeList: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[var(--slovo-emerald)] rounded"
                    />
                    <span>
                      {pb.excludeExistingLabel} ({existingInBatchDomain})
                    </span>
                  </label>
                </section>
              ) : (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[var(--slovo-ink)]">
                      {pb.sectionsHeading}
                    </h3>
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => handleSelectAll(true)}
                        className="text-[var(--slovo-emerald)] hover:underline whitespace-nowrap"
                      >
                        {pb.selectAll}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectAll(false)}
                        className="text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] whitespace-nowrap"
                      >
                        {pb.clearAll}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ALL_PROMPT_SECTIONS.map((id) => {
                      const checked = config.selectedSections[id];
                      return (
                        <label
                          key={id}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] border text-xs cursor-pointer transition select-none ${
                            checked
                              ? 'border-[var(--slovo-emerald)]/40 bg-[var(--slovo-emerald-soft)]/50 text-[var(--slovo-ink)]'
                              : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleSection(id)}
                            className="h-4 w-4 accent-[var(--slovo-emerald)] shrink-0"
                          />
                          <span className="leading-snug">{pb.sectionLabels[id]}</span>
                        </label>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Optional Custom Addendum */}
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--slovo-ink-muted)]">
                  {pb.customNotesLabel}
                </span>
                <textarea
                  rows={2}
                  value={config.customNotes}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, customNotes: e.target.value }))
                  }
                  placeholder={pb.customNotesPlaceholder}
                  className="w-full rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] px-3.5 py-2.5 text-xs text-[var(--slovo-ink)] placeholder:text-[var(--slovo-ink-muted)] resize-y"
                />
              </label>

              {/* Live Compiled Preview */}
              <section className="space-y-2 pt-1 border-t border-[var(--slovo-border)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <h3 className="text-xs font-semibold text-[var(--slovo-ink)]">
                    {pb.previewHeading}
                  </h3>
                  <div
                    data-testid="prompt-metrics"
                    className="flex items-center gap-1.5 text-xs text-[var(--slovo-ink-muted)] font-mono-tabular"
                  >
                    <span>
                      {compiled.sectionCount} {pb.sectionsUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {snapshot.totalCards} {pb.cardsUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {compiled.wordCount.toLocaleString()} {pb.wordsUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      ~{compiled.estimatedTokens.toLocaleString()} {pb.tokensUnit}
                    </span>
                  </div>
                </div>

                {compiled.isEmpty ? (
                  <div className="rounded-[14px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] p-5 text-xs text-[var(--slovo-ink-muted)]">
                    {pb.emptySelectionNotice}
                  </div>
                ) : (
                  <pre
                    data-testid="prompt-preview"
                    className="rounded-[14px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] p-4 text-[12px] leading-[1.6] font-mono text-[var(--slovo-ink)] whitespace-pre-wrap break-words max-h-[300px] md:max-h-[340px] overflow-y-auto select-all"
                  >
                    {compiled.markdown}
                  </pre>
                )}
              </section>
            </div>

            {/* Pinned Footer Actions */}
            <div className="px-5 sm:px-6 py-4 border-t border-[var(--slovo-border)] flex items-center justify-end sm:justify-between gap-3">
              <span className="hidden sm:inline text-[11px] font-mono-tabular text-[var(--slovo-ink-muted)] truncate">
                {compiled.filename}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={compiled.isEmpty}
                  onClick={handleDownload}
                  className="h-10 px-4 flex items-center gap-1.5 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.972] transition whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{pb.downloadMd}</span>
                </button>
                <button
                  type="button"
                  disabled={compiled.isEmpty}
                  onClick={handleCopy}
                  className="h-10 px-4 flex items-center gap-1.5 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium hover:bg-[var(--slovo-emerald-hover)] disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.972] transition whitespace-nowrap"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? pb.copiedPrompt : pb.copyPrompt}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
