import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Flag, Pause, Play, Shuffle, Volume2 } from 'lucide-react';
import type {
  Cet6ExamAttempt,
  DeepResearchRecord,
  Locale,
  MaterialMode,
} from '../types/slovo';
import {
  CET6_MOCK_PAPERS,
  GRADE_A_BLUEPRINTS,
  NUMBERS_RAPID_DRILL,
  PREDICTED_2025_2026_TOPICS,
  generateProceduralMockPaper,
  type Cet6MockPaper,
} from '../data/cet6Data';
import { CET6_EXAM_THEORY } from '../data/theoryCompendium';
import { audioEngine } from '../lib/audioEngine';
import { calculateCet6Score, mapTranslationBand } from '../lib/cet6Scoring';
import { isIdunMasteryEarned } from '../lib/fsrs';
import { tCopy } from '../lib/i18n';
import { evaluateRegisterPrecision, scanAcademicTraps } from '../lib/trapScanner';
import { DeepResearchPanel } from '../components/DeepResearchPanel';
import { IdunSeedMark } from '../components/IdunSeedMark';
import { InlineTheoryPanel } from '../components/InlineTheoryPanel';
import { InteractiveText } from '../components/InteractiveText';
import { LiquidGlassSurface } from '../components/LiquidGlassSurface';

interface Cet6ExamWorkspaceProps {
  locale: Locale;
  material: MaterialMode;
  attempts: Cet6ExamAttempt[];
  researchRecords: DeepResearchRecord[];
  initialSubTab?: 'overview' | 'exam' | 'predictions' | 'research';
  onSaveAttempt: (attempt: Cet6ExamAttempt) => void;
  onSaveResearch: (rec: DeepResearchRecord) => void;
  onLogMistake: (payload: {
    source: 'listening' | 'reading' | 'translation' | 'writing';
    refId: string;
    title: string;
    promptEn: string;
    userAnswer?: string;
    correctAnswer: string;
    explanationZh: string;
    explanationRu: string;
  }) => void;
  onLaunchPrescription: (workspace: 'cet6' | 'drills' | 'grammar' | 'learn', subTab: string) => void;
}

const SPRING_PILL = { type: 'spring' as const, stiffness: 460, damping: 34, mass: 0.8 };
const EXAM_DURATION_SEC = 130 * 60;

export const Cet6ExamWorkspace: React.FC<Cet6ExamWorkspaceProps> = ({
  locale,
  material,
  attempts,
  researchRecords,
  initialSubTab,
  onSaveAttempt,
  onSaveResearch,
  onLogMistake,
  onLaunchPrescription,
}) => {
  const copy = tCopy(locale);
  const [subTab, setSubTab] = useState<'overview' | 'exam' | 'predictions' | 'research'>(
    initialSubTab ?? 'overview'
  );
  const [papers, setPapers] = useState<Cet6MockPaper[]>(CET6_MOCK_PAPERS);
  const [activePaperId, setActivePaperId] = useState<string>(CET6_MOCK_PAPERS[0].id);
  const [examMode, setExamMode] = useState<'exam' | 'practice'>('practice');
  const [activePart, setActivePart] = useState<'writing' | 'listening' | 'reading' | 'translation'>('writing');

  // Exam timer & submission state
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SEC);
  const [submitted, setSubmitted] = useState(false);
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);

  // Part I Writing
  const [essayText, setEssayText] = useState('');
  const [showWritingModel, setShowWritingModel] = useState(false);
  const [checklist, setChecklist] = useState<boolean[]>([false, false, false, false]);

  // Part II Listening
  const [listeningAnswers, setListeningAnswers] = useState<Record<string, number>>({});
  const [playedBlocks, setPlayedBlocks] = useState<Record<string, number>>({});
  const [listenRate, setListenRate] = useState<number>(1.0);
  const [showNumbersDrill, setShowNumbersDrill] = useState(false);
  const [numDrillIdx, setNumDrillIdx] = useState(0);
  const [numDrillChoice, setNumDrillChoice] = useState<string | null>(null);

  // Part III Reading
  const [readingSection, setReadingSection] = useState<'A' | 'B' | 'C'>('A');
  const [clozeAnswers, setClozeAnswers] = useState<Record<number, string>>({});
  const [showPosSprint, setShowPosSprint] = useState(true);
  const [matchingAnswers, setMatchingAnswers] = useState<Record<string, string>>({});
  const [carefulAnswers, setCarefulAnswers] = useState<Record<string, number>>({});
  const [showExtremeDetector, setShowExtremeDetector] = useState(true);

  // Part IV Translation
  const [translationText, setTranslationText] = useState('');
  const [translationSelfBand, setTranslationSelfBand] = useState<14 | 11 | 8 | 5 | 2>(11);
  const [showTranslationKey, setShowTranslationKey] = useState(false);

  // Deep Research prompt handoff
  const [researchSeedPrompt, setResearchSeedPrompt] = useState<string | undefined>(undefined);

  const activePaper = useMemo(
    () => papers.find((p) => p.id === activePaperId) ?? papers[0],
    [papers, activePaperId]
  );

  useEffect(() => {
    if (!timerRunning || submitted) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning, submitted]);

  const resetExamSession = (paperId: string) => {
    setActivePaperId(paperId);
    setSubmitted(false);
    setSecondsLeft(EXAM_DURATION_SEC);
    setTimerRunning(false);
    setFlaggedIds([]);
    setEssayText('');
    setListeningAnswers({});
    setPlayedBlocks({});
    setClozeAnswers({});
    setMatchingAnswers({});
    setCarefulAnswers({});
    setTranslationText('');
    setShowWritingModel(false);
    setShowTranslationKey(false);
  };

  const toggleFlag = (id: string) => {
    setFlaggedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const essayWordCount = useMemo(
    () => (essayText.trim() ? essayText.trim().split(/\s+/).length : 0),
    [essayText]
  );
  const essayTraps = useMemo(() => scanAcademicTraps(essayText), [essayText]);
  const essayEval = useMemo(() => evaluateRegisterPrecision(essayText), [essayText]);

  const allListeningQs = useMemo(
    () => activePaper.listening.flatMap((b) => b.questions),
    [activePaper]
  );
  const allCarefulQs = useMemo(
    () => activePaper.reading.carefulPassages.flatMap((p) => p.questions),
    [activePaper]
  );

  const computeLiveScoreReport = () => {
    // Part I Writing score
    const lenRatio = Math.min(1, essayWordCount / 160);
    const writingPct =
      essayWordCount >= 40
        ? Math.max(0.35, Math.min(0.96, (essayEval.score / 100) * 0.7 + lenRatio * 0.3))
        : 0.45;

    // Part II Listening weighted score
    let lisTotalW = 0;
    let lisCorrectW = 0;
    for (const q of allListeningQs) {
      lisTotalW += q.weightPct;
      if (listeningAnswers[q.id] === q.answerIndex) lisCorrectW += q.weightPct;
    }
    const listeningPct = lisTotalW > 0 ? lisCorrectW / lisTotalW : 0;

    // Part III Reading weighted score (Cloze 0.5, Matching 1, Careful 2)
    let readTotalW = 0;
    let readCorrectW = 0;
    activePaper.reading.bankedCloze.answers.forEach((ans, idx) => {
      readTotalW += 0.5;
      if (clozeAnswers[idx] === ans) readCorrectW += 0.5;
    });
    activePaper.reading.longMatching.statements.forEach((st) => {
      readTotalW += 1;
      if (matchingAnswers[st.id] === st.answerLetter) readCorrectW += 1;
    });
    allCarefulQs.forEach((q) => {
      readTotalW += 2;
      if (carefulAnswers[q.id] === q.answerIndex) readCorrectW += 2;
    });
    const readingPct = readTotalW > 0 ? readCorrectW / readTotalW : 0;

    // Part IV Translation score
    const translationPct =
      translationText.trim().length > 30 ? mapTranslationBand(translationSelfBand).pct : 0.45;

    const rawScores = { writingPct, listeningPct, readingPct, translationPct };
    return { rawScores, report: calculateCet6Score(rawScores) };
  };

  const handleSubmitExam = () => {
    const { rawScores, report } = computeLiveScoreReport();
    setSubmitted(true);
    setTimerRunning(false);
    audioEngine.playTaptic('success');

    // Auto-populate Mistake Vault for any wrong objective questions
    for (const q of allListeningQs) {
      if (listeningAnswers[q.id] !== undefined && listeningAnswers[q.id] !== q.answerIndex) {
        onLogMistake({
          source: 'listening',
          refId: `${activePaper.id}-${q.id}`,
          title: `CET-6 Listening Sec ${q.section}`,
          promptEn: q.promptEn,
          userAnswer: q.options[listeningAnswers[q.id]],
          correctAnswer: q.options[q.answerIndex],
          explanationZh: q.explanationZh,
          explanationRu: q.explanationRu,
        });
      }
    }
    for (const q of allCarefulQs) {
      if (carefulAnswers[q.id] !== undefined && carefulAnswers[q.id] !== q.answerIndex) {
        onLogMistake({
          source: 'reading',
          refId: `${activePaper.id}-${q.id}`,
          title: 'CET-6 Reading Sec C',
          promptEn: q.promptEn,
          userAnswer: q.options[carefulAnswers[q.id]],
          correctAnswer: q.options[q.answerIndex],
          explanationZh: q.explanationZh,
          explanationRu: q.explanationRu,
        });
      }
    }

    onSaveAttempt({
      id: `cet6-${Date.now()}`,
      paperId: activePaper.id,
      paperTitle: locale === 'zh-CN' ? activePaper.titleZh : activePaper.titleRu,
      mode: examMode,
      completedAt: Date.now(),
      durationSec: EXAM_DURATION_SEC - secondsLeft,
      rawScores,
      scaledScore: report.totalScaled,
      partScaled: report.partScaled,
      writingEssay: essayText,
      translationText,
    });
  };

  const latestReport = useMemo(() => {
    if (submitted) return computeLiveScoreReport().report;
    if (attempts.length > 0) return calculateCet6Score(attempts[0].rawScores);
    return calculateCet6Score({
      writingPct: 0.74,
      listeningPct: 0.68,
      readingPct: 0.76,
      translationPct: 0.72,
    });
  }, [submitted, attempts, essayWordCount, listeningAnswers, clozeAnswers, matchingAnswers, carefulAnswers, translationSelfBand, translationText]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const numItem = NUMBERS_RAPID_DRILL[numDrillIdx];
  const numOptions = useMemo(
    () => [numItem.answer, ...numItem.distractors].sort(),
    [numItem]
  );

  // 4-Part Mastery Radar SVG coordinates
  const radarPoints = useMemo(() => {
    const cx = 110;
    const cy = 110;
    const rMax = 76;
    const vals = [
      latestReport.partScaled.writing / 106.5,
      latestReport.partScaled.listening / 248.5,
      latestReport.partScaled.reading / 248.5,
      latestReport.partScaled.translation / 106.5,
    ];
    const pts = [
      [cx, cy - vals[0] * rMax],
      [cx + vals[1] * rMax, cy],
      [cx, cy + vals[2] * rMax],
      [cx - vals[3] * rMax, cy],
    ];
    return pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  }, [latestReport]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[var(--slovo-ink)]">
          {copy.cet6.heading}
        </h1>

        <div className="inline-flex items-center gap-1 p-1 rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] self-start overflow-x-auto max-w-full">
          {(
            [
              ['overview', copy.cet6.overviewTab],
              ['exam', copy.cet6.examTab],
              ['predictions', copy.cet6.predictionsTab],
              ['research', copy.cet6.researchTab],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                audioEngine.playTaptic('switch');
                setSubTab(k);
              }}
              className={`relative h-9 px-3.5 rounded-[10px] text-xs font-medium whitespace-nowrap shrink-0 transition ${
                subTab === k ? 'text-[#F7F5F0]' : 'text-[var(--slovo-ink-muted)]'
              }`}
            >
              {subTab === k && (
                <motion.span
                  layoutId="cet6-subtab-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-[10px] bg-[var(--slovo-emerald)]"
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: OVERVIEW & 710 SCORE PREDICTOR */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <InlineTheoryPanel guide={CET6_EXAM_THEORY} locale={locale} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* NEEA 710 Score Predictor & Gap-to-600+ */}
            <LiquidGlassSurface
              material={material}
              radius="card"
              idunEarned={isIdunMasteryEarned({ mockScore: latestReport.totalScaled })}
              className="lg:col-span-7 p-6 md:p-7 flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-[var(--slovo-ink-muted)]">
                    {copy.cet6.scoreReport}
                  </div>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-mono-tabular text-5xl font-semibold text-[var(--slovo-ink)]">
                      {latestReport.totalScaled}
                    </span>
                    <span className="font-mono-tabular text-base text-[var(--slovo-ink-muted)]">
                      / 710
                    </span>
                    {latestReport.totalScaled >= 600 && <IdunSeedMark size={22} />}
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[var(--slovo-emerald)]">
                    {latestReport.bandLabel[locale]}
                  </p>
                </div>

                {/* 4-Part Mastery Radar SVG */}
                <svg width="160" height="160" viewBox="0 0 220 220" className="shrink-0">
                  {[0.33, 0.66, 1].map((scale) => (
                    <polygon
                      key={scale}
                      points={`110,${110 - 76 * scale} ${110 + 76 * scale},110 110,${110 + 76 * scale} ${110 - 76 * scale},110`}
                      fill="none"
                      stroke="var(--slovo-border-strong)"
                      strokeWidth="1"
                    />
                  ))}
                  <polygon
                    points={radarPoints}
                    fill="var(--slovo-emerald)"
                    fillOpacity="0.22"
                    stroke="var(--slovo-emerald)"
                    strokeWidth="2"
                  />
                  <text x="110" y="18" textAnchor="middle" fontSize="11" fill="var(--slovo-ink-muted)">
                    {locale === 'zh-CN' ? '写作' : 'Эссе'}
                  </text>
                  <text x="206" y="114" textAnchor="end" fontSize="11" fill="var(--slovo-ink-muted)">
                    {locale === 'zh-CN' ? '听力' : 'Аудир.'}
                  </text>
                  <text x="110" y="210" textAnchor="middle" fontSize="11" fill="var(--slovo-ink-muted)">
                    {locale === 'zh-CN' ? '阅读' : 'Чтение'}
                  </text>
                  <text x="14" y="114" textAnchor="start" fontSize="11" fill="var(--slovo-ink-muted)">
                    {locale === 'zh-CN' ? '翻译' : 'Перев.'}
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {[
                  [locale === 'zh-CN' ? '第一部分 · 15%' : 'Часть I · 15%', `${latestReport.partScaled.writing} / 106.5`],
                  [locale === 'zh-CN' ? '第二部分 · 35%' : 'Часть II · 35%', `${latestReport.partScaled.listening} / 248.5`],
                  [locale === 'zh-CN' ? '第三部分 · 35%' : 'Часть III · 35%', `${latestReport.partScaled.reading} / 248.5`],
                  [locale === 'zh-CN' ? '第四部分 · 15%' : 'Часть IV · 15%', `${latestReport.partScaled.translation} / 106.5`],
                ].map(([label, score]) => (
                  <div
                    key={label}
                    className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3"
                  >
                    <div className="text-[var(--slovo-ink-muted)]">{label}</div>
                    <div className="mt-1 font-mono-tabular font-semibold text-[var(--slovo-ink)]">
                      {score}
                    </div>
                  </div>
                ))}
              </div>

              {/* 1-Click Weakest-Skill Prescription */}
              <div className="rounded-[16px] bg-[var(--slovo-emerald-soft)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[var(--slovo-emerald)]">
                    {copy.cet6.weakestPrescription}
                    {latestReport.gapTo600 > 0 && ` · -${latestReport.gapTo600} pts → 600+`}
                  </div>
                  <p className="text-xs text-[var(--slovo-ink)]">
                    {locale === 'zh-CN' ? latestReport.prescription.zh : latestReport.prescription.ru}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('switch');
                    if (latestReport.prescription.targetWorkspace === 'cet6') {
                      onLaunchPrescription('drills', latestReport.prescription.targetSubTab);
                    } else {
                      onLaunchPrescription(
                        latestReport.prescription.targetWorkspace,
                        latestReport.prescription.targetSubTab
                      );
                    }
                  }}
                  className="shrink-0 h-10 px-4 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium whitespace-nowrap"
                >
                  {copy.cet6.launchPrescription}
                </button>
              </div>
            </LiquidGlassSurface>

            {/* Multi-Paper Variation Selector + Procedural Generator */}
            <LiquidGlassSurface material={material} radius="card" className="lg:col-span-5 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                  {copy.cet6.selectPaper}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('success');
                    const created = generateProceduralMockPaper(Date.now());
                    setPapers((prev) => [created, ...prev]);
                    resetExamSession(created.id);
                    setSubTab('exam');
                  }}
                  className="h-9 px-3 rounded-[10px] border border-[var(--slovo-emerald)] text-[var(--slovo-emerald)] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>{copy.cet6.proceduralMix}</span>
                </button>
              </div>

              <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                {papers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => resetExamSession(p.id)}
                    className={`w-full text-left p-3.5 rounded-[14px] border transition ${
                      p.id === activePaper.id
                        ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)]'
                        : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] hover:border-[var(--slovo-emerald)]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--slovo-ink-muted)]">
                      <span>{p.code}</span>
                      <span>{p.focusDomain}</span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[var(--slovo-ink)]">
                      {locale === 'zh-CN' ? p.titleZh : p.titleRu}
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExamMode('practice');
                    setSubTab('exam');
                  }}
                  className="h-11 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)]"
                >
                  {copy.cet6.practiceMode.split('（')[0].split(' (')[0]}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExamMode('exam');
                    setTimerRunning(true);
                    setSubTab('exam');
                  }}
                  className="h-11 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium"
                >
                  {copy.cet6.startSimulator} (130m)
                </button>
              </div>
            </LiquidGlassSurface>
          </div>
        </div>
      )}

      {/* TAB 2: 4-PART AUTHENTIC CET-6 SIMULATOR */}
      {subTab === 'exam' && (
        <div className="space-y-5">
          {/* Exam Top Control Strip */}
          <LiquidGlassSurface material={material} radius="card" className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-mono-tabular text-xs font-semibold text-[var(--slovo-emerald)]">
                {activePaper.code}
              </span>
              <span aria-hidden="true" className="text-[var(--slovo-ink-faint)]">·</span>
              <button
                type="button"
                onClick={() => setExamMode((m) => (m === 'exam' ? 'practice' : 'exam'))}
                className="h-8 px-3 rounded-[10px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-xs font-medium text-[var(--slovo-ink)]"
              >
                {examMode === 'exam' ? copy.cet6.realExamMode : copy.cet6.practiceMode}
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="font-mono-tabular text-sm font-semibold text-[var(--slovo-ink)] px-3 py-1.5 rounded-[10px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]">
                {copy.cet6.timeRemaining}: {formatClock(secondsLeft)}
              </div>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? copy.controls.pause : copy.controls.start}
                className="h-9 w-9 flex items-center justify-center rounded-[10px] border border-[var(--slovo-border)] text-[var(--slovo-ink)]"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                className="h-9 px-4 rounded-[10px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium whitespace-nowrap"
              >
                {copy.cet6.submitExam}
              </button>
            </div>
          </LiquidGlassSurface>

          {/* 4 Parts Selector */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {(
              [
                ['writing', copy.cet6.partI],
                ['listening', copy.cet6.partII],
                ['reading', copy.cet6.partIII],
                ['translation', copy.cet6.partIV],
              ] as const
            ).map(([pKey, label]) => (
              <button
                key={pKey}
                type="button"
                onClick={() => {
                  audioEngine.playTaptic('switch');
                  setActivePart(pKey);
                }}
                className={`h-11 px-3 rounded-[12px] border text-xs font-medium truncate transition ${
                  activePart === pKey
                    ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]'
                    : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* OMR Answer-Sheet Bubble Navigator */}
          <LiquidGlassSurface material={material} radius="card" className="px-4 py-3 flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-[var(--slovo-ink-muted)] whitespace-nowrap">
              {locale === 'zh-CN' ? '答题卡定位 (OMR)' : 'Бланк ответов (OMR)'}
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {allListeningQs.map((q, idx) => {
                const answered = listeningAnswers[q.id] !== undefined;
                const flagged = flaggedIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActivePart('listening')}
                    title={locale === 'zh-CN' ? `听力第 ${idx + 1} 题` : `Аудирование №${idx + 1}`}
                    className={`h-7 min-w-7 px-1.5 rounded-[8px] font-mono-tabular text-[11px] font-semibold border transition ${
                      flagged
                        ? 'border-[var(--slovo-warn)] bg-[var(--slovo-warn-soft)] text-[var(--slovo-warn)]'
                        : answered
                          ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald)] text-[#F7F5F0]'
                          : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)]'
                    }`}
                  >
                    L{idx + 1}
                  </button>
                );
              })}
              {activePaper.reading.bankedCloze.answers.map((_, idx) => {
                const answered = Boolean(clozeAnswers[idx]);
                return (
                  <button
                    key={`cloze-${idx}`}
                    type="button"
                    onClick={() => {
                      setActivePart('reading');
                      setReadingSection('A');
                    }}
                    title={locale === 'zh-CN' ? `选词填空第 ${idx + 1} 空` : `Клоз №${idx + 1}`}
                    className={`h-7 min-w-7 px-1.5 rounded-[8px] font-mono-tabular text-[11px] font-semibold border transition ${
                      answered
                        ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald)] text-[#F7F5F0]'
                        : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)]'
                    }`}
                  >
                    A{idx + 1}
                  </button>
                );
              })}
              {allCarefulQs.map((q, idx) => {
                const answered = carefulAnswers[q.id] !== undefined;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setActivePart('reading');
                      setReadingSection('C');
                    }}
                    title={locale === 'zh-CN' ? `仔细阅读第 ${idx + 1} 题` : `Чтение C №${idx + 1}`}
                    className={`h-7 min-w-7 px-1.5 rounded-[8px] font-mono-tabular text-[11px] font-semibold border transition ${
                      answered
                        ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald)] text-[#F7F5F0]'
                        : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)]'
                    }`}
                  >
                    C{idx + 1}
                  </button>
                );
              })}
            </div>
          </LiquidGlassSurface>

          {/* Post-Submission Forensic Score Strip */}
          {submitted && (
            <LiquidGlassSurface
              material={material}
              radius="card"
              idunEarned={latestReport.totalScaled >= 600}
              className="p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                {latestReport.totalScaled >= 600 && <IdunSeedMark size={22} />}
                <div>
                  <div className="text-xs text-[var(--slovo-ink-muted)]">{copy.cet6.scoreReport}</div>
                  <div className="font-mono-tabular text-2xl font-semibold text-[var(--slovo-emerald)]">
                    {latestReport.totalScaled} / 710 · {latestReport.bandLabel[locale]}
                  </div>
                </div>
              </div>
              <div className="font-mono-tabular text-xs text-[var(--slovo-ink-muted)]">
                W {latestReport.partScaled.writing} · L {latestReport.partScaled.listening} · R{' '}
                {latestReport.partScaled.reading} · T {latestReport.partScaled.translation}
              </div>
            </LiquidGlassSurface>
          )}

          {/* PART I: WRITING */}
          {activePart === 'writing' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <LiquidGlassSurface material={material} radius="card" className="lg:col-span-5 p-6 space-y-4">
                <div className="text-xs font-semibold text-[var(--slovo-emerald)]">
                  {locale === 'zh-CN' ? activePaper.writing.genreLabelZh : activePaper.writing.genreLabelRu}
                </div>
                <p className="text-sm text-[var(--slovo-ink)] leading-relaxed">
                  <InteractiveText text={activePaper.writing.promptEn} />
                </p>
                <p className="text-xs text-[var(--slovo-ink-muted)]">
                  {locale === 'zh-CN' ? activePaper.writing.promptZh : activePaper.writing.promptRu}
                </p>

                {activePaper.writing.chartData && (
                  <div className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-2.5">
                    {activePaper.writing.chartData.map((row) => (
                      <div key={row.label} className="space-y-1 text-xs">
                        <div className="flex justify-between font-mono-tabular">
                          <span>{row.label}</span>
                          <span>
                            2020: {row.value2020}{row.unit} → 2026: {row.value2026}{row.unit}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--slovo-border)] overflow-hidden">
                          <div
                            className="h-full bg-[var(--slovo-emerald)]"
                            style={{ width: `${Math.min(100, row.value2026)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 5 Grade A Blueprints */}
                <div className="space-y-2 pt-2 border-t border-[var(--slovo-border)]">
                  <div className="text-xs font-semibold text-[var(--slovo-ink)]">
                    {locale === 'zh-CN' ? '高分结构蓝图' : '5 схем эссе на высший балл'}
                  </div>
                  {GRADE_A_BLUEPRINTS.slice(0, 3).map((bp) => (
                    <details
                      key={bp.id}
                      open={bp.id === activePaper.writing.recommendedBlueprintId}
                      className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3 text-xs"
                    >
                      <summary className="cursor-pointer font-medium text-[var(--slovo-ink)]">
                        {locale === 'zh-CN' ? bp.nameZh : bp.nameRu}
                      </summary>
                      <div className="mt-2 space-y-1 text-[var(--slovo-ink-muted)]">
                        {bp.structureEn.map((s, idx) => (
                          <p key={idx}>
                            <InteractiveText text={s} />
                          </p>
                        ))}
                      </div>
                    </details>
                  ))}
                </div>
              </LiquidGlassSurface>

              <LiquidGlassSurface material={material} radius="card" className="lg:col-span-7 p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular text-[var(--slovo-ink-muted)]">
                    {copy.cet6.wordCount}: <strong className="text-[var(--slovo-ink)]">{essayWordCount}</strong> / 150–200
                  </span>
                  <span className="font-mono-tabular text-[var(--slovo-emerald)]">
                    {locale === 'zh-CN' ? 'C1 学术分' : 'Оценка C1'}: {essayEval.score}/100 ·{' '}
                    {locale === 'zh-CN' ? '陷阱' : 'Ловушки'}: {essayTraps.length}
                  </span>
                </div>

                <textarea
                  value={essayText}
                  onChange={(e) => setEssayText(e.target.value)}
                  rows={10}
                  placeholder={
                    locale === 'zh-CN'
                      ? '请在此撰写 150–200 词六级学术短文…'
                      : 'Напишите эссе CET-6 объёмом 150–200 слов…'
                  }
                  className="w-full rounded-[16px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-subtle)] p-4 text-sm text-[var(--slovo-ink)] leading-relaxed focus:outline-none focus:border-[var(--slovo-emerald)]"
                />

                {/* Grade A Checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    locale === 'zh-CN' ? '无零介词与不及物误被动' : 'Нет ошибок предлогов и пассива',
                    locale === 'zh-CN' ? '包含 1 处 C1 倒装或让步句' : 'Есть инверсия или уступка C1',
                    locale === 'zh-CN' ? '词数稳定在 150–200 词区间' : 'Объём строго 150–200 слов',
                    locale === 'zh-CN' ? '替换 Many people think 等套话' : 'Заменены клише уровня B1',
                  ].map((label, idx) => (
                    <label key={idx} className="flex items-center gap-2 text-[var(--slovo-ink-muted)]">
                      <input
                        type="checkbox"
                        checked={checklist[idx]}
                        onChange={() =>
                          setChecklist((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                        }
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                {(examMode === 'practice' || submitted) && (
                  <div className="pt-2 space-y-3">
                    <button
                      type="button"
                      onClick={() => setShowWritingModel((s) => !s)}
                      className="h-9 px-4 rounded-[10px] border border-[var(--slovo-emerald)] text-[var(--slovo-emerald)] text-xs font-medium"
                    >
                      {copy.cet6.modelKey}
                    </button>
                    {showWritingModel && (
                      <div className="rounded-[14px] bg-[var(--slovo-emerald-soft)] p-4 text-sm text-[var(--slovo-ink)] leading-relaxed">
                        <InteractiveText text={activePaper.writing.modelC1En} />
                      </div>
                    )}
                  </div>
                )}
              </LiquidGlassSurface>
            </div>
          )}

          {/* PART II: LISTENING */}
          {activePart === 'listening' && (
            <div className="space-y-5">
              {/* Practice Controls: Speed + Numbers Rapid Drill */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {examMode === 'practice' && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[var(--slovo-ink-muted)]">{copy.learn.speedLabel}:</span>
                    {[0.85, 1.0, 1.1, 1.2].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setListenRate(r)}
                        className={`px-2.5 py-1 rounded-[8px] font-mono-tabular ${
                          listenRate === r
                            ? 'bg-[var(--slovo-emerald)] text-[#F7F5F0]'
                            : 'bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)]'
                        }`}
                      >
                        {r.toFixed(2)}x
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowNumbersDrill((s) => !s)}
                  className="h-9 px-3.5 rounded-[10px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)]"
                >
                  {copy.cet6.numbersDrill}
                </button>
              </div>

              {showNumbersDrill && (
                <LiquidGlassSurface material={material} radius="card" className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-xs font-semibold text-[var(--slovo-emerald)]">
                      {copy.cet6.numbersDrill} ({numDrillIdx + 1}/{NUMBERS_RAPID_DRILL.length})
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => audioEngine.speakPassage(numItem.spokenEn, listenRate)}
                        className="h-9 px-3.5 rounded-[10px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium flex items-center gap-1.5"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{copy.controls.playAudio}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNumDrillIdx((i) => (i + 1) % NUMBERS_RAPID_DRILL.length);
                          setNumDrillChoice(null);
                        }}
                        className="h-9 px-3 rounded-[10px] border border-[var(--slovo-border)] text-xs"
                      >
                        {copy.controls.next}
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-[var(--slovo-ink)]">
                    {locale === 'zh-CN' ? numItem.questionZh : numItem.questionRu}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {numOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setNumDrillChoice(opt);
                          audioEngine.playTaptic(opt === numItem.answer ? 'success' : 'collapse');
                        }}
                        className={`h-10 rounded-[10px] border font-mono-tabular text-xs font-medium ${
                          numDrillChoice === opt
                            ? opt === numItem.answer
                              ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]'
                              : 'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)] text-[var(--slovo-danger)]'
                            : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </LiquidGlassSurface>
              )}

              {/* Listening Sections A, B, C */}
              {activePaper.listening.map((block) => {
                const playCount = playedBlocks[block.id] ?? 0;
                const locked = examMode === 'exam' && playCount >= 1 && !submitted;
                return (
                  <LiquidGlassSurface key={block.id} material={material} radius="card" className="p-6 space-y-4">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <div className="text-xs font-mono-tabular text-[var(--slovo-emerald)]">
                          Section {block.section} · {block.section === 'C' ? '2% / Q' : '1% / Q'}
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                          {locale === 'zh-CN' ? block.titleZh : block.titleRu}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            setPlayedBlocks((prev) => ({ ...prev, [block.id]: (prev[block.id] ?? 0) + 1 }));
                            audioEngine.speakPassage(block.scriptEn, examMode === 'exam' ? 1.0 : listenRate);
                          }}
                          className="h-10 px-4 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium flex items-center gap-2 disabled:opacity-40 whitespace-nowrap"
                        >
                          <Volume2 className="h-4 w-4" />
                          <span>
                            {locked ? copy.cet6.onePlayLocked : copy.controls.playAudio}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => audioEngine.stopSpeech()}
                          className="h-10 px-3 rounded-[12px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-ink-muted)]"
                        >
                          {copy.controls.stopAudio}
                        </button>
                      </div>
                    </div>

                    {/* Transcript locked in Exam Mode until submission */}
                    {examMode === 'practice' || submitted ? (
                      <details className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 text-xs">
                        <summary className="cursor-pointer font-medium text-[var(--slovo-ink)]">
                          {locale === 'zh-CN' ? '听力原文与' : 'Транскрипт и '}
                          {copy.cet6.paraphraseRadar}
                        </summary>
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--slovo-ink)]">
                          <InteractiveText text={block.scriptEn} />
                        </p>
                      </details>
                    ) : (
                      <p className="text-xs text-[var(--slovo-ink-faint)]">
                        {copy.cet6.transcriptLocked}
                      </p>
                    )}

                    <div className="space-y-4">
                      {block.questions.map((q, qIdx) => {
                        const chosen = listeningAnswers[q.id];
                        const isFlagged = flaggedIds.includes(q.id);
                        return (
                          <div
                            key={q.id}
                            className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <p className="text-sm font-medium text-[var(--slovo-ink)]">
                                <span className="font-mono-tabular text-[var(--slovo-emerald)] mr-2">
                                  Q{qIdx + 1}.
                                </span>
                                <InteractiveText text={q.promptEn} />
                              </p>
                              <button
                                type="button"
                                onClick={() => toggleFlag(q.id)}
                                className={`shrink-0 h-7 px-2 rounded-[8px] text-[11px] flex items-center gap-1 ${
                                  isFlagged
                                    ? 'bg-[var(--slovo-warn-soft)] text-[var(--slovo-warn)]'
                                    : 'text-[var(--slovo-ink-faint)]'
                                }`}
                              >
                                <Flag className="h-3 w-3" />
                                <span>{isFlagged ? copy.cet6.flagged : copy.cet6.flagQuestion}</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {q.options.map((opt, oIdx) => {
                                const letter = String.fromCharCode(65 + oIdx);
                                const isPicked = chosen === oIdx;
                                const showKey = submitted || (examMode === 'practice' && chosen !== undefined);
                                const isCorrect = oIdx === q.answerIndex;
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() => {
                                      audioEngine.playTaptic('wordTap');
                                      setListeningAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                    }}
                                    className={`text-left p-3 rounded-[12px] border text-xs transition ${
                                      showKey && isCorrect
                                        ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)]'
                                        : isPicked && showKey && !isCorrect
                                          ? 'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)]'
                                          : isPicked
                                            ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-bg-elevated)]'
                                            : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)]'
                                    }`}
                                  >
                                    <span className="font-mono-tabular font-semibold mr-2">{letter}.</span>
                                    <InteractiveText text={opt} />
                                  </button>
                                );
                              })}
                            </div>

                            {(submitted || (examMode === 'practice' && chosen !== undefined)) && (
                              <div className="pt-1 text-xs space-y-1 text-[var(--slovo-ink-muted)]">
                                <div className="text-[var(--slovo-emerald)] font-medium">
                                  {copy.cet6.paraphraseRadar}: &ldquo;{q.paraphrase.spoken}&rdquo; ↔ &ldquo;{q.paraphrase.optionSynonym}&rdquo;
                                  {q.attitudeMarker && ` · ${copy.cet6.attitudeShift}: ${q.attitudeMarker}`}
                                </div>
                                <p>{locale === 'zh-CN' ? q.explanationZh : q.explanationRu}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </LiquidGlassSurface>
                );
              })}
            </div>
          )}

          {/* PART III: READING */}
          {activePart === 'reading' && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 flex-wrap">
                {(['A', 'B', 'C'] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setReadingSection(sec)}
                    className={`h-9 px-4 rounded-[10px] border text-xs font-medium ${
                      readingSection === sec
                        ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]'
                        : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink-muted)]'
                    }`}
                  >
                    {sec === 'A'
                      ? locale === 'zh-CN'
                        ? 'Section A · 选词填空 (5%)'
                        : 'Секция A · Выбор слов (5%)'
                      : sec === 'B'
                        ? locale === 'zh-CN'
                          ? 'Section B · 长篇匹配 (10%)'
                          : 'Секция B · Сопоставление (10%)'
                        : locale === 'zh-CN'
                          ? 'Section C · 仔细阅读 (20%)'
                          : 'Секция C · Детальное чтение (20%)'}
                  </button>
                ))}
              </div>

              {/* Section A: Banked Cloze */}
              {readingSection === 'A' && (
                <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                      <InteractiveText text={activePaper.reading.bankedCloze.titleEn} />
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowPosSprint((s) => !s)}
                      className="h-8 px-3 rounded-[10px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-emerald)]"
                    >
                      {copy.cet6.posSprint}: {showPosSprint ? (locale === 'zh-CN' ? '开' : 'ВКЛ') : (locale === 'zh-CN' ? '关' : 'ВЫКЛ')}
                    </button>
                  </div>

                  {/* 15-word bank */}
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {activePaper.reading.bankedCloze.wordBank.map((w) => (
                      <div
                        key={w.code}
                        className="rounded-[10px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] px-3 py-2 text-xs flex items-center justify-between gap-1"
                      >
                        <span className="font-mono-tabular font-semibold text-[var(--slovo-emerald)]">
                          {w.code}
                        </span>
                        <span className="truncate">
                          <InteractiveText text={w.word} />
                        </span>
                        {showPosSprint && (
                          <span className="font-mono-tabular text-[10px] text-[var(--slovo-ink-faint)]">
                            {w.pos}{w.polarity}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Passage with 10 interactive blank selectors */}
                  <p className="text-sm leading-loose text-[var(--slovo-ink)]">
                    {activePaper.reading.bankedCloze.passageSegments.map((seg, idx) => (
                      <React.Fragment key={idx}>
                        <InteractiveText text={seg} />
                        {idx < activePaper.reading.bankedCloze.answers.length && (
                          <select
                            aria-label={`Blank ${idx + 1}`}
                            value={clozeAnswers[idx] ?? ''}
                            onChange={(e) =>
                              setClozeAnswers((prev) => ({ ...prev, [idx]: e.target.value }))
                            }
                            className="mx-1.5 inline-block h-7 rounded-[8px] border border-[var(--slovo-emerald)]/50 bg-[var(--slovo-bg-elevated)] px-2 font-mono-tabular text-xs font-semibold text-[var(--slovo-emerald)]"
                          >
                            <option value="">[{idx + 1}]</option>
                            {activePaper.reading.bankedCloze.wordBank.map((w) => (
                              <option key={w.code} value={w.code}>
                                {w.code}. {w.word}
                              </option>
                            ))}
                          </select>
                        )}
                      </React.Fragment>
                    ))}
                  </p>
                </LiquidGlassSurface>
              )}

              {/* Section B: Long-Passage Information Matching */}
              {readingSection === 'B' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <LiquidGlassSurface material={material} radius="card" className="lg:col-span-7 p-6 space-y-4 max-h-[580px] overflow-y-auto">
                    <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                      <InteractiveText text={activePaper.reading.longMatching.titleEn} />
                    </h3>
                    {activePaper.reading.longMatching.paragraphs.map((para) => (
                      <div key={para.letter} className="space-y-1 text-sm leading-relaxed text-[var(--slovo-ink)]">
                        <span className="font-mono-tabular font-semibold text-[var(--slovo-emerald)] mr-2">
                          [{para.letter}]
                        </span>
                        <InteractiveText
                          text={para.textEn}
                          highlightPhrases={examMode === 'practice' || submitted ? [para.anchorPhrase] : undefined}
                        />
                      </div>
                    ))}
                  </LiquidGlassSurface>

                  <LiquidGlassSurface material={material} radius="card" className="lg:col-span-5 p-6 space-y-3">
                    {activePaper.reading.longMatching.statements.map((st, idx) => {
                      const val = matchingAnswers[st.id] ?? '';
                      const isRight = val === st.answerLetter;
                      return (
                        <div
                          key={st.id}
                          className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3.5 space-y-2 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[var(--slovo-ink)] leading-relaxed">
                              <strong className="font-mono-tabular text-[var(--slovo-emerald)] mr-1.5">
                                {idx + 1}.
                              </strong>
                              <InteractiveText text={st.statementEn} />
                            </p>
                            <select
                              aria-label={`Statement ${idx + 1}`}
                              value={val}
                              onChange={(e) =>
                                setMatchingAnswers((prev) => ({ ...prev, [st.id]: e.target.value }))
                              }
                              className="h-8 rounded-[8px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-elevated)] px-2 font-mono-tabular text-xs font-semibold"
                            >
                              <option value="">—</option>
                              {activePaper.reading.longMatching.paragraphs.map((p) => (
                                <option key={p.letter} value={p.letter}>
                                  [{p.letter}]
                                </option>
                              ))}
                            </select>
                          </div>
                          {(submitted || (examMode === 'practice' && val)) && (
                            <p className={isRight ? 'text-[var(--slovo-emerald)]' : 'text-[var(--slovo-danger)]'}>
                              [{st.answerLetter}] · {locale === 'zh-CN' ? st.noteZh : st.noteRu}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </LiquidGlassSurface>
                </div>
              )}

              {/* Section C: Careful Reading (2 Passages) */}
              {readingSection === 'C' && (
                <div className="space-y-6">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowExtremeDetector((s) => !s)}
                      className="h-8 px-3 rounded-[10px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-warn)]"
                    >
                      {copy.cet6.extremeWordDetector}: {showExtremeDetector ? (locale === 'zh-CN' ? '开' : 'ВКЛ') : (locale === 'zh-CN' ? '关' : 'ВЫКЛ')}
                    </button>
                  </div>
                  {activePaper.reading.carefulPassages.map((passage) => (
                    <div key={passage.id} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <LiquidGlassSurface material={material} radius="card" className="lg:col-span-7 p-6 space-y-3">
                        <div className="text-xs text-[var(--slovo-emerald)] font-medium">
                          {passage.topicTag}
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                          <InteractiveText text={passage.titleEn} />
                        </h3>
                        {passage.paragraphs.map((para, pIdx) => (
                          <p key={pIdx} className="text-sm leading-relaxed text-[var(--slovo-ink)]">
                            <InteractiveText text={para} />
                          </p>
                        ))}
                        {(examMode === 'practice' || submitted) && (
                          <div className="rounded-[12px] bg-[var(--slovo-emerald-soft)] p-3 text-xs text-[var(--slovo-emerald)]">
                            <strong>{copy.cet6.authorAttitude}:</strong>{' '}
                            {locale === 'zh-CN' ? passage.authorAttitude.zh : passage.authorAttitude.ru}
                          </div>
                        )}
                      </LiquidGlassSurface>

                      <LiquidGlassSurface material={material} radius="card" className="lg:col-span-5 p-6 space-y-4">
                        {passage.questions.map((q, qIdx) => {
                          const chosen = carefulAnswers[q.id];
                          return (
                            <div key={q.id} className="space-y-2 text-xs">
                              <p className="text-sm font-medium text-[var(--slovo-ink)]">
                                <span className="font-mono-tabular text-[var(--slovo-emerald)] mr-1.5">
                                  Q{qIdx + 1}.
                                </span>
                                <InteractiveText text={q.promptEn} />
                              </p>
                              <div className="space-y-1.5">
                                {q.options.map((opt, oIdx) => {
                                  const isPicked = chosen === oIdx;
                                  const reveal = submitted || (examMode === 'practice' && chosen !== undefined);
                                  const isCorrect = oIdx === q.answerIndex;
                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      onClick={() =>
                                        setCarefulAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                      }
                                      className={`w-full text-left p-3 rounded-[12px] border transition ${
                                        reveal && isCorrect
                                          ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)]'
                                          : reveal && isPicked && !isCorrect
                                            ? 'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)]'
                                            : isPicked
                                              ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-bg-subtle)]'
                                              : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)]'
                                      }`}
                                    >
                                      <InteractiveText
                                        text={opt}
                                        highlightPhrases={
                                          showExtremeDetector && examMode === 'practice' ? q.extremeTraps : undefined
                                        }
                                      />
                                    </button>
                                  );
                                })}
                              </div>
                              {(submitted || (examMode === 'practice' && chosen !== undefined)) && (
                                <p className="text-[var(--slovo-ink-muted)]">
                                  {locale === 'zh-CN' ? q.explanationZh : q.explanationRu}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </LiquidGlassSurface>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PART IV: TRANSLATION */}
          {activePart === 'translation' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <LiquidGlassSurface material={material} radius="card" className="lg:col-span-5 p-6 space-y-4">
                <div className="text-xs font-semibold text-[var(--slovo-emerald)]">
                  {locale === 'zh-CN' ? activePaper.translation.topicZh : activePaper.translation.topicRu}
                </div>
                <p className="text-sm leading-relaxed text-[var(--slovo-ink)]">
                  {locale === 'zh-CN' ? activePaper.translation.sourceZh : activePaper.translation.sourceRu}
                </p>
                <div className="space-y-2 pt-3 border-t border-[var(--slovo-border)]">
                  {activePaper.translation.clauses.map((cl, idx) => (
                    <div key={idx} className="rounded-[12px] bg-[var(--slovo-bg-subtle)] p-3 text-xs space-y-1">
                      <p className="text-[var(--slovo-ink)]">{locale === 'zh-CN' ? cl.zh : cl.ru}</p>
                      {(examMode === 'practice' || submitted) && (
                        <p className="text-[var(--slovo-emerald)]">
                          <InteractiveText text={cl.hintEn} />
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </LiquidGlassSurface>

              <LiquidGlassSurface material={material} radius="card" className="lg:col-span-7 p-6 space-y-4">
                <textarea
                  value={translationText}
                  onChange={(e) => setTranslationText(e.target.value)}
                  rows={8}
                  placeholder={
                    locale === 'zh-CN'
                      ? '请逐句将左侧中文段落译为 C1 级学术英语…'
                      : 'Переведите абзац слева на академический английский уровня C1…'
                  }
                  className="w-full rounded-[16px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-subtle)] p-4 text-sm text-[var(--slovo-ink)] leading-relaxed focus:outline-none focus:border-[var(--slovo-emerald)]"
                />

                {/* NEEA 5-Band Self/Rubric Selector */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--slovo-ink-muted)]">
                    {copy.cet6.neeaBandRubric}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {([14, 11, 8, 5, 2] as const).map((band) => (
                      <button
                        key={band}
                        type="button"
                        onClick={() => setTranslationSelfBand(band)}
                        className={`h-9 px-3.5 rounded-[10px] border font-mono-tabular text-xs font-semibold ${
                          translationSelfBand === band
                            ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald)] text-[#F7F5F0]'
                            : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink)]'
                        }`}
                      >
                        {band} / 15
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowTranslationKey((s) => !s)}
                      className="h-9 px-4 rounded-[10px] border border-[var(--slovo-emerald)] text-[var(--slovo-emerald)] text-xs font-medium"
                    >
                      {copy.cet6.modelKey}
                    </button>
                  </div>
                </div>

                {(showTranslationKey || submitted) && (
                  <div className="rounded-[16px] bg-[var(--slovo-emerald-soft)] p-4 space-y-3">
                    <p className="text-sm leading-relaxed text-[var(--slovo-ink)]">
                      <InteractiveText
                        text={activePaper.translation.modelC1En}
                        highlightPhrases={activePaper.translation.highlights.map((h) => h.phrase)}
                      />
                    </p>
                    <div className="space-y-1.5 text-xs">
                      {activePaper.translation.highlights.map((h, i) => (
                        <div key={i} className="text-[var(--slovo-ink-muted)]">
                          <strong className="text-[var(--slovo-emerald)]">{h.phrase}</strong> —{' '}
                          {locale === 'zh-CN' ? h.techniqueZh : h.techniqueRu}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </LiquidGlassSurface>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 2025-2026 PREDICTIONS DOSSIERS */}
      {subTab === 'predictions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PREDICTED_2025_2026_TOPICS.map((topic) => (
            <LiquidGlassSurface key={topic.id} material={material} radius="card" className="p-6 space-y-4">
              <div className="flex items-center justify-between text-xs text-[var(--slovo-ink-muted)]">
                <span>
                  #{topic.rank} · {topic.domainTag}
                </span>
                <span className="font-mono-tabular font-semibold text-[var(--slovo-emerald)]">
                  {topic.probabilityPct}%
                </span>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                  {locale === 'zh-CN' ? topic.titleZh : topic.titleRu}
                </h3>
                <p className="text-xs text-[var(--slovo-ink-muted)] mt-0.5">
                  <InteractiveText text={topic.titleEn} />
                </p>
              </div>
              <p className="text-xs text-[var(--slovo-ink)] leading-relaxed">
                {locale === 'zh-CN' ? topic.rationaleZh : topic.rationaleRu}
              </p>
              <div className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3.5 text-xs space-y-1.5">
                <div className="font-medium text-[var(--slovo-ink)]">
                  <InteractiveText text={topic.writingAngleEn} />
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[var(--slovo-ink-muted)]">
                  {topic.translationKeywords.map((kw) => (
                    <span key={kw.en}>
                      <InteractiveText text={kw.en} /> ({locale === 'zh-CN' ? kw.zh : kw.ru})
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setResearchSeedPrompt(topic.researchQuery);
                  setSubTab('research');
                }}
                className="h-9 px-3.5 rounded-[10px] border border-[var(--slovo-emerald)] text-[var(--slovo-emerald)] text-xs font-medium"
              >
                {copy.cet6.researchTab} →
              </button>
            </LiquidGlassSurface>
          ))}
        </div>
      )}

      {/* TAB 4: AUTONOMOUS DEEP RESEARCH */}
      {subTab === 'research' && (
        <DeepResearchPanel
          locale={locale}
          material={material}
          records={researchRecords}
          initialPrompt={researchSeedPrompt}
          onSaveRecord={onSaveResearch}
        />
      )}
    </div>
  );
};
