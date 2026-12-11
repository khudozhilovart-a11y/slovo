import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  Archive,
  BookOpen,
  FileCheck2,
  FileCode2,
  GraduationCap,
  Layers,
  Sliders,
  Target,
} from 'lucide-react';
import type {
  AtomicCard,
  CardProgress,
  CefrLevel,
  Cet6DrillCategory,
  Cet6ExamAttempt,
  CustomWordList,
  DeepResearchRecord,
  DrillProgressRecord,
  FsrsRating,
  Locale,
  MajorDomain,
  MistakeItem,
  StudyActivityDay,
  TopWorkspace,
  UserSettings,
} from './types/slovo';
import { audioEngine } from './lib/audioEngine';
import {
  DEFAULT_SETTINGS,
  db,
  hydrateSettings,
  logMistakeItem,
  needsWeeklyBackupReminder,
  recordStudyActivity,
  saveDrillProgress,
} from './lib/db';
import { advanceChallengeStage, createInitialProgress, scheduleFsrs5 } from './lib/fsrs';
import { tCopy } from './lib/i18n';
import { getSurfaceClass, normalizeMaterialMode } from './lib/materials';
import { BUNDLED_CORE_CARDS, loadAllPacks, resolveWordToCard } from './lib/vocabBank';
import { useOnlineStatus } from './hooks/usePWA';
import { GlobalWordDrawer } from './components/GlobalWordDrawer';
import { WordLookupContext } from './components/InteractiveText';
import { LiquidGlassShaderCanvas } from './components/LiquidGlassShaderCanvas';
import { MistakeVaultDrawer } from './components/MistakeVaultDrawer';
import { PromptBuilderDrawer } from './components/PromptBuilderDrawer';
import { StudioAppearanceVoiceDrawer } from './components/StudioAppearanceVoiceDrawer';
import { StudioAudioDock } from './components/StudioAudioDock';
import { LearnWorkspace } from './workspaces/LearnWorkspace';
import { GrammarLabsWorkspace } from './workspaces/GrammarLabsWorkspace';
import { Cet6DrillStudioWorkspace } from './workspaces/Cet6DrillStudioWorkspace';
import { Cet6ExamWorkspace } from './workspaces/Cet6ExamWorkspace';

const SPRING_PILL = { type: 'spring' as const, stiffness: 460, damping: 34, mass: 0.8 };

export default function App() {
  const isOnline = useOnlineStatus();
  const canvasRef = useRef<HTMLDivElement | null>(null);

  // Core Global Settings (default: zh-CN, Warm Daylight Paper, Crystal Glass Shader, Gemini Neural US Kore)
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [workspace, setWorkspace] = useState<TopWorkspace>('learn');
  const [activeDomain, setActiveDomain] = useState<MajorDomain>('psychology');

  // Learn workspace card state
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [activeRegister, setActiveRegister] = useState<CefrLevel>('C1');

  // Cross-workspace deep-link state
  const [grammarInitLab, setGrammarInitLab] = useState<
    'surgery' | 'register' | 'paraphrase' | 'scanner' | 'xray' | undefined
  >(undefined);
  const [cet6InitTab, setCet6InitTab] = useState<
    'overview' | 'exam' | 'predictions' | 'research' | undefined
  >(undefined);
  const [drillInitCategory, setDrillInitCategory] = useState<Cet6DrillCategory | undefined>(
    undefined
  );

  // Persistent Data from Dexie + Chunked Packs (includes 60+ precision C1-C2 cards from frame 1)
  const [bankCards, setBankCards] = useState<AtomicCard[]>(BUNDLED_CORE_CARDS);
  const [customCards, setCustomCards] = useState<AtomicCard[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, CardProgress>>({});
  const [drillProgressMap, setDrillProgressMap] = useState<Record<string, DrillProgressRecord>>({});
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);
  const [customLists, setCustomLists] = useState<CustomWordList[]>([]);
  const [cet6Attempts, setCet6Attempts] = useState<Cet6ExamAttempt[]>([]);
  const [studyDays, setStudyDays] = useState<StudyActivityDay[]>([]);
  const [researchRecords, setResearchRecords] = useState<DeepResearchRecord[]>([]);

  // Drawers
  const [wordDrawer, setWordDrawer] = useState<{
    open: boolean;
    card: AtomicCard | null;
    clickedForm: string;
    lemma: string;
  }>({ open: false, card: null, clickedForm: '', lemma: '' });
  const [studioOpen, setStudioOpen] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [promptBuilderOpen, setPromptBuilderOpen] = useState(false);

  const allCards = useMemo(() => {
    const map = new Map<string, AtomicCard>();
    for (const c of bankCards) map.set(c.id, c);
    for (const c of customCards) map.set(c.id, c);
    return Array.from(map.values());
  }, [bankCards, customCards]);

  const domainCards = useMemo(
    () => allCards.filter((c) => c.domain === activeDomain),
    [allCards, activeDomain]
  );

  const copy = tCopy(settings.locale);

  // Hydrate Dexie & lazy-loaded chunked packs on mount
  const hydrateLocalState = useCallback(async () => {
    try {
      const [
        savedSettings,
        packs,
        cCards,
        progRows,
        drillRows,
        mistakeRows,
        listRows,
        attemptRows,
        dayRows,
        researchRows,
      ] = await Promise.all([
        db.settings.get('singleton'),
        loadAllPacks(),
        db.customCards.toArray(),
        db.progress.toArray(),
        db.drillProgress.toArray(),
        db.mistakes.orderBy('createdAt').reverse().toArray(),
        db.customLists.orderBy('createdAt').reverse().toArray(),
        db.cet6Attempts.orderBy('completedAt').reverse().toArray(),
        db.studyDays.toArray(),
        db.researchRecords.orderBy('updatedAt').reverse().toArray(),
      ]);

      const hydrated = hydrateSettings(savedSettings);
      setSettings(hydrated);
      audioEngine.configureVoice(hydrated.voice);

      if (packs.length > 0) setBankCards(packs);
      setCustomCards(cCards);

      const pMap: Record<string, CardProgress> = {};
      for (const r of progRows) pMap[r.cardId] = r;
      setProgressMap(pMap);

      const dMap: Record<string, DrillProgressRecord> = {};
      for (const r of drillRows) dMap[r.drillId] = r;
      setDrillProgressMap(dMap);

      setMistakes(mistakeRows);
      if (listRows.length === 0) {
        const defaultList: CustomWordList = {
          id: 'list-psy-core',
          name: '心理学与六级高频精粹',
          domain: 'psychology',
          cardIds: ['psy-cognitive-offloading', 'psy-heuristic', 'cet6-attribute'],
          createdAt: Date.now(),
        };
        await db.customLists.put(defaultList);
        setCustomLists([defaultList]);
      } else {
        setCustomLists(listRows);
      }
      setCet6Attempts(attemptRows);
      setStudyDays(dayRows);
      setResearchRecords(researchRows);
    } catch {
      // Fallback safely to bundled seed corpus if IndexedDB is restricted
    }
  }, []);

  useEffect(() => {
    hydrateLocalState();
  }, [hydrateLocalState]);

  // Sync Optical Theme, Material Shader Mode & Voice Engine
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = settings.locale;
    document.body.dataset.material = normalizeMaterialMode(settings.material);
    audioEngine.configureVoice(settings.voice);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', settings.theme === 'night' ? '#0E111B' : '#FAF7F2');
    }
  }, [settings.theme, settings.material, settings.locale, settings.voice]);

  // Quota-friendly Studio Neural Voice Auto-Preloader (warms active + next study card sequentially)
  const preloadWindowBucket = Math.floor(activeCardIndex / 2);
  useEffect(() => {
    if (!isOnline || settings.voice.engine !== 'neural') return;
    const startIdx = preloadWindowBucket * 2;
    const upcoming = domainCards.slice(startIdx, startIdx + 2);
    if (upcoming.length === 0) return;

    const queue: Array<{ text: string; style: 'word' | 'passage' }> = upcoming.map((c) => ({
      text: c.headword,
      style: 'word',
    }));

    const timer = window.setTimeout(() => {
      audioEngine.warmQueue(queue, 1);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [
    isOnline,
    settings.voice.engine,
    settings.voice.persona,
    settings.voice.accent,
    activeDomain,
    preloadWindowBucket,
    domainCards,
  ]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = hydrateSettings({ ...prev, ...patch });
      db.settings.put(next).catch(() => {});
      return next;
    });
  }, []);

  // Universal Click-Any-Word handler
  const openWordLookup = useCallback(
    (rawWord: string, contextSentence?: string) => {
      const resolved = resolveWordToCard(rawWord, allCards, contextSentence);
      setWordDrawer({
        open: true,
        card: resolved.card,
        clickedForm: resolved.clickedForm,
        lemma: resolved.lemma,
      });
    },
    [allCards]
  );

  // Zero-re-render mobile background canvas scale during drawer drag
  const handleMobileDragProgress = useCallback((p: number) => {
    const el = canvasRef.current;
    if (!el || typeof window === 'undefined') return;
    if (window.innerWidth >= 768) {
      el.style.transform = '';
      el.style.borderRadius = '';
      return;
    }
    const scale = 1 - 0.025 * p;
    const radius = 18 * p;
    el.style.transform = p > 0.005 ? `scale(${scale.toFixed(4)})` : '';
    el.style.borderRadius = p > 0.005 ? `${radius.toFixed(1)}px` : '';
  }, []);

  const handleSaveCardToDeck = useCallback(
    async (card: AtomicCard) => {
      if (card.isCustom) {
        await db.customCards.put(card);
        setCustomCards((prev) => (prev.some((c) => c.id === card.id) ? prev : [card, ...prev]));
      }
      const existing = progressMap[card.id] ?? createInitialProgress(card.id);
      const updated: CardProgress = { ...existing, savedToDeck: true };
      await db.progress.put(updated);
      setProgressMap((prev) => ({ ...prev, [card.id]: updated }));
    },
    [progressMap]
  );

  const handleAddCardToList = useCallback(
    async (listId: string, card: AtomicCard) => {
      await handleSaveCardToDeck(card);
      setCustomLists((prev) =>
        prev.map((lst) => {
          if (lst.id !== listId) return lst;
          if (lst.cardIds.includes(card.id)) return lst;
          const next = { ...lst, cardIds: [...lst.cardIds, card.id] };
          db.customLists.put(next).catch(() => {});
          return next;
        })
      );
    },
    [handleSaveCardToDeck]
  );

  const handleCreateList = useCallback(async (name: string, domain: MajorDomain | 'mixed') => {
    const created: CustomWordList = {
      id: `list-${Date.now()}`,
      name,
      domain,
      cardIds: [],
      createdAt: Date.now(),
    };
    await db.customLists.put(created);
    setCustomLists((prev) => [created, ...prev]);
  }, []);

  const handleRateFsrs = useCallback(
    async (card: AtomicCard, rating: FsrsRating) => {
      const prev = progressMap[card.id] ?? createInitialProgress(card.id);
      const next = scheduleFsrs5(prev, rating);
      await db.progress.put(next);
      await recordStudyActivity(1, rating === 1 ? 1 : 0, 1);
      setProgressMap((m) => ({ ...m, [card.id]: next }));

      if (rating === 1) {
        await logMistakeItem({
          source: 'vocab',
          refId: card.id,
          title: card.headword,
          promptEn: card.examples[0]?.en || card.headword,
          correctAnswer: `${card.headword} — ${card.meaningZh}`,
          explanationZh: card.meaningZh,
          explanationRu: card.meaningRu,
        });
        setMistakes(await db.mistakes.orderBy('createdAt').reverse().toArray());
      }

      setFlipped(false);
      setActiveCardIndex((i) => i + 1);
    },
    [progressMap]
  );

  const handleStageResult = useCallback(
    async (
      card: AtomicCard,
      stage: 1 | 2 | 3 | 4 | 5 | 6,
      passed: boolean,
      userAnswer?: string
    ) => {
      const prev = progressMap[card.id] ?? createInitialProgress(card.id);
      const next = advanceChallengeStage(prev, stage, passed);
      await db.progress.put(next);
      await recordStudyActivity(1, passed ? 0 : 1, 1);
      setProgressMap((m) => ({ ...m, [card.id]: next }));

      if (!passed) {
        await logMistakeItem({
          source: 'vocab',
          refId: card.id,
          title: `${card.headword} · Stage ${stage}`,
          promptEn: card.examples[0]?.en || card.headword,
          userAnswer,
          correctAnswer: card.headword,
          explanationZh: card.meaningZh,
          explanationRu: card.meaningRu,
        });
        setMistakes(await db.mistakes.orderBy('createdAt').reverse().toArray());
      }
    },
    [progressMap]
  );

  const handleRecordDrillResult = useCallback(
    async (drillId: string, category: Cet6DrillCategory, accuracy: number) => {
      const saved = await saveDrillProgress(drillId, category, accuracy);
      await recordStudyActivity(3, accuracy < 0.7 ? 1 : 0, 2);
      setDrillProgressMap((prev) => ({ ...prev, [drillId]: saved }));
    },
    []
  );

  const handleLogMistake = useCallback(
    async (payload: Omit<MistakeItem, 'id' | 'createdAt' | 'resolvedCount' | 'nextReviewAt'>) => {
      await logMistakeItem(payload);
      setMistakes(await db.mistakes.orderBy('createdAt').reverse().toArray());
    },
    []
  );

  const handleResolveMistake = useCallback(async (id: string) => {
    await db.mistakes.delete(id);
    setMistakes((prev) => prev.filter((m) => m.id !== id));
  }, []);

  // Desktop Keyboard Shortcuts (strictly guarded against inputs/textareas/selects)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (wordDrawer.open) setWordDrawer((w) => ({ ...w, open: false }));
        if (studioOpen) setStudioOpen(false);
        if (vaultOpen) setVaultOpen(false);
        if (promptBuilderOpen) setPromptBuilderOpen(false);
        return;
      }
      if (isEditing) return;

      // Cmd/Ctrl + 1..4 workspace switch (100% Written CET-6 Suite)
      if ((e.metaKey || e.ctrlKey) && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const order: TopWorkspace[] = ['learn', 'grammar', 'drills', 'cet6'];
        setWorkspace(order[Number(e.key) - 1]);
        audioEngine.playTaptic('switch');
        return;
      }

      if (workspace !== 'learn') return;
      const currentCard = domainCards[activeCardIndex % Math.max(1, domainCards.length)];
      if (!currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        audioEngine.playTaptic('switch');
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playTaptic('wordTap');
        setFlipped(false);
        setActiveCardIndex((i) => (i + 1) % Math.max(1, domainCards.length));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playTaptic('wordTap');
        setFlipped(false);
        setActiveCardIndex((i) => (i - 1 + Math.max(1, domainCards.length)) % Math.max(1, domainCards.length));
      } else if (e.key.toLowerCase() === 'a') {
        audioEngine.speakWord(currentCard.headword, { audioPath: currentCard.audioPath });
      } else if (e.key.toLowerCase() === 'r') {
        const lvls: CefrLevel[] = ['B1', 'B2', 'C1', 'C2'];
        setActiveRegister((cur) => lvls[(lvls.indexOf(cur) + 1) % lvls.length]);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        handleRateFsrs(currentCard, Number(e.key) as FsrsRating);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    workspace,
    domainCards,
    activeCardIndex,
    flipped,
    wordDrawer.open,
    studioOpen,
    vaultOpen,
    promptBuilderOpen,
    handleRateFsrs,
  ]);

  const navItems: Array<{
    key: TopWorkspace;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { key: 'learn', label: copy.nav.learn, icon: BookOpen },
    { key: 'grammar', label: copy.nav.grammar, icon: Layers },
    { key: 'drills', label: copy.nav.drills, icon: Target },
    { key: 'cet6', label: copy.nav.cet6, icon: FileCheck2 },
  ];

  const barSurface = getSurfaceClass(settings.material);

  return (
    <MotionConfig reducedMotion="user">
      <WordLookupContext.Provider value={{ openWordLookup }}>
        {/* Real-time WebGL Liquid Glass Shader Atmosphere (Crystal / Prismatic / Smoked) */}
        <LiquidGlassShaderCanvas material={settings.material} theme={settings.theme} />

        <div
          ref={canvasRef}
          className="relative z-10 min-h-dvh flex flex-col transition-[transform,border-radius] duration-150"
        >
          {/* Friendly 3-Zone Top Navigation Bar */}
          <header className="sticky top-0 z-30 px-4 md:px-8 pt-3 pb-2">
            <div
              className={`mx-auto max-w-[1280px] h-14 px-4 md:px-5 rounded-[20px] flex items-center justify-between gap-4 ${barSurface}`}
            >
              {/* Zone 1: Clean Brand Wordmark */}
              <button
                type="button"
                onClick={() => setWorkspace('learn')}
                className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 border-0 bg-transparent p-0"
              >
                <GraduationCap className="h-5 w-5 text-[var(--slovo-primary)]" />
                <span className="font-display text-lg font-semibold tracking-tight text-[var(--slovo-ink)]">
                  Slovo
                </span>
              </button>

              {/* Zone 2: Desktop 4-Mode Written CET-6 Navigation Capsule */}
              <nav
                aria-label="Primary Workspaces"
                className="hidden md:flex items-center gap-1 p-1 rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]"
              >
                {navItems.map(({ key, label, icon: Icon }) => {
                  const active = workspace === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        audioEngine.playTaptic('switch');
                        setWorkspace(key);
                      }}
                      className={`relative h-9 px-3.5 rounded-[10px] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                        active
                          ? 'text-[#FAF7F2]'
                          : 'text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="desktop-nav-pill"
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[10px] bg-[var(--slovo-primary)]"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Zone 3: Calm Utility Controls (Lang, Studio Appearance+Voice, Prompt Builder, Vault) */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('switch');
                    const nextLocale: Locale = settings.locale === 'zh-CN' ? 'ru-RU' : 'zh-CN';
                    updateSettings({ locale: nextLocale });
                  }}
                  aria-label="Toggle Language"
                  className="h-9 px-2.5 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
                >
                  {copy.controls.langSwitch}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('switch');
                    setStudioOpen(true);
                  }}
                  aria-label={copy.controls.studio}
                  className="h-9 px-3 flex items-center gap-1.5 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
                >
                  <Sliders className="h-3.5 w-3.5 text-[var(--slovo-primary)]" />
                  <span>{copy.controls.studio}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('switch');
                    setPromptBuilderOpen(true);
                  }}
                  aria-label={copy.controls.promptBuilder}
                  title={copy.controls.promptBuilder}
                  className="hidden sm:flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--slovo-border)] text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)]"
                >
                  <FileCode2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('switch');
                    setVaultOpen(true);
                  }}
                  aria-label={copy.controls.vaultAndBackup}
                  className="h-9 px-2.5 flex items-center gap-1.5 rounded-[10px] bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)] text-xs font-medium whitespace-nowrap"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span className="font-mono-tabular">{mistakes.length}</span>
                </button>
              </div>
            </div>
          </header>

          {/* Gentle Weekly Backup or Offline Status Notice */}
          {(!isOnline || needsWeeklyBackupReminder(settings.lastBackupAt)) && (
            <div className="mx-auto w-full max-w-[1280px] px-4 md:px-8 pt-2">
              <div className="rounded-[12px] bg-[var(--slovo-warn-soft)] border border-[var(--slovo-warn)]/25 px-4 py-2 text-xs text-[var(--slovo-ink)] flex items-center justify-between gap-2">
                <span>
                  {!isOnline ? copy.controls.offlineBanner : copy.controls.backupReminder}
                </span>
                {isOnline && (
                  <button
                    type="button"
                    onClick={() => setVaultOpen(true)}
                    className="text-[var(--slovo-primary)] font-semibold whitespace-nowrap"
                  >
                    {copy.controls.exportBackup}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Workspace Canvas */}
          <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 md:px-8 pt-4 pb-28 md:pb-12">
            {workspace === 'learn' && (
              <LearnWorkspace
                locale={settings.locale}
                material={settings.material}
                activeDomain={activeDomain}
                onSelectDomain={setActiveDomain}
                allCards={allCards}
                progressMap={progressMap}
                customLists={customLists}
                studyDays={studyDays}
                cet6Attempts={cet6Attempts}
                drillProgressMap={drillProgressMap}
                activeCardIndex={activeCardIndex}
                flipped={flipped}
                activeRegister={activeRegister}
                onSelectCardIndex={(idx) => {
                  setActiveCardIndex(idx);
                  setFlipped(false);
                }}
                onToggleFlip={() => setFlipped((f) => !f)}
                onSelectRegister={setActiveRegister}
                onRateFsrs={handleRateFsrs}
                onStageResult={handleStageResult}
                onCreateList={handleCreateList}
                onAddCardToList={handleAddCardToList}
              />
            )}

            {workspace === 'grammar' && (
              <GrammarLabsWorkspace
                locale={settings.locale}
                material={settings.material}
                initialLab={grammarInitLab}
                onLogMistake={handleLogMistake}
              />
            )}

            {workspace === 'drills' && (
              <Cet6DrillStudioWorkspace
                locale={settings.locale}
                material={settings.material}
                initialCategory={drillInitCategory}
                drillProgress={drillProgressMap}
                onRecordDrillResult={handleRecordDrillResult}
                onLogMistake={handleLogMistake}
              />
            )}

            {workspace === 'cet6' && (
              <Cet6ExamWorkspace
                locale={settings.locale}
                material={settings.material}
                attempts={cet6Attempts}
                researchRecords={researchRecords}
                initialSubTab={cet6InitTab}
                onSaveAttempt={async (att) => {
                  await db.cet6Attempts.put(att);
                  setCet6Attempts((prev) => [att, ...prev]);
                }}
                onSaveResearch={async (rec) => {
                  await db.researchRecords.put(rec);
                  setResearchRecords((prev) => {
                    const filtered = prev.filter((r) => r.id !== rec.id);
                    return [rec, ...filtered];
                  });
                }}
                onLogMistake={handleLogMistake}
                onLaunchPrescription={(ws, tab) => {
                  if (ws === 'grammar') {
                    setGrammarInitLab(tab as 'scanner');
                    setWorkspace('grammar');
                  } else if (ws === 'drills') {
                    setDrillInitCategory(tab as Cet6DrillCategory);
                    setWorkspace('drills');
                  } else if (ws === 'cet6') {
                    setCet6InitTab('exam');
                    setWorkspace('cet6');
                  } else {
                    setWorkspace('learn');
                  }
                }}
              />
            )}
          </main>
        </div>

        {/* Mobile Bottom Safe-Area Navigation Dock (Pinned to viewport outside scaled canvas, <= 15% Viewport Height) */}
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 px-3 pt-1 pb-safe-dock pointer-events-none"
        >
          <div
            className={`pointer-events-auto mx-auto max-w-md rounded-[22px] p-1.5 grid grid-cols-4 gap-1 ${barSurface}`}
          >
            {navItems.map(({ key, label, icon: Icon }) => {
              const active = workspace === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('switch');
                    setWorkspace(key);
                  }}
                  className={`relative h-12 rounded-[14px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                    active ? 'text-[#FAF7F2]' : 'text-[var(--slovo-ink-muted)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-nav-pill"
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[14px] bg-[var(--slovo-primary)]"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10 whitespace-nowrap truncate max-w-full px-1">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Live Studio Audio Player & Calibrated Downloading Scale Dock */}
        <StudioAudioDock
          locale={settings.locale}
          material={settings.material}
          voice={settings.voice}
          onUpdateRate={(rate) =>
            updateSettings({
              voice: { ...settings.voice, rate },
            })
          }
        />

        {/* Studio Appearance, WebGL Shaders & Neural Voice Drawer */}
        <StudioAppearanceVoiceDrawer
          open={studioOpen}
          locale={settings.locale}
          settings={settings}
          domainCards={domainCards}
          onClose={() => setStudioOpen(false)}
          onUpdateSettings={updateSettings}
        />

        {/* Universal Click-Any-Word Lookup Drawer */}
        <GlobalWordDrawer
          open={wordDrawer.open}
          card={wordDrawer.card}
          clickedForm={wordDrawer.clickedForm}
          lemma={wordDrawer.lemma}
          isSaved={Boolean(wordDrawer.card && progressMap[wordDrawer.card.id]?.savedToDeck)}
          locale={settings.locale}
          material={settings.material}
          customLists={customLists}
          onClose={() => setWordDrawer((w) => ({ ...w, open: false }))}
          onSaveToDeck={handleSaveCardToDeck}
          onAddToList={handleAddCardToList}
          onMobileDragProgress={handleMobileDragProgress}
        />

        {/* Mistake Vault + Local JSON v2 Backup + PWA Install Drawer */}
        <MistakeVaultDrawer
          open={vaultOpen}
          locale={settings.locale}
          material={settings.material}
          mistakes={mistakes}
          onClose={() => setVaultOpen(false)}
          onResolveMistake={handleResolveMistake}
          onDataRestored={hydrateLocalState}
          onOpenPromptBuilder={() => {
            setVaultOpen(false);
            setPromptBuilderOpen(true);
          }}
        />

        {/* Interactive Master Prompt Builder Drawer */}
        <PromptBuilderDrawer
          open={promptBuilderOpen}
          locale={settings.locale}
          material={settings.material}
          activeDomain={activeDomain}
          allCards={allCards}
          customLists={customLists}
          onClose={() => setPromptBuilderOpen(false)}
        />
      </WordLookupContext.Provider>
    </MotionConfig>
  );
}
