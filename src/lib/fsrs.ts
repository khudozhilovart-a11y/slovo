import type { CardProgress, FsrsRating } from '../types/slovo';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialProgress(cardId: string, now = Date.now()): CardProgress {
  return {
    cardId,
    stability: 0.4,
    difficulty: 5.0,
    reps: 0,
    lapses: 0,
    due: now,
    lastReview: 0,
    challengeStage: 0,
    gateLapses: 0,
    mastered: false,
    savedToDeck: true,
    customListIds: [],
  };
}

/**
 * FSRS-5 inspired deterministic scheduler (pure function).
 * Computes next stability (days), difficulty (1..10), reps, lapses, and due timestamp.
 */
export function scheduleFsrs5(
  prev: CardProgress,
  rating: FsrsRating,
  now = Date.now()
): CardProgress {
  const isFirst = prev.reps === 0;
  let stability = prev.stability;
  let difficulty = prev.difficulty;
  let reps = prev.reps;
  let lapses = prev.lapses;

  // Retrievability R(t, S) = (1 + t / (9 * S))^-1
  const elapsedDays = prev.lastReview > 0 ? Math.max(0, (now - prev.lastReview) / DAY_MS) : 0;
  const retrievability = prev.stability > 0 ? Math.pow(1 + elapsedDays / (9 * prev.stability), -1) : 0.9;

  if (isFirst) {
    // Initial stability & difficulty weights calibrated for academic vocabulary
    const initS: Record<FsrsRating, number> = { 1: 0.4, 2: 1.2, 3: 3.2, 4: 7.5 };
    const initD: Record<FsrsRating, number> = { 1: 7.2, 2: 6.1, 3: 4.9, 4: 3.4 };
    stability = initS[rating];
    difficulty = initD[rating];
    reps = rating === 1 ? 0 : 1;
    lapses = rating === 1 ? prev.lapses + 1 : prev.lapses;
  } else {
    // Mean-reverting difficulty update
    const deltaD = -0.68 * (rating - 3);
    difficulty = clamp(difficulty + deltaD + 0.05 * (4.9 - difficulty), 1.0, 10.0);

    if (rating === 1) {
      // Lapse: sharp stability decay, preserve floor
      lapses += 1;
      stability = Math.max(0.4, Number((stability * 0.28).toFixed(2)));
    } else {
      reps += 1;
      const hardPenalty = rating === 2 ? 0.82 : 1.0;
      const easyBonus = rating === 4 ? 1.38 : 1.0;
      const recallGain =
        Math.exp(0.92) *
        (11 - difficulty) *
        Math.pow(Math.max(0.4, stability), -0.18) *
        (Math.exp(0.24 * (1 - retrievability)) - 1 + 0.45);
      const nextS = stability * (1 + recallGain * hardPenalty * easyBonus);
      stability = clamp(Number(nextS.toFixed(2)), 0.5, 3650);
    }
  }

  const intervalDays = rating === 1 ? 0.01 : Math.max(1, Math.round(stability));
  const due = now + intervalDays * DAY_MS;

  return {
    ...prev,
    stability: Number(stability.toFixed(2)),
    difficulty: Number(difficulty.toFixed(2)),
    reps,
    lapses,
    due,
    lastReview: now,
  };
}

/**
 * GoChinese 6-Stage Honest Mastery Gate.
 * A card only becomes mastered when passing Stage 6 with 0 gate lapses.
 */
export function advanceChallengeStage(
  prev: CardProgress,
  stagePassed: 1 | 2 | 3 | 4 | 5 | 6,
  correct: boolean,
  now = Date.now()
): CardProgress {
  if (!correct) {
    const failedFsrs = scheduleFsrs5(prev, 1, now);
    return {
      ...failedFsrs,
      challengeStage: Math.max(0, stagePassed - 1) as CardProgress['challengeStage'],
      gateLapses: prev.gateLapses + 1,
      mastered: false,
    };
  }

  const nextStage = Math.max(prev.challengeStage, stagePassed) as CardProgress['challengeStage'];
  const rating: FsrsRating = stagePassed >= 5 ? 4 : 3;
  const nextFsrs = scheduleFsrs5(prev, rating, now);
  const honestMastered = nextStage === 6 && prev.gateLapses === 0;

  return {
    ...nextFsrs,
    challengeStage: nextStage,
    mastered: honestMastered || prev.mastered,
  };
}

/**
 * Hidden Idun (Iðunn) Evergreen Mastery Bloom check.
 * Revealed ONLY on genuinely earned mastery milestones.
 */
export function isIdunMasteryEarned(input: {
  challengeStage?: number;
  gateLapses?: number;
  stabilityDays?: number;
  sessionReviews?: number;
  sessionLapses?: number;
  mockScore?: number;
}): boolean {
  if (input.challengeStage === 6 && (input.gateLapses ?? 0) === 0) return true;
  if ((input.stabilityDays ?? 0) >= 90) return true;
  if ((input.sessionReviews ?? 0) >= 10 && (input.sessionLapses ?? 1) === 0) return true;
  if ((input.mockScore ?? 0) >= 600) return true;
  return false;
}

export function formatIntervalLabel(days: number, locale: 'zh-CN' | 'ru-RU'): string {
  if (days < 1) {
    return locale === 'zh-CN' ? '15分钟' : '15 мин';
  }
  if (days < 30) {
    const d = Math.round(days);
    return locale === 'zh-CN' ? `${d}天` : `${d} дн.`;
  }
  const m = (days / 30).toFixed(1);
  return locale === 'zh-CN' ? `${m}月` : `${m} мес.`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
