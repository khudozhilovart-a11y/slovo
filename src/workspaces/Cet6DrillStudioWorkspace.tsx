import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpenCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  FilePenLine,
  Headphones,
  Languages,
  ListChecks,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  Cet6DrillCategory,
  DrillProgressRecord,
  Locale,
  MaterialMode,
} from '../types/slovo';
import { PRECISION_EXERCISES } from '../data/advancedExercises';
import {
  CLOZE_DRILLS,
  LISTENING_DRILLS,
  READING_DRILLS,
  TRANSLATION_DRILLS,
  WRITING_DRILLS,
  checkDictationAnswer,
  evaluateKeywordCoverage,
  gradeBankedClozeDrill,
} from '../data/cet6DrillBank';
import { DRILL_PILLAR_THEORY } from '../data/theoryCompendium';
import { audioEngine } from '../lib/audioEngine';
import { tCopy } from '../lib/i18n';
import { evaluateRegisterPrecision, scanAcademicTraps } from '../lib/trapScanner';
import { InlineTheoryPanel } from '../components/InlineTheoryPanel';
import { InteractiveText } from '../components/InteractiveText';
import { LiquidGlassSurface } from '../components/LiquidGlassSurface';
import { PrecisionArenaPanel } from '../components/PrecisionArenaPanel';
import { StudioAudioButton } from '../components/StudioAudioButton';

interface Cet6DrillStudioWorkspaceProps {
  locale: Locale;
  material: MaterialMode;
  initialCategory?: Cet6DrillCategory;
  drillProgress: Record<string, DrillProgressRecord>;
  onRecordDrillResult: (drillId: string, category: Cet6DrillCategory, accuracy: number) => void;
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
}

const SPRING_PILL = { type: 'spring' as const, stiffness: 460, damping: 34, mass: 0.8 };

export const Cet6DrillStudioWorkspace: React.FC<Cet6DrillStudioWorkspaceProps> = ({
  locale,
  material,
  initialCategory,
  drillProgress,
  onRecordDrillResult,
  onLogMistake,
}) => {
  const copy = tCopy(locale);
  const d = copy.drills;

  const [category, setCategory] = useState<Cet6DrillCategory>(initialCategory ?? 'listening');
  const [listenIdx, setListenIdx] = useState(0);
  const [clozeIdx, setClozeIdx] = useState(0);
  const [readIdx, setReadIdx] = useState(0);
  const [transIdx, setTransIdx] = useState(0);
  const [writeIdx, setWriteIdx] = useState(0);

  // Listening state
  const [listenChoices, setListenChoices] = useState<Record<string, number>>({});
  const [listenSubmitted, setListenSubmitted] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [dictationInput, setDictationInput] = useState('');
  const [listenRate, setListenRate] = useState<number>(1.0);

  // Cloze state
  const [clozeAnswers, setClozeAnswers] = useState<Record<number, string>>({});
  const [activeBlank, setActiveBlank] = useState<number>(0);
  const [clozeSubmitted, setClozeSubmitted] = useState(false);
  const [showPosHints, setShowPosHints] = useState(true);

  // Reading state
  const [readChoices, setReadChoices] = useState<Record<string, number>>({});
  const [readSubmitted, setReadSubmitted] = useState(false);
  const [showTraps, setShowTraps] = useState(true);

  // Translation state
  const [transInput, setTransInput] = useState('');
  const [showTransModel, setShowTransModel] = useState(false);

  // Writing state
  const [writeInput, setWriteInput] = useState('');
  const [showWriteModel, setShowWriteModel] = useState(false);

  const activeListen = LISTENING_DRILLS[listenIdx % LISTENING_DRILLS.length];
  const activeCloze = CLOZE_DRILLS[clozeIdx % CLOZE_DRILLS.length];
  const activeRead = READING_DRILLS[readIdx % READING_DRILLS.length];
  const activeTrans = TRANSLATION_DRILLS[transIdx % TRANSLATION_DRILLS.length];
  const activeWrite = WRITING_DRILLS[writeIdx % WRITING_DRILLS.length];

  const completedTotal = useMemo(
    () => Object.values(drillProgress).filter((r) => r.bestAccuracy >= 0.7).length,
    [drillProgress]
  );

  const totalBankUnits =
    LISTENING_DRILLS.length +
    CLOZE_DRILLS.length +
    READING_DRILLS.length +
    TRANSLATION_DRILLS.length +
    WRITING_DRILLS.length +
    PRECISION_EXERCISES.length;

  const categories: Array<{
    key: Cet6DrillCategory;
    label: string;
    count: number;
    icon: React.FC<{ className?: string }>;
  }> = [
    { key: 'listening', label: d.catListening, count: LISTENING_DRILLS.length, icon: Headphones },
    { key: 'cloze', label: d.catCloze, count: CLOZE_DRILLS.length, icon: ListChecks },
    { key: 'reading', label: d.catReading, count: READING_DRILLS.length, icon: BookOpenCheck },
    { key: 'translation', label: d.catTranslation, count: TRANSLATION_DRILLS.length, icon: Languages },
    { key: 'writing', label: d.catWriting, count: WRITING_DRILLS.length, icon: FilePenLine },
    {
      key: 'precision',
      label: locale === 'zh-CN' ? '精准辨析竞技场' : 'Арена точности C1–C2',
      count: PRECISION_EXERCISES.length,
      icon: Sparkles,
    },
  ];

  // Handlers for Listening Drill
  const handleSelectListening = (idx: number) => {
    audioEngine.stopSpeech();
    audioEngine.playTaptic('switch');
    setListenIdx(idx);
    setListenChoices({});
    setListenSubmitted(false);
    setShowScript(false);
    setDictationInput('');
  };

  const handleSubmitListening = () => {
    let right = 0;
    const total = activeListen.questions.length + 1; // +1 for dictation
    for (const q of activeListen.questions) {
      if (listenChoices[q.id] === q.answerIndex) {
        right += 1;
      } else {
        onLogMistake({
          source: 'listening',
          refId: q.id,
          title: `${activeListen.topicTag} · ${q.promptEn.slice(0, 46)}`,
          promptEn: q.promptEn,
          userAnswer:
            listenChoices[q.id] !== undefined ? q.options[listenChoices[q.id]] : '(Unanswered)',
          correctAnswer: q.options[q.answerIndex],
          explanationZh: q.explanationZh,
          explanationRu: q.explanationRu,
        });
      }
    }
    const dictOk = checkDictationAnswer(dictationInput, activeListen.dictationAnswer);
    if (dictOk) {
      right += 1;
    } else if (dictationInput.trim().length > 0) {
      onLogMistake({
        source: 'listening',
        refId: `${activeListen.id}-dict`,
        title: `Dictation · ${activeListen.dictationAnswer}`,
        promptEn: activeListen.dictationPromptEn,
        userAnswer: dictationInput,
        correctAnswer: activeListen.dictationAnswer,
        explanationZh: `精听关键词：${activeListen.dictationAnswer}`,
        explanationRu: `Ключевой термин диктанта: ${activeListen.dictationAnswer}`,
      });
    }
    const acc = right / total;
    audioEngine.playTaptic(acc >= 0.7 ? 'success' : 'collapse');
    setListenSubmitted(true);
    setShowScript(true);
    onRecordDrillResult(activeListen.id, 'listening', acc);
  };

  // Handlers for Banked Cloze Drill
  const handleSelectCloze = (idx: number) => {
    audioEngine.playTaptic('switch');
    setClozeIdx(idx);
    setClozeAnswers({});
    setActiveBlank(0);
    setClozeSubmitted(false);
  };

  const clozeGrade = useMemo(
    () => gradeBankedClozeDrill(activeCloze, clozeAnswers),
    [activeCloze, clozeAnswers]
  );

  const handleSubmitCloze = () => {
    setClozeSubmitted(true);
    audioEngine.playTaptic(clozeGrade.accuracy >= 0.7 ? 'success' : 'collapse');
    onRecordDrillResult(activeCloze.id, 'cloze', clozeGrade.accuracy);
    for (const idx of clozeGrade.wrongIndices) {
      const code = activeCloze.answers[idx];
      const word = activeCloze.wordBank.find((w) => w.code === code)?.word ?? code;
      onLogMistake({
        source: 'reading',
        refId: `${activeCloze.id}-b${idx}`,
        title: `${activeCloze.titleEn} · Blank #${idx + 1}`,
        promptEn: `${activeCloze.segments[idx]} [____] ${activeCloze.segments[idx + 1]}`,
        userAnswer: clozeAnswers[idx] || '(Blank)',
        correctAnswer: `${code} (${word})`,
        explanationZh: activeCloze.explanationsZh[idx],
        explanationRu: activeCloze.explanationsRu[idx],
      });
    }
  };

  // Handlers for Careful Reading Drill
  const handleSelectReading = (idx: number) => {
    audioEngine.playTaptic('switch');
    setReadIdx(idx);
    setReadChoices({});
    setReadSubmitted(false);
  };

  const handleSubmitReading = () => {
    let right = 0;
    for (const q of activeRead.questions) {
      if (readChoices[q.id] === q.answerIndex) {
        right += 1;
      } else {
        onLogMistake({
          source: 'reading',
          refId: q.id,
          title: `${activeRead.titleEn} · Q`,
          promptEn: q.promptEn,
          userAnswer: readChoices[q.id] !== undefined ? q.options[readChoices[q.id]] : '(Unanswered)',
          correctAnswer: q.options[q.answerIndex],
          explanationZh: q.explanationZh,
          explanationRu: q.explanationRu,
        });
      }
    }
    const acc = right / Math.max(1, activeRead.questions.length);
    audioEngine.playTaptic(acc >= 0.7 ? 'success' : 'collapse');
    setReadSubmitted(true);
    onRecordDrillResult(activeRead.id, 'reading', acc);
  };

  // Translation & Writing live evaluators
  const transEval = useMemo(
    () => evaluateKeywordCoverage(transInput, activeTrans.requiredKeywords),
    [transInput, activeTrans]
  );
  const transTraps = useMemo(() => scanAcademicTraps(transInput), [transInput]);

  const writeEval = useMemo(
    () => evaluateKeywordCoverage(writeInput, activeWrite.targetKeywords),
    [writeInput, activeWrite]
  );
  const writePrecision = useMemo(() => evaluateRegisterPrecision(writeInput), [writeInput]);

  const usedClozeCodes = new Set(Object.values(clozeAnswers));

  return (
    <div className="space-y-6">
      {/* Studio Heading & Offline Progress Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-[var(--slovo-ink)]">
            {d.heading}
          </h1>
          <p className="text-sm text-[var(--slovo-ink-muted)] mt-1">
            {d.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-[var(--slovo-ink-muted)] font-mono-tabular">
          <span>
            {d.offlineReadyLabel}: {totalBankUnits} {d.setsUnit}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[var(--slovo-primary)] font-semibold">
            {d.completedLabel}: {completedTotal}/{totalBankUnits}
          </span>
        </div>
      </div>

      {/* 5 Written CET-6 Pillar Tabs */}
      <div
        role="tablist"
        aria-label={d.heading}
        className="flex items-center gap-1.5 p-1.5 rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] overflow-x-auto"
      >
        {categories.map(({ key, label, count, icon: Icon }) => {
          const active = category === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                audioEngine.stopSpeech();
                audioEngine.playTaptic('switch');
                setCategory(key);
              }}
              className={`relative h-10 px-3.5 rounded-[12px] text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition ${
                active
                  ? 'text-[#FAF7F2]'
                  : 'text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="drill-category-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-[12px] bg-[var(--slovo-primary)]"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{label}</span>
              <span
                className={`relative z-10 font-mono-tabular text-[11px] ${
                  active ? 'text-[#FAF7F2]/80' : 'text-[var(--slovo-ink-faint)]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Contextual CET-6 Pillar Methodology & Strategy Theory Accordion */}
      <InlineTheoryPanel
        key={category}
        guide={DRILL_PILLAR_THEORY[category]}
        locale={locale}
      />

      {/* ====================================================================
          PILLAR 1: LISTENING PARAPHRASE & AUDIO DICTATION LAB
         ==================================================================== */}
      {category === 'listening' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Interactive Stage (8 cols) */}
          <LiquidGlassSurface material={material} className="lg:col-span-8 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[var(--slovo-ink-muted)] flex items-center gap-2">
                  <span>{activeListen.topicTag}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    #{listenIdx + 1} / {LISTENING_DRILLS.length}
                  </span>
                </div>
                <h2 className="font-display text-xl font-semibold text-[var(--slovo-ink)] mt-1">
                  {locale === 'zh-CN' ? activeListen.titleZh : activeListen.titleRu}
                </h2>
              </div>

              {/* Studio Neural Audio Player Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <StudioAudioButton
                  text={activeListen.scriptEn}
                  mode="passage"
                  rate={listenRate}
                  locale={locale}
                  size="md"
                  variant="solid"
                  label={d.playStudioAudio}
                />
                <div className="flex items-center gap-1 p-1 rounded-[10px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]">
                  {[0.85, 1.0, 1.15].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setListenRate(r)}
                      className={`h-7 px-2 rounded-[7px] font-mono-tabular text-[11px] transition ${
                        listenRate === r
                          ? 'bg-[var(--slovo-surface-solid)] text-[var(--slovo-primary)] font-semibold'
                          : 'text-[var(--slovo-ink-muted)]'
                      }`}
                    >
                      {r}×
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Script Toggle */}
            <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--slovo-ink)]">
                  {d.transcriptHeading}
                </span>
                <button
                  type="button"
                  onClick={() => setShowScript((s) => !s)}
                  className="h-8 px-3 rounded-[9px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-primary)] flex items-center gap-1.5 hover:bg-[var(--slovo-surface-solid)] whitespace-nowrap"
                >
                  {showScript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showScript ? d.hideScript : d.showScript}</span>
                </button>
              </div>
              {showScript ? (
                <p className="text-sm leading-relaxed text-[var(--slovo-ink)]">
                  <InteractiveText text={activeListen.scriptEn} />
                </p>
              ) : (
                <p className="text-xs text-[var(--slovo-ink-muted)]">
                  {d.blindListeningTip}
                </p>
              )}
            </div>

            {/* Dictation Cloze */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[var(--slovo-ink)]">
                {d.dictationHeading}
              </label>
              <p className="text-sm text-[var(--slovo-ink-muted)]">
                <InteractiveText text={activeListen.dictationPromptEn} />
              </p>
              <input
                type="text"
                value={dictationInput}
                onChange={(e) => setDictationInput(e.target.value)}
                placeholder={d.dictationPlaceholder}
                className="w-full h-11 px-4 rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border-strong)] text-sm text-[var(--slovo-ink)] focus:outline-none focus:border-[var(--slovo-primary)]"
              />
              {listenSubmitted && (
                <div
                  className={`text-xs flex items-center gap-1.5 font-medium ${
                    checkDictationAnswer(dictationInput, activeListen.dictationAnswer)
                      ? 'text-[var(--slovo-success)]'
                      : 'text-[var(--slovo-danger)]'
                  }`}
                >
                  {checkDictationAnswer(dictationInput, activeListen.dictationAnswer) ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>
                    {d.keyPhraseLabel}: {activeListen.dictationAnswer}
                  </span>
                </div>
              )}
            </div>

            {/* Listening MCQs */}
            <div className="space-y-4">
              {activeListen.questions.map((q, qIdx) => {
                const chosen = listenChoices[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-3"
                  >
                    <div className="text-sm font-medium text-[var(--slovo-ink)]">
                      <span className="font-mono-tabular text-[var(--slovo-primary)] mr-1.5">
                        Q{qIdx + 1}.
                      </span>
                      <InteractiveText text={q.promptEn} />
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isRight = oIdx === q.answerIndex;
                        let style =
                          'border-[var(--slovo-border)] bg-[var(--slovo-surface-solid)] text-[var(--slovo-ink)] hover:border-[var(--slovo-primary)]/45';
                        if (listenSubmitted) {
                          if (isRight) {
                            style =
                              'border-[var(--slovo-success)] bg-[var(--slovo-success-soft)] text-[var(--slovo-ink)] font-medium';
                          } else if (isSelected) {
                            style =
                              'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)] text-[var(--slovo-ink)]';
                          }
                        } else if (isSelected) {
                          style =
                            'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-ink)] font-medium';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              if (listenSubmitted) return;
                              audioEngine.playTaptic('switch');
                              setListenChoices((prev) => ({ ...prev, [q.id]: oIdx }));
                            }}
                            className={`text-left px-3.5 py-2.5 rounded-[11px] border text-xs leading-relaxed transition flex items-start gap-2.5 ${style}`}
                          >
                            <span className="font-mono-tabular font-semibold shrink-0">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {listenSubmitted && (
                      <div className="pt-2 border-t border-[var(--slovo-border)] text-xs text-[var(--slovo-ink-muted)] leading-relaxed">
                        {locale === 'zh-CN' ? q.explanationZh : q.explanationRu}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleSubmitListening}
                className="h-11 px-5 rounded-[12px] bg-[var(--slovo-primary)] hover:bg-[var(--slovo-primary-hover)] text-[#FAF7F2] text-xs font-medium whitespace-nowrap"
              >
                {d.checkAnswers}
              </button>
              <button
                type="button"
                onClick={() => handleSelectListening((listenIdx + 1) % LISTENING_DRILLS.length)}
                className="h-11 px-4 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
              >
                {d.nextDrill}
              </button>
            </div>
          </LiquidGlassSurface>

          {/* Right Deck: Paraphrase Radar & Drill Selector (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <LiquidGlassSurface material={material} className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--slovo-ink)]">
                {d.paraphraseInsight}
              </h3>
              <div className="space-y-2 text-xs">
                <div className="text-[var(--slovo-ink-muted)]">
                  {d.attitudeSignal}:{' '}
                  <span className="font-mono-tabular font-semibold text-[var(--slovo-amber)]">
                    {activeListen.attitudeCue}
                  </span>
                </div>
                {listenSubmitted ? (
                  <div className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3 space-y-1.5">
                    <div className="text-[var(--slovo-ink-muted)]">
                      Audio: <span className="text-[var(--slovo-ink)]">{activeListen.paraphrasePair.spoken}</span>
                    </div>
                    <div className="text-[var(--slovo-primary)] font-medium">
                      Option: {activeListen.paraphrasePair.examOption}
                    </div>
                  </div>
                ) : (
                  <p className="text-[var(--slovo-ink-muted)] leading-relaxed">
                    {d.paraphraseLockedTip}
                  </p>
                )}
              </div>
            </LiquidGlassSurface>

            <LiquidGlassSurface material={material} className="p-5 space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--slovo-ink-muted)]">
                {d.chooseExercise} ({LISTENING_DRILLS.length})
              </h3>
              <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                {LISTENING_DRILLS.map((item, idx) => {
                  const rec = drillProgress[item.id];
                  const active = idx === listenIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectListening(idx)}
                      className={`w-full text-left px-3 py-2.5 rounded-[12px] border text-xs transition flex items-center justify-between gap-2 ${
                        active
                          ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-ink)] font-medium'
                          : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                      }`}
                    >
                      <span className="truncate">
                        {idx + 1}. {locale === 'zh-CN' ? item.titleZh : item.titleRu}
                      </span>
                      {rec && (
                        <span className="font-mono-tabular text-[11px] text-[var(--slovo-success)] shrink-0">
                          {Math.round(rec.bestAccuracy * 100)}%
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </LiquidGlassSurface>
          </div>
        </div>
      )}

      {/* ====================================================================
          PILLAR 2: BANKED CLOZE (15-CHOOSE-10) & POS SPRINT
         ==================================================================== */}
      {category === 'cloze' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <LiquidGlassSurface material={material} className="lg:col-span-8 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[var(--slovo-ink-muted)]">
                  {activeCloze.topicTag} · Section A (15 → 10)
                </div>
                <h2 className="font-display text-xl font-semibold text-[var(--slovo-ink)] mt-0.5">
                  {activeCloze.titleEn}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPosHints((v) => !v)}
                className="h-9 px-3 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium text-[var(--slovo-primary)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
              >
                {showPosHints ? d.hidePosHints : d.showPosHints}
              </button>
            </div>

            {/* Interactive Passage with clickable blanks */}
            <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-5 text-[15px] leading-[1.95] text-[var(--slovo-ink)]">
              {activeCloze.segments.map((seg, i) => {
                const isLast = i === activeCloze.segments.length - 1;
                const chosenCode = clozeAnswers[i];
                const chosenWord = activeCloze.wordBank.find((w) => w.code === chosenCode)?.word;
                const isCorrect = clozeSubmitted && chosenCode === activeCloze.answers[i];
                const isWrong = clozeSubmitted && chosenCode !== activeCloze.answers[i];
                return (
                  <React.Fragment key={i}>
                    <InteractiveText text={seg} />
                    {!isLast && (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playTaptic('wordTap');
                          setActiveBlank(i);
                        }}
                        className={`inline-flex items-center gap-1 mx-1 px-2.5 py-0.5 rounded-[8px] border text-xs font-mono-tabular align-baseline transition ${
                          isCorrect
                            ? 'border-[var(--slovo-success)] bg-[var(--slovo-success-soft)] text-[var(--slovo-success)] font-semibold'
                            : isWrong
                              ? 'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)] text-[var(--slovo-danger)] font-semibold'
                              : activeBlank === i
                                ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary)] text-[#FAF7F2] font-semibold'
                                : chosenCode
                                  ? 'border-[var(--slovo-primary)]/40 bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)] font-medium'
                                  : 'border-dashed border-[var(--slovo-border-strong)] bg-[var(--slovo-surface-solid)] text-[var(--slovo-ink-muted)]'
                        }`}
                      >
                        <span>#{i + 1}</span>
                        {chosenWord && <span>{chosenWord}</span>}
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* 15-Word Bank */}
            <div className="space-y-2">
              <div className="text-xs text-[var(--slovo-ink-muted)]">
                {d.activeBlankPrompt} <span className="font-mono-tabular font-semibold text-[var(--slovo-primary)]">#{activeBlank + 1}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {activeCloze.wordBank.map((w) => {
                  const used = usedClozeCodes.has(w.code);
                  return (
                    <button
                      key={w.code}
                      type="button"
                      onClick={() => {
                        if (clozeSubmitted) return;
                        audioEngine.playTaptic('switch');
                        setClozeAnswers((prev) => ({ ...prev, [activeBlank]: w.code }));
                        setActiveBlank((b) => Math.min(activeCloze.answers.length - 1, b + 1));
                      }}
                      className={`px-3 py-2 rounded-[11px] border text-left text-xs transition flex items-center justify-between gap-2 ${
                        used
                          ? 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-faint)] line-through'
                          : 'border-[var(--slovo-border)] bg-[var(--slovo-surface-solid)] text-[var(--slovo-ink)] hover:border-[var(--slovo-primary)]'
                      }`}
                    >
                      <span className="truncate">
                        <strong className="font-mono-tabular text-[var(--slovo-primary)] mr-1.5">
                          {w.code}
                        </strong>
                        {w.word}
                      </span>
                      {showPosHints && (
                        <span className="font-mono-tabular text-[10px] text-[var(--slovo-ink-muted)] shrink-0">
                          {w.pos} {w.polarity}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {clozeSubmitted && (
              <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-2.5">
                <div className="text-sm font-semibold text-[var(--slovo-primary)] font-mono-tabular">
                  {d.scoreLabel}: {clozeGrade.correct} / {clozeGrade.total} (
                  {Math.round(clozeGrade.accuracy * 100)}%)
                </div>
                <div className="space-y-1.5 text-xs text-[var(--slovo-ink-muted)]">
                  {activeCloze.answers.map((code, idx) => {
                    const word = activeCloze.wordBank.find((w) => w.code === code)?.word;
                    return (
                      <div key={idx} className="leading-relaxed">
                        <span className="font-mono-tabular font-semibold text-[var(--slovo-ink)] mr-1.5">
                          #{idx + 1} {code} ({word}):
                        </span>
                        {locale === 'zh-CN'
                          ? activeCloze.explanationsZh[idx]
                          : activeCloze.explanationsRu[idx]}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSubmitCloze}
                  className="h-11 px-5 rounded-[12px] bg-[var(--slovo-primary)] hover:bg-[var(--slovo-primary-hover)] text-[#FAF7F2] text-xs font-medium whitespace-nowrap"
                >
                  {d.checkAnswers}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClozeAnswers({});
                    setClozeSubmitted(false);
                    setActiveBlank(0);
                  }}
                  className="h-11 px-3.5 rounded-[12px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{copy.controls.reset}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleSelectCloze((clozeIdx + 1) % CLOZE_DRILLS.length)}
                className="h-11 px-4 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
              >
                {d.nextDrill}
              </button>
            </div>
          </LiquidGlassSurface>

          <div className="lg:col-span-4 space-y-4">
            <LiquidGlassSurface material={material} className="p-5 space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--slovo-ink-muted)]">
                {d.chooseExercise} ({CLOZE_DRILLS.length})
              </h3>
              <div className="space-y-1.5">
                {CLOZE_DRILLS.map((item, idx) => {
                  const rec = drillProgress[item.id];
                  const active = idx === clozeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCloze(idx)}
                      className={`w-full text-left px-3 py-2.5 rounded-[12px] border text-xs transition flex items-center justify-between gap-2 ${
                        active
                          ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-ink)] font-medium'
                          : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                      }`}
                    >
                      <span className="truncate">
                        {idx + 1}. {locale === 'zh-CN' ? item.titleZh : item.titleRu}
                      </span>
                      {rec && (
                        <span className="font-mono-tabular text-[11px] text-[var(--slovo-success)] shrink-0">
                          {Math.round(rec.bestAccuracy * 100)}%
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </LiquidGlassSurface>
          </div>
        </div>
      )}

      {/* ====================================================================
          PILLAR 3: CAREFUL READING & EXTREME-TRAP DISSECTOR
         ==================================================================== */}
      {category === 'reading' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <LiquidGlassSurface material={material} className="lg:col-span-8 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[var(--slovo-ink-muted)]">
                  {activeRead.topicTag} · Section C
                </div>
                <h2 className="font-display text-xl font-semibold text-[var(--slovo-ink)] mt-0.5">
                  {activeRead.titleEn}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <StudioAudioButton
                  text={activeRead.paragraphs.join(' ')}
                  mode="passage"
                  locale={locale}
                  size="sm"
                  variant="ghost"
                  label={d.listenPassage}
                />
                <button
                  type="button"
                  onClick={() => setShowTraps((t) => !t)}
                  className="h-9 px-3 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium text-[var(--slovo-amber)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
                >
                  {showTraps ? d.trapRadarOn : d.trapRadarOff}
                </button>
              </div>
            </div>

            <div className="space-y-3.5 text-[15px] leading-[1.8] text-[var(--slovo-ink)]">
              {activeRead.paragraphs.map((para, idx) => (
                <p key={idx}>
                  <InteractiveText text={para} />
                </p>
              ))}
            </div>

            <div className="space-y-4 pt-2 border-t border-[var(--slovo-border)]">
              {activeRead.questions.map((q, qIdx) => {
                const chosen = readChoices[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-3"
                  >
                    <div className="text-sm font-medium text-[var(--slovo-ink)]">
                      <span className="font-mono-tabular text-[var(--slovo-primary)] mr-1.5">
                        Q{qIdx + 1}.
                      </span>
                      <InteractiveText text={q.promptEn} />
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isRight = oIdx === q.answerIndex;
                        const hasTrap =
                          showTraps &&
                          q.extremeTraps.some((trap) =>
                            opt.toLowerCase().includes(trap.toLowerCase())
                          );
                        let style =
                          'border-[var(--slovo-border)] bg-[var(--slovo-surface-solid)] text-[var(--slovo-ink)] hover:border-[var(--slovo-primary)]/45';
                        if (readSubmitted) {
                          if (isRight) {
                            style =
                              'border-[var(--slovo-success)] bg-[var(--slovo-success-soft)] font-medium';
                          } else if (isSelected) {
                            style =
                              'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)]';
                          }
                        } else if (isSelected) {
                          style =
                            'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] font-medium';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              if (readSubmitted) return;
                              audioEngine.playTaptic('switch');
                              setReadChoices((prev) => ({ ...prev, [q.id]: oIdx }));
                            }}
                            className={`text-left px-3.5 py-2.5 rounded-[11px] border text-xs leading-relaxed transition flex items-start justify-between gap-2 ${style}`}
                          >
                            <span>
                              <strong className="font-mono-tabular mr-2">
                                {String.fromCharCode(65 + oIdx)}.
                              </strong>
                              {opt}
                            </span>
                            {hasTrap && (
                              <span className="text-[11px] text-[var(--slovo-amber)] font-medium shrink-0">
                                ▲ Trap
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {readSubmitted && (
                      <div className="pt-2 border-t border-[var(--slovo-border)] space-y-1.5 text-xs">
                        <div className="text-[var(--slovo-primary)]">
                          Evidence: “{q.evidenceEn}”
                        </div>
                        <div className="text-[var(--slovo-ink-muted)] leading-relaxed">
                          {locale === 'zh-CN' ? q.explanationZh : q.explanationRu}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSubmitReading}
                className="h-11 px-5 rounded-[12px] bg-[var(--slovo-primary)] hover:bg-[var(--slovo-primary-hover)] text-[#FAF7F2] text-xs font-medium whitespace-nowrap"
              >
                {d.checkAnswers}
              </button>
              <button
                type="button"
                onClick={() => handleSelectReading((readIdx + 1) % READING_DRILLS.length)}
                className="h-11 px-4 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
              >
                {d.nextDrill}
              </button>
            </div>
          </LiquidGlassSurface>

          <div className="lg:col-span-4 space-y-4">
            <LiquidGlassSurface material={material} className="p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--slovo-ink)]">
                {copy.cet6.authorAttitude}
              </h3>
              <p className="text-xs text-[var(--slovo-primary)] font-medium leading-relaxed">
                {activeRead.authorAttitude.en}
              </p>
              <p className="text-xs text-[var(--slovo-ink-muted)] leading-relaxed">
                {locale === 'zh-CN' ? activeRead.authorAttitude.zh : activeRead.authorAttitude.ru}
              </p>
            </LiquidGlassSurface>

            <LiquidGlassSurface material={material} className="p-5 space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--slovo-ink-muted)]">
                {d.chooseExercise} ({READING_DRILLS.length})
              </h3>
              <div className="space-y-1.5">
                {READING_DRILLS.map((item, idx) => {
                  const rec = drillProgress[item.id];
                  const active = idx === readIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectReading(idx)}
                      className={`w-full text-left px-3 py-2.5 rounded-[12px] border text-xs transition flex items-center justify-between gap-2 ${
                        active
                          ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-ink)] font-medium'
                          : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                      }`}
                    >
                      <span className="truncate">
                        {idx + 1}. {locale === 'zh-CN' ? item.titleZh : item.titleRu}
                      </span>
                      {rec && (
                        <span className="font-mono-tabular text-[11px] text-[var(--slovo-success)] shrink-0">
                          {Math.round(rec.bestAccuracy * 100)}%
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </LiquidGlassSurface>
          </div>
        </div>
      )}

      {/* ====================================================================
          PILLAR 4: C-E PARAGRAPH TRANSLATION WORKSHOP
         ==================================================================== */}
      {category === 'translation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <LiquidGlassSurface material={material} className="lg:col-span-8 p-6 space-y-5">
            <div>
              <div className="text-xs text-[var(--slovo-ink-muted)]">
                {activeTrans.topicTag} · Part IV (15%)
              </div>
              <h2 className="font-display text-xl font-semibold text-[var(--slovo-ink)] mt-0.5">
                {locale === 'zh-CN' ? activeTrans.titleZh : activeTrans.titleRu}
              </h2>
            </div>

            <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 text-sm leading-relaxed text-[var(--slovo-ink)]">
              {locale === 'zh-CN' ? activeTrans.sourceZh : activeTrans.sourceRu}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--slovo-ink)]">{d.yourTranslation}</span>
                <span className="font-mono-tabular text-[var(--slovo-primary)] font-semibold">
                  {d.keywordCoverage}: {Math.round(transEval.coverage * 100)}% ({transEval.matched.length}/
                  {activeTrans.requiredKeywords.length})
                </span>
              </div>
              <textarea
                rows={5}
                value={transInput}
                onChange={(e) => setTransInput(e.target.value)}
                placeholder={d.translationPlaceholder}
                className="w-full rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border-strong)] p-4 text-sm text-[var(--slovo-ink)] leading-relaxed focus:outline-none focus:border-[var(--slovo-primary)]"
              />
              {transTraps.length > 0 && (
                <div className="rounded-[12px] bg-[var(--slovo-warn-soft)] border border-[var(--slovo-warn)]/30 p-3 text-xs text-[var(--slovo-ink)]">
                  ▲ <span className="font-mono font-semibold">{transTraps[0].matchedText}</span> →{' '}
                  <span className="font-semibold text-[var(--slovo-primary)]">{transTraps[0].suggestion}</span>:{' '}
                  {locale === 'zh-CN' ? transTraps[0].explanationZh : transTraps[0].explanationRu}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('success');
                    setShowTransModel(true);
                    onRecordDrillResult(activeTrans.id, 'translation', Math.max(0.5, transEval.coverage));
                  }}
                  className="h-11 px-5 rounded-[12px] bg-[var(--slovo-primary)] hover:bg-[var(--slovo-primary-hover)] text-[#FAF7F2] text-xs font-medium whitespace-nowrap"
                >
                  {d.compareModelC1}
                </button>
                <StudioAudioButton
                  text={activeTrans.modelC1En}
                  mode="passage"
                  locale={locale}
                  size="md"
                  variant="ghost"
                  label={d.listenModel}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setTransIdx((i) => (i + 1) % TRANSLATION_DRILLS.length);
                  setTransInput('');
                  setShowTransModel(false);
                }}
                className="h-11 px-4 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
              >
                {d.nextDrill}
              </button>
            </div>

            {showTransModel && (
              <div className="rounded-[16px] bg-[var(--slovo-primary-soft)] border border-[var(--slovo-primary)]/25 p-5 space-y-3">
                <div className="text-xs font-semibold text-[var(--slovo-primary)]">
                  Band-14 C1 Model Translation
                </div>
                <p className="text-sm leading-relaxed text-[var(--slovo-ink)]">
                  <InteractiveText text={activeTrans.modelC1En} />
                </p>
                <div className="space-y-1.5 pt-2 border-t border-[var(--slovo-border)] text-xs text-[var(--slovo-ink-muted)]">
                  {activeTrans.techniques.map((t, idx) => (
                    <div key={idx}>
                      <span className="font-medium text-[var(--slovo-ink)]">{t.phrase}</span> —{' '}
                      {locale === 'zh-CN' ? t.noteZh : t.noteRu}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </LiquidGlassSurface>

          {/* Right Clause Hints & Set Picker */}
          <div className="lg:col-span-4 space-y-4">
            <LiquidGlassSurface material={material} className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--slovo-ink)]">
                {d.clauseScaffolds}
              </h3>
              <div className="space-y-2.5 text-xs">
                {activeTrans.clauses.map((c, idx) => (
                  <div
                    key={idx}
                    className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3 space-y-1"
                  >
                    <div className="text-[var(--slovo-ink-muted)]">
                      {locale === 'zh-CN' ? c.zh : c.ru}
                    </div>
                    <div className="text-[var(--slovo-primary)] font-medium">
                      <InteractiveText text={c.hintEn} />
                    </div>
                  </div>
                ))}
              </div>
            </LiquidGlassSurface>

            <LiquidGlassSurface material={material} className="p-5 space-y-2">
              <h3 className="text-xs font-semibold text-[var(--slovo-ink-muted)]">
                {d.chooseExercise} ({TRANSLATION_DRILLS.length})
              </h3>
              {TRANSLATION_DRILLS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTransIdx(idx);
                    setTransInput('');
                    setShowTransModel(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-[12px] border text-xs transition ${
                    idx === transIdx
                      ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-ink)] font-medium'
                      : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)]'
                  }`}
                >
                  {idx + 1}. {locale === 'zh-CN' ? item.titleZh : item.titleRu}
                </button>
              ))}
            </LiquidGlassSurface>
          </div>
        </div>
      )}

      {/* ====================================================================
          PILLAR 5: BAND-14 WRITING FRAME & SENTENCE UPGRADE STUDIO
         ==================================================================== */}
      {category === 'writing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <LiquidGlassSurface material={material} className="lg:col-span-8 p-6 space-y-5">
            <div>
              <div className="text-xs text-[var(--slovo-ink-muted)]">
                Part I Writing · {activeWrite.genre}
              </div>
              <h2 className="font-display text-xl font-semibold text-[var(--slovo-ink)] mt-0.5">
                {locale === 'zh-CN' ? activeWrite.titleZh : activeWrite.titleRu}
              </h2>
            </div>

            <p className="text-sm text-[var(--slovo-ink)] leading-relaxed">
              <InteractiveText text={activeWrite.taskEn} />
            </p>

            <div className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-1">
              <div className="text-xs font-medium text-[var(--slovo-ink-muted)]">
                {d.weakB1Draft}
              </div>
              <p className="text-sm text-[var(--slovo-ink)] italic">“{activeWrite.weakB1En}”</p>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--slovo-ink)]">{d.yourBand14Upgrade}</span>
                <span className="font-mono-tabular text-[var(--slovo-primary)] font-semibold">
                  {d.keywordCoverage}: {Math.round(writeEval.coverage * 100)}% · {copy.grammar.precisionScore}:{' '}
                  {writePrecision.score}
                </span>
              </div>
              <textarea
                rows={4}
                value={writeInput}
                onChange={(e) => setWriteInput(e.target.value)}
                placeholder={d.writingPlaceholder}
                className="w-full rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border-strong)] p-4 text-sm text-[var(--slovo-ink)] leading-relaxed focus:outline-none focus:border-[var(--slovo-primary)]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTaptic('success');
                    setShowWriteModel(true);
                    onRecordDrillResult(activeWrite.id, 'writing', Math.max(0.6, writeEval.coverage));
                  }}
                  className="h-11 px-5 rounded-[12px] bg-[var(--slovo-primary)] hover:bg-[var(--slovo-primary-hover)] text-[#FAF7F2] text-xs font-medium whitespace-nowrap"
                >
                  {d.compareModelC1}
                </button>
                <StudioAudioButton
                  text={activeWrite.modelBand14En}
                  mode="passage"
                  locale={locale}
                  size="md"
                  variant="ghost"
                  label={d.listenModel}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setWriteIdx((i) => (i + 1) % WRITING_DRILLS.length);
                  setWriteInput('');
                  setShowWriteModel(false);
                }}
                className="h-11 px-4 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
              >
                {d.nextDrill}
              </button>
            </div>

            {showWriteModel && (
              <div className="rounded-[16px] bg-[var(--slovo-primary-soft)] border border-[var(--slovo-primary)]/25 p-5 space-y-2.5">
                <div className="text-xs font-semibold text-[var(--slovo-primary)]">
                  Band-14 C1 Model Sentence
                </div>
                <p className="text-sm leading-relaxed text-[var(--slovo-ink)]">
                  <InteractiveText text={activeWrite.modelBand14En} />
                </p>
                <p className="text-xs text-[var(--slovo-ink-muted)] pt-2 border-t border-[var(--slovo-border)]">
                  {locale === 'zh-CN' ? activeWrite.tipZh : activeWrite.tipRu}
                </p>
              </div>
            )}
          </LiquidGlassSurface>

          <div className="lg:col-span-4 space-y-4">
            <LiquidGlassSurface material={material} className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--slovo-ink)]">
                {d.skeletonFramesHeading}
              </h3>
              <div className="space-y-2 text-xs text-[var(--slovo-ink)]">
                {activeWrite.skeletonFrames.map((frame, idx) => (
                  <div
                    key={idx}
                    className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3 leading-relaxed"
                  >
                    <InteractiveText text={frame} />
                  </div>
                ))}
              </div>
            </LiquidGlassSurface>

            <LiquidGlassSurface material={material} className="p-5 space-y-2">
              <h3 className="text-xs font-semibold text-[var(--slovo-ink-muted)]">
                {d.chooseExercise} ({WRITING_DRILLS.length})
              </h3>
              {WRITING_DRILLS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setWriteIdx(idx);
                    setWriteInput('');
                    setShowWriteModel(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-[12px] border text-xs transition ${
                    idx === writeIdx
                      ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-ink)] font-medium'
                      : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)]'
                  }`}
                >
                  {idx + 1}. {locale === 'zh-CN' ? item.titleZh : item.titleRu}
                </button>
              ))}
            </LiquidGlassSurface>
          </div>
        </div>
      )}

      {/* ====================================================================
          PILLAR 6: C1-C2 PRECISION EXERCISE ARENA (SYNONYM / COLLOCATION / SURGERY)
         ==================================================================== */}
      {category === 'precision' && (
        <PrecisionArenaPanel
          locale={locale}
          material={material}
          onRecordResult={(drillId, accuracy) => onRecordDrillResult(drillId, 'precision', accuracy)}
          onLogMistake={onLogMistake}
        />
      )}
    </div>
  );
};
