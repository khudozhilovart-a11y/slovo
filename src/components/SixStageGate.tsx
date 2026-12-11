import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type { AtomicCard, CardProgress, Locale, MaterialMode } from '../types/slovo';
import { audioEngine } from '../lib/audioEngine';
import { tCopy } from '../lib/i18n';
import { IdunSeedMark } from './IdunSeedMark';
import { InteractiveText } from './InteractiveText';
import { LiquidGlassSurface } from './LiquidGlassSurface';

interface SixStageGateProps {
  card: AtomicCard;
  domainPool: AtomicCard[];
  progress: CardProgress;
  locale: Locale;
  material: MaterialMode;
  onStageResult: (stage: 1 | 2 | 3 | 4 | 5 | 6, passed: boolean, userAnswer?: string) => void;
  onNextCard: () => void;
}

export const SixStageGate: React.FC<SixStageGateProps> = ({
  card,
  domainPool,
  progress,
  locale,
  material,
  onStageResult,
  onNextCard,
}) => {
  const copy = tCopy(locale);
  const [stage, setStage] = useState<1 | 2 | 3 | 4 | 5 | 6>(
    Math.min(6, Math.max(1, progress.challengeStage + 1)) as 1 | 2 | 3 | 4 | 5 | 6
  );
  const [feedback, setFeedback] = useState<'idle' | 'pass' | 'fail'>('idle');

  // Stage 1: Active recall input
  const [recallInput, setRecallInput] = useState('');

  // Stage 2 & 5 & 6: Option selection
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [blindSpeed, setBlindSpeed] = useState<number>(1.0);

  // Stage 3: Rapid Match 5x5 Pairs
  const [matchSelectedLeft, setMatchSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchStartAt, setMatchStartAt] = useState<number>(() => Date.now());
  const [matchElapsed, setMatchElapsed] = useState<number>(0);

  // Stage 4: Academic Sentence Builder
  const [pickedTokens, setPickedTokens] = useState<number[]>([]);

  useEffect(() => {
    setFeedback('idle');
    setRecallInput('');
    setSelectedOpt(null);
    setMatchSelectedLeft(null);
    setMatchedIds([]);
    setMatchStartAt(Date.now());
    setMatchElapsed(0);
    setPickedTokens([]);
  }, [card.id, stage]);

  useEffect(() => {
    if (stage !== 3 || feedback !== 'idle') return;
    const timer = window.setInterval(() => {
      setMatchElapsed(Math.floor((Date.now() - matchStartAt) / 1000));
    }, 250);
    return () => window.clearInterval(timer);
  }, [stage, feedback, matchStartAt]);

  const distractors = useMemo(() => {
    const others = domainPool.filter((c) => c.id !== card.id);
    return others.slice(0, 4);
  }, [card.id, domainPool]);

  const stage2Options = useMemo(() => {
    const list = [
      { id: card.id, text: locale === 'zh-CN' ? card.meaningZh : card.meaningRu, correct: true },
      ...distractors.slice(0, 3).map((d) => ({
        id: d.id,
        text: locale === 'zh-CN' ? d.meaningZh : d.meaningRu,
        correct: false,
      })),
    ];
    return list.sort((a, b) => a.id.localeCompare(b.id));
  }, [card, distractors, locale]);

  const matchSet = useMemo(() => {
    const five = [card, ...distractors.slice(0, 4)];
    const left = five.map((c) => ({ id: c.id, label: c.headword }));
    const right = [...five]
      .sort((a, b) => a.headword.length - b.headword.length || a.id.localeCompare(b.id))
      .map((c) => ({
        id: c.id,
        label: (locale === 'zh-CN' ? c.meaningZh : c.meaningRu).slice(0, 26),
      }));
    return { left, right };
  }, [card, distractors, locale]);

  const builderSentence = useMemo(() => {
    const raw =
      card.examples[0]?.en ||
      `Researchers carefully examine ${card.headword} across longitudinal studies.`;
    const words = raw.split(/\s+/);
    // Group into 5–6 meaningful academic chunks for smooth tapping
    const chunkSize = Math.max(2, Math.ceil(words.length / 6));
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize).join(' '));
    }
    const shuffled = chunks
      .map((text, idx) => ({ text, idx }))
      .sort((a, b) => ((a.idx * 7 + 3) % chunks.length) - ((b.idx * 7 + 3) % chunks.length));
    return { target: chunks.join(' '), chunks, shuffled };
  }, [card]);

  const stage5Options = useMemo(() => {
    const list = [
      { id: card.id, label: card.headword, correct: true },
      ...distractors.slice(0, 3).map((d) => ({
        id: d.id,
        label: d.headword,
        correct: false,
      })),
    ];
    return list.sort((a, b) => a.label.localeCompare(b.label));
  }, [card, distractors]);

  const stage6Options = useMemo(() => {
    const trap = card.l1Trap?.[0];
    if (trap) {
      return [
        { text: trap.correctForm, correct: true },
        { text: trap.wrongForm, correct: false },
        { text: card.registerVariants.B1, correct: false },
      ];
    }
    return [
      { text: card.registerVariants.C1, correct: true },
      { text: card.registerVariants.B1, correct: false },
      { text: `very ${card.registerVariants.B1.toLowerCase()}`, correct: false },
    ];
  }, [card]);

  const finishStage = (passed: boolean, userAnswer?: string) => {
    setFeedback(passed ? 'pass' : 'fail');
    audioEngine.playTaptic(passed ? 'success' : 'collapse');
    onStageResult(stage, passed, userAnswer);
  };

  const clozeSentence = useMemo(() => {
    const ex = card.examples[0]?.en;
    if (!ex) return `Academic context requires precision when using [ ______ ].`;
    const re = new RegExp(card.headword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    return ex.replace(re, '______');
  }, [card]);

  return (
    <LiquidGlassSurface
      material={material}
      radius="card"
      idunEarned={progress.mastered}
      className="p-6 md:p-8 space-y-6"
    >
      {/* 6-Stage Stepper Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-[var(--slovo-ink-muted)]">
            <span className="font-semibold text-[var(--slovo-emerald)]">
              {copy.learn.stageNames[stage - 1]}
            </span>
            <span aria-hidden="true">·</span>
            <span>{copy.learn.stageDescriptions[stage - 1]}</span>
          </div>
          {progress.mastered && (
            <span className="flex items-center gap-1.5 text-xs text-[var(--slovo-gold)] font-medium">
              <IdunSeedMark size={16} />
              <span>{copy.learn.masteredCount}</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-6 gap-1.5">
          {([1, 2, 3, 4, 5, 6] as const).map((s) => {
            const passed = progress.challengeStage >= s;
            const active = stage === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  audioEngine.playTaptic('switch');
                  setStage(s);
                }}
                className={`h-9 rounded-[10px] font-mono-tabular text-xs font-medium border transition ${
                  active
                    ? 'bg-[var(--slovo-emerald)] text-[#F7F5F0] border-[var(--slovo-emerald)]'
                    : passed
                      ? 'bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)] border-[var(--slovo-emerald)]/30'
                      : 'bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] border-[var(--slovo-border)]'
                }`}
              >
                S{s}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-[var(--slovo-ink-muted)]">{copy.learn.honestGateNote}</p>
      </div>

      {/* Stage 1: Active Recall */}
      {stage === 1 && (
        <div className="space-y-4">
          <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-2">
            <p className="text-base font-medium text-[var(--slovo-ink)]">
              {locale === 'zh-CN' ? card.meaningZh : card.meaningRu}
            </p>
            <p className="text-sm text-[var(--slovo-ink-muted)]">
              <InteractiveText text={clozeSentence} />
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={recallInput}
              onChange={(e) => setRecallInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && recallInput.trim()) {
                  const ok =
                    recallInput.trim().toLowerCase() === card.headword.trim().toLowerCase();
                  finishStage(ok, recallInput.trim());
                }
              }}
              placeholder={copy.learn.typeHeadwordPlaceholder}
              className="flex-1 h-11 rounded-[12px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-elevated)] px-4 text-sm text-[var(--slovo-ink)]"
            />
            <button
              type="button"
              onClick={() => {
                const ok = recallInput.trim().toLowerCase() === card.headword.trim().toLowerCase();
                finishStage(ok, recallInput.trim());
              }}
              className="h-11 px-5 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-sm font-medium whitespace-nowrap"
            >
              {copy.learn.checkAnswer}
            </button>
          </div>
        </div>
      )}

      {/* Stage 2: Semantic Discrimination */}
      {stage === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[var(--slovo-ink)]">
                <InteractiveText text={card.headword} />
              </h3>
              <p className="font-mono-tabular text-xs text-[var(--slovo-ink-muted)]">{card.ipa}</p>
            </div>
            <button
              type="button"
              onClick={() => audioEngine.speakWord(card.headword, { audioPath: card.audioPath })}
              aria-label={copy.controls.playAudio}
              className="h-10 w-10 flex items-center justify-center rounded-[12px] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {stage2Options.map((opt, idx) => (
              <button
                key={opt.id}
                type="button"
                disabled={feedback !== 'idle'}
                onClick={() => {
                  setSelectedOpt(idx);
                  finishStage(opt.correct, opt.text);
                }}
                className={`text-left rounded-[14px] border p-3.5 text-sm transition ${
                  selectedOpt === idx
                    ? opt.correct
                      ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-ink)]'
                      : 'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)] text-[var(--slovo-ink)]'
                    : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink)] hover:border-[var(--slovo-emerald)]/50'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stage 3: Timed 5x5 Match Pairs */}
      {stage === 3 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[var(--slovo-ink-muted)]">
            <span>
              {matchedIds.length} / {matchSet.left.length}
            </span>
            <span className="font-mono-tabular text-[var(--slovo-emerald)]">
              {matchElapsed}s
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              {matchSet.left.map((item) => {
                const isDone = matchedIds.includes(item.id);
                const isPicked = matchSelectedLeft === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isDone}
                    onClick={() => {
                      audioEngine.playTaptic('wordTap');
                      setMatchSelectedLeft(item.id);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-[12px] border text-sm font-medium transition ${
                      isDone
                        ? 'opacity-40 border-[var(--slovo-emerald)]/30 bg-[var(--slovo-emerald-soft)]'
                        : isPicked
                          ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]'
                          : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              {matchSet.right.map((item) => {
                const isDone = matchedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isDone || !matchSelectedLeft}
                    onClick={() => {
                      if (matchSelectedLeft === item.id) {
                        audioEngine.playTaptic('success');
                        const next = [...matchedIds, item.id];
                        setMatchedIds(next);
                        setMatchSelectedLeft(null);
                        if (next.length === matchSet.left.length) {
                          finishStage(true);
                        }
                      } else {
                        finishStage(false, `${matchSelectedLeft} ≠ ${item.id}`);
                      }
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-[12px] border text-xs transition ${
                      isDone
                        ? 'opacity-40 border-[var(--slovo-emerald)]/30 bg-[var(--slovo-emerald-soft)]'
                        : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink)] hover:border-[var(--slovo-emerald)]/50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Stage 4: Academic Sentence Builder */}
      {stage === 4 && (
        <div className="space-y-4">
          <p className="text-xs text-[var(--slovo-ink-muted)]">
            {locale === 'zh-CN' ? card.examples[0]?.zh || card.meaningZh : card.examples[0]?.ru || card.meaningRu}
          </p>
          <div className="min-h-[68px] rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3.5 flex flex-wrap gap-2">
            {pickedTokens.map((tIdx, pos) => (
              <button
                key={`${tIdx}-${pos}`}
                type="button"
                onClick={() => setPickedTokens((prev) => prev.filter((_, i) => i !== pos))}
                className="px-3 py-1.5 rounded-[10px] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)] text-xs font-medium"
              >
                {builderSentence.shuffled[tIdx].text}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {builderSentence.shuffled.map((tok, sIdx) => {
              const used = pickedTokens.includes(sIdx);
              return (
                <button
                  key={sIdx}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    audioEngine.playTaptic('wordTap');
                    setPickedTokens((prev) => [...prev, sIdx]);
                  }}
                  className={`px-3 py-2 rounded-[10px] border text-xs transition ${
                    used
                      ? 'opacity-30 border-[var(--slovo-border)]'
                      : 'border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink)] hover:border-[var(--slovo-emerald)]'
                  }`}
                >
                  {tok.text}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const assembled = pickedTokens.map((i) => builderSentence.shuffled[i].text).join(' ');
                finishStage(assembled === builderSentence.target, assembled);
              }}
              className="h-10 px-4 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium"
            >
              {copy.learn.checkAnswer}
            </button>
            <button
              type="button"
              onClick={() => setPickedTokens([])}
              className="h-10 px-3 rounded-[12px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-ink-muted)] flex items-center gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{copy.controls.reset}</span>
            </button>
          </div>
        </div>
      )}

      {/* Stage 5: Blind Ear Recognition */}
      {stage === 5 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3 rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4">
            <button
              type="button"
              onClick={() =>
                audioEngine.speakWord(card.headword, { audioPath: card.audioPath, rate: blindSpeed })
              }
              className="h-11 px-5 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-sm font-medium flex items-center gap-2"
            >
              <Volume2 className="h-4 w-4" />
              <span>{copy.learn.playBlindAudio}</span>
            </button>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[var(--slovo-ink-muted)]">{copy.learn.speedLabel}:</span>
              {[1.0, 1.1, 1.2].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setBlindSpeed(spd)}
                  className={`px-2.5 py-1 rounded-[8px] font-mono-tabular ${
                    blindSpeed === spd
                      ? 'bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)] font-semibold'
                      : 'text-[var(--slovo-ink-muted)]'
                  }`}
                >
                  {spd.toFixed(1)}x
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {stage5Options.map((opt, idx) => (
              <button
                key={opt.id}
                type="button"
                disabled={feedback !== 'idle'}
                onClick={() => {
                  setSelectedOpt(idx);
                  finishStage(opt.correct, opt.label);
                }}
                className={`h-12 px-4 rounded-[12px] border text-sm font-medium transition ${
                  selectedOpt === idx
                    ? opt.correct
                      ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]'
                      : 'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)] text-[var(--slovo-danger)]'
                    : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink)] hover:border-[var(--slovo-emerald)]/50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stage 6: CET-6 Trap & Register Distinction */}
      {stage === 6 && (
        <div className="space-y-4">
          <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 text-sm text-[var(--slovo-ink)]">
            {card.l1Trap?.[0] ? (
              <span>
                {locale === 'zh-CN' ? '选出最符合 CET-6 学术规范、无母语陷阱的表达：' : 'Выберите академически точный вариант без L1-ошибок:'}
              </span>
            ) : (
              <span>
                {locale === 'zh-CN'
                  ? `将 B1 表达「${card.registerVariants.B1}」升级为精准 C1 学术表达：`
                  : `Повысьте уровень выражения «${card.registerVariants.B1}» до академического C1:`}
              </span>
            )}
          </div>
          <div className="space-y-2.5">
            {stage6Options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={feedback !== 'idle'}
                onClick={() => {
                  setSelectedOpt(idx);
                  finishStage(opt.correct, opt.text);
                }}
                className={`w-full text-left p-4 rounded-[14px] border text-sm transition ${
                  selectedOpt === idx
                    ? opt.correct
                      ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)]'
                      : 'border-[var(--slovo-danger)] bg-[var(--slovo-danger-soft)]'
                    : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] hover:border-[var(--slovo-emerald)]/50'
                }`}
              >
                <InteractiveText text={opt.text} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Result Banner + Next Controls */}
      {feedback !== 'idle' && (
        <div
          className={`rounded-[16px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            feedback === 'pass'
              ? 'bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]'
              : 'bg-[var(--slovo-danger-soft)] text-[var(--slovo-danger)]'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-medium">
            {feedback === 'pass' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" />
            )}
            <span>
              {feedback === 'pass' ? copy.learn.stagePassed : copy.learn.stageFailed} —{' '}
              <strong className="font-semibold">{card.headword}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            {stage < 6 && feedback === 'pass' ? (
              <button
                type="button"
                onClick={() => setStage((s) => Math.min(6, s + 1) as 1 | 2 | 3 | 4 | 5 | 6)}
                className="h-9 px-4 rounded-[10px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium whitespace-nowrap"
              >
                {copy.controls.next} (S{stage + 1})
              </button>
            ) : (
              <button
                type="button"
                onClick={onNextCard}
                className="h-9 px-4 rounded-[10px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium whitespace-nowrap"
              >
                {copy.controls.next}
              </button>
            )}
          </div>
        </div>
      )}
    </LiquidGlassSurface>
  );
};
