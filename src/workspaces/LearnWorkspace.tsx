import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Flame, Plus, Search, Sparkles } from 'lucide-react';
import type {
  AtomicCard,
  CardProgress,
  CefrLevel,
  Cet6ExamAttempt,
  CustomWordList,
  DrillProgressRecord,
  FsrsRating,
  Locale,
  MajorDomain,
  MaterialMode,
  StudyActivityDay,
  StudyQueueFilter,
} from '../types/slovo';
import { DOMAIN_THEORY } from '../data/theoryCompendium';
import { audioEngine } from '../lib/audioEngine';
import { createInitialProgress } from '../lib/fsrs';
import { tCopy } from '../lib/i18n';
import {
  buildSmartStudyQueue,
  computeDailyStudyMetrics,
  computeDomainMasteryBars,
} from '../lib/studyQueue';
import { AtomicCardView } from '../components/AtomicCardView';
import { IdunSeedMark } from '../components/IdunSeedMark';
import { InlineTheoryPanel } from '../components/InlineTheoryPanel';
import { InteractiveText } from '../components/InteractiveText';
import { LiquidGlassSurface } from '../components/LiquidGlassSurface';
import { SixStageGate } from '../components/SixStageGate';

interface LearnWorkspaceProps {
  locale: Locale;
  material: MaterialMode;
  activeDomain: MajorDomain;
  onSelectDomain: (d: MajorDomain) => void;
  allCards: AtomicCard[];
  progressMap: Record<string, CardProgress>;
  customLists: CustomWordList[];
  studyDays: StudyActivityDay[];
  cet6Attempts: Cet6ExamAttempt[];
  drillProgressMap: Record<string, DrillProgressRecord>;
  activeCardIndex: number;
  flipped: boolean;
  activeRegister: CefrLevel;
  onSelectCardIndex: (idx: number) => void;
  onToggleFlip: () => void;
  onSelectRegister: (lvl: CefrLevel) => void;
  onRateFsrs: (card: AtomicCard, rating: FsrsRating) => void;
  onStageResult: (
    card: AtomicCard,
    stage: 1 | 2 | 3 | 4 | 5 | 6,
    passed: boolean,
    userAnswer?: string
  ) => void;
  onCreateList: (name: string, domain: MajorDomain | 'mixed') => void;
  onAddCardToList: (listId: string, card: AtomicCard) => void;
}

const DOMAIN_ORDER: MajorDomain[] = ['psychology', 'cet6', 'economics', 'philosophy', 'physics'];
const DOMAIN_SHORT_LABELS: Record<Locale, Record<MajorDomain, string>> = {
  'zh-CN': {
    psychology: '心理学',
    cet6: 'CET-6',
    economics: '经管',
    philosophy: '哲学',
    physics: '数理',
  },
  'ru-RU': {
    psychology: 'Псих.',
    cet6: 'CET-6',
    economics: 'Экон.',
    philosophy: 'Фил.',
    physics: 'Физмат',
  },
};
const SPRING_PILL = { type: 'spring' as const, stiffness: 460, damping: 34, mass: 0.8 };

export const LearnWorkspace: React.FC<LearnWorkspaceProps> = ({
  locale,
  material,
  activeDomain,
  onSelectDomain,
  allCards,
  progressMap,
  customLists,
  studyDays,
  cet6Attempts,
  drillProgressMap,
  activeCardIndex,
  flipped,
  activeRegister,
  onSelectCardIndex,
  onToggleFlip,
  onSelectRegister,
  onRateFsrs,
  onStageResult,
  onCreateList,
  onAddCardToList,
}) => {
  const copy = tCopy(locale);
  const [subMode, setSubMode] = useState<'deck' | 'gate' | 'dashboard' | 'lists'>('deck');
  const [queueFilter, setQueueFilter] = useState<StudyQueueFilter>('all');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<CefrLevel | 'ALL'>('ALL');
  const [newListName, setNewListName] = useState('');
  const [activeListId, setActiveListId] = useState<string>('');

  // Base cards for active domain + search + CEFR level filter
  const filteredDomainCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCards.filter((c) => {
      if (c.domain !== activeDomain) return false;
      if (levelFilter !== 'ALL' && c.level !== levelFilter) return false;
      if (!q) return true;
      return (
        c.headword.toLowerCase().includes(q) ||
        c.meaningZh.toLowerCase().includes(q) ||
        c.meaningRu.toLowerCase().includes(q) ||
        c.subdomain.toLowerCase().includes(q)
      );
    });
  }, [allCards, activeDomain, levelFilter, search]);

  // Smart FSRS-5 prioritized queue over filtered domain cards
  const smartQueue = useMemo(
    () => buildSmartStudyQueue(filteredDomainCards, progressMap, queueFilter),
    [filteredDomainCards, progressMap, queueFilter]
  );

  const queueCards = smartQueue.cards.length > 0 ? smartQueue.cards : filteredDomainCards;
  const safeIdx = queueCards.length > 0 ? ((activeCardIndex % queueCards.length) + queueCards.length) % queueCards.length : 0;
  const currentCard = queueCards[safeIdx] ?? allCards[0];
  const currentProgress = currentCard
    ? progressMap[currentCard.id] ?? createInitialProgress(currentCard.id)
    : createInitialProgress('none');

  const dailyMetrics = useMemo(
    () => computeDailyStudyMetrics(allCards, progressMap, studyDays, 20),
    [allCards, progressMap, studyDays]
  );

  const domainMastery = useMemo(
    () => computeDomainMasteryBars(allCards, progressMap, DOMAIN_ORDER),
    [allCards, progressMap]
  );

  const stats = useMemo(() => {
    const now = Date.now();
    let due = 0;
    let mastered = 0;
    for (const c of allCards) {
      const p = progressMap[c.id];
      if (!p || p.due <= now) due += 1;
      if (p?.mastered) mastered += 1;
    }
    const latestCet6 = cet6Attempts[0]?.scaledScore ?? 548;
    const drillsCompleted = Object.values(drillProgressMap).filter((d) => d.bestAccuracy >= 0.7).length;
    return {
      due,
      mastered,
      streak: dailyMetrics.streakDays,
      latestCet6,
      drillsCompleted,
    };
  }, [allCards, progressMap, dailyMetrics.streakDays, cet6Attempts, drillProgressMap]);

  const selectedCustomList =
    customLists.find((l) => l.id === activeListId) ?? customLists[0] ?? null;

  const ringRadius = 21;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - dailyMetrics.goalPct / 100);

  const queueFilterOptions: Array<{
    key: StudyQueueFilter;
    label: string;
    count: number;
  }> = [
    {
      key: 'due',
      label: locale === 'zh-CN' ? '今日到期' : 'К повтору',
      count: smartQueue.dueCount,
    },
    {
      key: 'new',
      label: locale === 'zh-CN' ? '新词' : 'Новые',
      count: smartQueue.newCount,
    },
    {
      key: 'mistakes',
      label: locale === 'zh-CN' ? '薄弱攻坚' : 'Сложные',
      count: smartQueue.mistakeCount,
    },
    {
      key: 'all',
      label: locale === 'zh-CN' ? '全部词库' : 'Все',
      count: filteredDomainCards.length,
    },
  ];

  const handlePrevCard = () => {
    if (queueCards.length <= 1) return;
    onSelectCardIndex((safeIdx - 1 + queueCards.length) % queueCards.length);
  };

  const handleNextCard = () => {
    if (queueCards.length <= 1) return;
    onSelectCardIndex((safeIdx + 1) % queueCards.length);
  };

  const handleShuffleCard = () => {
    if (queueCards.length <= 1) return;
    let nextIdx = Math.floor(Math.random() * queueCards.length);
    if (nextIdx === safeIdx) nextIdx = (safeIdx + 1) % queueCards.length;
    onSelectCardIndex(nextIdx);
  };

  return (
    <div className="space-y-5">
      {/* Pinned 5-Major Header + Sub-mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-[var(--slovo-ink)]">
            {copy.learn.heading}
          </h1>
          <p className="text-xs text-[var(--slovo-ink-muted)] mt-1">
            {copy.domains[activeDomain].desc}
          </p>
        </div>

        {/* Sub-mode Segmented Switcher */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] self-start overflow-x-auto max-w-full"
          role="tablist"
        >
          {(
            [
              ['deck', copy.learn.deckMode],
              ['gate', copy.learn.stageGateMode],
              ['dashboard', copy.learn.dashboardMode],
              ['lists', copy.learn.customListsMode],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={subMode === key}
              onClick={() => {
                audioEngine.playTaptic('switch');
                setSubMode(key);
              }}
              className={`relative h-9 px-3.5 rounded-[10px] text-xs font-medium transition whitespace-nowrap shrink-0 ${
                subMode === key
                  ? 'text-[#FAF7F2]'
                  : 'text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
              }`}
            >
              {subMode === key && (
                <motion.span
                  layoutId="learn-submode-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-[10px] bg-[var(--slovo-primary)]"
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Elevated Daily Study Progress Strip (Ring + 5-Major Mini Bars + CET-6 Score) */}
      <LiquidGlassSurface
        material={material}
        radius="card"
        data-testid="daily-progress-strip"
        className="px-4 py-3.5 md:px-5 md:py-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left: Daily Goal Ring + Core KPIs */}
          <div className="flex items-center gap-4">
            <div className="relative h-13 w-13 shrink-0 flex items-center justify-center">
              <svg className="h-13 w-13 -rotate-90" viewBox="0 0 52 52" aria-hidden="true">
                <circle
                  cx="26"
                  cy="26"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--slovo-border-strong)"
                  strokeWidth="4"
                />
                <circle
                  cx="26"
                  cy="26"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--slovo-primary)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono-tabular text-[11px] font-semibold text-[var(--slovo-ink)]">
                {dailyMetrics.goalPct}%
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <div>
                <div className="text-[11px] text-[var(--slovo-ink-muted)]">
                  {locale === 'zh-CN' ? '今日复习' : 'Сегодня'}
                </div>
                <div className="font-mono-tabular text-sm font-semibold text-[var(--slovo-ink)]">
                  {dailyMetrics.reviewedToday} / {dailyMetrics.dailyGoal}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--slovo-ink-muted)]">
                  {locale === 'zh-CN' ? '已掌握词条' : 'Освоено'}
                </div>
                <div className="font-mono-tabular text-sm font-semibold text-[var(--slovo-ink)]">
                  {dailyMetrics.totalMastered} / {dailyMetrics.totalCards}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-[var(--slovo-amber)] shrink-0" />
                <div>
                  <div className="text-[11px] text-[var(--slovo-ink-muted)]">
                    {locale === 'zh-CN' ? '连续学习' : 'Серия'}
                  </div>
                  <div className="font-mono-tabular text-sm font-semibold text-[var(--slovo-ink)]">
                    {stats.streak} {locale === 'zh-CN' ? '天' : 'дн.'}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--slovo-ink-muted)]">
                  {locale === 'zh-CN' ? 'CET-6 预估' : 'Прогноз CET-6'}
                </div>
                <div className="font-mono-tabular text-sm font-semibold text-[var(--slovo-primary)]">
                  {stats.latestCet6} / 710
                </div>
              </div>
            </div>
          </div>

          {/* Right: Compact 5-Major Mastery Strip */}
          <div className="grid grid-cols-5 gap-2 md:min-w-[300px]">
            {domainMastery.map((item) => {
              const active = item.domain === activeDomain;
              return (
                <button
                  key={item.domain}
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('switch');
                    onSelectDomain(item.domain);
                    onSelectCardIndex(0);
                  }}
                  className="text-left group space-y-1"
                  title={`${copy.domains[item.domain].label}: ${item.mastered}/${item.total}`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span
                      className={`truncate font-medium ${
                        active
                          ? 'text-[var(--slovo-primary)] font-semibold'
                          : 'text-[var(--slovo-ink-muted)] group-hover:text-[var(--slovo-ink)]'
                      }`}
                    >
                      {DOMAIN_SHORT_LABELS[locale][item.domain]}
                    </span>
                    <span className="font-mono-tabular text-[var(--slovo-ink-faint)]">
                      {item.total}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--slovo-bg-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(8, item.pct)}%`,
                        backgroundColor: active
                          ? 'var(--slovo-primary)'
                          : item.domain === 'cet6'
                            ? 'var(--slovo-amber)'
                            : 'var(--slovo-ink-faint)',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </LiquidGlassSurface>

      {/* 5-Major Domain Bar (Psychology Flagship + CET-6 Priority) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Majors">
        {DOMAIN_ORDER.map((dom) => {
          const isActive = activeDomain === dom;
          const count = allCards.filter((c) => c.domain === dom).length;
          return (
            <button
              key={dom}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                audioEngine.playTaptic('switch');
                onSelectDomain(dom);
                onSelectCardIndex(0);
              }}
              className={`relative h-10 px-4 rounded-[12px] border text-xs font-medium transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-[var(--slovo-primary)] text-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)]'
                  : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
              }`}
            >
              <span>{copy.domains[dom].label}</span>
              <span className="font-mono-tabular text-[11px] opacity-75">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content Area by Sub-Mode */}
      {(subMode === 'deck' || subMode === 'gate') && currentCard && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stage (~65%): 3D Flip Study Card + Collapsible Domain Theory */}
          <div className="lg:col-span-8 space-y-4">
            {subMode === 'deck' ? (
              <AtomicCardView
                card={currentCard}
                progress={currentProgress}
                flipped={flipped}
                activeRegister={activeRegister}
                locale={locale}
                material={material}
                queuePosition={safeIdx + 1}
                queueTotal={queueCards.length}
                onPrevCard={handlePrevCard}
                onNextCard={handleNextCard}
                onShuffleCard={handleShuffleCard}
                onToggleFlip={onToggleFlip}
                onSelectRegister={onSelectRegister}
                onRateFsrs={(r) => onRateFsrs(currentCard, r)}
                onOpenAddList={
                  customLists.length > 0
                    ? () => onAddCardToList(customLists[0].id, currentCard)
                    : () => setSubMode('lists')
                }
              />
            ) : (
              <SixStageGate
                card={currentCard}
                domainPool={filteredDomainCards.length >= 5 ? filteredDomainCards : allCards}
                progress={currentProgress}
                locale={locale}
                material={material}
                onStageResult={(stage, passed, userAns) =>
                  onStageResult(currentCard, stage, passed, userAns)
                }
                onNextCard={handleNextCard}
              />
            )}

            {/* Contextual Domain Scholarly Theory Accordion */}
            <InlineTheoryPanel guide={DOMAIN_THEORY[activeDomain]} locale={locale} />
          </div>

          {/* Right Smart FSRS Study Queue & Search (~35%) */}
          <div className="lg:col-span-4 space-y-4">
            <LiquidGlassSurface material={material} radius="card" className="p-5 space-y-4">
              {/* Smart Queue Filter Tabs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--slovo-ink)] flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--slovo-amber)]" />
                    <span>{locale === 'zh-CN' ? '智能记忆队列' : 'Умная очередь FSRS-5'}</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[var(--slovo-ink-muted)]">
                    {queueCards.length} {locale === 'zh-CN' ? '词' : 'сл.'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Smart Queue Filter">
                  {queueFilterOptions.map((opt) => {
                    const active = queueFilter === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        data-testid={`queue-filter-${opt.key}`}
                        onClick={() => {
                          audioEngine.playTaptic('switch');
                          setQueueFilter(opt.key);
                          onSelectCardIndex(0);
                        }}
                        className={`h-8 px-2.5 rounded-[10px] border text-[11px] font-medium transition flex items-center justify-between gap-1 whitespace-nowrap ${
                          active
                            ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)] font-semibold'
                            : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        <span className="font-mono-tabular opacity-80">{opt.count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--slovo-ink-faint)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    onSelectCardIndex(0);
                  }}
                  placeholder={copy.learn.searchPlaceholder}
                  className="w-full h-10 pl-9 pr-3 rounded-[12px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-xs text-[var(--slovo-ink)]"
                />
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                {(['ALL', 'B1', 'B2', 'C1', 'C2'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setLevelFilter(lvl);
                      onSelectCardIndex(0);
                    }}
                    className={`h-7 px-2.5 rounded-[8px] font-mono-tabular text-[11px] font-medium transition ${
                      levelFilter === lvl
                        ? 'bg-[var(--slovo-primary)] text-[#FAF7F2]'
                        : 'text-[var(--slovo-ink-muted)] hover:bg-[var(--slovo-bg-subtle)]'
                    }`}
                  >
                    {lvl === 'ALL' ? copy.learn.allLevels : lvl}
                  </button>
                ))}
              </div>

              {queueFilter === 'mistakes' && smartQueue.mistakeCount === 0 && (
                <div className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3 text-xs text-[var(--slovo-ink-muted)]">
                  {locale === 'zh-CN'
                    ? '当前学科暂无错题记录，已自动为你展示完整词汇队列。'
                    : 'В этой дисциплине пока нет ошибок — показана вся очередь.'}
                </div>
              )}

              <div className="max-h-[420px] overflow-y-auto space-y-1.5 pr-1 pb-4 slovo-scroll-fade">
                {queueCards.map((c, idx) => {
                  const p = progressMap[c.id];
                  const active = idx === safeIdx;
                  const hasPrecisionTheory = Boolean(c.synonymContrast?.length || c.etymologyZh);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playTaptic('wordTap');
                        onSelectCardIndex(idx);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-[12px] border transition flex items-center justify-between gap-2 ${
                        active
                          ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)]'
                          : 'border-transparent hover:bg-[var(--slovo-bg-subtle)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium text-[var(--slovo-ink)] truncate">
                            {c.headword}
                          </span>
                          {hasPrecisionTheory && (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-[var(--slovo-amber)] shrink-0"
                              title={locale === 'zh-CN' ? '精编词源与近义辨析' : 'Этимология и синонимы'}
                            />
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--slovo-ink-muted)] truncate">
                          {locale === 'zh-CN' ? c.meaningZh : c.meaningRu}
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5 font-mono-tabular text-[11px] text-[var(--slovo-ink-muted)]">
                        {p?.mastered && <IdunSeedMark size={13} />}
                        <span>{c.level}</span>
                        <span className="opacity-65">S{p?.challengeStage ?? 0}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </LiquidGlassSurface>
          </div>
        </div>
      )}

      {/* Study Dashboard & Readiness Analytics */}
      {subMode === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: copy.learn.dueCount, val: String(stats.due) },
              { label: copy.learn.masteredCount, val: `${stats.mastered} / ${allCards.length}` },
              { label: copy.learn.streakDays, val: `${stats.streak}` },
              { label: copy.learn.estimatedScore, val: `${stats.latestCet6} / 710` },
            ].map((kpi) => (
              <LiquidGlassSurface key={kpi.label} material={material} radius="card" className="p-5">
                <div className="text-xs text-[var(--slovo-ink-muted)]">{kpi.label}</div>
                <div className="mt-2 font-mono-tabular text-2xl font-semibold text-[var(--slovo-ink)]">
                  {kpi.val}
                </div>
              </LiquidGlassSurface>
            ))}
          </div>

          {/* 5-Major Mastery Progress (Psychology Flagship + CET-6 Highlighted) */}
          <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
              {copy.learn.bankSizeLabel} · {locale === 'zh-CN' ? '五大学科分布' : '5 дисциплин'}
            </h2>
            <div className="space-y-3.5">
              {domainMastery.map((item) => (
                <div key={item.domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--slovo-ink)]">
                      {copy.domains[item.domain].label}
                      {item.domain === 'psychology' && (
                        <span className="ml-2 text-[var(--slovo-primary)]">
                          · {locale === 'zh-CN' ? '旗舰主攻' : 'Флагман'}
                        </span>
                      )}
                    </span>
                    <span className="font-mono-tabular text-[var(--slovo-ink-muted)]">
                      {item.mastered}/{item.total} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--slovo-bg-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, item.pct)}%`,
                        backgroundColor:
                          item.domain === 'psychology' ? 'var(--slovo-primary)' : 'var(--slovo-amber)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </LiquidGlassSurface>

          <InlineTheoryPanel guide={DOMAIN_THEORY[activeDomain]} locale={locale} defaultOpen />
        </div>
      )}

      {/* Custom Word Lists */}
      {subMode === 'lists' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <LiquidGlassSurface material={material} radius="card" className="lg:col-span-5 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
              {copy.learn.customListsMode}
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder={copy.learn.listNamePlaceholder}
                className="flex-1 h-10 px-3.5 rounded-[12px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-xs text-[var(--slovo-ink)]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newListName.trim()) return;
                  audioEngine.playTaptic('success');
                  onCreateList(newListName.trim(), activeDomain);
                  setNewListName('');
                }}
                className="h-10 px-3.5 rounded-[12px] bg-[var(--slovo-primary)] text-[#FAF7F2] text-xs font-medium flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{copy.learn.createList}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              {customLists.map((lst) => (
                <button
                  key={lst.id}
                  type="button"
                  onClick={() => setActiveListId(lst.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-[12px] border text-xs flex items-center justify-between ${
                    selectedCustomList?.id === lst.id
                      ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)] font-semibold'
                      : 'border-[var(--slovo-border)] text-[var(--slovo-ink)]'
                  }`}
                >
                  <span>{lst.name}</span>
                  <span className="font-mono-tabular">{lst.cardIds.length}</span>
                </button>
              ))}
            </div>
          </LiquidGlassSurface>

          <LiquidGlassSurface material={material} radius="card" className="lg:col-span-7 p-6 space-y-4">
            {selectedCustomList ? (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                    {selectedCustomList.name}
                  </h3>
                  {currentCard && (
                    <button
                      type="button"
                      onClick={() => onAddCardToList(selectedCustomList.id, currentCard)}
                      className="h-9 px-3 rounded-[10px] border border-[var(--slovo-primary)] text-[var(--slovo-primary)] text-xs font-medium"
                    >
                      + {currentCard.headword}
                    </button>
                  )}
                </div>
                {selectedCustomList.cardIds.length === 0 ? (
                  <p className="text-xs text-[var(--slovo-ink-muted)]">{copy.learn.emptyList}</p>
                ) : (
                  <div className="space-y-2">
                    {selectedCustomList.cardIds.map((cid) => {
                      const found = allCards.find((c) => c.id === cid);
                      if (!found) return null;
                      return (
                        <div
                          key={cid}
                          className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3.5 flex items-baseline justify-between gap-4"
                        >
                          <div>
                            <div className="font-medium text-sm text-[var(--slovo-ink)]">
                              <InteractiveText text={found.headword} />
                            </div>
                            <div className="text-xs text-[var(--slovo-ink-muted)]">
                              {locale === 'zh-CN' ? found.meaningZh : found.meaningRu}
                            </div>
                          </div>
                          <span className="font-mono-tabular text-[11px] text-[var(--slovo-ink-faint)]">
                            {found.level}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-[var(--slovo-ink-muted)]">{copy.learn.emptyList}</p>
            )}
          </LiquidGlassSurface>
        </div>
      )}
    </div>
  );
};
