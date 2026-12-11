import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MATERIAL_ORDER,
  VOICE_PERSONAS,
  buildAudioCacheKey,
  getSurfaceClass,
  isGlassMaterial,
  normalizeMaterialMode,
  normalizeVoiceSettings,
} from './materials';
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

import {
  PRECISION_EXERCISES,
  gradePrecisionArenaSession,
} from '../data/advancedExercises';
import { PRECISION_VOCAB_EXPANSION } from '../data/precisionVocabExpansion';
import {
  CET6_EXAM_THEORY,
  DOMAIN_THEORY,
  DRILL_PILLAR_THEORY,
  GRAMMAR_MODULE_THEORY,
  resolveCardLexicalTheory,
} from '../data/theoryCompendium';
import {
  computeDownloadPercent,
  formatAudioTime,
  formatBytesCompact,
  parseWavPcm,
} from './audioEngine';
import {
  buildSmartStudyQueue,
  computeDailyStudyMetrics,
  computeDomainMasteryBars,
} from './studyQueue';
import { BUNDLED_CORE_CARDS } from './vocabBank';

test('Material normalization migrates legacy v1 modes and maps glass classes cleanly', () => {
  assert.equal(normalizeMaterialMode('liquid'), 'crystal');
  assert.equal(normalizeMaterialMode('basic'), 'paper');
  assert.equal(normalizeMaterialMode('prismatic'), 'prismatic');
  assert.equal(normalizeMaterialMode('smoked'), 'smoked');
  assert.equal(normalizeMaterialMode(undefined), 'crystal');

  assert.equal(isGlassMaterial('crystal'), true);
  assert.equal(isGlassMaterial('prismatic'), true);
  assert.equal(isGlassMaterial('smoked'), true);
  assert.equal(isGlassMaterial('paper'), false);

  assert.equal(getSurfaceClass('paper'), 'slovo-basic-surface');
  assert.ok(getSurfaceClass('prismatic').includes('slovo-glass-prismatic'));
  assert.equal(MATERIAL_ORDER.length, 4);
});

test('Voice personas include both US and UK studio speakers, default to strict studio voice, and normalize cache keys deterministically', () => {
  const accents = new Set(VOICE_PERSONAS.map((v) => v.accent));
  assert.equal(accents.has('us'), true);
  assert.equal(accents.has('uk'), true);

  const norm = normalizeVoiceSettings({ persona: 'Zephyr', rate: 1.15 });
  assert.equal(norm.persona, 'Zephyr');
  assert.equal(norm.accent, 'uk');
  assert.equal(norm.rate, 1.15);
  assert.equal(norm.strictStudioVoice, true);

  const clamped = normalizeVoiceSettings({ rate: 9.5 });
  assert.equal(clamped.rate, 1.35);

  const k1 = buildAudioCacheKey('  Cognitive   Offloading ', 'Kore', 'us', 'word');
  const k2 = buildAudioCacheKey('cognitive offloading', 'Kore', 'us', 'word');
  assert.equal(k1, k2);
});

test('Offline CET-6 Drill Studio bank is complete and structurally valid across all 6 written pillars', () => {
  assert.ok(LISTENING_DRILLS.length >= 10);
  assert.ok(CLOZE_DRILLS.length >= 4);
  assert.ok(READING_DRILLS.length >= 4);
  assert.ok(TRANSLATION_DRILLS.length >= 5);
  assert.ok(WRITING_DRILLS.length >= 5);
  assert.ok(PRECISION_EXERCISES.length >= 20);

  for (const cloze of CLOZE_DRILLS) {
    assert.equal(cloze.segments.length, cloze.answers.length + 1);
    assert.equal(cloze.explanationsZh.length, cloze.answers.length);
    assert.equal(cloze.explanationsRu.length, cloze.answers.length);
    const bankCodes = new Set(cloze.wordBank.map((w) => w.code));
    for (const ans of cloze.answers) {
      assert.equal(bankCodes.has(ans), true, `Missing code ${ans} in ${cloze.id}`);
    }
  }
});

test('CET-6 Drill Studio graders compute accuracy, dictation match, and keyword coverage accurately', () => {
  const firstCloze = CLOZE_DRILLS[0];
  const perfectAnswers: Record<number, string> = {};
  firstCloze.answers.forEach((code, idx) => {
    perfectAnswers[idx] = code;
  });
  const perfect = gradeBankedClozeDrill(firstCloze, perfectAnswers);
  assert.equal(perfect.accuracy, 1);
  assert.equal(perfect.wrongIndices.length, 0);

  const partial = gradeBankedClozeDrill(firstCloze, { 0: firstCloze.answers[0], 1: 'Z' });
  assert.equal(partial.correct, 1);
  assert.equal(partial.wrongIndices.includes(1), true);

  assert.equal(checkDictationAnswer('  Cognitive Offloading! ', 'cognitive offloading'), true);
  assert.equal(checkDictationAnswer('working memory', 'cognitive offloading'), false);

  const cov = evaluateKeywordCoverage(
    'Major museums use virtual reality to bring artifacts into cultural life for every generation.',
    ['museum', 'virtual reality', 'artifact', 'interactive', 'cultural', 'generation']
  );
  assert.equal(cov.matched.length, 5);
  assert.deepEqual(cov.missing, ['interactive']);
});

test('Precision C1-C2 vocabulary expansion provides 60 unique curated cards with etymology, synonym contrast, and CET-6 usage', () => {
  assert.equal(PRECISION_VOCAB_EXPANSION.length, 60);
  const seenIds = new Set<string>();
  const seenHeadwords = new Set<string>();

  for (const card of PRECISION_VOCAB_EXPANSION) {
    assert.equal(seenIds.has(card.id), false, `Duplicate id ${card.id}`);
    seenIds.add(card.id);
    const hwKey = card.headword.trim().toLowerCase();
    assert.equal(seenHeadwords.has(hwKey), false, `Duplicate headword ${card.headword}`);
    seenHeadwords.add(hwKey);

    assert.ok(card.etymologyZh && card.etymologyZh.length > 6);
    assert.ok(card.etymologyRu && card.etymologyRu.length > 6);
    assert.ok(card.examUsageZh && card.examUsageZh.length > 6);
    assert.ok(card.examUsageRu && card.examUsageRu.length > 6);
    assert.ok(card.synonymContrast && card.synonymContrast.length >= 1);
    assert.ok(card.examples.length >= 1);
  }

  // BUNDLED_CORE_CARDS merges FLAGSHIP_CARDS + PRECISION_VOCAB_EXPANSION cleanly
  assert.ok(BUNDLED_CORE_CARDS.length >= 60);
});

test('Smart FSRS study queue prioritizes due/lapsed cards and computes daily study metrics accurately', () => {
  const sample = PRECISION_VOCAB_EXPANSION.slice(0, 4);
  const now = 1_750_000_000_000;
  const progressMap = {
    [sample[0].id]: {
      cardId: sample[0].id,
      stability: 2,
      difficulty: 6,
      due: now - 60_000,
      lastReview: now - 86_400_000,
      reps: 3,
      lapses: 2,
      challengeStage: 2 as const,
      gateLapses: 1,
      mastered: false,
      savedToDeck: true,
      customListIds: [],
    },
    [sample[1].id]: {
      cardId: sample[1].id,
      stability: 30,
      difficulty: 4,
      due: now + 86_400_000 * 10,
      lastReview: now - 86_400_000,
      reps: 6,
      lapses: 0,
      challengeStage: 6 as const,
      gateLapses: 0,
      mastered: true,
      savedToDeck: true,
      customListIds: [],
    },
  };

  const dueQ = buildSmartStudyQueue(sample, progressMap, 'due', now);
  assert.equal(dueQ.cards[0].id, sample[0].id); // Lapsed due card comes first
  assert.equal(dueQ.newCount, 2);
  assert.equal(dueQ.mistakeCount, 1);
  assert.equal(dueQ.masteredCount, 1);

  const mistakeQ = buildSmartStudyQueue(sample, progressMap, 'mistakes', now);
  assert.equal(mistakeQ.cards.length, 1);
  assert.equal(mistakeQ.cards[0].id, sample[0].id);

  const metrics = computeDailyStudyMetrics(
    sample,
    progressMap,
    [{ dateKey: '2026-06-15', reviews: 10, lapses: 1, minutes: 14 }],
    20,
    '2026-06-15'
  );
  assert.equal(metrics.reviewedToday, 10);
  assert.equal(metrics.goalPct, 50);
  assert.equal(metrics.totalMastered, 1);

  const bars = computeDomainMasteryBars(sample, progressMap, ['psychology']);
  assert.equal(bars[0].mastered, 1);
});

test('Inline theory compendium covers all domains, grammar modules, CET-6 drill pillars, and card fallback synthesis', () => {
  assert.equal(Object.keys(DOMAIN_THEORY).length, 5);
  assert.equal(Object.keys(GRAMMAR_MODULE_THEORY).length, 5);
  assert.equal(Object.keys(DRILL_PILLAR_THEORY).length, 6);
  assert.ok(CET6_EXAM_THEORY.points.length >= 2);

  const zhTheory = resolveCardLexicalTheory(PRECISION_VOCAB_EXPANSION[0], 'zh-CN');
  const ruTheory = resolveCardLexicalTheory(PRECISION_VOCAB_EXPANSION[0], 'ru-RU');
  assert.ok(zhTheory.etymology.length > 5 && zhTheory.synonymContrast.length >= 1);
  assert.ok(ruTheory.etymology.length > 5 && ruTheory.synonymContrast.length >= 1);
});

test('Pure-JS RIFF WAV PCM decoder and download progress scale math operate deterministically', () => {
  // Build a valid 44-byte RIFF WAV header + 480 mono 16-bit samples at 24kHz (20ms)
  const sampleCount = 480;
  const buf = new ArrayBuffer(44 + sampleCount * 2);
  const view = new DataView(buf);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i += 1) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + sampleCount * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 24000, true);
  view.setUint32(28, 48000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, sampleCount * 2, true);
  view.setInt16(44, 16384, true); // +0.5 amplitude

  const parsed = parseWavPcm(buf);
  assert.ok(parsed);
  assert.equal(parsed.sampleRate, 24000);
  assert.equal(parsed.numChannels, 1);
  assert.equal(parsed.samples.length, sampleCount);
  assert.ok(Math.abs(parsed.samples[0] - 0.5) < 0.001);
  assert.ok(Math.abs(parsed.durationSec - 0.02) < 0.001);

  assert.equal(parseWavPcm(new ArrayBuffer(12)), null);

  assert.equal(computeDownloadPercent(0, 0, 'connecting'), 14);
  assert.equal(computeDownloadPercent(50000, 100000, 'downloading'), 54);
  assert.equal(computeDownloadPercent(100000, 100000, 'decoding'), 94);
  assert.equal(computeDownloadPercent(100000, 100000, 'playing'), 100);
  assert.equal(formatAudioTime(65), '1:05');
  assert.equal(formatBytesCompact(48 * 1024), '48 KB');
});

test('Multi-context card example enrichment guarantees >= 2 examples per bundled card and Precision Arena grades streaks accurately', () => {
  for (const card of BUNDLED_CORE_CARDS) {
    assert.ok(
      card.examples.length >= 2,
      `Card ${card.headword} should have at least 2 multi-context examples`
    );
  }

  const synItems = PRECISION_EXERCISES.filter((e) => e.mode === 'synonym');
  const colItems = PRECISION_EXERCISES.filter((e) => e.mode === 'collocation');
  const srgItems = PRECISION_EXERCISES.filter((e) => e.mode === 'surgery');
  assert.ok(synItems.length >= 6);
  assert.ok(colItems.length >= 6);
  assert.ok(srgItems.length >= 6);

  const choices: Record<string, number> = {
    [synItems[0].id]: synItems[0].answerIndex,
    [synItems[1].id]: synItems[1].answerIndex,
    [synItems[2].id]: (synItems[2].answerIndex + 1) % 4,
  };
  const graded = gradePrecisionArenaSession(synItems, choices);
  assert.equal(graded.correct, 2);
  assert.equal(graded.answered, 3);
  assert.equal(graded.bestStreak, 2);
});

