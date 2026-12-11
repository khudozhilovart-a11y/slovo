import type { Cet6PartScores, Set6Grade, Set6RubricScores } from '../types/slovo';

export interface Cet6ScoreReport {
  totalScaled: number; // 220..710
  partScaled: {
    writing: number; // max 106.5
    listening: number; // max 248.5
    reading: number; // max 248.5
    translation: number; // max 106.5
  };
  bandLabel: {
    'zh-CN': string;
    'ru-RU': string;
  };
  gapTo600: number;
  weakestPart: 'writing' | 'listening' | 'reading' | 'translation';
  prescription: {
    targetWorkspace: 'cet6' | 'grammar' | 'learn';
    targetSubTab: string;
    zh: string;
    ru: string;
  };
}

/**
 * Official NEEA CET-6 Standard Score Curve approximation.
 * Weights: Writing 15% (106.5), Listening 35% (248.5), Reading 35% (248.5), Translation 15% (106.5).
 * NEEA standard score floor ~220, pass 425 (~55% raw), competitive 550 (~76% raw), target 600+ (~84% raw), ceiling 710.
 */
function rawPctToStandardRatio(pct: number): number {
  const p = Math.max(0, Math.min(1, pct));
  // Smooth piecewise NEEA norm-referenced curve
  if (p <= 0.35) {
    // 0 -> 0.31 (~220/710), 0.35 -> 0.48 (~341/710)
    return 0.31 + (p / 0.35) * 0.17;
  }
  if (p <= 0.55) {
    // 0.35 -> 0.48, 0.55 -> 0.60 (~426/710 Pass)
    return 0.48 + ((p - 0.35) / 0.2) * 0.12;
  }
  if (p <= 0.85) {
    // 0.55 -> 0.60, 0.85 -> 0.86 (~610/710)
    return 0.6 + ((p - 0.55) / 0.3) * 0.26;
  }
  // 0.85 -> 0.86, 1.00 -> 1.00 (710)
  return 0.86 + ((p - 0.85) / 0.15) * 0.14;
}

export function calculateCet6Score(scores: Cet6PartScores): Cet6ScoreReport {
  const writing = Math.round(rawPctToStandardRatio(scores.writingPct) * 106.5 * 10) / 10;
  const listening = Math.round(rawPctToStandardRatio(scores.listeningPct) * 248.5 * 10) / 10;
  const reading = Math.round(rawPctToStandardRatio(scores.readingPct) * 248.5 * 10) / 10;
  const translation = Math.round(rawPctToStandardRatio(scores.translationPct) * 106.5 * 10) / 10;

  const totalScaled = Math.min(710, Math.max(220, Math.round(writing + listening + reading + translation)));
  const gapTo600 = Math.max(0, 600 - totalScaled);

  const bandLabel =
    totalScaled >= 600
      ? { 'zh-CN': '600+ 顶尖高分（保研/外企优势）', 'ru-RU': '600+ Высший уровень (конкурентный максимум)' }
      : totalScaled >= 550
        ? { 'zh-CN': '550+ 极具竞争力', 'ru-RU': '550+ Высокая конкурентоспособность' }
        : totalScaled >= 425
          ? { 'zh-CN': '425+ 通过线（建议冲刺 550+）', 'ru-RU': '425+ Проходной балл (цель — 550+)' }
          : { 'zh-CN': '未达通过线（需系统补强）', 'ru-RU': 'Ниже проходного (требуется системная база)' };

  const entries: Array<['writing' | 'listening' | 'reading' | 'translation', number]> = [
    ['listening', scores.listeningPct],
    ['reading', scores.readingPct],
    ['writing', scores.writingPct],
    ['translation', scores.translationPct],
  ];
  entries.sort((a, b) => a[1] - b[1]);
  const weakestPart = entries[0][0];

  const prescriptions: Record<Cet6ScoreReport['weakestPart'], Cet6ScoreReport['prescription']> = {
    listening: {
      targetWorkspace: 'cet6',
      targetSubTab: 'listening',
      zh: '优先攻克听力 Section C（占总分 20%）：开启同义替换雷达与数字速记训练。',
      ru: 'Приоритет — Аудирование Section C (20% экзамена): включите радар парафраз и диктант чисел.',
    },
    reading: {
      targetWorkspace: 'cet6',
      targetSubTab: 'reading',
      zh: '强化阅读 Section C 精读（20%）与选词填空 10 秒词性预判冲刺。',
      ru: 'Усильте Section C (20%) и 10-секундную разметку частей речи для Banked Cloze.',
    },
    writing: {
      targetWorkspace: 'grammar',
      targetSubTab: 'scanner',
      zh: '进入语域升级工坊与中式/俄式陷阱扫描器，套用 Grade A 政策让步结构。',
      ru: 'Перейдите в студию повышения регистра и сканер ошибок L1, отработайте шаблоны Grade A.',
    },
    translation: {
      targetWorkspace: 'cet6',
      targetSubTab: 'translation',
      zh: '重点练习无灵主语被动转换与分词链结构，对照 NEEA 14 分档范文逐句拆解。',
      ru: 'Отработайте пассивные конструкции и причастные обороты по 14-балльной шкале NEEA.',
    },
  };

  return {
    totalScaled,
    partScaled: { writing, listening, reading, translation },
    bandLabel,
    gapTo600,
    weakestPart,
    prescription: prescriptions[weakestPart],
  };
}

/**
 * NEEA 5-Band Translation Rubric: 14 / 11 / 8 / 5 / 2 out of 15 raw points
 */
export function mapTranslationBand(raw15: number): { band: 14 | 11 | 8 | 5 | 2; pct: number } {
  if (raw15 >= 13) return { band: 14, pct: 14 / 15 };
  if (raw15 >= 10) return { band: 11, pct: 11 / 15 };
  if (raw15 >= 7) return { band: 8, pct: 8 / 15 };
  if (raw15 >= 4) return { band: 5, pct: 5 / 15 };
  return { band: 2, pct: 2 / 15 };
}

/**
 * Official CET-SET6 4-Axis Rubric (/20 -> Grade A / B / C / D)
 */
export function scoreSet6Rubric(rubric: Set6RubricScores): { total: number; grade: Set6Grade } {
  const clamp5 = (n: number) => Math.max(0, Math.min(5, n));
  const total = Number(
    (
      clamp5(rubric.accuracyRange) +
      clamp5(rubric.sizeCoherence) +
      clamp5(rubric.flexibilityAppropriateness) +
      clamp5(rubric.pronunciationIntonation)
    ).toFixed(1)
  );
  const grade: Set6Grade = total >= 16.5 ? 'A' : total >= 13.0 ? 'B' : total >= 9.5 ? 'C' : 'D';
  return { total, grade };
}
