export interface TrapMatch {
  id: string;
  category: 'zero-prep' | 'intransitive-passive' | 'chinglish' | 'ruslish' | 'fixed-prep' | 'register-upgrade';
  matchedText: string;
  index: number;
  suggestion: string;
  explanationZh: string;
  explanationRu: string;
  severity: 'error' | 'upgrade';
}

interface TrapRule {
  id: string;
  category: TrapMatch['category'];
  pattern: RegExp;
  suggestion: string;
  explanationZh: string;
  explanationRu: string;
  severity: 'error' | 'upgrade';
}

const TRAP_RULES: TrapRule[] = [
  // 7 Zero-Prep Verbs (+ marry, enter, serve)
  {
    id: 'zp-emphasize',
    category: 'zero-prep',
    pattern: /\b(emphasize[sd]?|emphasizing)\s+(on|about)\b/gi,
    suggestion: 'emphasize + [object] (no preposition)',
    explanationZh: '零介词陷阱：emphasize 为及物动词，直接接宾语（若用 emphasis 才加 on）。',
    explanationRu: 'Глагол без предлога: emphasize — переходный глагол (предлог on нужен только с существительным emphasis).',
    severity: 'error',
  },
  {
    id: 'zp-discuss',
    category: 'zero-prep',
    pattern: /\b(discuss(?:ed|es|ing)?)\s+about\b/gi,
    suggestion: 'discuss + [topic]',
    explanationZh: '零介词陷阱：discuss 直接接讨论主题，不能加 about。',
    explanationRu: 'Глагол без предлога: discuss не требует about (калька с русского «обсуждать о»).',
    severity: 'error',
  },
  {
    id: 'zp-address',
    category: 'zero-prep',
    pattern: /\b(address(?:ed|es|ing)?)\s+(to|with|about)\b/gi,
    suggestion: 'address + [issue/problem]',
    explanationZh: '零介词陷阱：表示“解决/应对问题”时 address 直接接宾语。',
    explanationRu: 'В значении «решать проблему» address употребляется напрямую без предлога.',
    severity: 'error',
  },
  {
    id: 'zp-lack',
    category: 'zero-prep',
    pattern: /\b(lack(?:ed|s|ing)?)\s+of\b/gi,
    suggestion: 'lack + [noun] OR a lack of + [noun]',
    explanationZh: '零介词陷阱：动词 lack 后不加 of；名词 a lack of 才加 of。',
    explanationRu: 'Глагол lack употребляется без of (of используется только с существительным a lack of).',
    severity: 'error',
  },
  {
    id: 'zp-approach',
    category: 'zero-prep',
    pattern: /\b(approach(?:ed|es|ing)?)\s+to\b/gi,
    suggestion: 'approach + [goal/issue] OR an approach to',
    explanationZh: '零介词陷阱：动词 approach 直接接宾语；名词 an approach to 才用 to。',
    explanationRu: 'Глагол approach не требует to; предлог to нужен только после существительного approach.',
    severity: 'error',
  },
  {
    id: 'zp-advocate',
    category: 'zero-prep',
    pattern: /\b(advocate[sd]?|advocating)\s+for\b/gi,
    suggestion: 'advocate + [policy/reform]',
    explanationZh: '学术正式用法：CET-6 写作中 advocate 作动词建议直接接宾语，避免冗余 for。',
    explanationRu: 'В академическом стиле CET-6 глагол advocate предпочтительно использовать напрямую без for.',
    severity: 'error',
  },
  {
    id: 'zp-affect',
    category: 'zero-prep',
    pattern: /\b(affect(?:ed|s|ing)?|influence[sd]?|influencing)\s+(on|to)\b/gi,
    suggestion: 'affect / influence + [noun]',
    explanationZh: '零介词陷阱：affect / influence 作动词直接接宾语（have an effect/influence on 才用 on）。',
    explanationRu: 'Глаголы affect и influence не требуют on (предлог нужен в выражении have an influence on).',
    severity: 'error',
  },
  {
    id: 'zp-marry-enter-serve',
    category: 'zero-prep',
    pattern: /\b(marry\s+with|married\s+with|enter\s+into\s+the\s+room|serve\s+for\s+the\s+people)\b/gi,
    suggestion: 'marry someone / enter the room / serve the public',
    explanationZh: '高频零介词动词：marry / enter (物理空间) / serve 直接接宾语。',
    explanationRu: 'Частая ошибка: marry someone, enter the room, serve the public — без предлогов.',
    severity: 'error',
  },
  // Active-only intransitive passive traps
  {
    id: 'passive-intransitive',
    category: 'intransitive-passive',
    pattern: /\b(is|are|was|were|been|be)\s+(occurred|happened|arisen|emerged|consisted\s+of|belonged\s+to|appeared|disappeared|taken\s+place)\b/gi,
    suggestion: 'Use ACTIVE voice (e.g., occurred / emerged / consists of)',
    explanationZh: '不及物动词禁被动：occur / happen / arise / emerge / consist of / belong to 永远不能用被动语态。',
    explanationRu: 'Непереходные глаголы (occur, happen, arise, emerge, consist of, belong to) НИКОГДА не употребляются в пассиве.',
    severity: 'error',
  },
  // Top Anti-Chinglish & Ruslish traps
  {
    id: 'l1-there-have',
    category: 'chinglish',
    pattern: /\bthere\s+(have|has|had)\s+(been\s+)?(?!been\b)/gi,
    suggestion: 'there are / there is / there exist',
    explanationZh: '中式英语典型错：存在句不能用 there have，应改为 there are / there exist。',
    explanationRu: 'Типичная ошибка (Chinglish): вместо there have используйте there is / there are / there exist.',
    severity: 'error',
  },
  {
    id: 'l1-despite-of',
    category: 'chinglish',
    pattern: /\bdespite\s+of\b/gi,
    suggestion: 'despite + [noun] OR in spite of + [noun]',
    explanationZh: '高频错配：despite 后绝不加 of（等于 in spite of）。',
    explanationRu: 'После despite предлог of запрещён (используйте despite или in spite of).',
    severity: 'error',
  },
  {
    id: 'l1-very-like',
    category: 'chinglish',
    pattern: /\bvery\s+(like|enjoy|hope|agree|support)\b/gi,
    suggestion: 'genuinely enjoy / strongly endorse / firmly support',
    explanationZh: '中式英语陷阱：very 不能直接修饰一般动词，改用 strongly / genuinely / firmly。',
    explanationRu: 'Наречие very не модифицирует глаголы напрямую — используйте strongly / genuinely / firmly.',
    severity: 'error',
  },
  {
    id: 'l1-according-my-opinion',
    category: 'chinglish',
    pattern: /\baccording\s+to\s+my\s+(opinion|view|point)\b/gi,
    suggestion: 'in my view / from my perspective / I contend that',
    explanationZh: '中式/俄式高频错：according to 不与 my opinion 连用，改用 in my view 或 I contend that。',
    explanationRu: 'Калька «по моему мнению»: нельзя говорить according to my opinion — используйте in my view / I contend that.',
    severity: 'error',
  },
  {
    id: 'l1-ruslish-depends-from',
    category: 'ruslish',
    pattern: /\bdepend(?:s|ed|ing)?\s+from\b/gi,
    suggestion: 'depend on / hinge on',
    explanationZh: '俄式英语迁移（зависеть от）：应使用 depend on / hinge on。',
    explanationRu: 'Калька с русского «зависеть от»: правильно depend on / hinge on.',
    severity: 'error',
  },
  {
    id: 'l1-ruslish-explain-me',
    category: 'ruslish',
    pattern: /\bexplain\s+(me|him|her|us|them)\b/gi,
    suggestion: 'explain [something] to [someone]',
    explanationZh: '俄式/中式宾语错：explain 后接人必须加 to（explain to me）。',
    explanationRu: 'Калька «объясни мне»: правильно explain [something] to me.',
    severity: 'error',
  },
  {
    id: 'l1-first-cond-will',
    category: 'ruslish',
    pattern: /\b(if|unless)\s+(?:the\s+|this\s+|we\s+|they\s+|it\s+|governments?\s+|students?\s+|people\s+)[\w-]+\s+will\b/gi,
    suggestion: 'Use Present Simple in if/unless clauses (no will)',
    explanationZh: '条件句主将从现：if / unless 从句中不用 will，应用一般现在时。',
    explanationRu: 'В условных придаточных (if / unless) вместо will используется Present Simple.',
    severity: 'error',
  },
  // Register Upgrades (B1 -> C1/C2)
  {
    id: 'up-many-people-think',
    category: 'register-upgrade',
    pattern: /\bmany\s+people\s+(think|believe|say)\s+that\b/gi,
    suggestion: 'It is widely contended / acknowledged that',
    explanationZh: 'C1 语域升级：用非人称学术框架 It is widely contended that 替代低分套话 Many people think。',
    explanationRu: 'Апгрейд до C1: замените шаблон Many people think на академическую рамку It is widely contended that.',
    severity: 'upgrade',
  },
  {
    id: 'up-more-and-more',
    category: 'register-upgrade',
    pattern: /\bmore\s+and\s+more\b/gi,
    suggestion: 'an increasing number of / increasingly / proliferating',
    explanationZh: 'C1 语域升级：将口语化 more and more 升级为 increasingly 或 a proliferating body of。',
    explanationRu: 'Апгрейд до C1: замените разговорное more and more на increasingly или a growing body of.',
    severity: 'upgrade',
  },
  {
    id: 'up-very-important',
    category: 'register-upgrade',
    pattern: /\bvery\s+important\b/gi,
    suggestion: 'pivotal / indispensable / paramount',
    explanationZh: 'C1 语域升级：用 pivotal / indispensable / paramount 替代平庸表达 very important。',
    explanationRu: 'Апгрейд до C1: замените very important на pivotal / indispensable / paramount.',
    severity: 'upgrade',
  },
  {
    id: 'up-solve-problem',
    category: 'register-upgrade',
    pattern: /\bsolve\s+(this|the)\s+problem\b/gi,
    suggestion: 'mitigate this predicament / address this structural challenge',
    explanationZh: 'C1 语域升级：在政策/社科语境中用 mitigate / address / grapple with 提升学术精准度。',
    explanationRu: 'Апгрейд до C1: в академическом контексте используйте mitigate / address / grapple with.',
    severity: 'upgrade',
  },
];

export function scanAcademicTraps(text: string): TrapMatch[] {
  if (!text.trim()) return [];
  const matches: TrapMatch[] = [];

  for (const rule of TRAP_RULES) {
    rule.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.pattern.exec(text)) !== null) {
      matches.push({
        id: `${rule.id}-${m.index}`,
        category: rule.category,
        matchedText: m[0],
        index: m.index,
        suggestion: rule.suggestion,
        explanationZh: rule.explanationZh,
        explanationRu: rule.explanationRu,
        severity: rule.severity,
      });
      if (m[0].length === 0) break;
    }
  }

  return matches.sort((a, b) => a.index - b.index);
}

/**
 * Estimates academic lexical density & C1 register precision score (0..100).
 */
export function evaluateRegisterPrecision(text: string): {
  wordCount: number;
  score: number;
  c1Hits: string[];
  trapCount: number;
} {
  const words = text.toLowerCase().match(/[a-z'-]+/g) ?? [];
  const wordCount = words.length;
  const traps = scanAcademicTraps(text);
  const errors = traps.filter((t) => t.severity === 'error').length;
  const upgrades = traps.filter((t) => t.severity === 'upgrade').length;

  const c1Lexicon = [
    'contend', 'contended', 'acknowledged', 'mitigate', 'exacerbate', 'empirical',
    'cognitive', 'heuristic', 'metacognition', 'offloading', 'neuroplasticity',
    'externalities', 'equilibrium', 'asymptotic', 'stochastic', 'epistemology',
    'falsifiability', 'notwithstanding', 'albeit', 'paradoxically', 'pivotal',
    'indispensable', 'paramount', 'attribute', 'stem', 'cater', 'resort',
    'refrain', 'grapple', 'conform', 'deprive', 'culminate', 'consequently',
    'conversely', 'nuanced', 'longitudinal', 'confounding', 'operationalize',
    'resilience', 'austerity', 'utilitarianism', 'determinism', 'entropy',
  ];

  const c1Hits = Array.from(new Set(words.filter((w) => c1Lexicon.some((c) => w.startsWith(c.slice(0, 6))))));
  const avgWordLen = wordCount > 0 ? words.reduce((s, w) => s + w.length, 0) / wordCount : 0;

  let score = 52;
  score += Math.min(24, c1Hits.length * 6);
  score += Math.min(18, Math.max(0, (avgWordLen - 4.2) * 10));
  score -= errors * 14;
  score -= upgrades * 6;
  if (wordCount < 8) score = Math.min(score, 45);

  return {
    wordCount,
    score: Math.round(Math.max(10, Math.min(100, score))),
    c1Hits,
    trapCount: errors,
  };
}
