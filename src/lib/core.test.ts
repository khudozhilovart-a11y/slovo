import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceChallengeStage,
  createInitialProgress,
  isIdunMasteryEarned,
  scheduleFsrs5,
} from './fsrs';
import { lemmatizeWord } from './lemmatizer';
import { calculateCet6Score, mapTranslationBand, scoreSet6Rubric } from './cet6Scoring';
import { evaluateRegisterPrecision, scanAcademicTraps } from './trapScanner';
import {
  BEZEL_RATIO,
  BK7_REFRACTIVE_INDEX,
  MAX_DISPLACEMENT_RATIO,
  concentricRadius,
  sampleLiquidDisplacement,
  superellipseProfile,
} from './refraction';

test('FSRS-5 increases stability on Good/Easy and decays on Again', () => {
  const now = 1_700_000_000_000;
  const p0 = createInitialProgress('psy-001', now);
  const p1 = scheduleFsrs5(p0, 3, now);
  assert.ok(p1.stability >= 3.0);
  assert.equal(p1.reps, 1);
  assert.equal(p1.lapses, 0);

  const p2 = scheduleFsrs5(p1, 4, now + 3 * 86_400_000);
  assert.ok(p2.stability > p1.stability);

  const lapsed = scheduleFsrs5(p2, 1, now + 10 * 86_400_000);
  assert.equal(lapsed.lapses, 1);
  assert.ok(lapsed.stability < p2.stability);
});

test('Honest 6-Stage Mastery Gate requires clean Stage 6 pass and triggers Idun bloom', () => {
  let p = createInitialProgress('psy-002');
  for (const stage of [1, 2, 3, 4, 5, 6] as const) {
    p = advanceChallengeStage(p, stage, true);
  }
  assert.equal(p.challengeStage, 6);
  assert.equal(p.mastered, true);
  assert.equal(isIdunMasteryEarned({ challengeStage: p.challengeStage, gateLapses: p.gateLapses }), true);

  // A lapse prevents honest mastery on first pass
  let dirty = createInitialProgress('psy-003');
  dirty = advanceChallengeStage(dirty, 2, false);
  dirty = advanceChallengeStage(dirty, 6, true);
  assert.equal(dirty.mastered, false);
  assert.equal(isIdunMasteryEarned({ challengeStage: dirty.challengeStage, gateLapses: dirty.gateLapses }), false);
  assert.equal(isIdunMasteryEarned({ mockScore: 605 }), true);
  assert.equal(isIdunMasteryEarned({ stabilityDays: 92 }), true);
});

test('Academic lemmatizer resolves inflected and irregular Latin/Greek forms', () => {
  assert.equal(lemmatizeWord('attributed'), 'attribute');
  assert.equal(lemmatizeWord('phenomena'), 'phenomenon');
  assert.equal(lemmatizeWord('indices'), 'index');
  assert.equal(lemmatizeWord('analyses'), 'analysis');
  assert.equal(lemmatizeWord('stimuli'), 'stimulus');
  assert.equal(lemmatizeWord('operationalized', new Set(['operationalize'])), 'operationalize');
});

test('NEEA CET-6 710 scoring curve, Gap-to-600+ prescription, and SET-6 Grade A-D mapping', () => {
  const high = calculateCet6Score({
    writingPct: 0.9,
    listeningPct: 0.92,
    readingPct: 0.9,
    translationPct: 0.88,
  });
  assert.ok(high.totalScaled >= 620 && high.totalScaled <= 710);
  assert.equal(high.gapTo600, 0);

  const mid = calculateCet6Score({
    writingPct: 0.72,
    listeningPct: 0.45,
    readingPct: 0.78,
    translationPct: 0.75,
  });
  assert.equal(mid.weakestPart, 'listening');
  assert.ok(mid.gapTo600 > 0);

  assert.equal(mapTranslationBand(14).band, 14);
  assert.equal(mapTranslationBand(11).band, 11);
  assert.equal(mapTranslationBand(5).band, 5);

  const setA = scoreSet6Rubric({
    accuracyRange: 4.5,
    sizeCoherence: 4.5,
    flexibilityAppropriateness: 4.0,
    pronunciationIntonation: 4.5,
  });
  assert.equal(setA.grade, 'A');
  assert.equal(setA.total, 17.5);
});

test('Trap scanner catches Zero-Prep, Intransitive Passive, Chinglish, Ruslish, and C1 upgrades', () => {
  const sample =
    'Many people think that we must emphasize on this issue. There have many problems that were occurred despite of policies, and it depends from funding.';
  const matches = scanAcademicTraps(sample);
  const categories = new Set(matches.map((m) => m.category));
  assert.ok(categories.has('zero-prep'));
  assert.ok(categories.has('intransitive-passive'));
  assert.ok(categories.has('chinglish'));
  assert.ok(categories.has('ruslish'));
  assert.ok(categories.has('register-upgrade'));

  const evalRes = evaluateRegisterPrecision(sample);
  assert.ok(evalRes.trapCount >= 4);
});

test('Superellipse SDF optical refraction preserves zero interior distortion and concentric radii', () => {
  assert.equal(BK7_REFRACTIVE_INDEX, 1.5168);
  assert.equal(BEZEL_RATIO, 0.74);
  assert.equal(concentricRadius(28, 4), 24);
  assert.equal(concentricRadius(24, 8), 16);
  assert.equal(concentricRadius(16, 4), 12);
  assert.ok(superellipseProfile(0) === 0);
  assert.ok(superellipseProfile(1) === 1);

  // Center of 400x300 card with R=24 must have strictly zero interior distortion
  const center = sampleLiquidDisplacement(200, 150, 400, 300, 24);
  assert.equal(center.inInteriorZone, true);
  assert.equal(center.dx, 0);
  assert.equal(center.dy, 0);

  // Near top-left edge should have inward displacement <= 0.59 * R
  const edge = sampleLiquidDisplacement(6, 6, 400, 300, 24);
  assert.equal(edge.inInteriorZone, false);
  assert.ok(Math.hypot(edge.dx, edge.dy) <= 24 * MAX_DISPLACEMENT_RATIO + 0.01);
});
