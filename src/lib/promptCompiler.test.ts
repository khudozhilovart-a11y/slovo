import test from 'node:test';
import assert from 'node:assert/strict';
import type { AtomicCard, CustomWordList } from '../types/slovo';
import {
  ALL_PROMPT_SECTIONS,
  applyPresetToSections,
  buildLiveCorpusSnapshot,
  compileMasterPrompt,
  createDefaultPromptConfig,
} from './promptCompiler';

const SAMPLE_CARDS: AtomicCard[] = [
  {
    id: 'psychology::anhedonia',
    headword: 'anhedonia',
    ipa: '/ˌænhɪˈdəʊniə/',
    pos: 'n.',
    level: 'C1',
    domain: 'psychology',
    subdomain: 'Clinical',
    meaningZh: '快感缺失',
    meaningRu: 'ангедония',
    registerVariants: { B1: 'a', B2: 'b', C1: 'c', C2: 'd' },
    examples: [],
    collocations: [],
  },
  {
    id: 'psychology::empathy',
    headword: 'empathy',
    ipa: '/ˈempəθi/',
    pos: 'n.',
    level: 'B1',
    domain: 'psychology',
    subdomain: 'Social',
    meaningZh: '共情',
    meaningRu: 'эмпатия',
    registerVariants: { B1: 'a', B2: 'b', C1: 'c', C2: 'd' },
    examples: [],
    collocations: [],
  },
  {
    id: 'cet6::mitigate',
    headword: 'mitigate',
    ipa: '/ˈmɪtɪɡeɪt/',
    pos: 'v.',
    level: 'C1',
    domain: 'cet6',
    subdomain: 'Core',
    meaningZh: '缓解',
    meaningRu: 'смягчать',
    registerVariants: { B1: 'a', B2: 'b', C1: 'c', C2: 'd' },
    examples: [],
    collocations: [],
    zeroPrepFlag: true,
  },
];

const SAMPLE_LISTS: CustomWordList[] = [
  { id: 'l1', name: 'Psych Core', domain: 'psychology', cardIds: ['psychology::anhedonia'], createdAt: 1 },
];

test('compileMasterPrompt builds complete 8-section production blueprint with live corpus stats', () => {
  const snap = buildLiveCorpusSnapshot(SAMPLE_CARDS, SAMPLE_LISTS, 6, 6);
  const cfg = createDefaultPromptConfig('psychology');
  const res = compileMasterPrompt(cfg, snap, '2026-12-09');

  assert.equal(res.isEmpty, false);
  assert.equal(res.sectionCount, 8);
  assert.ok(res.wordCount > 500);
  assert.ok(res.estimatedTokens > 600);
  assert.equal(res.filename, 'slovo-master-prompt-2026-12-09.md');
  assert.ok(res.markdown.includes('3 Live Cards'));
  assert.ok(res.markdown.includes('Psychology (Flagship Priority — 2 cards)'));
  assert.ok(res.markdown.includes('/@vite/client'));
  assert.ok(res.markdown.includes('NEEA 710-Point'));
});

test('compileMasterPrompt guards cleanly when all 8 sections are unchecked', () => {
  const snap = buildLiveCorpusSnapshot(SAMPLE_CARDS, SAMPLE_LISTS);
  const cfg = createDefaultPromptConfig();
  for (const id of ALL_PROMPT_SECTIONS) {
    cfg.selectedSections[id] = false;
  }
  const res = compileMasterPrompt(cfg, snap, '2026-12-09');
  assert.equal(res.isEmpty, true);
  assert.equal(res.sectionCount, 0);
  assert.equal(res.markdown, '');
  assert.equal(res.wordCount, 0);
});

test('Vocab Batch preset emits exact JSONL schema and live deduplication headword list', () => {
  const snap = buildLiveCorpusSnapshot(SAMPLE_CARDS, SAMPLE_LISTS);
  const cfg = {
    ...createDefaultPromptConfig('psychology'),
    preset: 'vocab-batch' as const,
    vocabBatchDomain: 'psychology' as const,
    batchNumber: 3,
    includeExcludeList: true,
    customNotes: 'Prioritize neuropsychology and psychometrics terms.',
  };
  const res = compileMasterPrompt(cfg, snap, '2026-12-09');

  assert.equal(res.isEmpty, false);
  assert.equal(res.filename, 'slovo-vocab-prompt-psychology-batch3-2026-12-09.md');
  assert.ok(res.markdown.includes('BATCH: 3'));
  assert.ok(res.markdown.includes('anhedonia, empathy'));
  assert.ok(res.markdown.includes('"audioPath":"/audio/psychology__<slug>.mp3"'));
  assert.ok(res.markdown.includes('Prioritize neuropsychology'));
});

test('Core preset and localized ZH/RU blueprint outputs compile cleanly', () => {
  const snap = buildLiveCorpusSnapshot(SAMPLE_CARDS, SAMPLE_LISTS);
  const coreSections = applyPresetToSections('core');
  assert.equal(coreSections.dataContracts, false);
  assert.equal(coreSections.runtimeInvariants, false);
  assert.equal(coreSections.architecture, true);

  const zhRes = compileMasterPrompt(
    { ...createDefaultPromptConfig(), preset: 'core', selectedSections: coreSections, outputLang: 'zh-CN' },
    snap,
    '2026-12-09'
  );
  assert.equal(zhRes.sectionCount, 6);
  assert.ok(zhRes.markdown.includes('SLOVO — 完整生产级架构与全栈构建主提示词'));

  const ruRes = compileMasterPrompt(
    { ...createDefaultPromptConfig(), preset: 'core', selectedSections: coreSections, outputLang: 'ru-RU' },
    snap,
    '2026-12-09'
  );
  assert.equal(ruRes.sectionCount, 6);
  assert.ok(ruRes.markdown.includes('SLOVO — ПОЛНЫЙ ПРОДАКШН-ПРОМПТ'));
});
