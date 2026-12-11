import { PRECISION_VOCAB_EXPANSION } from '../data/precisionVocabExpansion';
import { enrichCardWithExamples } from '../data/richExamplesExpansion';
import { FLAGSHIP_CARDS } from '../data/seedVocab';
import type { AtomicCard, CefrLevel, MajorDomain } from '../types/slovo';
import { lemmatizeCandidates, lemmatizeWord, normalizeWordToken } from './lemmatizer';

export const BUNDLED_CORE_CARDS: AtomicCard[] = (() => {
  const byHeadword = new Map<string, AtomicCard>();
  // Put flagship cards first, then let precision expansion enrich or append cleanly
  for (const card of [...FLAGSHIP_CARDS, ...PRECISION_VOCAB_EXPANSION]) {
    const key = card.headword.trim().toLowerCase();
    const existing = byHeadword.get(key);
    if (existing) {
      byHeadword.set(
        key,
        enrichCardWithExamples({
          ...existing,
          ...card,
          id: existing.id,
          etymologyZh: card.etymologyZh ?? existing.etymologyZh,
          etymologyRu: card.etymologyRu ?? existing.etymologyRu,
          synonymContrast: card.synonymContrast ?? existing.synonymContrast,
          examUsageZh: card.examUsageZh ?? existing.examUsageZh,
          examUsageRu: card.examUsageRu ?? existing.examUsageRu,
        })
      );
    } else {
      byHeadword.set(key, enrichCardWithExamples(card));
    }
  }
  return Array.from(byHeadword.values());
})();

// Quick bilingual micro-lexicon for instant click-any-word lookup of high-frequency academic/CET-6 words
const MICRO_GLOSS: Record<string, { ipa: string; pos: string; zh: string; ru: string; level: CefrLevel; domain: MajorDomain }> = {
  excessive: { ipa: '/ɪkˈsesɪv/', pos: 'adj.', zh: '过度的，过分的', ru: 'чрезмерный, избыточный', level: 'B2', domain: 'cet6' },
  generative: { ipa: '/ˈdʒenərətɪv/', pos: 'adj.', zh: '生成式的，有创造力的', ru: 'генеративный, порождающий', level: 'C1', domain: 'cet6' },
  weaken: { ipa: '/ˈwiːkən/', pos: 'v.', zh: '削弱，减弱', ru: 'ослаблять, подрывать', level: 'B1', domain: 'cet6' },
  analytical: { ipa: '/ˌænəˈlɪtɪkəl/', pos: 'adj.', zh: '分析的，解析的', ru: 'аналитический', level: 'B2', domain: 'psychology' },
  consolidation: { ipa: '/kənˌsɒlɪˈdeɪʃən/', pos: 'n.', zh: '巩固，整合（记忆巩固）', ru: 'консолидация, закрепление памяти', level: 'C1', domain: 'psychology' },
  rely: { ipa: '/rɪˈlaɪ/', pos: 'v.', zh: '依赖，信赖（rely on）', ru: 'полагаться на (rely on)', level: 'B1', domain: 'cet6' },
  statistical: { ipa: '/stəˈtɪstɪkəl/', pos: 'adj.', zh: '统计学的，数据的', ru: 'статистический', level: 'B2', domain: 'physics' },
  evidence: { ipa: '/ˈevɪdəns/', pos: 'n.', zh: '证据，实证（不可数）', ru: 'доказательства, эмпирические данные', level: 'B1', domain: 'cet6' },
  calibrate: { ipa: '/ˈkælɪbreɪt/', pos: 'v.', zh: '校准，精细调节', ru: 'калибровать, точно настраивать', level: 'C1', domain: 'psychology' },
  accuracy: { ipa: '/ˈækjərəsi/', pos: 'n.', zh: '准确度，精确性', ru: 'точность, безошибочность', level: 'B2', domain: 'cet6' },
  persist: { ipa: '/pərˈsɪst/', pos: 'v.', zh: '持续存在，坚持（persist in）', ru: 'сохраняться, упорствовать', level: 'B2', domain: 'cet6' },
  rationalize: { ipa: '/ˈræʃənəlaɪz/', pos: 'v.', zh: '合理化解释，为……找借口', ru: 'рационализировать, оправдывать задним числом', level: 'C1', domain: 'psychology' },
  randomized: { ipa: '/ˈrændəmaɪzd/', pos: 'adj.', zh: '随机化的（随机对照实验）', ru: 'рандомизированный', level: 'C1', domain: 'psychology' },
  deprivation: { ipa: '/ˌdeprɪˈveɪʃən/', pos: 'n.', zh: '剥夺，匮乏（如睡眠剥夺）', ru: 'депривация, лишение', level: 'C1', domain: 'psychology' },
  sacrifice: { ipa: '/ˈsækrɪfaɪs/', pos: 'v. / n.', zh: '牺牲，舍弃', ru: 'жертвовать, приносить в жертву', level: 'B2', domain: 'cet6' },
  precision: { ipa: '/prɪˈsɪʒən/', pos: 'n.', zh: '精确度，严谨性', ru: 'точность, прецизионность', level: 'B2', domain: 'physics' },
  solitude: { ipa: '/ˈsɒlɪtjuːd/', pos: 'n.', zh: '独处，孤独状态', ru: 'уединение, одиночество', level: 'C1', domain: 'psychology' },
  substantial: { ipa: '/səbˈstænʃəl/', pos: 'adj.', zh: '大量的，实质性的', ru: 'существенный, значительный', level: 'B2', domain: 'cet6' },
  chronic: { ipa: '/ˈkrɒnɪk/', pos: 'adj.', zh: '慢性的，长期困扰的', ru: 'хронический, затяжной', level: 'B2', domain: 'psychology' },
  insomnia: { ipa: '/ɪnˈsɒmniə/', pos: 'n.', zh: '失眠症', ru: 'бессонница, инсомния', level: 'C1', domain: 'psychology' },
  distinguish: { ipa: '/dɪˈstɪŋɡwɪʃ/', pos: 'v.', zh: '区分，辨别', ru: 'различать, отличать', level: 'B2', domain: 'cet6' },
  accelerate: { ipa: '/əkˈseləreɪt/', pos: 'v.', zh: '加速，促进', ru: 'ускорять, форсировать', level: 'B2', domain: 'physics' },
  resilience: { ipa: '/rɪˈzɪliəns/', pos: 'n.', zh: '韧性，复原力，抗压能力', ru: 'жизнестойкость, устойчивость к шокам', level: 'C1', domain: 'psychology' },
  fragment: { ipa: '/ˈfræɡmənt/', pos: 'v. / n.', zh: '使碎片化；碎片', ru: 'фрагментировать, дробить; фрагмент', level: 'C1', domain: 'cet6' },
  deplete: { ipa: '/dɪˈpliːt/', pos: 'v.', zh: '耗尽，枯竭（精力/资源）', ru: 'истощать, исчерпывать', level: 'C1', domain: 'cet6' },
  subsidy: { ipa: '/ˈsʌbsədi/', pos: 'n.', zh: '补贴，津贴', ru: 'субсидия, дотация', level: 'C1', domain: 'economics' },
  decarbonization: { ipa: '/diːˌkɑːrbənaɪˈzeɪʃən/', pos: 'n.', zh: '脱碳，低碳转型', ru: 'декарбонизация', level: 'C2', domain: 'economics' },
  inequality: { ipa: '/ˌɪnɪˈkwɒləti/', pos: 'n.', zh: '不平等，差距', ru: 'неравенство, диспропорция', level: 'B2', domain: 'economics' },
  algorithmic: { ipa: '/ˌælɡəˈrɪðmɪk/', pos: 'adj.', zh: '算法的', ru: 'алгоритмический', level: 'C1', domain: 'physics' },
  compel: { ipa: '/kəmˈpel/', pos: 'v.', zh: '迫使，强迫', ru: 'вынуждать, принуждать', level: 'C1', domain: 'cet6' },
  internalize: { ipa: '/ɪnˈtɜːrnəlaɪz/', pos: 'v.', zh: '内化（心理或经济外部性内部化）', ru: 'интернализировать, усваивать', level: 'C1', domain: 'economics' },
  bailout: { ipa: '/ˈbeɪlaʊt/', pos: 'n.', zh: '紧急财政救助', ru: 'экстренная финансовая помощь (бейлаут)', level: 'C1', domain: 'economics' },
  volatility: { ipa: '/ˌvɒləˈtɪləti/', pos: 'n.', zh: '波动性，易变性', ru: 'волатильность, изменчивость', level: 'C1', domain: 'economics' },
  consensus: { ipa: '/kənˈsensəs/', pos: 'n.', zh: '共识，一致意见', ru: 'консенсус, общее согласие', level: 'C1', domain: 'cet6' },
  hypothesis: { ipa: '/haɪˈpɒθəsɪs/', pos: 'n.', zh: '假说，假设（复数 hypotheses）', ru: 'гипотеза (мн. ч. hypotheses)', level: 'B2', domain: 'philosophy' },
  phenomenon: { ipa: '/fəˈnɒmɪnən/', pos: 'n.', zh: '现象（复数 phenomena）', ru: 'феномен, явление (мн. ч. phenomena)', level: 'B2', domain: 'cet6' },
  index: { ipa: '/ˈɪndeks/', pos: 'n.', zh: '指数，索引（复数 indices）', ru: 'индекс, показатель (мн. ч. indices)', level: 'B2', domain: 'economics' },
  analysis: { ipa: '/əˈnæləsɪs/', pos: 'n.', zh: '分析（复数 analyses）', ru: 'анализ (мн. ч. analyses)', level: 'B1', domain: 'cet6' },
  stimulus: { ipa: '/ˈstɪmjʊləs/', pos: 'n.', zh: '刺激物；经济刺激（复数 stimuli）', ru: 'стимул (мн. ч. stimuli)', level: 'C1', domain: 'psychology' },
  contend: { ipa: '/kənˈtend/', pos: 'v.', zh: '主张，争辩，应对', ru: 'утверждать, отстаивать тезис', level: 'C1', domain: 'cet6' },
  acknowledge: { ipa: '/əkˈnɒlɪdʒ/', pos: 'v.', zh: '承认，认可', ru: 'признавать, подтверждать', level: 'B2', domain: 'cet6' },
  albeit: { ipa: '/ɔːlˈbiːɪt/', pos: 'conj.', zh: '尽管，虽然（后接短语或形容词）', ru: 'хотя и, пусть даже', level: 'C1', domain: 'cet6' },
  cater: { ipa: '/ˈkeɪtər/', pos: 'v.', zh: '迎合，满足需求（cater to）', ru: 'удовлетворять спрос, подстраиваться (cater to)', level: 'C1', domain: 'cet6' },
  resort: { ipa: '/rɪˈzɔːrt/', pos: 'v. / n.', zh: '诉诸于（resort to）；手段', ru: 'прибегать к (resort to)', level: 'C1', domain: 'cet6' },
  refrain: { ipa: '/rɪˈfreɪn/', pos: 'v.', zh: '克制，避免（refrain from）', ru: 'воздерживаться от (refrain from)', level: 'C1', domain: 'cet6' },
  address: { ipa: '/əˈdres/', pos: 'v.', zh: '应对，解决（零介词及物动词）', ru: 'решать проблему, обращаться (без предлога)', level: 'B2', domain: 'cet6' },
  lack: { ipa: '/læk/', pos: 'v. / n.', zh: '缺乏（动词零介词；名词 a lack of）', ru: 'испытывать недостаток (гл. без of)', level: 'B1', domain: 'cet6' },
  approach: { ipa: '/əˈproʊtʃ/', pos: 'v. / n.', zh: '接近，处理（动词零介词；名词 approach to）', ru: 'подходить, подход (гл. без to)', level: 'B2', domain: 'cet6' },
  advocate: { ipa: '/ˈædvəkeɪt/', pos: 'v. / n.', zh: '倡导，拥护；倡导者', ru: 'отстаивать, пропагандировать; сторонник', level: 'C1', domain: 'cet6' },
  affect: { ipa: '/əˈfekt/', pos: 'v. / n.', zh: '影响（动词零介词）；心理学“情感”', ru: 'влиять (гл. без on); аффект (псих.)', level: 'B2', domain: 'psychology' },
  influence: { ipa: '/ˈɪnfluəns/', pos: 'v. / n.', zh: '影响（动词零介词）', ru: 'влиять (гл. без on); влияние', level: 'B1', domain: 'cet6' },
  discuss: { ipa: '/dɪˈskʌs/', pos: 'v.', zh: '讨论（零介词，绝不加 about）', ru: 'обсуждать (без about)', level: 'B1', domain: 'cet6' },
  occur: { ipa: '/əˈkɜːr/', pos: 'v.', zh: '发生（不及物动词，严禁被动语态）', ru: 'происходить (непереходный, пассив запрещён)', level: 'B2', domain: 'cet6' },
  emerge: { ipa: '/ɪˈmɜːrdʒ/', pos: 'v.', zh: '浮现，兴起（不及物，严禁被动）', ru: 'появляться, возникать (пассив запрещён)', level: 'B2', domain: 'cet6' },
  arise: { ipa: '/əˈraɪz/', pos: 'v.', zh: '出现，由……产生（不及物，严禁被动）', ru: 'возникать (непереходный, пассив запрещён)', level: 'B2', domain: 'cet6' },
  heritage: { ipa: '/ˈherɪtɪdʒ/', pos: 'n.', zh: '遗产，文化遗产（非遗 intangible cultural heritage）', ru: 'наследие (нематериальное культурное наследие)', level: 'B2', domain: 'cet6' },
  intangible: { ipa: '/ɪnˈtændʒəbəl/', pos: 'adj.', zh: '无形的，非物质的', ru: 'нематериальный, неосязаемый', level: 'C1', domain: 'cet6' },
  demographic: { ipa: '/ˌdeməˈɡræfɪk/', pos: 'adj. / n.', zh: '人口结构的，人口学的', ru: 'демографический', level: 'C1', domain: 'economics' },
  revitalization: { ipa: '/riːˌvaɪtəlaɪˈzeɪʃən/', pos: 'n.', zh: '振兴，复苏（乡村振兴 rural revitalization）', ru: 'возрождение, ревитализация', level: 'C1', domain: 'economics' },
  entrepreneurship: { ipa: '/ˌɒntrəprəˈnɜːrʃɪp/', pos: 'n.', zh: '创业精神，创业活动', ru: 'предпринимательство', level: 'C1', domain: 'economics' },
  sustainability: { ipa: '/səˌsteɪnəˈbɪləti/', pos: 'n.', zh: '可持续性，绿色发展能力', ru: 'устойчивое развитие, экологичность', level: 'B2', domain: 'economics' },
  imperative: { ipa: '/ɪmˈperətɪv/', pos: 'adj. / n.', zh: '势在必行的；当务之急（触发虚拟语气）', ru: 'крайне важный; императив (требует сослаг. накл.)', level: 'C1', domain: 'philosophy' },
  consequently: { ipa: '/ˈkɒnsɪkwəntli/', pos: 'adv.', zh: '因此，结果', ru: 'следовательно, в результате', level: 'B2', domain: 'cet6' },
  conversely: { ipa: '/ˈkɒnvɜːrsli/', pos: 'adv.', zh: '相反地，反之亦然', ru: 'напротив, с другой стороны', level: 'C1', domain: 'cet6' },
  pivotal: { ipa: '/ˈpɪvətəl/', pos: 'adj.', zh: '关键的，中枢的', ru: 'ключевой, поворотный', level: 'C1', domain: 'cet6' },
  indispensable: { ipa: '/ˌɪndɪˈspensəbəl/', pos: 'adj.', zh: '不可或缺的', ru: 'незаменимый, жизненно необходимый', level: 'C1', domain: 'cet6' },
  paramount: { ipa: '/ˈpærəmaʊnt/', pos: 'adj.', zh: '至关重要的，至高无上的', ru: 'первостепенный, важнейший', level: 'C2', domain: 'cet6' },
  nuanced: { ipa: '/ˈnjuːɑːnst/', pos: 'adj.', zh: '细致入微的，富有辩证层次的', ru: 'нюансированный, тонкий, взвешенный', level: 'C1', domain: 'cet6' },
  agency: { ipa: '/ˈeɪdʒənsi/', pos: 'n.', zh: '主体能动性；机构', ru: 'субъектность, агентность; ведомство', level: 'C1', domain: 'psychology' },
  cohort: { ipa: '/ˈkoʊhɔːrt/', pos: 'n.', zh: '队列，同龄研究群体', ru: 'когорта, исследуемая группа', level: 'C1', domain: 'psychology' },
  proliferate: { ipa: '/prəˈlɪfəreɪt/', pos: 'v.', zh: '激增，迅速扩散', ru: 'стремительно распространяться, множиться', level: 'C1', domain: 'cet6' },
  skepticism: { ipa: '/ˈskeptɪsɪzəm/', pos: 'n.', zh: '怀疑态度，审慎质疑', ru: 'скептицизм, критическое сомнение', level: 'C1', domain: 'philosophy' },
  convergence: { ipa: '/kənˈvɜːrdʒəns/', pos: 'n.', zh: '收敛，趋同融合', ru: 'сходимость, конвергенция', level: 'C1', domain: 'physics' },
  dynamic: { ipa: '/daɪˈnæmɪk/', pos: 'adj. / n.', zh: '动态的；动力学机制', ru: 'динамический; динамика', level: 'B2', domain: 'physics' },
};

const packCache = new Map<string, AtomicCard[]>();

/**
 * Lazy-loads a chunked JSON domain pack from /data/packs/<domain>.json
 * merged with BUNDLED_CORE_CARDS (including 60+ precision C1-C2 cards with etymology & synonym contrasts).
 */
export async function loadDomainPack(domain: MajorDomain): Promise<AtomicCard[]> {
  const key = `pack:${domain}`;
  const cached = packCache.get(key);
  if (cached) return cached;

  const coreSubset = BUNDLED_CORE_CARDS.filter((c) => c.domain === domain);
  const byHeadword = new Map<string, AtomicCard>();
  for (const c of coreSubset) {
    byHeadword.set(c.headword.trim().toLowerCase(), c);
  }

  try {
    const res = await fetch(`/data/packs/${domain}.json`);
    if (res.ok) {
      const json = (await res.json()) as AtomicCard[];
      if (Array.isArray(json) && json.length > 0) {
        for (const c of json) {
          const hk = c.headword.trim().toLowerCase();
          if (!byHeadword.has(hk)) {
            byHeadword.set(hk, enrichCardWithExamples(c));
          }
        }
      }
    }
  } catch {
    // Offline or first-boot fallback
  }

  const merged = Array.from(byHeadword.values());
  packCache.set(key, merged);
  return merged;
}

export async function loadAllPacks(): Promise<AtomicCard[]> {
  const domains: MajorDomain[] = ['psychology', 'cet6', 'economics', 'philosophy', 'physics'];
  const all = await Promise.all(domains.map((d) => loadDomainPack(d)));
  const byHeadword = new Map<string, AtomicCard>();
  for (const card of [...BUNDLED_CORE_CARDS, ...all.flat()]) {
    const hk = card.headword.trim().toLowerCase();
    if (!byHeadword.has(hk)) {
      byHeadword.set(hk, card);
    }
  }
  return Array.from(byHeadword.values());
}

/**
 * Universal Word Resolution Engine.
 * Lemmatizes any clicked English word, matches existing cards (including custom IndexedDB cards),
 * or synthesizes a rich contextual AtomicCard on the fly.
 */
export function resolveWordToCard(
  rawToken: string,
  allCards: AtomicCard[],
  contextSentence?: string
): { card: AtomicCard; clickedForm: string; lemma: string; existsInBank: boolean } {
  const clickedForm = normalizeWordToken(rawToken) || rawToken.trim();
  const knownHeadwords = new Set(allCards.map((c) => c.headword.toLowerCase()));
  const candidates = lemmatizeCandidates(clickedForm);
  const lemma = lemmatizeWord(clickedForm, knownHeadwords) || clickedForm;

  // 1. Exact or lemmatized headword match in full vocab bank
  for (const cand of [lemma, ...candidates]) {
    const exact = allCards.find((c) => c.headword.toLowerCase() === cand);
    if (exact) {
      return { card: exact, clickedForm, lemma: exact.headword, existsInBank: true };
    }
  }

  // 2. Sub-word phrase match (e.g. clicking "offloading" matches "cognitive offloading")
  for (const cand of [lemma, ...candidates]) {
    if (cand.length >= 4) {
      const phraseMatch = allCards.find((c) =>
        c.headword.toLowerCase().split(/[\s-]+/).includes(cand)
      );
      if (phraseMatch) {
        return { card: phraseMatch, clickedForm, lemma: phraseMatch.headword, existsInBank: true };
      }
    }
  }

  // 3. Micro-lexicon hit -> synthesize rich bilingual Academic card
  for (const cand of [lemma, ...candidates]) {
    const gloss = MICRO_GLOSS[cand];
    if (gloss) {
      const card: AtomicCard = {
        id: `synth-${cand}`,
        headword: cand,
        ipa: gloss.ipa,
        pos: gloss.pos,
        level: gloss.level,
        domain: gloss.domain,
        subdomain: 'Contextual Academic Lexicon',
        meaningZh: gloss.zh,
        meaningRu: gloss.ru,
        registerVariants: {
          B1: cand,
          B2: `academic use of "${cand}"`,
          C1: `formal contextual register: ${cand}`,
          C2: `precision academic deployment: ${cand}`,
        },
        examples: contextSentence
          ? [
              {
                en: contextSentence,
                zh: `当前语境出现形态：${clickedForm}（词元：${cand}）`,
                ru: `Форма в контексте: ${clickedForm} (лемма: ${cand})`,
                contextTag: 'Live Context Capture',
              },
            ]
          : [],
        collocations: [],
        isCustom: true,
      };
      return { card, clickedForm, lemma: cand, existsInBank: false };
    }
  }

  // 4. Universal fallback synthesizer for any unseen English token
  const card: AtomicCard = {
    id: `synth-${lemma}`,
    headword: lemma,
    ipa: `/${lemma}/`,
    pos: 'academic term',
    level: 'B2',
    domain: 'cet6',
    subdomain: 'Contextual Capture',
    meaningZh: `语境学术词元「${lemma}」（点击「收入词库」可纳入 FSRS-5 间隔复习）`,
    meaningRu: `Контекстная лемма «${lemma}» (сохраните в колоду для интервального повторения FSRS-5)`,
    registerVariants: {
      B1: clickedForm,
      B2: lemma,
      C1: `contextual academic usage: ${lemma}`,
      C2: `formal scholarly register: ${lemma}`,
    },
    examples: contextSentence
      ? [
          {
            en: contextSentence,
            zh: `原文词形：${clickedForm} → 还原词元：${lemma}`,
            ru: `Исходная форма: ${clickedForm} → лемма: ${lemma}`,
            contextTag: 'Context Sentence',
          },
        ]
      : [],
    collocations: [],
    isCustom: true,
  };
  return { card, clickedForm, lemma, existsInBank: false };
}
