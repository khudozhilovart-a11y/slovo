import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { BookmarkCheck, BookmarkPlus, FolderPlus, Volume2, X } from 'lucide-react';
import type { AtomicCard, CustomWordList, Locale, MaterialMode } from '../types/slovo';
import { audioEngine } from '../lib/audioEngine';
import { tCopy } from '../lib/i18n';
import { getSurfaceClass } from '../lib/materials';
import { InteractiveText } from './InteractiveText';

interface GlobalWordDrawerProps {
  open: boolean;
  card: AtomicCard | null;
  clickedForm: string;
  lemma: string;
  isSaved: boolean;
  locale: Locale;
  material: MaterialMode;
  customLists: CustomWordList[];
  onClose: () => void;
  onSaveToDeck: (card: AtomicCard) => void;
  onAddToList: (listId: string, card: AtomicCard) => void;
  onMobileDragProgress?: (progress01: number) => void;
}

const SPRING_SHEET = { type: 'spring' as const, stiffness: 360, damping: 30, mass: 0.9 };

export const GlobalWordDrawer: React.FC<GlobalWordDrawerProps> = ({
  open,
  card,
  clickedForm,
  lemma,
  isSaved,
  locale,
  material,
  customLists,
  onClose,
  onSaveToDeck,
  onAddToList,
  onMobileDragProgress,
}) => {
  const copy = tCopy(locale);
  const [selectedListId, setSelectedListId] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // MotionValue for zero-re-render mobile sheet drag -> background canvas scale (1.0 -> 0.975)
  const dragY = useMotionValue(0);
  const progress = useTransform(dragY, [0, 360], [1, 0]);

  useEffect(() => {
    const unsub = progress.on('change', (v) => {
      onMobileDragProgress?.(Math.max(0, Math.min(1, v)));
    });
    return () => unsub();
  }, [progress, onMobileDragProgress]);

  useEffect(() => {
    if (open) {
      dragY.set(0);
      onMobileDragProgress?.(1);
    } else {
      onMobileDragProgress?.(0);
    }
  }, [open, dragY, onMobileDragProgress]);

  useEffect(() => {
    if (open && card) {
      audioEngine.speakWord(card.headword, { audioPath: card.audioPath });
    }
  }, [open, card]);

  useEffect(() => {
    setAddedFeedback(false);
    if (customLists.length > 0 && !selectedListId) {
      setSelectedListId(customLists[0].id);
    }
  }, [card, customLists, selectedListId]);

  const panelSurface = getSurfaceClass(material);

  return (
    <AnimatePresence>
      {open && card && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={copy.drawer.wordLookup}
        >
          {/* Scrim backdrop */}
          <motion.button
            type="button"
            aria-label={copy.controls.close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              audioEngine.playTaptic('collapse');
              onClose();
            }}
            className="fixed inset-0 bg-black/35 border-0 cursor-default"
          />

          {/* Mobile Drag Sheet / Desktop Side Drawer */}
          <motion.div
            initial={{ y: '100%', x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: '100%', x: 0 }}
            transition={SPRING_SHEET}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.5 }}
            style={{ y: dragY }}
            onDragEnd={(_e, info) => {
              const dismissThreshold = typeof window !== 'undefined' ? window.innerHeight * 0.35 : 260;
              if (info.velocity.y > 500 || info.offset.y > dismissThreshold) {
                audioEngine.playTaptic('collapse');
                onClose();
              }
            }}
            className={`relative z-10 w-full max-h-[86dvh] md:max-h-full md:w-[440px] md:m-3 flex flex-col overflow-hidden rounded-t-[28px] md:rounded-[28px] ${panelSurface}`}
          >
            {/* Mobile drag handle */}
            <div className="flex justify-center pt-3 pb-1 md:hidden">
              <div className="h-1 w-10 rounded-full bg-[var(--slovo-border-strong)]" />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-6 pt-4 pb-4 border-b border-[var(--slovo-border)]">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[var(--slovo-ink-muted)]">
                  <span>{copy.drawer.wordLookup}</span>
                  {clickedForm && clickedForm.toLowerCase() !== lemma.toLowerCase() && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {clickedForm} → {lemma}
                      </span>
                    </>
                  )}
                </div>
                <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
                  <h2 className="font-display text-2xl font-semibold text-[var(--slovo-ink)]">
                    {card.headword}
                  </h2>
                  <span className="font-mono-tabular text-xs text-[var(--slovo-ink-muted)]">
                    {card.ipa}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-[var(--slovo-ink-muted)]">
                  <span>{card.pos}</span>
                  <span aria-hidden="true">·</span>
                  <span>{card.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{card.subdomain}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('wordTap');
                    audioEngine.speakWord(card.headword, { audioPath: card.audioPath });
                  }}
                  aria-label={copy.controls.playAudio}
                  className="h-10 w-10 flex items-center justify-center rounded-[12px] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)] hover:opacity-90 active:scale-[0.972] transition"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('collapse');
                    onClose();
                  }}
                  aria-label={copy.controls.close}
                  className="h-10 w-10 flex items-center justify-center rounded-[12px] border border-[var(--slovo-border)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] active:scale-[0.972] transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Bilingual Meanings */}
              <div className="space-y-2">
                <p className="text-base font-medium text-[var(--slovo-ink)]">
                  {locale === 'zh-CN' ? card.meaningZh : card.meaningRu}
                </p>
                <p className="text-sm text-[var(--slovo-ink-muted)]">
                  {locale === 'zh-CN' ? card.meaningRu : card.meaningZh}
                </p>
              </div>

              {/* Zero-Prep / Fixed-Prep Guardrail if applicable */}
              {(card.zeroPrepFlag || card.fixedPrepRule) && (
                <div className="rounded-[16px] bg-[var(--slovo-warn-soft)] px-4 py-3 text-xs text-[var(--slovo-ink)]">
                  <span className="font-semibold text-[var(--slovo-warn)]">
                    {card.zeroPrepFlag
                      ? locale === 'zh-CN'
                        ? '零介词动词'
                        : 'Без предлога'
                      : locale === 'zh-CN'
                        ? '固定介词搭配'
                        : 'Фикс. предлог'}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{card.fixedPrepRule || `${card.headword} + [object]`}</span>
                </div>
              )}

              {/* Register Ladder */}
              <div>
                <div className="text-xs font-medium text-[var(--slovo-ink-muted)] mb-2">
                  {copy.learn.registerLadder}
                </div>
                <div className="grid grid-cols-1 gap-1.5 rounded-[16px] bg-[var(--slovo-bg-subtle)] p-3 border border-[var(--slovo-border)]">
                  {(['B1', 'B2', 'C1', 'C2'] as const).map((lvl) => (
                    <div key={lvl} className="flex items-baseline gap-3 text-xs">
                      <span className="font-mono-tabular font-semibold text-[var(--slovo-emerald)] w-6 shrink-0">
                        {lvl}
                      </span>
                      <span className="text-[var(--slovo-ink)]">
                        <InteractiveText text={card.registerVariants[lvl]} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Collocations */}
              {card.collocations.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-[var(--slovo-ink-muted)] mb-2">
                    {copy.learn.collocations}
                  </div>
                  <div className="space-y-1.5">
                    {card.collocations.map((col, i) => (
                      <div key={i} className="flex items-baseline justify-between gap-3 text-xs py-1 border-b border-[var(--slovo-border)] last:border-b-0">
                        <span className="font-medium text-[var(--slovo-ink)]">
                          <InteractiveText text={col.phrase} />
                        </span>
                        <span className="text-[var(--slovo-ink-muted)] text-right">
                          {locale === 'zh-CN' ? col.zh : col.ru}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Context Examples */}
              {card.examples.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-[var(--slovo-ink-muted)] mb-2">
                    {copy.learn.examples}
                  </div>
                  <div className="space-y-3">
                    {card.examples.map((ex, i) => (
                      <div key={i} className="rounded-[16px] bg-[var(--slovo-bg-subtle)] p-3.5 border border-[var(--slovo-border)] space-y-1.5">
                        <p className="text-sm text-[var(--slovo-ink)] leading-relaxed">
                          <InteractiveText text={ex.en} />
                        </p>
                        <p className="text-xs text-[var(--slovo-ink-muted)]">
                          {locale === 'zh-CN' ? ex.zh : ex.ru}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-[var(--slovo-border)] space-y-2.5">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('success');
                    onSaveToDeck(card);
                  }}
                  className="flex-1 h-11 flex items-center justify-center gap-2 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-sm font-medium hover:bg-[var(--slovo-emerald-hover)] active:scale-[0.972] transition whitespace-nowrap"
                >
                  {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
                  <span>{isSaved ? copy.drawer.savedInDeck : copy.drawer.saveToDeck}</span>
                </button>
              </div>

              {customLists.length > 0 && (
                <div className="flex items-center gap-2">
                  <select
                    value={selectedListId}
                    onChange={(e) => setSelectedListId(e.target.value)}
                    aria-label={copy.drawer.addToList}
                    className="flex-1 h-10 rounded-[12px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] px-3 text-xs text-[var(--slovo-ink)]"
                  >
                    {customLists.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedListId) return;
                      audioEngine.playTaptic('success');
                      onAddToList(selectedListId, card);
                      setAddedFeedback(true);
                    }}
                    className="h-10 px-3.5 flex items-center gap-1.5 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] active:scale-[0.972] transition whitespace-nowrap"
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    <span>{addedFeedback ? '✓' : copy.drawer.addToList}</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
