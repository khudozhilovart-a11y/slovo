import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import type { Locale, MaterialMode } from '../types/slovo';
import {
  CONDITIONAL_RULES,
  FIXED_PREP_GUARDRAILS,
  INTRANSITIVE_NO_PASSIVE,
  PARAPHRASE_CASES,
  PASSIVE_ROWS,
  REGISTER_CASES,
  SUBJUNCTIVE_CONCESSION_CARDS,
  SURGERY_CASES,
  SYNTAX_XRAY_CASES,
  TENSE_MATRIX,
  ZERO_PREP_GUARDRAILS,
} from '../data/grammarData';
import { GRAMMAR_MODULE_THEORY } from '../data/theoryCompendium';
import { audioEngine } from '../lib/audioEngine';
import { tCopy } from '../lib/i18n';
import { evaluateRegisterPrecision, scanAcademicTraps } from '../lib/trapScanner';
import { InlineTheoryPanel } from '../components/InlineTheoryPanel';
import { InteractiveText } from '../components/InteractiveText';
import { LiquidGlassSurface } from '../components/LiquidGlassSurface';

interface GrammarLabsWorkspaceProps {
  locale: Locale;
  material: MaterialMode;
  initialLab?: 'surgery' | 'register' | 'paraphrase' | 'scanner' | 'xray';
  onLogMistake: (payload: {
    source: 'grammar';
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

export const GrammarLabsWorkspace: React.FC<GrammarLabsWorkspaceProps> = ({
  locale,
  material,
  initialLab,
  onLogMistake,
}) => {
  const copy = tCopy(locale);
  const [section, setSection] = useState<'curriculum' | 'labs'>(initialLab ? 'labs' : 'curriculum');
  const [grammarModule, setGrammarModule] = useState<
    'tenses' | 'conditionals' | 'passive' | 'subjunctive' | 'guardrails'
  >('tenses');
  const [activeLab, setActiveLab] = useState<'surgery' | 'register' | 'paraphrase' | 'scanner' | 'xray'>(
    initialLab ?? 'scanner'
  );
  const [selectedTenseId, setSelectedTenseId] = useState<string>(TENSE_MATRIX[2].id);

  // Sentence Surgery state
  const [surgeryIdx, setSurgeryIdx] = useState(0);
  const [surgeryDraft, setSurgeryDraft] = useState(SURGERY_CASES[0].brokenEn);
  const [surgeryChecked, setSurgeryChecked] = useState(false);

  // Register Escalation state
  const [regIdx, setRegIdx] = useState(0);
  const [regDraft, setRegDraft] = useState('');
  const [showRegModel, setShowRegModel] = useState(false);

  // Paraphrase Forge state
  const [paraIdx, setParaIdx] = useState(0);
  const [paraChoice, setParaChoice] = useState<number | null>(null);

  // Live Trap Scanner state
  const [scanInput, setScanInput] = useState(
    'Many people think that universities should emphasize on AI literacy. However, there have several problems that were occurred despite of policies, and outcomes depend from student discipline.'
  );

  // Syntax X-Ray state
  const [xrayIdx, setXrayIdx] = useState(0);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState<number>(0);

  const selectedTense = TENSE_MATRIX.find((t) => t.id === selectedTenseId) ?? TENSE_MATRIX[0];
  const scanMatches = useMemo(() => scanAcademicTraps(scanInput), [scanInput]);
  const scanEval = useMemo(() => evaluateRegisterPrecision(scanInput), [scanInput]);
  const regEval = useMemo(() => evaluateRegisterPrecision(regDraft), [regDraft]);

  const currentSurgery = SURGERY_CASES[surgeryIdx];
  const currentReg = REGISTER_CASES[regIdx];
  const currentPara = PARAPHRASE_CASES[paraIdx];
  const paraOptions = useMemo(() => {
    const items = [
      { text: currentPara.correctParaphraseEn, correct: true },
      ...currentPara.distractors.map((d) => ({ text: d, correct: false })),
    ];
    return items.sort((a, b) => a.text.length - b.text.length);
  }, [currentPara]);

  const currentXray = SYNTAX_XRAY_CASES[xrayIdx];

  const roleStyle: Record<string, string> = {
    main: 'border-b-2 border-[var(--slovo-emerald)] text-[var(--slovo-ink)] font-medium',
    participial: 'border-b-2 border-[var(--slovo-gold)] text-[var(--slovo-ink)]',
    relative: 'border-b-2 border-[var(--slovo-warn)] text-[var(--slovo-ink)]',
    prepositional: 'border-b border-dashed border-[var(--slovo-ink-muted)] text-[var(--slovo-ink-muted)]',
    inversion: 'bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)] rounded px-1.5 py-0.5 font-medium',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[var(--slovo-ink)]">
          {copy.grammar.heading}
        </h1>

        <div className="inline-flex items-center gap-1 p-1 rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] self-start">
          {(
            [
              ['curriculum', copy.grammar.curriculumTab],
              ['labs', copy.grammar.labsTab],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                audioEngine.playTaptic('switch');
                setSection(k);
              }}
              className={`relative h-9 px-4 rounded-[10px] text-xs font-medium whitespace-nowrap transition ${
                section === k ? 'text-[#F7F5F0]' : 'text-[var(--slovo-ink-muted)]'
              }`}
            >
              {section === k && (
                <motion.span
                  layoutId="grammar-top-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-[10px] bg-[var(--slovo-emerald)]"
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CURRICULUM VIEW */}
      {section === 'curriculum' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                ['tenses', copy.grammar.modules.tenses],
                ['conditionals', copy.grammar.modules.conditionals],
                ['passive', copy.grammar.modules.passive],
                ['subjunctive', copy.grammar.modules.subjunctive],
                ['guardrails', copy.grammar.modules.guardrails],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  audioEngine.playTaptic('switch');
                  setGrammarModule(k);
                }}
                className={`h-10 px-4 rounded-[12px] border text-xs font-medium whitespace-nowrap shrink-0 transition ${
                  grammarModule === k
                    ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]'
                    : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Contextual Grammar Module Theory Accordion */}
          <InlineTheoryPanel
            key={grammarModule}
            guide={GRAMMAR_MODULE_THEORY[grammarModule]}
            locale={locale}
          />

          {/* 12 Tenses 3x4 Matrix */}
          {grammarModule === 'tenses' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <LiquidGlassSurface material={material} radius="card" className="lg:col-span-7 p-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TENSE_MATRIX.map((cell) => {
                    const active = cell.id === selectedTense.id;
                    return (
                      <button
                        key={cell.id}
                        type="button"
                        onClick={() => {
                          audioEngine.playTaptic('wordTap');
                          setSelectedTenseId(cell.id);
                        }}
                        className={`text-left p-3 rounded-[14px] border transition ${
                          active
                            ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)]'
                            : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] hover:border-[var(--slovo-emerald)]/40'
                        }`}
                      >
                        <div className="text-[11px] text-[var(--slovo-ink-faint)]">
                          {(() => {
                            const timeMap =
                              locale === 'zh-CN'
                                ? { present: '现在', past: '过去', future: '将来' }
                                : { present: 'Наст.', past: 'Прош.', future: 'Буд.' };
                            const aspectMap =
                              locale === 'zh-CN'
                                ? {
                                    simple: '一般',
                                    continuous: '进行',
                                    perfect: '完成',
                                    perfectContinuous: '完成进行',
                                  }
                                : {
                                    simple: 'Прост.',
                                    continuous: 'Длит.',
                                    perfect: 'Сов.',
                                    perfectContinuous: 'Сов.-длит.',
                                  };
                            return `${timeMap[cell.time]} · ${aspectMap[cell.aspect]}`;
                          })()}
                        </div>
                        <div className="mt-1 text-xs font-semibold text-[var(--slovo-ink)]">
                          {locale === 'zh-CN' ? cell.nameZh : cell.nameRu}
                        </div>
                        <div className="mt-1 font-mono-tabular text-[11px] text-[var(--slovo-emerald)]">
                          {cell.formula}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </LiquidGlassSurface>

              <LiquidGlassSurface material={material} radius="card" className="lg:col-span-5 p-6 space-y-4">
                <div>
                  <div className="font-mono-tabular text-xs text-[var(--slovo-emerald)]">
                    {selectedTense.formula}
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[var(--slovo-ink)] mt-1">
                    {locale === 'zh-CN' ? selectedTense.nameZh : selectedTense.nameRu}
                  </h2>
                </div>
                <div className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 text-sm text-[var(--slovo-ink)]">
                  <InteractiveText text={selectedTense.exampleEn} />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[var(--slovo-emerald)]">
                    {copy.grammar.academicUse}
                  </div>
                  <p className="text-xs text-[var(--slovo-ink)] leading-relaxed">
                    {locale === 'zh-CN' ? selectedTense.academicUseZh : selectedTense.academicUseRu}
                  </p>
                </div>
                <div className="space-y-1 rounded-[12px] bg-[var(--slovo-warn-soft)] p-3.5">
                  <div className="text-xs font-semibold text-[var(--slovo-warn)]">
                    {copy.grammar.l1Interference}
                  </div>
                  <p className="text-xs text-[var(--slovo-ink)] leading-relaxed">
                    {locale === 'zh-CN' ? selectedTense.l1TrapZh : selectedTense.l1TrapRu}
                  </p>
                </div>
              </LiquidGlassSurface>
            </div>
          )}

          {/* Conditionals & Inversion */}
          {grammarModule === 'conditionals' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CONDITIONAL_RULES.map((rule) => (
                <LiquidGlassSurface key={rule.id} material={material} radius="card" className="p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[var(--slovo-ink-muted)]">
                    <span className="font-semibold text-[var(--slovo-emerald)]">{rule.type}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                    {locale === 'zh-CN' ? rule.nameZh : rule.nameRu}
                  </h3>
                  <div className="font-mono-tabular text-xs text-[var(--slovo-ink-muted)]">
                    {rule.formula}
                  </div>
                  {rule.invertedForm && (
                    <div className="font-mono-tabular text-xs text-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] rounded-[10px] px-3 py-2">
                      {locale === 'zh-CN' ? 'C1 倒装：' : 'Инверсия C1: '}
                      {rule.invertedForm}
                    </div>
                  )}
                  <p className="text-sm text-[var(--slovo-ink)]">
                    <InteractiveText text={rule.exampleEn} />
                  </p>
                  <p className="text-xs text-[var(--slovo-ink-muted)]">
                    {locale === 'zh-CN' ? rule.noteZh : rule.noteRu}
                  </p>
                </LiquidGlassSurface>
              ))}
            </div>
          )}

          {/* Passive Voice & Intransitive Traps */}
          {grammarModule === 'passive' && (
            <div className="space-y-5">
              <LiquidGlassSurface material={material} radius="card" className="p-6 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--slovo-border)] text-[var(--slovo-ink-muted)]">
                      <th className="py-2.5 pr-4">{locale === 'zh-CN' ? '时态' : 'Время'}</th>
                      <th className="py-2.5 pr-4">{locale === 'zh-CN' ? '主动语态' : 'Актив'}</th>
                      <th className="py-2.5 pr-4">{locale === 'zh-CN' ? '学术被动' : 'Акад. пассив'}</th>
                      <th className="py-2.5">{copy.grammar.academicUse}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PASSIVE_ROWS.map((row) => (
                      <tr key={row.tense} className="border-b border-[var(--slovo-border)] last:border-b-0">
                        <td className="py-3 pr-4 font-mono-tabular font-semibold text-[var(--slovo-emerald)] whitespace-nowrap">
                          {row.tense}
                        </td>
                        <td className="py-3 pr-4 text-[var(--slovo-ink-muted)]">
                          <InteractiveText text={row.active} />
                        </td>
                        <td className="py-3 pr-4 font-medium text-[var(--slovo-ink)]">
                          <InteractiveText text={row.passive} />
                        </td>
                        <td className="py-3 text-[var(--slovo-ink-muted)]">
                          {locale === 'zh-CN' ? row.academicContextZh : row.academicContextRu}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </LiquidGlassSurface>

              <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-3">
                <h3 className="font-display text-lg font-semibold text-[var(--slovo-danger)]">
                  {copy.grammar.intransitiveHeading}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {INTRANSITIVE_NO_PASSIVE.map((item) => (
                    <div
                      key={item.form}
                      className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-1.5 text-xs"
                    >
                      <div className="font-mono-tabular font-semibold text-[var(--slovo-ink)]">
                        {item.form}
                      </div>
                      <div className="line-through text-[var(--slovo-danger)]">{item.wrong}</div>
                      <div className="font-medium text-[var(--slovo-emerald)]">
                        <InteractiveText text={item.correct} />
                      </div>
                      <p className="text-[var(--slovo-ink-muted)]">
                        {locale === 'zh-CN' ? item.zh : item.ru}
                      </p>
                    </div>
                  ))}
                </div>
              </LiquidGlassSurface>
            </div>
          )}

          {/* Subjunctive & Concession */}
          {grammarModule === 'subjunctive' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SUBJUNCTIVE_CONCESSION_CARDS.map((card, i) => (
                <LiquidGlassSurface key={i} material={material} radius="card" className="p-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-[var(--slovo-ink)]">
                    {locale === 'zh-CN' ? card.titleZh : card.titleRu}
                  </h3>
                  <div className="font-mono-tabular text-xs text-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] rounded-[10px] p-2.5">
                    {card.formula}
                  </div>
                  <p className="text-sm text-[var(--slovo-ink)]">
                    <InteractiveText text={card.exampleEn} />
                  </p>
                  <p className="text-xs text-[var(--slovo-ink-muted)]">
                    {locale === 'zh-CN' ? card.noteZh : card.noteRu}
                  </p>
                </LiquidGlassSurface>
              ))}
            </div>
          )}

          {/* Zero-Prep & Fixed-Prep Guardrails */}
          {grammarModule === 'guardrails' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-3">
                <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                  {copy.grammar.zeroPrepHeading}
                </h3>
                <div className="space-y-2.5">
                  {ZERO_PREP_GUARDRAILS.map((item) => (
                    <div
                      key={item.form}
                      className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[var(--slovo-ink)]">{item.form}</span>
                        <span className="line-through text-[var(--slovo-danger)]">{item.wrong}</span>
                      </div>
                      <div className="font-medium text-[var(--slovo-emerald)]">
                        → <InteractiveText text={item.correct} />
                      </div>
                      <div className="text-[var(--slovo-ink-muted)]">
                        {locale === 'zh-CN' ? item.zh : item.ru}
                      </div>
                    </div>
                  ))}
                </div>
              </LiquidGlassSurface>

              <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-3">
                <h3 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                  {copy.grammar.fixedPrepHeading}
                </h3>
                <div className="space-y-2.5">
                  {FIXED_PREP_GUARDRAILS.map((item) => (
                    <div
                      key={item.form}
                      className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[var(--slovo-emerald)]">
                          <InteractiveText text={item.form} />
                        </span>
                        <span className="line-through text-[var(--slovo-danger)]">{item.wrong}</span>
                      </div>
                      <div className="font-medium text-[var(--slovo-ink)]">
                        <InteractiveText text={item.correct} />
                      </div>
                      <div className="text-[var(--slovo-ink-muted)]">
                        {locale === 'zh-CN' ? item.zh : item.ru}
                      </div>
                    </div>
                  ))}
                </div>
              </LiquidGlassSurface>
            </div>
          )}
        </div>
      )}

      {/* CREATIVE LABS VIEW */}
      {section === 'labs' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                ['scanner', copy.grammar.labs.scanner],
                ['surgery', copy.grammar.labs.surgery],
                ['register', copy.grammar.labs.register],
                ['paraphrase', copy.grammar.labs.paraphrase],
                ['xray', copy.grammar.labs.xray],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  audioEngine.playTaptic('switch');
                  setActiveLab(k);
                }}
                className={`h-10 px-4 rounded-[12px] border text-xs font-medium whitespace-nowrap shrink-0 transition ${
                  activeLab === k
                    ? 'border-[var(--slovo-emerald)] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)]'
                    : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-elevated)] text-[var(--slovo-ink-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Lab 1: Live Trap Scanner */}
          {activeLab === 'scanner' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <LiquidGlassSurface material={material} radius="card" className="lg:col-span-7 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                    {copy.grammar.labs.scanner}
                  </h2>
                  <span className="font-mono-tabular text-xs text-[var(--slovo-emerald)]">
                    {copy.grammar.precisionScore}: {scanEval.score}/100 · {scanEval.wordCount}w
                  </span>
                </div>
                <textarea
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  rows={6}
                  placeholder={copy.grammar.scanPlaceholder}
                  className="w-full rounded-[16px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-subtle)] p-4 text-sm text-[var(--slovo-ink)] leading-relaxed focus:outline-none focus:border-[var(--slovo-emerald)]"
                />
                <div className="text-xs text-[var(--slovo-ink-muted)]">
                  <InteractiveText text={scanInput} />
                </div>
              </LiquidGlassSurface>

              <LiquidGlassSurface material={material} radius="card" className="lg:col-span-5 p-6 space-y-3">
                <div className="text-xs font-semibold text-[var(--slovo-ink)]">
                  {copy.grammar.trapsDetected} ({scanMatches.length})
                </div>
                {scanMatches.length === 0 ? (
                  <div className="flex items-center gap-2 text-xs text-[var(--slovo-emerald)]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{copy.grammar.noTrapsFound}</span>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
                    {scanMatches.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-[12px] p-3.5 text-xs space-y-1 border ${
                          m.severity === 'error'
                            ? 'bg-[var(--slovo-danger-soft)] border-[var(--slovo-danger)]/25'
                            : 'bg-[var(--slovo-warn-soft)] border-[var(--slovo-warn)]/25'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>{m.matchedText}</span>
                        </div>
                        <div className="font-medium text-[var(--slovo-emerald)]">
                          → <InteractiveText text={m.suggestion} />
                        </div>
                        <div className="text-[var(--slovo-ink-muted)]">
                          {locale === 'zh-CN' ? m.explanationZh : m.explanationRu}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </LiquidGlassSurface>
            </div>
          )}

          {/* Lab 2: Sentence Surgery */}
          {activeLab === 'surgery' && (
            <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                  {copy.grammar.labs.surgery} #{surgeryIdx + 1}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const next = (surgeryIdx + 1) % SURGERY_CASES.length;
                    setSurgeryIdx(next);
                    setSurgeryDraft(SURGERY_CASES[next].brokenEn);
                    setSurgeryChecked(false);
                  }}
                  className="h-9 px-3.5 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium text-[var(--slovo-ink)]"
                >
                  {copy.grammar.nextCase}
                </button>
              </div>
              <p className="text-xs text-[var(--slovo-ink-muted)]">
                {locale === 'zh-CN' ? currentSurgery.hintZh : currentSurgery.hintRu}
              </p>
              <textarea
                value={surgeryDraft}
                onChange={(e) => setSurgeryDraft(e.target.value)}
                rows={4}
                className="w-full rounded-[14px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-subtle)] p-4 text-sm text-[var(--slovo-ink)]"
              />
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSurgeryChecked(true);
                    const remaining = scanAcademicTraps(surgeryDraft).filter((t) => t.severity === 'error');
                    if (remaining.length > 0) {
                      onLogMistake({
                        source: 'grammar',
                        refId: currentSurgery.id,
                        title: copy.grammar.labs.surgery,
                        promptEn: currentSurgery.brokenEn,
                        userAnswer: surgeryDraft,
                        correctAnswer: currentSurgery.fixedEn,
                        explanationZh: currentSurgery.hintZh,
                        explanationRu: currentSurgery.hintRu,
                      });
                    }
                    audioEngine.playTaptic(remaining.length === 0 ? 'success' : 'collapse');
                  }}
                  className="h-10 px-4 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium"
                >
                  {copy.grammar.diagnoseBtn}
                </button>
              </div>
              {surgeryChecked && (
                <div className="rounded-[14px] bg-[var(--slovo-emerald-soft)] p-4 space-y-2 text-xs">
                  <div className="font-semibold text-[var(--slovo-emerald)]">
                    {copy.grammar.showAnswer}
                  </div>
                  <p className="text-sm text-[var(--slovo-ink)]">
                    <InteractiveText text={currentSurgery.fixedEn} />
                  </p>
                  <div className="text-[var(--slovo-ink-muted)]">
                    {currentSurgery.traps.join(' · ')}
                  </div>
                </div>
              )}
            </LiquidGlassSurface>
          )}

          {/* Lab 3: Register Escalation Studio */}
          {activeLab === 'register' && (
            <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                  {copy.grammar.labs.register}
                </h2>
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-xs text-[var(--slovo-emerald)]">
                    {copy.grammar.precisionScore}: {regEval.score}/100
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = (regIdx + 1) % REGISTER_CASES.length;
                      setRegIdx(next);
                      setRegDraft('');
                      setShowRegModel(false);
                    }}
                    className="h-9 px-3.5 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium"
                  >
                    {copy.grammar.nextCase}
                  </button>
                </div>
              </div>
              <div className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-1.5">
                <div className="text-xs font-mono-tabular text-[var(--slovo-warn)]">
                  {locale === 'zh-CN' ? 'B1 初稿' : 'Черновик B1'}
                </div>
                <p className="text-sm text-[var(--slovo-ink)]">
                  <InteractiveText text={currentReg.b1Prompt} />
                </p>
                <p className="text-xs text-[var(--slovo-ink-muted)]">
                  {locale === 'zh-CN' ? currentReg.guideZh : currentReg.guideRu}
                </p>
              </div>
              <textarea
                value={regDraft}
                onChange={(e) => setRegDraft(e.target.value)}
                rows={4}
                placeholder={
                  locale === 'zh-CN'
                    ? '在此改写为 C1/C2 学术级英语句式…'
                    : 'Перепишите предложение в академическом стиле C1/C2…'
                }
                className="w-full rounded-[14px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-elevated)] p-4 text-sm text-[var(--slovo-ink)]"
              />
              <button
                type="button"
                onClick={() => setShowRegModel((s) => !s)}
                className="h-10 px-4 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium"
              >
                {copy.grammar.showAnswer}
              </button>
              {showRegModel && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-[14px] bg-[var(--slovo-bg-subtle)] p-4 space-y-1">
                    <div className="font-mono-tabular font-semibold text-[var(--slovo-emerald)]">C1</div>
                    <p className="text-sm text-[var(--slovo-ink)]">
                      <InteractiveText text={currentReg.modelC1} />
                    </p>
                  </div>
                  <div className="rounded-[14px] bg-[var(--slovo-emerald-soft)] p-4 space-y-1">
                    <div className="font-mono-tabular font-semibold text-[var(--slovo-emerald)]">C2</div>
                    <p className="text-sm text-[var(--slovo-ink)]">
                      <InteractiveText text={currentReg.modelC2} />
                    </p>
                  </div>
                </div>
              )}
            </LiquidGlassSurface>
          )}

          {/* Lab 4: Paraphrase Forge */}
          {activeLab === 'paraphrase' && (
            <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                  {copy.grammar.labs.paraphrase}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setParaIdx((i) => (i + 1) % PARAPHRASE_CASES.length);
                    setParaChoice(null);
                  }}
                  className="h-9 px-3.5 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium"
                >
                  {copy.grammar.nextCase}
                </button>
              </div>
              <div className="rounded-[14px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 text-sm text-[var(--slovo-ink)]">
                <InteractiveText text={currentPara.audioOrPassageEn} />
              </div>
              <div className="space-y-2.5">
                {paraOptions.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setParaChoice(idx);
                      audioEngine.playTaptic(opt.correct ? 'success' : 'collapse');
                      if (!opt.correct) {
                        onLogMistake({
                          source: 'grammar',
                          refId: currentPara.id,
                          title: copy.grammar.labs.paraphrase,
                          promptEn: currentPara.audioOrPassageEn,
                          userAnswer: opt.text,
                          correctAnswer: currentPara.correctParaphraseEn,
                          explanationZh: currentPara.signalZh,
                          explanationRu: currentPara.signalRu,
                        });
                      }
                    }}
                    className={`w-full text-left p-4 rounded-[14px] border text-sm transition ${
                      paraChoice === idx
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
              {paraChoice !== null && (
                <p className="text-xs text-[var(--slovo-ink-muted)] rounded-[12px] bg-[var(--slovo-bg-subtle)] p-3.5">
                  {locale === 'zh-CN' ? currentPara.signalZh : currentPara.signalRu}
                </p>
              )}
            </LiquidGlassSurface>
          )}

          {/* Lab 5: Syntax X-Ray Dissector */}
          {activeLab === 'xray' && (
            <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="text-xs text-[var(--slovo-ink-muted)]">{currentXray.sourceTag}</div>
                  <h2 className="font-display text-lg font-semibold text-[var(--slovo-ink)]">
                    {locale === 'zh-CN' ? currentXray.titleZh : currentXray.titleRu}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setXrayIdx((i) => (i + 1) % SYNTAX_XRAY_CASES.length);
                    setActiveSegmentIdx(0);
                  }}
                  className="h-9 px-3.5 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium"
                >
                  {copy.grammar.nextCase}
                </button>
              </div>

              <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-5 leading-loose text-base flex flex-wrap gap-x-2 gap-y-2">
                {currentXray.segments.map((seg, idx) => (
                  <span
                    key={idx}
                    onClick={() => setActiveSegmentIdx(idx)}
                    className={`cursor-pointer transition ${roleStyle[seg.role]} ${
                      activeSegmentIdx === idx ? 'ring-2 ring-[var(--slovo-emerald)]/40 rounded px-1' : ''
                    }`}
                  >
                    <InteractiveText text={seg.text} />
                  </span>
                ))}
              </div>

              <div className="rounded-[14px] bg-[var(--slovo-emerald-soft)] p-4 text-xs space-y-1">
                <div className="font-mono-tabular font-semibold text-[var(--slovo-emerald)]">
                  {(() => {
                    const r = currentXray.segments[activeSegmentIdx]?.role;
                    const mapZh: Record<string, string> = {
                      main: '主干核心 (Main Clause)',
                      participial: '分词状语 (Participial)',
                      relative: '定语从句 (Relative)',
                      prepositional: '介词短语 (Prepositional)',
                      inversion: '倒装结构 (Inversion)',
                    };
                    const mapRu: Record<string, string> = {
                      main: 'Главное предложение',
                      participial: 'Причастный оборот',
                      relative: 'Придаточное определительное',
                      prepositional: 'Предложная группа',
                      inversion: 'Инверсия',
                    };
                    return r ? (locale === 'zh-CN' ? mapZh[r] ?? r : mapRu[r] ?? r) : '';
                  })()}
                </div>
                <div className="text-[var(--slovo-ink)]">
                  {locale === 'zh-CN'
                    ? currentXray.segments[activeSegmentIdx]?.noteZh
                    : currentXray.segments[activeSegmentIdx]?.noteRu}
                </div>
              </div>

              <p className="text-xs text-[var(--slovo-ink-muted)] leading-relaxed">
                {locale === 'zh-CN' ? currentXray.fullZh : currentXray.fullRu}
              </p>
            </LiquidGlassSurface>
          )}
        </div>
      )}
    </div>
  );
};
