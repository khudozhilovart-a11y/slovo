import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { Locale, MaterialMode } from '../types/slovo';
import {
  PRECISION_EXERCISES,
  gradePrecisionArenaSession,
  type PrecisionExerciseMode,
} from '../data/advancedExercises';
import { audioEngine } from '../lib/audioEngine';
import { InteractiveText } from './InteractiveText';
import { LiquidGlassSurface } from './LiquidGlassSurface';
import { StudioAudioButton } from './StudioAudioButton';

interface PrecisionArenaPanelProps {
  locale: Locale;
  material: MaterialMode;
  onRecordResult: (drillId: string, accuracy: number) => void;
  onLogMistake: (payload: {
    source: 'reading' | 'writing';
    refId: string;
    title: string;
    promptEn: string;
    userAnswer?: string;
    correctAnswer: string;
    explanationZh: string;
    explanationRu: string;
  }) => void;
}

const MODE_TABS: Array<{
  key: PrecisionExerciseMode;
  labelZh: string;
  labelRu: string;
}> = [
  { key: 'synonym', labelZh: '近义精准辨析', labelRu: 'Нюансы синонимов' },
  { key: 'collocation', labelZh: '高频学术搭配', labelRu: 'Академ. коллокации' },
  { key: 'surgery', labelZh: 'Band-14 句法手术', labelRu: 'Синтаксис Band-14' },
];

export const PrecisionArenaPanel: React.FC<PrecisionArenaPanelProps> = ({
  locale,
  material,
  onRecordResult,
  onLogMistake,
}) => {
  const [mode, setMode] = useState<PrecisionExerciseMode>('synonym');
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [showClue, setShowClue] = useState(false);

  const items = useMemo(
    () => PRECISION_EXERCISES.filter((it) => it.mode === mode),
    [mode]
  );

  const safeIdx = Math.min(activeIndex, Math.max(0, items.length - 1));
  const current = items[safeIdx];
  const chosenIdx = current ? choices[current.id] : undefined;
  const isAnswered = chosenIdx !== undefined;
  const isRight = current && isAnswered && chosenIdx === current.answerIndex;

  const sessionScore = useMemo(
    () => gradePrecisionArenaSession(items, choices),
    [items, choices]
  );

  const handleSwitchMode = (nextMode: PrecisionExerciseMode) => {
    audioEngine.stopSpeech();
    audioEngine.playTaptic('switch');
    setMode(nextMode);
    setActiveIndex(0);
    setShowClue(false);
  };

  const handleChooseOption = (optIdx: number) => {
    if (!current || isAnswered) return;
    const nextChoices = { ...choices, [current.id]: optIdx };
    setChoices(nextChoices);
    const correct = optIdx === current.answerIndex;
    audioEngine.playTaptic(correct ? 'success' : 'collapse');

    if (!correct) {
      onLogMistake({
        source: mode === 'surgery' ? 'writing' : 'reading',
        refId: current.id,
        title: `${current.topicTag} · ${current.cefr}`,
        promptEn: current.promptEn,
        userAnswer: current.options[optIdx],
        correctAnswer: current.options[current.answerIndex],
        explanationZh: current.explanationZh,
        explanationRu: current.explanationRu,
      });
    }

    const updated = gradePrecisionArenaSession(items, nextChoices);
    if (updated.answered >= 3 || updated.answered === items.length) {
      onRecordResult(`precision-${mode}`, updated.accuracy);
    }
  };

  const handleResetMode = () => {
    audioEngine.playTaptic('switch');
    const next = { ...choices };
    for (const it of items) delete next[it.id];
    setChoices(next);
    setActiveIndex(0);
    setShowClue(false);
  };

  const progressPct = Math.round(((safeIdx + 1) / Math.max(1, items.length)) * 100);

  if (!current) return null;

  return (
    <div data-testid="precision-arena-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Challenge Stage (8 cols) */}
      <LiquidGlassSurface material={material} className="lg:col-span-8 p-6 space-y-5">
        {/* Sub-lab Switcher + Progress Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Precision Exercise Mode"
            className="inline-flex items-center gap-1 p-1 rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]"
          >
            {MODE_TABS.map((tab) => {
              const active = mode === tab.key;
              const count = PRECISION_EXERCISES.filter((e) => e.mode === tab.key).length;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`precision-mode-${tab.key}`}
                  onClick={() => handleSwitchMode(tab.key)}
                  className={`h-8 px-3 rounded-[9px] text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                    active
                      ? 'bg-[var(--slovo-primary)] text-[#FAF7F2]'
                      : 'text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                  }`}
                >
                  <span>{locale === 'zh-CN' ? tab.labelZh : tab.labelRu}</span>
                  <span className="font-mono-tabular text-[10px] opacity-80">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs font-mono-tabular">
            <span className="text-[var(--slovo-ink-muted)]">
              #{safeIdx + 1} / {items.length}
            </span>
            <span className="font-semibold text-[var(--slovo-primary)]">{current.cefr}</span>
          </div>
        </div>

        {/* Question Progress Hairline */}
        <div className="h-1.5 rounded-full bg-[var(--slovo-bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--slovo-primary)] to-[var(--slovo-amber)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Topic & Prompt Card */}
        <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--slovo-primary)]">
              {current.topicTag}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowClue((v) => !v)}
                className="h-8 px-2.5 rounded-[9px] border border-[var(--slovo-border)] bg-[var(--slovo-surface-solid)] text-[11px] font-medium text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center gap-1 whitespace-nowrap"
              >
                <Lightbulb className="h-3.5 w-3.5 text-[var(--slovo-amber)]" />
                <span>
                  {showClue
                    ? locale === 'zh-CN'
                      ? '隐藏思路'
                      : 'Скрыть подсказку'
                    : locale === 'zh-CN'
                      ? '解题思路'
                      : 'Подсказка'}
                </span>
              </button>
              <StudioAudioButton
                text={isAnswered ? current.fullSentenceEn : current.promptEn.replace(/______/g, 'blank')}
                mode="passage"
                locale={locale}
                size="xs"
                variant="soft"
                label={locale === 'zh-CN' ? '演播室朗读' : 'Озвучить'}
              />
            </div>
          </div>

          <p className="text-base md:text-[17px] leading-relaxed font-medium text-[var(--slovo-ink)]">
            <InteractiveText text={isAnswered ? current.fullSentenceEn : current.promptEn} />
          </p>

          {showClue && (
            <div className="rounded-[11px] bg-[var(--slovo-amber-soft)]/70 border border-[var(--slovo-amber)]/25 px-3.5 py-2 text-xs text-[var(--slovo-ink)]">
              {locale === 'zh-CN' ? current.clueZh : current.clueRu}
            </div>
          )}
        </div>

        {/* 4 Interactive Choice Buttons */}
        <div className="grid grid-cols-1 gap-2.5">
          {current.options.map((opt, oIdx) => {
            const selected = chosenIdx === oIdx;
            const correctOpt = oIdx === current.answerIndex;
            let tone =
              'border-[var(--slovo-border)] bg-[var(--slovo-surface-solid)] text-[var(--slovo-ink)] hover:border-[var(--slovo-primary)]/50';
            if (isAnswered) {
              if (correctOpt) {
                tone =
                  'border-[var(--slovo-success)] bg-[var(--slovo-success-soft)] text-[var(--slovo-ink)] font-semibold';
              } else if (selected) {
                tone =
                  'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)] text-[var(--slovo-ink)]';
              } else {
                tone =
                  'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] opacity-75';
              }
            }
            return (
              <button
                key={oIdx}
                type="button"
                data-testid={`precision-opt-${oIdx}`}
                disabled={isAnswered}
                onClick={() => handleChooseOption(oIdx)}
                className={`text-left px-4 py-3 rounded-[13px] border text-sm leading-relaxed transition flex items-start justify-between gap-3 ${tone}`}
              >
                <span className="flex items-start gap-2.5">
                  <span className="font-mono-tabular font-semibold text-[var(--slovo-primary)] shrink-0">
                    {String.fromCharCode(65 + oIdx)}.
                  </span>
                  <span>{opt}</span>
                </span>
                {isAnswered && correctOpt && (
                  <CheckCircle2 className="h-4 w-4 text-[var(--slovo-success)] shrink-0 mt-0.5" />
                )}
                {isAnswered && selected && !correctOpt && (
                  <XCircle className="h-4 w-4 text-[var(--slovo-danger)] shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Scholarly Feedback */}
        {isAnswered && (
          <div
            data-testid="precision-feedback"
            className={`rounded-[15px] border p-4 space-y-2 ${
              isRight
                ? 'border-[var(--slovo-success)]/35 bg-[var(--slovo-success-soft)]'
                : 'border-[var(--slovo-danger)]/30 bg-[var(--slovo-danger-soft)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className={isRight ? 'text-[var(--slovo-success)]' : 'text-[var(--slovo-danger)]'}>
                {isRight
                  ? locale === 'zh-CN'
                    ? '精准命中！已解锁演播室完整例句朗读'
                    : 'Точно в цель! Доступна студийная озвучка эталонной фразы'
                  : locale === 'zh-CN'
                    ? '已收录错题库 · 查看深度辨析'
                    : 'Добавлено в архив ошибок · Смотрите разбор'}
              </span>
              <StudioAudioButton
                text={current.fullSentenceEn}
                mode="passage"
                locale={locale}
                size="xs"
                variant="solid"
                label={locale === 'zh-CN' ? '听完整示范句' : 'Слушать эталон'}
              />
            </div>
            <p className="text-xs text-[var(--slovo-ink)] leading-relaxed">
              {locale === 'zh-CN' ? current.explanationZh : current.explanationRu}
            </p>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => {
                setActiveIndex((i) => Math.max(0, i - 1));
                setShowClue(false);
              }}
              className="h-10 px-3.5 rounded-[11px] border border-[var(--slovo-border)] text-xs font-medium text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] disabled:opacity-40 whitespace-nowrap"
            >
              {locale === 'zh-CN' ? '上一题' : 'Назад'}
            </button>
            <button
              type="button"
              onClick={handleResetMode}
              className="h-10 px-3 rounded-[11px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{locale === 'zh-CN' ? '重练本组' : 'Сброс'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTaptic('switch');
              setActiveIndex((i) => (i + 1) % items.length);
              setShowClue(false);
            }}
            className="h-10 px-5 rounded-[11px] bg-[var(--slovo-primary)] hover:bg-[var(--slovo-primary-hover)] text-[#FAF7F2] text-xs font-medium whitespace-nowrap"
          >
            {locale === 'zh-CN' ? '下一题' : 'Следующий'}
          </button>
        </div>
      </LiquidGlassSurface>

      {/* Right Scoreboard & Question Navigator (4 cols) */}
      <div className="lg:col-span-4 space-y-4">
        <LiquidGlassSurface material={material} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--slovo-ink)] flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[var(--slovo-amber)]" />
              <span>{locale === 'zh-CN' ? '实时精准度评估' : 'Оценка точности'}</span>
            </h3>
            <span className="font-mono-tabular text-xs font-semibold text-[var(--slovo-primary)]">
              {Math.round(sessionScore.accuracy * 100)}%
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3">
              <div className="text-[11px] text-[var(--slovo-ink-muted)]">
                {locale === 'zh-CN' ? '答对 / 已答' : 'Верно / Всего'}
              </div>
              <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--slovo-ink)]">
                {sessionScore.correct} / {sessionScore.answered}
              </div>
            </div>
            <div className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3">
              <div className="text-[11px] text-[var(--slovo-ink-muted)] flex items-center gap-1">
                <Flame className="h-3 w-3 text-[var(--slovo-amber)]" />
                <span>{locale === 'zh-CN' ? '最高连对' : 'Серия'}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--slovo-amber)]">
                {sessionScore.bestStreak}
              </div>
            </div>
          </div>

          <div className="text-xs text-[var(--slovo-ink-muted)]">
            {locale === 'zh-CN' ? '当前档位预判：' : 'Уровень: '}
            <span className="font-semibold text-[var(--slovo-primary)]">
              {sessionScore.bandHint}
            </span>
          </div>
        </LiquidGlassSurface>

        <LiquidGlassSurface material={material} className="p-5 space-y-2.5">
          <h3 className="text-xs font-semibold text-[var(--slovo-ink-muted)]">
            {locale === 'zh-CN' ? `本题组清单 (${items.length})` : `Список заданий (${items.length})`}
          </h3>
          <div className="grid grid-cols-4 gap-1.5">
            {items.map((item, idx) => {
              const ans = choices[item.id];
              const ok = ans !== undefined && ans === item.answerIndex;
              const wrong = ans !== undefined && ans !== item.answerIndex;
              const active = idx === safeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setShowClue(false);
                  }}
                  className={`h-9 rounded-[10px] border font-mono-tabular text-xs font-medium transition ${
                    active
                      ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary)] text-[#FAF7F2]'
                      : ok
                        ? 'border-[var(--slovo-success)]/50 bg-[var(--slovo-success-soft)] text-[var(--slovo-success)]'
                        : wrong
                          ? 'border-[var(--slovo-danger)]/50 bg-[var(--slovo-danger-soft)] text-[var(--slovo-danger)]'
                          : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </LiquidGlassSurface>
      </div>
    </div>
  );
};
