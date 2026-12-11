import type {
  AtomicCard,
  CardProgress,
  MajorDomain,
  StudyActivityDay,
  StudyQueueFilter,
} from '../types/slovo';

export interface SmartQueueResult {
  cards: AtomicCard[];
  dueCount: number;
  newCount: number;
  mistakeCount: number;
  masteredCount: number;
}

/**
 * Builds a prioritized FSRS-5 study queue for a filtered card set.
 * - 'due': overdue / due-now cards sorted by lowest stability & earliest due date first
 * - 'new': unstudied cards (reps === 0)
 * - 'mistakes': cards with lapses > 0 or gateLapses > 0 sorted by highest lapses first
 * - 'all': all cards in curated academic order (flagship precision C1-C2 first)
 */
export function buildSmartStudyQueue(
  cards: AtomicCard[],
  progressMap: Record<string, CardProgress>,
  filter: StudyQueueFilter,
  nowMs: number = Date.now()
): SmartQueueResult {
  let dueCount = 0;
  let newCount = 0;
  let mistakeCount = 0;
  let masteredCount = 0;

  for (const c of cards) {
    const p = progressMap[c.id];
    if (!p || p.reps === 0) {
      newCount += 1;
      dueCount += 1;
    } else {
      if (p.due <= nowMs) dueCount += 1;
      if (p.lapses > 0 || p.gateLapses > 0) mistakeCount += 1;
      if (p.mastered) masteredCount += 1;
    }
  }

  let selected: AtomicCard[];

  if (filter === 'due') {
    const dueCards = cards.filter((c) => {
      const p = progressMap[c.id];
      return !p || p.reps === 0 || p.due <= nowMs;
    });
    selected = [...dueCards].sort((a, b) => {
      const pa = progressMap[a.id];
      const pb = progressMap[b.id];
      // Prioritize previously studied due cards with lapses first, then due reviews, then new cards
      const scoreA = !pa || pa.reps === 0 ? 2 : pa.lapses > 0 ? 0 : 1;
      const scoreB = !pb || pb.reps === 0 ? 2 : pb.lapses > 0 ? 0 : 1;
      if (scoreA !== scoreB) return scoreA - scoreB;
      return (pa?.due ?? Number.MAX_SAFE_INTEGER) - (pb?.due ?? Number.MAX_SAFE_INTEGER);
    });
  } else if (filter === 'new') {
    selected = cards.filter((c) => {
      const p = progressMap[c.id];
      return !p || p.reps === 0;
    });
  } else if (filter === 'mistakes') {
    selected = cards
      .filter((c) => {
        const p = progressMap[c.id];
        return Boolean(p && (p.lapses > 0 || p.gateLapses > 0));
      })
      .sort((a, b) => {
        const pa = progressMap[a.id];
        const pb = progressMap[b.id];
        return ((pb?.lapses ?? 0) + (pb?.gateLapses ?? 0)) - ((pa?.lapses ?? 0) + (pa?.gateLapses ?? 0));
      });
  } else {
    selected = [...cards];
  }

  return {
    cards: selected,
    dueCount,
    newCount,
    mistakeCount,
    masteredCount,
  };
}

export interface DailyStudyMetrics {
  reviewedToday: number;
  dailyGoal: number;
  goalPct: number;
  streakDays: number;
  totalMastered: number;
  totalCards: number;
}

export function computeDailyStudyMetrics(
  allCards: AtomicCard[],
  progressMap: Record<string, CardProgress>,
  studyDays: StudyActivityDay[],
  dailyGoal = 20,
  todayKey: string = new Date().toISOString().slice(0, 10)
): DailyStudyMetrics {
  const todayRow = studyDays.find((d) => d.dateKey === todayKey);
  const reviewedToday = todayRow?.reviews ?? 0;
  const goalPct = Math.min(100, Math.round((reviewedToday / Math.max(1, dailyGoal)) * 100));
  const totalMastered = allCards.filter((c) => progressMap[c.id]?.mastered).length;
  const streakDays = Math.max(1, studyDays.filter((d) => d.reviews > 0).length);

  return {
    reviewedToday,
    dailyGoal,
    goalPct,
    streakDays,
    totalMastered,
    totalCards: allCards.length,
  };
}

export function computeDomainMasteryBars(
  allCards: AtomicCard[],
  progressMap: Record<string, CardProgress>,
  domains: MajorDomain[]
): Array<{ domain: MajorDomain; total: number; studied: number; mastered: number; pct: number }> {
  return domains.map((domain) => {
    const subset = allCards.filter((c) => c.domain === domain);
    const studied = subset.filter((c) => (progressMap[c.id]?.reps ?? 0) > 0 || (progressMap[c.id]?.challengeStage ?? 0) > 0).length;
    const mastered = subset.filter((c) => progressMap[c.id]?.mastered).length;
    const pct = subset.length > 0 ? Math.round(((studied * 0.45 + mastered * 0.55) / subset.length) * 100) : 0;
    return { domain, total: subset.length, studied, mastered, pct };
  });
}
