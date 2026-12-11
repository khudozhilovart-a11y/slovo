import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Keyboard,
  Lightbulb,
  RotateCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type {
  AtomicCard,
  CardProgress,
  CefrLevel,
  FsrsRating,
  Locale,
  MaterialMode,
} from '../types/slovo';
import { resolveCardLexicalTheory } from '../data/theoryCompendium';
import { audioEngine, type VoicePlaybackState } from '../lib/audioEngine';
import { formatIntervalLabel, isIdunMasteryEarned, scheduleFsrs5 } from '../lib/fsrs';
import { tCopy } from '../lib/i18n';
import { IdunSeedMark } from './IdunSeedMark';
import { InteractiveText } from './InteractiveText';
import { LiquidGlassSurface } from './LiquidGlassSurface';
import { StudioAudioButton } from './StudioAudioButton';

interface AtomicCardViewProps {
  card: AtomicCard;
  progress: CardProgress;
  flipped: boolean;
  activeRegister: CefrLevel;
  locale: Locale;
  material: MaterialMode;
  queuePosition?: number;
  queueTotal?: number;
  onPrevCard?: () => void;
  onNextCard?: () => void;
  onShuffleCard?: () => void;
  onToggleFlip: () => void;
  onSelectRegister: (lvl: CefrLevel) => void;
  onRateFsrs: (rating: FsrsRating) => void;
  onOpenAddList?: () => void;
}

const SPRING_FLIP = { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.85 };

export const AtomicCardView: React.FC<AtomicCardViewProps> = ({
  card,
  progress,
  flipped,
  activeRegister,
  locale,
  material,
  queuePosition,
  queueTotal,
  onPrevCard,
  onNextCard,
  onShuffleCard,
  onToggleFlip,
  onSelectRegister,
  onRateFsrs,
  onOpenAddList,
}) => {
  const copy = tCopy(locale);
  const [showHint, setShowHint] = useState(false);
  const [showTheory, setShowTheory] = useState(true);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showQuickCheck, setShowQuickCheck] = useState(false);
  const [quickInput, setQuickInput] = useState('');
  const [quickChecked, setQuickChecked] = useState<null | boolean>(null);
  const [voiceState, setVoiceState] = useState<VoicePlaybackState>(audioEngine.getState());

  useEffect(() => {
    setShowHint(false);
    setShowQuickCheck(false);
    setQuickInput('');
    setQuickChecked(null);
  }, [card.id]);

  useEffect(() => {
    return audioEngine.subscribe(setVoiceState);
  }, []);

  const recallPromptEn = (() => {
    const firstEx = card.examples[0]?.en;
    if (!firstEx) return '';
    const escaped = card.headword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'ig');
    return regex.test(firstEx) ? firstEx.replace(regex, '______') : '';
  })();

  const handleQuickRecallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok =
      quickInput.trim().toLowerCase().replace(/\s+/g, ' ') ===
      card.headword.trim().toLowerCase().replace(/\s+/g, ' ');
    setQuickChecked(ok);
    audioEngine.playTaptic(ok ? 'success' : 'collapse');
  };

  const idunEarned = isIdunMasteryEarned({
    challengeStage: progress.challengeStage,
    gateLapses: progress.gateLapses,
    stabilityDays: progress.stability,
  });

  const theory = resolveCardLexicalTheory(card, locale);

  const ratingButtons: Array<{ rating: FsrsRating; label: string; tone: string }> = [
    {
      rating: 1,
      label: copy.learn.fsrsAgain,
      tone: 'text-[var(--slovo-danger)] border-[var(--slovo-danger)]/35 hover:bg-[var(--slovo-danger-soft)]',
    },
    {
      rating: 2,
      label: copy.learn.fsrsHard,
      tone: 'text-[var(--slovo-warn)] border-[var(--slovo-warn)]/35 hover:bg-[var(--slovo-warn-soft)]',
    },
    {
      rating: 3,
      label: copy.learn.fsrsGood,
      tone: 'text-[var(--slovo-primary)] border-[var(--slovo-primary)]/40 hover:bg-[var(--slovo-primary-soft)]',
    },
    {
      rating: 4,
      label: copy.learn.fsrsEasy,
      tone: 'bg-[var(--slovo-primary)] text-[#FAF7F2] border-[var(--slovo-primary)] hover:bg-[var(--slovo-primary-hover)]',
    },
  ];

  const firstCollocation = card.collocations[0];
  const progressPct =
    queuePosition && queueTotal ? Math.round((queuePosition / Math.max(1, queueTotal)) * 100) : 0;

  return (
    <div className="w-full space-y-3" style={{ perspective: '1400px' }}>
      {/* Study Deck Queue Bar (Card Position + Prev/Next/Shuffle) */}
      {queuePosition !== undefined && queueTotal !== undefined && queueTotal > 0 && (
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <span className="font-mono-tabular text-xs font-medium text-[var(--slovo-ink-muted)] whitespace-nowrap">
              {locale === 'zh-CN'
                ? `学习卡片 ${queuePosition} / ${queueTotal}`
                : `Карточка ${queuePosition} / ${queueTotal}`}
            </span>
            <div className="hidden sm:block flex-1 max-w-[200px] h-1.5 rounded-full bg-[var(--slovo-bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--slovo-primary)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onPrevCard && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTaptic('switch');
                  onPrevCard();
                }}
                aria-label={locale === 'zh-CN' ? '上一张词卡' : 'Предыдущая карточка'}
                className="h-9 w-9 rounded-[11px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center justify-center transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {onShuffleCard && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTaptic('switch');
                  onShuffleCard();
                }}
                aria-label={locale === 'zh-CN' ? '随机抽取词卡' : 'Случайная карточка'}
                className="h-9 px-3 rounded-[11px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-xs font-medium text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center gap-1.5 transition whitespace-nowrap"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {locale === 'zh-CN' ? '随机抽卡' : 'Случайно'}
                </span>
              </button>
            )}
            {onNextCard && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTaptic('switch');
                  onNextCard();
                }}
                aria-label={locale === 'zh-CN' ? '下一张词卡' : 'Следующая карточка'}
                className="h-9 w-9 rounded-[11px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center justify-center transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowShortcuts((v) => !v)}
              aria-label={locale === 'zh-CN' ? '快捷键说明' : 'Горячие клавиши'}
              className={`hidden md:flex h-9 w-9 rounded-[11px] border items-center justify-center transition ${
                showShortcuts
                  ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)]'
                  : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
              }`}
            >
              <Keyboard className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {showShortcuts && (
        <div className="rounded-[13px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--slovo-ink-muted)]">
          <span>
            <strong className="font-mono-tabular text-[var(--slovo-ink)]">Space</strong>{' '}
            {locale === 'zh-CN' ? '翻转词卡' : 'Перевернуть'}
          </span>
          <span>
            <strong className="font-mono-tabular text-[var(--slovo-ink)]">A</strong>{' '}
            {locale === 'zh-CN' ? '演播室发音' : 'Студийный голос'}
          </span>
          <span>
            <strong className="font-mono-tabular text-[var(--slovo-ink)]">R</strong>{' '}
            {locale === 'zh-CN' ? '切换 B1–C2 语域' : 'Регистр B1–C2'}
          </span>
          <span>
            <strong className="font-mono-tabular text-[var(--slovo-ink)]">← / →</strong>{' '}
            {locale === 'zh-CN' ? '切卡' : 'Навигация'}
          </span>
          <span>
            <strong className="font-mono-tabular text-[var(--slovo-ink)]">1–4</strong>{' '}
            {locale === 'zh-CN' ? 'FSRS-5 记忆评分' : 'Оценка FSRS-5'}
          </span>
        </div>
      )}

      {/* Tactile 3D Flip Study Card */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${card.id}-${flipped ? 'back' : 'front'}`}
          initial={{ opacity: 0.72, rotateY: flipped ? -14 : 14, scale: 0.985 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
          exit={{ opacity: 0.72, rotateY: flipped ? 14 : -14, scale: 0.985 }}
          transition={SPRING_FLIP}
          style={{ transformStyle: 'preserve-3d' }}
          className="w-full"
        >
          <LiquidGlassSurface
            material={material}
            radius="card"
            idunEarned={idunEarned}
            className="p-6 md:p-8"
          >
            {/* Top Metadata Line + 6-Stage Mastery Dots (Zero-Pill Discipline) */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2 text-xs text-[var(--slovo-ink-muted)] flex-wrap">
                <span className="font-semibold text-[var(--slovo-primary)]">
                  {copy.domains[card.domain].label}
                </span>
                <span aria-hidden="true">·</span>
                <span>{card.subdomain}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular font-semibold text-[var(--slovo-ink)]">
                  {card.level}
                </span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span
                  className="inline-flex items-center gap-1"
                  title={
                    locale === 'zh-CN'
                      ? `六阶掌握度 ${progress.challengeStage}/6`
                      : `Этап освоения ${progress.challengeStage}/6`
                  }
                >
                  {[1, 2, 3, 4, 5, 6].map((st) => (
                    <span
                      key={st}
                      aria-hidden="true"
                      className={`h-1.5 w-3 rounded-full transition-colors ${
                        st <= progress.challengeStage
                          ? 'bg-[var(--slovo-amber)]'
                          : 'bg-[var(--slovo-border-strong)]'
                      }`}
                    />
                  ))}
                  <span className="font-mono-tabular ml-1">
                    {progress.challengeStage}/6
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {idunEarned && (
                  <span
                    className="flex items-center gap-1.5 text-xs text-[var(--slovo-amber)] font-medium"
                    title={copy.learn.idunBloomNote}
                  >
                    <IdunSeedMark size={16} />
                    <span className="hidden sm:inline">{copy.learn.idunBloomNote}</span>
                  </span>
                )}
                {onOpenAddList && (
                  <button
                    type="button"
                    onClick={onOpenAddList}
                    aria-label={copy.learn.addCurrentWord}
                    className="h-9 px-3 flex items-center gap-1.5 rounded-[12px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] transition whitespace-nowrap"
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    <span>{copy.drawer.addToList}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Headword + IPA + Studio Neural Voice Button */}
            <div className="mt-5 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-3xl md:text-4xl font-semibold text-[var(--slovo-ink)] tracking-tight">
                  <InteractiveText text={card.headword} />
                </h2>
                <div className="mt-1.5 flex items-center gap-3 text-sm text-[var(--slovo-ink-muted)] flex-wrap">
                  <span className="font-mono-tabular">{card.ipa}</span>
                  <span aria-hidden="true">·</span>
                  <span>{card.pos}</span>
                  {flipped && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-xs font-medium text-[var(--slovo-primary)]">
                        {locale === 'zh-CN' ? '背面精解' : 'Разбор карточки'}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <StudioAudioButton
                text={card.headword}
                mode="word"
                audioPath={card.audioPath}
                locale={locale}
                size="md"
                variant="soft"
              />
            </div>

            {voiceState.source === 'offline-uncached' && (
              <div className="mt-3 rounded-[11px] bg-[var(--slovo-warn-soft)] border border-[var(--slovo-warn)]/25 px-3.5 py-2 text-xs text-[var(--slovo-ink)]">
                {locale === 'zh-CN'
                  ? '当前离线且该词条尚未缓存演播音（已禁用机械人声）。联网后将自动预下载高质量演播室发音。'
                  : 'Офлайн-режим: этот клип ещё не кэширован (роботизированный голос отключён). При подключении к сети студийный голос загрузится автоматически.'}
              </div>
            )}

            {/* FRONT FACE */}
            {!flipped ? (
              <div className="mt-6 space-y-5">
                {/* Register Escalation Ladder (B1 -> C2) */}
                <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-medium text-[var(--slovo-ink-muted)]">
                      {copy.learn.registerLadder}
                    </span>
                    <div
                      className="flex items-center gap-1"
                      role="tablist"
                      aria-label={copy.learn.registerLadder}
                    >
                      {(['B1', 'B2', 'C1', 'C2'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          role="tab"
                          aria-selected={activeRegister === lvl}
                          onClick={() => {
                            audioEngine.playTaptic('switch');
                            onSelectRegister(lvl);
                          }}
                          className={`h-7 px-2.5 rounded-[8px] font-mono-tabular text-xs font-medium transition whitespace-nowrap ${
                            activeRegister === lvl
                              ? 'bg-[var(--slovo-primary)] text-[#FAF7F2]'
                              : 'text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-[var(--slovo-ink)] leading-relaxed">
                    <InteractiveText text={card.registerVariants[activeRegister]} />
                  </p>
                </div>

                {/* Progressive Study Clue before Flip */}
                {showHint && (
                  <div className="rounded-[15px] bg-[var(--slovo-amber-soft)]/70 border border-[var(--slovo-amber)]/25 p-4 space-y-2 text-xs">
                    <div className="font-semibold text-[var(--slovo-warn)]">
                      {locale === 'zh-CN' ? '记忆线索（词源与高频搭配）' : 'Подсказка (этимология и коллокация)'}
                    </div>
                    <p className="text-[var(--slovo-ink)] leading-relaxed">{theory.etymology}</p>
                    {firstCollocation && (
                      <div className="pt-1 text-[var(--slovo-ink-muted)]">
                        {locale === 'zh-CN' ? '高频搭配：' : 'Коллокация: '}
                        <span className="font-medium text-[var(--slovo-ink)]">
                          <InteractiveText text={firstCollocation.phrase} />
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Active Recall Context Micro-Check (Inline Interactive Exercise) */}
                {showQuickCheck && recallPromptEn && (
                  <form
                    onSubmit={handleQuickRecallSubmit}
                    data-testid="card-quick-recall"
                    className="rounded-[15px] bg-[var(--slovo-primary-soft)]/60 border border-[var(--slovo-primary)]/25 p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold text-[var(--slovo-primary)]">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {locale === 'zh-CN' ? '语境主动回忆自测' : 'Быстрый тест в контексте'}
                        </span>
                      </span>
                      <span className="text-[11px] font-normal text-[var(--slovo-ink-muted)]">
                        {locale === 'zh-CN' ? card.meaningZh : card.meaningRu}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--slovo-ink)] leading-relaxed">
                      {recallPromptEn}
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={quickInput}
                        onChange={(e) => {
                          setQuickInput(e.target.value);
                          setQuickChecked(null);
                        }}
                        placeholder={
                          locale === 'zh-CN' ? '拼写该目标词条…' : 'Введите целевое слово…'
                        }
                        className="flex-1 h-9 px-3 rounded-[10px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-surface-solid)] text-xs text-[var(--slovo-ink)] focus:outline-none focus:border-[var(--slovo-primary)]"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 rounded-[10px] bg-[var(--slovo-primary)] text-[#FAF7F2] text-xs font-medium whitespace-nowrap"
                      >
                        {locale === 'zh-CN' ? '核对' : 'Проверить'}
                      </button>
                    </div>
                    {quickChecked !== null && (
                      <div
                        className={`flex items-center gap-1.5 font-medium ${
                          quickChecked ? 'text-[var(--slovo-success)]' : 'text-[var(--slovo-danger)]'
                        }`}
                      >
                        {quickChecked && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                        <span>
                          {quickChecked
                            ? locale === 'zh-CN'
                              ? '拼写完全准确！可翻转查看多语境精解与 FSRS 评分。'
                              : 'Точное совпадение! Переверните карточку для разбора.'
                            : locale === 'zh-CN'
                              ? `标准词形：${card.headword}`
                              : `Эталон: ${card.headword}`}
                        </span>
                      </div>
                    )}
                  </form>
                )}

                <div className="pt-4 border-t border-[var(--slovo-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playTaptic('wordTap');
                        setShowHint((v) => !v);
                      }}
                      className="h-10 px-3.5 rounded-[11px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] flex items-center gap-1.5 transition whitespace-nowrap"
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-[var(--slovo-amber)]" />
                      <span>
                        {showHint
                          ? locale === 'zh-CN'
                            ? '隐藏线索'
                            : 'Скрыть подсказку'
                          : locale === 'zh-CN'
                            ? '词源线索'
                            : 'Подсказка'}
                      </span>
                    </button>
                    {recallPromptEn && (
                      <button
                        type="button"
                        data-testid="card-quick-recall-toggle"
                        onClick={() => {
                          audioEngine.playTaptic('wordTap');
                          setShowQuickCheck((v) => !v);
                        }}
                        className={`h-10 px-3.5 rounded-[11px] border text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                          showQuickCheck
                            ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)]'
                            : 'border-[var(--slovo-border-strong)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)]'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {locale === 'zh-CN' ? '语境默写自测' : 'Быстрый тест'}
                        </span>
                      </button>
                    )}
                    <span className="hidden xl:inline text-xs text-[var(--slovo-ink-faint)]">
                      {copy.learn.flipHint}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="study-card-flip-btn"
                    onClick={() => {
                      audioEngine.playTaptic('switch');
                      onToggleFlip();
                    }}
                    className="h-11 px-5 flex items-center justify-center gap-2 rounded-[12px] bg-[var(--slovo-primary)] text-[#FAF7F2] text-sm font-medium hover:bg-[var(--slovo-primary-hover)] active:scale-[0.972] transition whitespace-nowrap"
                  >
                    <RotateCw className="h-4 w-4" />
                    <span>{copy.learn.flipCard}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* BACK FACE — Full Bilingual Definition + Lexical Theory + Examples + FSRS-5 */
              <div className="mt-6 pt-5 border-t border-[var(--slovo-border)] space-y-5">
                {/* Primary + Secondary Bilingual Meanings */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-lg font-semibold text-[var(--slovo-ink)] leading-snug">
                      {locale === 'zh-CN' ? card.meaningZh : card.meaningRu}
                    </p>
                    <p className="text-sm text-[var(--slovo-ink-muted)]">
                      {locale === 'zh-CN' ? card.meaningRu : card.meaningZh}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTaptic('switch');
                      onToggleFlip();
                    }}
                    className="h-9 px-3 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>{locale === 'zh-CN' ? '翻回正面' : 'К слову'}</span>
                  </button>
                </div>

                {/* Guardrail Notice (Zero-Prep / Fixed-Prep) */}
                {(card.zeroPrepFlag || card.fixedPrepRule) && (
                  <div className="rounded-[13px] bg-[var(--slovo-warn-soft)] border border-[var(--slovo-warn)]/25 px-4 py-2.5 text-xs text-[var(--slovo-ink)]">
                    <span className="font-semibold text-[var(--slovo-warn)]">
                      {card.zeroPrepFlag
                        ? locale === 'zh-CN'
                          ? '零介词动词红线'
                          : 'Глагол без предлога'
                        : locale === 'zh-CN'
                          ? '固定介词搭配'
                          : 'Фиксированный предлог'}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{card.fixedPrepRule || `${card.headword} + [object]`}</span>
                  </div>
                )}

                {/* Inline Lexical Theory & Synonym Contrast Block */}
                <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--slovo-primary)]">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>
                        {locale === 'zh-CN'
                          ? '词源精讲、近义辨析与六级考法'
                          : 'Этимология, нюансы синонимов и стратегия CET-6'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTheory((v) => !v)}
                      className="text-[11px] font-medium text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] whitespace-nowrap"
                    >
                      {showTheory
                        ? locale === 'zh-CN'
                          ? '收起'
                          : 'Скрыть'
                        : locale === 'zh-CN'
                          ? '展开'
                          : 'Показать'}
                    </button>
                  </div>

                  {showTheory && (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="rounded-[12px] bg-[var(--slovo-bg-elevated)] border border-[var(--slovo-border)] p-3 space-y-1">
                          <div className="font-semibold text-[var(--slovo-ink)]">
                            {locale === 'zh-CN' ? '词根形态与记忆锚点' : 'Этимология и морфемика'}
                          </div>
                          <p className="text-[var(--slovo-ink-muted)] leading-relaxed">
                            {theory.etymology}
                          </p>
                        </div>
                        <div className="rounded-[12px] bg-[var(--slovo-bg-elevated)] border border-[var(--slovo-border)] p-3 space-y-1">
                          <div className="font-semibold text-[var(--slovo-ink)]">
                            {locale === 'zh-CN' ? 'CET-6 实战用法' : 'Применение на экзамене CET-6'}
                          </div>
                          <p className="text-[var(--slovo-ink-muted)] leading-relaxed">
                            {theory.examUsage}
                          </p>
                        </div>
                      </div>

                      {theory.synonymContrast.length > 0 && (
                        <div className="rounded-[12px] bg-[var(--slovo-bg-elevated)] border border-[var(--slovo-border)] p-3 space-y-1.5">
                          <div className="font-semibold text-[var(--slovo-ink)]">
                            {locale === 'zh-CN' ? '精准近义对比' : 'Точное сравнение синонимов'}
                          </div>
                          <div className="space-y-1.5">
                            {theory.synonymContrast.map((syn, idx) => (
                              <div key={idx} className="leading-relaxed text-[var(--slovo-ink-muted)]">
                                <span className="font-semibold text-[var(--slovo-primary)]">
                                  <InteractiveText text={syn.term} />
                                </span>
                                <span className="mx-1.5" aria-hidden="true">—</span>
                                <span>{syn.nuance}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Multi-Context Academic & CET-6 Examples with Studio Audio */}
                {card.examples.length > 0 && (
                  <div className="space-y-2.5" data-testid="card-examples-list">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--slovo-ink)]">
                        {copy.learn.examples}{' '}
                        <span className="font-mono-tabular text-[var(--slovo-primary)]">
                          ({card.examples.length})
                        </span>
                      </span>
                      <span className="text-[11px] text-[var(--slovo-ink-muted)]">
                        {locale === 'zh-CN'
                          ? '点击任意英文词即查 · 点击喇叭听演播室整句'
                          : 'Клик по слову — словарь · Динамик — студийная озвучка'}
                      </span>
                    </div>
                    {card.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--slovo-ink-muted)]">
                          <span className="font-medium text-[var(--slovo-primary)]">
                            0{i + 1} · {ex.contextTag}
                          </span>
                          <StudioAudioButton
                            text={ex.en}
                            mode="passage"
                            locale={locale}
                            size="xs"
                            variant="ghost"
                          />
                        </div>
                        <p className="text-sm leading-relaxed text-[var(--slovo-ink)]">
                          <InteractiveText text={ex.en} highlightPhrases={[card.headword]} />
                        </p>
                        <p className="text-xs text-[var(--slovo-ink-muted)] leading-relaxed">
                          {locale === 'zh-CN' ? ex.zh : ex.ru}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Collocations & L1 Traps Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {card.collocations.length > 0 && (
                    <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-2">
                      <div className="text-xs font-medium text-[var(--slovo-ink-muted)]">
                        {copy.learn.collocations}
                      </div>
                      {card.collocations.map((col, idx) => (
                        <div key={idx} className="text-xs space-y-0.5">
                          <div className="font-medium text-[var(--slovo-ink)]">
                            <InteractiveText text={col.phrase} />
                          </div>
                          <div className="text-[var(--slovo-ink-muted)]">
                            {locale === 'zh-CN' ? col.zh : col.ru}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {card.l1Trap && card.l1Trap.length > 0 && (
                    <div className="rounded-[16px] bg-[var(--slovo-danger-soft)] border border-[var(--slovo-danger)]/20 p-4 space-y-2">
                      <div className="text-xs font-medium text-[var(--slovo-danger)]">
                        {copy.learn.l1Traps}
                      </div>
                      {card.l1Trap.map((trap, idx) => (
                        <div key={idx} className="text-xs space-y-1">
                          <div className="line-through text-[var(--slovo-danger)]">
                            {trap.wrongForm}
                          </div>
                          <div className="font-medium text-[var(--slovo-primary)]">
                            <InteractiveText text={trap.correctForm} />
                          </div>
                          <div className="text-[var(--slovo-ink-muted)]">
                            {locale === 'zh-CN' ? trap.explanationZh : trap.explanationRu}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* FSRS-5 Scheduling Buttons */}
                <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ratingButtons.map(({ rating, label, tone }) => {
                    const preview = scheduleFsrs5(progress, rating);
                    const interval = formatIntervalLabel(
                      rating === 1 ? 0.01 : preview.stability,
                      locale
                    );
                    return (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => {
                          audioEngine.playTaptic(rating === 1 ? 'collapse' : 'success');
                          onRateFsrs(rating);
                        }}
                        className={`h-12 px-3 rounded-[12px] border flex flex-col items-center justify-center active:scale-[0.972] transition ${tone}`}
                      >
                        <span className="text-xs font-semibold whitespace-nowrap">
                          {rating}. {label}
                        </span>
                        <span className="font-mono-tabular text-[11px] opacity-80">{interval}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </LiquidGlassSurface>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
