export type WritingGenre = 'argumentative' | 'quote' | 'chart' | 'proposal';

export interface GradeABlueprint {
  id: string;
  nameZh: string;
  nameRu: string;
  structureEn: string[];
  noteZh: string;
  noteRu: string;
}

export interface ListeningQuestion {
  id: string;
  section: 'A' | 'B' | 'C';
  weightPct: number; // 1 for A/B, 2 for C
  promptEn: string;
  options: [string, string, string, string];
  answerIndex: number;
  paraphrase: { spoken: string; optionSynonym: string };
  attitudeMarker?: string;
  explanationZh: string;
  explanationRu: string;
}

export interface ListeningBlock {
  id: string;
  section: 'A' | 'B' | 'C';
  titleEn: string;
  titleZh: string;
  titleRu: string;
  scriptEn: string;
  questions: ListeningQuestion[];
}

export interface BankedClozeWord {
  code: string; // A..O
  word: string;
  pos: 'n.' | 'v.' | 'adj.' | 'adv.';
  polarity: '+' | '-' | '0';
}

export interface BankedClozeBlock {
  titleEn: string;
  passageSegments: string[]; // 11 segments surrounding 10 blanks
  wordBank: BankedClozeWord[]; // 15 words (A..O)
  answers: string[]; // 10 codes (e.g. 'C', 'F', ...)
  explanationsZh: string[];
  explanationsRu: string[];
}

export interface LongMatchingBlock {
  titleEn: string;
  paragraphs: { letter: string; textEn: string; anchorPhrase: string }[];
  statements: {
    id: string;
    statementEn: string;
    answerLetter: string;
    anchorEvidence: string;
    noteZh: string;
    noteRu: string;
  }[];
}

export interface CarefulReadingPassage {
  id: string;
  titleEn: string;
  topicTag: string;
  paragraphs: string[];
  authorAttitude: {
    en: string;
    zh: string;
    ru: string;
  };
  questions: {
    id: string;
    promptEn: string;
    options: [string, string, string, string];
    answerIndex: number;
    extremeTraps: string[];
    explanationZh: string;
    explanationRu: string;
  }[];
}

export interface TranslationTask {
  id: string;
  topicZh: string;
  topicRu: string;
  sourceZh: string;
  sourceRu: string;
  clauses: { zh: string; ru: string; hintEn: string }[];
  modelC1En: string;
  highlights: { phrase: string; techniqueZh: string; techniqueRu: string }[];
}

export interface WritingTask {
  id: string;
  genre: WritingGenre;
  genreLabelZh: string;
  genreLabelRu: string;
  promptEn: string;
  promptZh: string;
  promptRu: string;
  chartData?: { label: string; value2020: number; value2026: number; unit: string }[];
  recommendedBlueprintId: string;
  modelC1En: string;
}

export interface Cet6MockPaper {
  id: string;
  code: string;
  titleZh: string;
  titleRu: string;
  focusDomain: string;
  predictedYear: string;
  writing: WritingTask;
  listening: ListeningBlock[];
  reading: {
    bankedCloze: BankedClozeBlock;
    longMatching: LongMatchingBlock;
    carefulPassages: [CarefulReadingPassage, CarefulReadingPassage];
  };
  translation: TranslationTask;
}

export interface PredictedTopicDossier {
  id: string;
  rank: number;
  domainTag: string;
  probabilityPct: number;
  titleZh: string;
  titleRu: string;
  titleEn: string;
  rationaleZh: string;
  rationaleRu: string;
  writingAngleEn: string;
  translationKeywords: { en: string; zh: string; ru: string }[];
  listeningReadingAngleZh: string;
  listeningReadingAngleRu: string;
  set6PromptEn: string;
  researchQuery: string;
}

export interface NumbersDrillItem {
  id: string;
  spokenEn: string;
  questionZh: string;
  questionRu: string;
  answer: string;
  distractors: [string, string, string];
}

export const GRADE_A_BLUEPRINTS: GradeABlueprint[] = [
  {
    id: 'bp-contrastive',
    nameZh: '对比立论型（Contrastive Thesis）',
    nameRu: 'Контрастный тезис (Contrastive Thesis)',
    structureEn: [
      'Para 1: While [conventional view] holds sway, it is increasingly contended that [nuanced thesis].',
      'Para 2: On the one hand, [benefit/mechanism] stems from [empirical driver].',
      'Para 3: Conversely, unchecked [phenomenon] risks exacerbating [structural hazard].',
      'Para 4: Consequently, a calibrated equilibrium—anchored in [policy/habit]—remains imperative.',
    ],
    noteZh: '适用于人工智能、教育变革、技术与人文冲突类六级议论文。',
    noteRu: 'Идеален для эссе о конфликте технологий, ИИ и академических ценностей.',
  },
  {
    id: 'bp-cause-effect',
    nameZh: '因果链条型（Cause-Effect Chain）',
    nameRu: 'Причинно-следственная цепь (Cause-Effect Chain)',
    structureEn: [
      'Para 1: As illustrated by [data/trend], [phenomenon] has proliferated rapidly.',
      'Para 2: This surge can be attributed primarily to [economic/psychological driver A] and [driver B].',
      'Para 3: Left unaddressed, these dynamics will culminate in [long-term consequence].',
      'Para 4: Therefore, stakeholders must address root incentives rather than merely symptoms.',
    ],
    noteZh: '适用于图表解读题与社会现象剖析题。',
    noteRu: 'Лучший выбор для описания графиков и социальных сдвигов.',
  },
  {
    id: 'bp-policy-concession',
    nameZh: '政策让步型（Policy Concession）',
    nameRu: 'Политическая уступка (Policy Concession)',
    structureEn: [
      'Para 1: Compelling though [short-term objection] may appear, [policy reform] is indispensable.',
      'Para 2: Admittedly, transitional friction may arise in [vulnerable sector].',
      'Para 3: Notwithstanding these caveats, long-term dividends in [resilience/equity] outweigh costs.',
      'Para 4: Should institutions deploy targeted safeguards, sustainable progress will ensue.',
    ],
    noteZh: '内置倒装让步（Compelling though...）与 Should 倒装，轻松突破 13/15 档。',
    noteRu: 'Встроенная инверсия (Compelling though..., Should...) гарантирует уровень Grade A.',
  },
  {
    id: 'bp-phenomenon-mechanism',
    nameZh: '现象机制剖析型（Phenomenon-Mechanism）',
    nameRu: 'Анализ механизма явления (Phenomenon-Mechanism)',
    structureEn: [
      'Para 1: Rarely has a behavioral shift reshaped daily cognition as profoundly as [phenomenon].',
      'Para 2: Psychologically, the underlying mechanism involves [cognitive heuristic / offloading].',
      'Para 3: Institutionally, incentive architectures further reinforce this feedback loop.',
      'Para 4: Reclaiming deliberate agency requires redesigning both individual habits and platforms.',
    ],
    noteZh: '高度契合心理学、注意力经济与深度工作主题。',
    noteRu: 'Оптимален для тем психологии, экономики внимания и глубокой работы.',
  },
  {
    id: 'bp-dual-synthesis',
    nameZh: '双维辩证综合型（Dual-Perspective Synthesis）',
    nameRu: 'Двусторонний синтез (Dual-Perspective Synthesis)',
    structureEn: [
      'Para 1: The proverb "[quote]" encapsulates an enduring truth in an era of rapid disruption.',
      'Para 2: Viewed from an individual lens, [virtue/skill] cultivates metacognitive resilience.',
      'Para 3: Scaled to a societal plane, the same principle fortifies cultural and economic vitality.',
      'Para 4: Were it not for this synthesis of tradition and adaptation, progress would ring hollow.',
    ],
    noteZh: '名言哲理评述与文化传承类题目通用高分模板。',
    noteRu: 'Универсальная структура для комментария к цитатам и темам наследия.',
  },
];

export const PREDICTED_2025_2026_TOPICS: PredictedTopicDossier[] = [
  {
    id: 'pred-ai-offloading',
    rank: 1,
    domainTag: 'Psychology & Tech',
    probabilityPct: 92,
    titleZh: '人工智能、认知卸载与高等教育评估重构',
    titleRu: 'ИИ, когнитивная разгрузка и реформа высшего образования',
    titleEn: 'AI, Cognitive Offloading & Higher Education',
    rationaleZh: '结合认知心理学“认知卸载”与高校 AI 论文规范热点，极易命制写作议论文、听力 Section C 学术讲座及精读文章。',
    rationaleRu: 'На стыке когнитивной психологии и реформы вузов: высокий шанс в Writing, Listening Section C и Careful Reading.',
    writingAngleEn: 'Should universities restrict generative AI in foundational courses to prevent cognitive offloading, or redesign curricula around metacognitive auditing?',
    translationKeywords: [
      { en: 'cognitive offloading', zh: '认知卸载', ru: 'когнитивная разгрузка' },
      { en: 'metacognitive monitoring', zh: '元认知监控', ru: 'метакогнитивный контроль' },
      { en: 'productive struggle', zh: '有效思维磨砺', ru: 'продуктивное усилие' },
      { en: 'academic integrity', zh: '学术诚信', ru: 'академическая честность' },
    ],
    listeningReadingAngleZh: '重点关注实验对照组（AI 辅助组 vs 独立写作组）的记忆留存差异及作者“审慎肯定 + 呼吁校准”的辩证态度。',
    listeningReadingAngleRu: 'Следите за сравнением контрольных групп (с ИИ и без) и взвешенной позицией автора.',
    set6PromptEn: 'To what extent does delegating writing and research tasks to AI undermine independent critical thinking among university students?',
    researchQuery: 'Analyze 2025-2026 NEEA CET-6 trends on AI cognitive offloading and higher education assessment, citing recent empirical psychology studies and generating CET-6 C1 writing/reading vocabulary and paraphrase pairs.',
  },
  {
    id: 'pred-green-ev',
    rank: 2,
    domainTag: 'Economics & Policy',
    probabilityPct: 89,
    titleZh: '绿色转型、碳中和与新能源供应链韧性',
    titleRu: 'Зелёный переход, углеродная нейтральность и цепочки поставок ВИЭ',
    titleEn: 'Green Transition, Carbon Neutrality & EV/Renewable Supply Chains',
    rationaleZh: '“双碳”目标与新能源产业链出口是近年六级翻译与长篇阅读最高频板块，常考被动语态与现在完成时。',
    rationaleRu: 'Климатическая политика и экспорт электромобилей — лидер частоты в переводе и длинном чтении CET-6.',
    writingAngleEn: 'Interpret a chart showing rapid growth in solar storage and EV adoption from 2020 to 2026, analyzing economic externalities and grid resilience.',
    translationKeywords: [
      { en: 'carbon neutrality', zh: '碳中和', ru: 'углеродная нейтральность' },
      { en: 'supply-chain resilience', zh: '供应链韧性', ru: 'устойчивость цепочек поставок' },
      { en: 'internalize externalities', zh: '外部性内部化', ru: 'интернализация экстерналий' },
      { en: 'green retrofit', zh: '绿色改造', ru: 'зелёная модернизация' },
    ],
    listeningReadingAngleZh: '高频涉及电网储能、碳定价机制、补贴退坡与中小企业绿色转型成本。',
    listeningReadingAngleRu: 'Сетевые накопители, углеродный налог, субсидии и издержки зелёного перехода.',
    set6PromptEn: 'How can governments balance rapid industrial decarbonization with affordable energy access for low-income households?',
    researchQuery: 'Research China 2025-2026 green transition, carbon neutrality milestones, and EV/renewable supply-chain resilience for CET-6 translation and reading exam preparation with C1 bilingual terminology.',
  },
  {
    id: 'pred-silver-economy',
    rank: 3,
    domainTag: 'Psychology & Sociology',
    probabilityPct: 87,
    titleZh: '银发经济、人口老龄化与城市孤独感治理',
    titleRu: 'Серебряная экономика, старение населения и городское одиночество',
    titleEn: 'Silver Economy, Demographic Aging & Urban Solitude',
    rationaleZh: '人口结构变化叠加临床/社会心理学“孤独感与认知衰退”研究，是翻译与写作双栖必考热点。',
    rationaleRu: 'Демография и социальная психология одиночества — двойной фаворит для перевода и эссе.',
    writingAngleEn: 'Write a proposal letter to a municipal committee advocating intergenerational community hubs to mitigate urban solitude among seniors.',
    translationKeywords: [
      { en: 'silver economy', zh: '银发经济', ru: 'серебряная экономика' },
      { en: 'demographic aging', zh: '人口老龄化', ru: 'демографическое старение' },
      { en: 'urban solitude', zh: '城市孤独感', ru: 'городское одиночество' },
      { en: 'age-friendly retrofitting', zh: '适老化改造', ru: 'адаптация среды для пожилых' },
    ],
    listeningReadingAngleZh: '常以社区互助养老、适老化数字产品与跨代共居（intergenerational housing）为语篇主线。',
    listeningReadingAngleRu: 'Сообщества взаимопомощи, адаптивные цифровые сервисы и межпоколенческое жильё.',
    set6PromptEn: 'Why does urban solitude persist even in densely populated cities, and what role should young adults play in an aging society?',
    researchQuery: 'Analyze China silver economy policies 2025-2026 and empirical psychology findings on urban solitude and healthy aging for CET-6 writing, translation, and SET-6 speaking.',
  },
  {
    id: 'pred-museum-heritage',
    rank: 4,
    domainTag: 'Culture & Translation',
    probabilityPct: 85,
    titleZh: '博物馆热、非遗活态传承与数字文旅融合',
    titleRu: 'Ренессанс музеев, нематериальное наследие и цифровой туризм',
    titleEn: 'Museum Renaissance, Intangible Cultural Heritage & Cultural Tourism',
    rationaleZh: 'NEEA 六级翻译历年对中华传统文化、博物馆夜游、非遗工艺与文创产业青睐有加。',
    rationaleRu: 'Традиционная культура, музеи и ремёсла — стабильное ядро Part IV (Translation) на CET-6.',
    writingAngleEn: 'Comment on the quote: "Preserving heritage means keeping the fire alive, not worshipping the ashes."',
    translationKeywords: [
      { en: 'intangible cultural heritage', zh: '非物质文化遗产', ru: 'нематериальное культурное наследие' },
      { en: 'immersive digital curation', zh: '沉浸式数字策展', ru: 'иммерсивное цифровое кураторство' },
      { en: 'cultural tourism', zh: '文旅融合', ru: 'культурный туризм' },
      { en: 'living preservation', zh: '活态传承', ru: 'живое сохранение' },
    ],
    listeningReadingAngleZh: '关注“数字复原吸引青年观众”与“过度商业化风险”的转折对比。',
    listeningReadingAngleRu: 'Контраст между цифровым вовлечением молодёжи и риском чрезмерной коммерциализации.',
    set6PromptEn: 'How can museums use digital technologies to attract younger generations without turning historical heritage into shallow entertainment?',
    researchQuery: 'Investigate China museum boom, intangible cultural heritage digital preservation, and cultural tourism trends 2025-2026 for CET-6 Part IV translation practice with model C1 expressions.',
  },
  {
    id: 'pred-rural-digital',
    rank: 5,
    domainTag: 'Economics & Translation',
    probabilityPct: 82,
    titleZh: '数字乡村振兴、县域电商与青年返乡创业',
    titleRu: 'Цифровое возрождение села и молодёжное предпринимательство',
    titleEn: 'Digital Rural Revitalization & Youth Entrepreneurship',
    rationaleZh: '乡村振兴与物流下沉、直播助农、数字治理高度契合六级翻译长难句与定语从句考查点。',
    rationaleRu: 'Логистика, электронная коммерция и возвращение молодых специалистов — типовой текст для перевода.',
    writingAngleEn: 'Analyze why a growing cohort of university graduates are launching digital ventures in county-level hubs rather than megacities.',
    translationKeywords: [
      { en: 'rural revitalization', zh: '乡村振兴', ru: 'возрождение сельских районов' },
      { en: 'comparative advantage', zh: '比较优势', ru: 'сравнительное преимущество' },
      { en: 'cold-chain logistics', zh: '冷链物流', ru: 'логистика холодовой цепи' },
      { en: 'county-level hub', zh: '县域枢纽', ru: 'уездный логистический узел' },
    ],
    listeningReadingAngleZh: '高频数据题涉及农产品线上销量增幅、冷链覆盖率与返乡青年创业比例。',
    listeningReadingAngleRu: 'Частые числовые вопросы по росту онлайн-продаж и охвату холодовой логистики.',
    set6PromptEn: 'What structural incentives would persuade more university graduates to build careers in smaller towns and rural regions?',
    researchQuery: 'Research digital rural revitalization, county-level e-commerce, and youth entrepreneurship in China 2025-2026 to build CET-6 translation passages and reading comprehension predictions.',
  },
  {
    id: 'pred-attention-deepwork',
    rank: 6,
    domainTag: 'Psychology & Cognition',
    probabilityPct: 90,
    titleZh: '心理健康、注意力经济与深度工作复归',
    titleRu: 'Психическое здоровье, экономика внимания и возврат к глубокой работе',
    titleEn: 'Mental Health, Attention Economy & Deep Work',
    rationaleZh: '工作记忆过载、短视频碎片化与大学生心理韧性是心理学科与六级真题的黄金交叉域。',
    rationaleRu: 'Перегрузка рабочей памяти и цифровая усталость — центральное пересечение психологии и CET-6.',
    writingAngleEn: 'In an attention economy engineered for constant interruption, how can individuals and institutions safeguard deep work and mental health?',
    translationKeywords: [
      { en: 'attention economy', zh: '注意力经济', ru: 'экономика внимания' },
      { en: 'working memory depletion', zh: '工作记忆耗竭', ru: 'истощение рабочей памяти' },
      { en: 'emotional resilience', zh: '情绪韧性', ru: 'эмоциональная устойчивость' },
      { en: 'deliberate focus', zh: '刻意专注', ru: 'осознанная концентрация' },
    ],
    listeningReadingAngleZh: '常考心理学实验（如多任务切换损耗 switching cost、无手机自习室实验）。',
    listeningReadingAngleRu: 'Психологические эксперименты о цене переключения задач (switching cost) и зонах без смартфонов.',
    set6PromptEn: 'Is individual self-discipline sufficient to resist the attention economy, or should digital platforms face stricter design regulations?',
    researchQuery: 'Synthesize recent 2025-2026 cognitive psychology findings on the attention economy, working memory fragmentation, and deep work interventions relevant to CET-6 reading and listening.',
  },
];

export const NUMBERS_RAPID_DRILL: NumbersDrillItem[] = [
  {
    id: 'num-1',
    spokenEn: 'Between 2021 and 2026, museum reservations rose by 38.4 percent, reaching nearly 1.29 billion annual visits across 6,833 registered venues.',
    questionZh: '2021 至 2026 年间博物馆预约量增长了多少？',
    questionRu: 'На сколько выросли бронирования музеев с 2021 по 2026 год?',
    answer: '38.4%',
    distractors: ['34.8%', '28.4%', '83.4%'],
  },
  {
    id: 'num-2',
    spokenEn: 'In the longitudinal sleep cohort of 1,450 undergraduates, participants who silenced notifications after 10:15 p.m. gained an average of 47 minutes of restorative sleep.',
    questionZh: '晚上 10:15 后静音通知的学生平均多获得多少分钟修复性睡眠？',
    questionRu: 'Сколько минут восстановительного сна в среднем прибавили студенты?',
    answer: '47 minutes',
    distractors: ['74 minutes', '15 minutes', '45 minutes'],
  },
  {
    id: 'num-3',
    spokenEn: 'By Q3 2025, utility-scale battery storage costs had declined by 62 percent compared with 2019, dropping to roughly 115 dollars per kilowatt-hour.',
    questionZh: '2025 年第三季度储能电池成本降至每千瓦时约多少美元？',
    questionRu: 'До какой суммы за кВт·ч снизилась стоимость систем накопления?',
    answer: '$115 / kWh',
    distractors: ['$150 / kWh', '$162 / kWh', '$105 / kWh'],
  },
  {
    id: 'num-4',
    spokenEn: 'Roughly 21.6 percent of the national population is projected to be aged 60 or above, prompting a 14.5 billion yuan allocation for community retrofits.',
    questionZh: '社区适老化改造拨款总额为多少亿元人民币？',
    questionRu: 'Какой объём финансирования выделен на модернизацию сообществ?',
    answer: '14.5 billion yuan',
    distractors: ['41.5 billion yuan', '21.6 billion yuan', '15.4 billion yuan'],
  },
];

// Reusable rich building blocks so Mock Papers 01-06 and Procedural Mix each have authentic 4-part content
const WRITING_POOL: WritingTask[] = [
  {
    id: 'wr-1',
    genre: 'argumentative',
    genreLabelZh: '议论文（Argumentative Essay）',
    genreLabelRu: 'Аргументативное эссе',
    promptEn: 'Directions: For this part, you are allowed 30 minutes to write an essay (150–200 words) commenting on whether universities should restrict the use of generative AI in foundational courses to prevent cognitive offloading.',
    promptZh: '围绕“高校是否应在基础课程中限制生成式 AI 使用以防止认知卸载”撰写 150–200 词议论文。',
    promptRu: 'Напишите эссе (150–200 слов): должны ли вузы ограничивать генеративный ИИ на базовых курсах ради предотвращения когнитивной разгрузки.',
    recommendedBlueprintId: 'bp-contrastive',
    modelC1En: 'While generative AI has undeniably streamlined academic workflows, it is increasingly contended that unrestricted reliance in foundational courses accelerates habitual cognitive offloading. On the one hand, intelligent tutors can clarify complex concepts and personalize feedback at scale. Conversely, when novices delegate outlining and synthesis to algorithms, they deprive themselves of the productive struggle indispensable for long-term memory consolidation and metacognitive calibration. Compelling though blanket bans may appear, outright prohibition rarely succeeds in practice. Instead, universities should redesign assessment around oral defense, in-class synthesis, and transparent process logs. Consequently, calibrating AI as a Socratic sparring partner rather than a cognitive crutch remains imperative.',
  },
  {
    id: 'wr-2',
    genre: 'chart',
    genreLabelZh: '图表解读（Chart Interpretation）',
    genreLabelRu: 'Анализ графика',
    promptEn: 'Directions: Write an essay (150–200 words) interpreting the chart below comparing renewable energy capacity, grid storage, and EV market penetration between 2020 and 2026, and evaluate the policy implications.',
    promptZh: '解读 2020–2026 年新能源装机、储能及电动车渗透率对比图表，分析其背后的经济与政策动因。',
    promptRu: 'Проинтерпретируйте график динамики ВИЭ, накопителей энергии и доли электромобилей (2020–2026) и оцените последствия для политики.',
    chartData: [
      { label: 'Solar & Wind Share', value2020: 24, value2026: 46, unit: '%' },
      { label: 'EV New Sales Share', value2020: 6, value2026: 44, unit: '%' },
      { label: 'Grid Storage Index', value2020: 18, value2026: 82, unit: 'idx' },
    ],
    recommendedBlueprintId: 'bp-cause-effect',
    modelC1En: 'As illustrated by the comparative data from 2020 to 2026, China’s green transition has accelerated across power generation, mobility, and storage infrastructure. Most notably, electric vehicle penetration surged more than sevenfold, while grid storage capacity more than quadrupled. This momentum can be attributed primarily to sustained policy certainty, fierce industrial learning curves, and investments that fortifiy supply-chain resilience. Admittedly, rapid scaling introduces transitional friction, including grid-balancing costs and mineral price volatility. Notwithstanding these caveats, internalizing carbon externalities today yields enduring industrial competitiveness. Should regulators pair market-based carbon pricing with targeted rural transition subsidies, decarbonization will culminate in both ecological stability and equitable growth.',
  },
  {
    id: 'wr-3',
    genre: 'proposal',
    genreLabelZh: '正式建议信（Formal Proposal Letter）',
    genreLabelRu: 'Официальное письмо-предложение',
    promptEn: 'Directions: Write a formal proposal (150–200 words) to your municipal civil affairs bureau proposing an intergenerational community hub to mitigate urban solitude among older residents.',
    promptZh: '致信市民政局，提议建设“跨代共融社区中心”以缓解老年群体城市孤独感。',
    promptRu: 'Напишите официальное предложение в городской департамент о создании межпоколенческого центра против городского одиночества пожилых.',
    recommendedBlueprintId: 'bp-policy-concession',
    modelC1En: 'Dear Committee Members, I am writing to propose piloting an intergenerational community hub designed to mitigate chronic urban solitude amid rapid demographic aging. Longitudinal psychological evidence demonstrates that social isolation exacerbates both cognitive decline and cardiovascular risk among seniors living alone. Rather than constructing isolated care facilities, repurposing underused neighborhood libraries into shared mentoring and digital-literacy workshops would foster reciprocal engagement between university volunteers and retirees. Admittedly, coordinating schedules and insurance safeguards requires modest municipal funding. Yet compared with downstream healthcare expenditures, preventive community infrastructure is remarkably cost-effective. It is imperative that our city treat social connection as core urban infrastructure. Respectfully submitted, Li Ming.',
  },
  {
    id: 'wr-4',
    genre: 'quote',
    genreLabelZh: '名言哲理评述（Quote Commentary）',
    genreLabelRu: 'Комментарий к цитате',
    promptEn: 'Directions: Write an essay (150–200 words) commenting on the remark: "Tradition is not the worship of ashes, but the preservation of fire," drawing examples from modern cultural heritage and museum revitalization.',
    promptZh: '评述名言“传统不是对灰烬的顶礼膜拜，而是对火种的薪火相传”，结合当代非遗与博物馆热展开论述。',
    promptRu: 'Прокомментируйте высказывание «Традиция — не поклонение пеплу, а сохранение огня» на примере музеев и нематериального наследия.',
    recommendedBlueprintId: 'bp-dual-synthesis',
    modelC1En: 'The remark that tradition entails preserving fire rather than worshipping ashes encapsulates a vital principle for cultural renewal. When heritage is sealed behind static glass, younger generations often perceive it as remote and obsolete. Conversely, contemporary museum renaissance illustrates how immersive digital curation and living craft workshops translate intangible cultural heritage into resonant modern dialogue. Viewed individually, engaging with traditional craftsmanship nurtures aesthetic patience in an era of fleeting algorithmic feeds. Scaled nationally, creative adaptation converts historical depth into sustainable cultural vitality. Were it not for this dialectical synthesis of reverence and innovation, heritage would risk fossilization rather than renewal.',
  },
];

const LISTENING_BLOCKS_POOL: ListeningBlock[] = [
  {
    id: 'lis-a1',
    section: 'A',
    titleEn: 'Conversation 1 · Attention Economy & Campus Study Zones',
    titleZh: '长对话 1 · 注意力经济与无手机自习区',
    titleRu: 'Диалог 1 · Экономика внимания и зоны без смартфонов',
    scriptEn: 'M: Have you tried the new device-free reading room on the fourth floor of the psychology library? W: I was skeptical at first, because I assumed leaving my phone in a locker would make me anxious. Yet after two sessions, I realized how much working memory I had been losing to constant task switching. M: That matches Professor Lin’s pilot data—students finished dense journal articles nearly thirty percent faster once notifications were removed. W: Admittedly, looking up unfamiliar terms takes an extra moment without a smartphone, so the library installed offline e-ink dictionaries at every desk.',
    questions: [
      {
        id: 'q-a1-1',
        section: 'A',
        weightPct: 1,
        promptEn: 'What was the woman’s initial attitude toward the device-free reading room?',
        options: [
          'She doubted whether separating from her phone would work well.',
          'She was immediately eager to lock away all digital tools.',
          'She complained that the fourth floor was too noisy.',
          'She believed smartphones had zero impact on reading speed.',
        ],
        answerIndex: 0,
        paraphrase: { spoken: 'I was skeptical at first', optionSynonym: 'She doubted whether ... would work well' },
        attitudeMarker: 'Yet after two sessions',
        explanationZh: '女士开篇说 skeptical at first（起初持怀疑态度），随后用 Yet 转折表达改观。',
        explanationRu: 'В начале спикер говорит skeptical at first (сомневалась), затем через Yet меняет оценку.',
      },
      {
        id: 'q-a1-2',
        section: 'A',
        weightPct: 1,
        promptEn: 'According to Professor Lin’s pilot data, what happened when notifications were eliminated?',
        options: [
          'Students completed complex academic readings significantly faster.',
          'Students abandoned dense journal articles for textbooks.',
          'Library attendance dropped by thirty percent.',
          'Students spent more time chatting in lockers.',
        ],
        answerIndex: 0,
        paraphrase: { spoken: 'finished dense journal articles nearly thirty percent faster', optionSynonym: 'completed complex academic readings significantly faster' },
        explanationZh: '同义替换：dense journal articles ↔ complex academic readings；thirty percent faster ↔ significantly faster。',
        explanationRu: 'Синонимическая замена: dense journal articles ↔ complex academic readings.',
      },
      {
        id: 'q-a1-3',
        section: 'A',
        weightPct: 1,
        promptEn: 'How did the library address the inconvenience of checking unfamiliar vocabulary?',
        options: [
          'By placing offline electronic dictionaries on the study desks.',
          'By reopening Wi-Fi access for dictionary apps.',
          'By assigning librarians to translate articles orally.',
          'By shortening the required reading lists.',
        ],
        answerIndex: 0,
        paraphrase: { spoken: 'installed offline e-ink dictionaries at every desk', optionSynonym: 'placing offline electronic dictionaries on the study desks' },
        attitudeMarker: 'Admittedly',
        explanationZh: 'Admittedly 引出小缺点后，紧跟 so the library installed offline e-ink dictionaries 给出解决方案。',
        explanationRu: 'После уступки Admittedly следует решение: офлайн-словари на столах.',
      },
    ],
  },
  {
    id: 'lis-b1',
    section: 'B',
    titleEn: 'Passage 1 · Behavioral Economics of Green Retrofits',
    titleZh: '短文 1 · 绿色改造的行为经济学助推',
    titleRu: 'Текст 1 · Поведенческая экономика зелёной модернизации',
    scriptEn: 'For decades, economists assumed that households would readily adopt energy-efficient heat pumps whenever long-term savings outweighed upfront prices. Paradoxically, adoption remained sluggish even when generous rebates were introduced. Behavioral psychologists traced this gap to present bias and administrative friction: homeowners dreaded complex paperwork more than high winter utility bills. When three municipalities simplified enrollment into a single default audit bundled with zero-interest financing, participation tripled within eighteen months. The lesson is clear: sound climate policy must grapple with human heuristics, not merely idealized price signals.',
    questions: [
      {
        id: 'q-b1-1',
        section: 'B',
        weightPct: 1,
        promptEn: 'Why did households hesitate to adopt energy-efficient heat pumps despite rebates?',
        options: [
          'Present bias and cumbersome paperwork discouraged them.',
          'The equipment failed to lower winter heating expenses.',
          'Municipalities forbade homeowners from applying for rebates.',
          'Consumers doubted the scientific consensus on energy savings.',
        ],
        answerIndex: 0,
        paraphrase: { spoken: 'present bias and administrative friction', optionSynonym: 'Present bias and cumbersome paperwork' },
        attitudeMarker: 'Paradoxically',
        explanationZh: 'Paradoxically 引出与传统经济学假设相反的现实，核心原因为当下偏差与繁琐手续（administrative friction）。',
        explanationRu: 'Маркер Paradoxically вводит главную причину: смещение в пользу настоящего и бюрократическое трение.',
      },
      {
        id: 'q-b1-2',
        section: 'B',
        weightPct: 1,
        promptEn: 'What main conclusion does the speaker draw for climate policymakers?',
        options: [
          'Policies must account for behavioral shortcuts in addition to pricing.',
          'Rebates should be abolished in favor of strict fines.',
          'Price signals alone are completely sufficient to shift behavior.',
          'Municipal audits should be postponed for eighteen months.',
        ],
        answerIndex: 0,
        paraphrase: { spoken: 'grapple with human heuristics, not merely idealized price signals', optionSynonym: 'account for behavioral shortcuts in addition to pricing' },
        explanationZh: '结尾句 The lesson is clear 直接点明主旨：human heuristics ↔ behavioral shortcuts。',
        explanationRu: 'Финальный вывод: human heuristics ↔ behavioral shortcuts.',
      },
    ],
  },
  {
    id: 'lis-c1',
    section: 'C',
    titleEn: 'Lecture 1 (2% per Q) · Cognitive Offloading & Transactive Memory',
    titleZh: '学术讲座 1（每题 2%）· 认知卸载与交互记忆系统',
    titleRu: 'Лекция 1 (2% за вопрос) · Когнитивная разгрузка и трансактивная память',
    scriptEn: 'Good afternoon. Today we examine a pivotal question in cognitive psychology: does offloading facts to digital tools necessarily weaken human intelligence? Early media headlines painted an alarmist picture, claiming search engines were eroding our memory altogether. However, empirical studies reveal a far more nuanced dynamic. Humans have always relied on transactive memory—remembering who or where holds information rather than storing every detail internally. Offloading routine retrieval actually frees finite working memory for higher-order creative synthesis. The genuine hazard arises only when learners offload generative reasoning itself, bypassing the retrieval practice that builds durable mental schemas. In short, external tools amplify experts who already possess rich schemas, yet they can inadvertently stall novices who skip foundational struggle.',
    questions: [
      {
        id: 'q-c1-1',
        section: 'C',
        weightPct: 2,
        promptEn: 'How does the lecturer characterize early media coverage of search engines and memory?',
        options: [
          'Overly pessimistic and lacking empirical nuance.',
          'Scientifically rigorous and universally validated.',
          'Indifferent to cognitive psychology research.',
          'Focused solely on elderly internet users.',
        ],
        answerIndex: 0,
        paraphrase: { spoken: 'painted an alarmist picture ... far more nuanced dynamic', optionSynonym: 'Overly pessimistic and lacking empirical nuance' },
        attitudeMarker: 'However',
        explanationZh: 'Section C 高分考点：alarmist picture ↔ overly pessimistic，紧跟 However 引出实证研究的细微机制。',
        explanationRu: 'Ключ Section C: alarmist picture ↔ overly pessimistic, контраст вводится через However.',
      },
      {
        id: 'q-c1-2',
        section: 'C',
        weightPct: 2,
        promptEn: 'What benefit of offloading routine factual retrieval does the lecturer highlight?',
        options: [
          'It liberates limited working memory for deeper creative synthesis.',
          'It permanently eliminates the need for mental schemas.',
          'It prevents novices from ever making analytical errors.',
          'It doubles the speed of biological synapse growth.',
        ],
        answerIndex: 0,
        paraphrase: { spoken: 'frees finite working memory for higher-order creative synthesis', optionSynonym: 'liberates limited working memory for deeper creative synthesis' },
        explanationZh: 'finite working memory ↔ limited working memory；frees ↔ liberates。',
        explanationRu: 'Парафраз: frees finite working memory ↔ liberates limited working memory.',
      },
      {
        id: 'q-c1-3',
        section: 'C',
        weightPct: 2,
        promptEn: 'When does cognitive offloading pose a genuine threat to learning?',
        options: [
          'When novices delegate core reasoning and skip retrieval practice.',
          'When experts consult reference archives during research.',
          'When teams divide specialized knowledge among colleagues.',
          'Whenever students take handwritten lecture notes.',
        ],
        answerIndex: 0,
        paraphrase: { spoken: 'offload generative reasoning itself, bypassing the retrieval practice', optionSynonym: 'delegate core reasoning and skip retrieval practice' },
        attitudeMarker: 'yet',
        explanationZh: '定位 The genuine hazard arises only when...，准确匹配“新手跳过基础提取练习并外包核心推理”。',
        explanationRu: 'Фокус на фразе The genuine hazard arises only when: делегирование рассуждений новичками.',
      },
    ],
  },
];

const BANKED_CLOZE_MAIN: BankedClozeBlock = {
  titleEn: 'Section A · Banked Cloze: Urban Solitude & Neuroplasticity (10 Blanks / 15-Word Bank)',
  passageSegments: [
    'Rapid urbanization has brought unprecedented convenience, yet longitudinal surveys reveal a ',
    ' rise in chronic solitude among both young professionals and retirees. Psychologists ',
    ' this paradox partly to fragmented commutes and algorithmically curated leisure that quietly ',
    ' spontaneous neighborhood encounters. Far from being a mere emotional discomfort, prolonged isolation acts as a biological stressor that can ',
    ' inflammatory pathways and erode sleep quality. Fortunately, adult neuroplasticity demonstrates that social circuitry remains ',
    ' even in late adulthood. When municipalities ',
    ' underutilized libraries into intergenerational workshops, residents gradually ',
    ' a renewed sense of belonging. Policy analysts therefore ',
    ' that urban planners treat everyday civic spaces as ',
    ' public-health infrastructure rather than optional ',
    '.',
  ],
  wordBank: [
    { code: 'A', word: 'attribute', pos: 'v.', polarity: '0' },
    { code: 'B', word: 'paradoxical', pos: 'adj.', polarity: '-' },
    { code: 'C', word: 'erode', pos: 'v.', polarity: '-' },
    { code: 'D', word: 'displace', pos: 'v.', polarity: '-' },
    { code: 'E', word: 'exacerbate', pos: 'v.', polarity: '-' },
    { code: 'F', word: 'adaptable', pos: 'adj.', polarity: '+' },
    { code: 'G', word: 'retrofit', pos: 'v.', polarity: '+' },
    { code: 'H', word: 'cultivate', pos: 'v.', polarity: '+' },
    { code: 'I', word: 'contend', pos: 'v.', polarity: '0' },
    { code: 'J', word: 'indispensable', pos: 'adj.', polarity: '+' },
    { code: 'K', word: 'luxuries', pos: 'n.', polarity: '0' },
    { code: 'L', word: 'solely', pos: 'adv.', polarity: '-' },
    { code: 'M', word: 'elasticity', pos: 'n.', polarity: '0' },
    { code: 'N', word: 'occurred', pos: 'v.', polarity: '0' },
    { code: 'O', word: 'hostile', pos: 'adj.', polarity: '-' },
  ],
  answers: ['B', 'A', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'],
  explanationsZh: [
    '空 1 需形容词修饰 rise，结合前文 convenience 与 yet 转折，选 B (paradoxical)。',
    '空 2 搭配后文 to，构成固定搭配 attribute A to B，选 A。',
    '空 3 为定语从句谓语，意为“悄然取代自发邻里互动”，选 D (displace)。',
    '空 4 接 can 后动词原形，与 erode 并列表示负向加剧炎症通路，选 E (exacerbate)。',
    '空 5 接 remains 后正向形容词，对应神经可塑性，选 F (adaptable)。',
    '空 6 构成 retrofit A into B（将旧空间改造为），选 G。',
    '空 7 搭配 a renewed sense of belonging（培育归属感），选 H (cultivate)。',
    '空 8 接 that 从句，学术动词“主张”，选 I (contend)。',
    '空 9 修饰 public-health infrastructure，表“不可或缺的”，选 J (indispensable)。',
    '空 10 接 optional 后复数名词，与 infrastructure 形成对比，选 K (luxuries)。',
  ],
  explanationsRu: [
    'Пропуск 1: прилагательное перед rise после контраста yet → B (paradoxical).',
    'Пропуск 2: связка с предлогом to → A (attribute A to B).',
    'Пропуск 3: глагол «вытеснять спонтанные контакты» → D (displace).',
    'Пропуск 4: негативный глагол после can параллельно erode → E (exacerbate).',
    'Пропуск 5: позитивное прилагательное после remains (нейропластичность) → F (adaptable).',
    'Пропуск 6: retrofit A into B (переоборудовать библиотеки) → G.',
    'Пропуск 7: устойчивая коллокация cultivate a sense of belonging → H.',
    'Пропуск 8: академический глагол перед that-придаточным → I (contend).',
    'Пропуск 9: прилагательное «незаменимая инфраструктура» → J (indispensable).',
    'Пропуск 10: существительное мн. ч. после optional → K (luxuries).',
  ],
};

const LONG_MATCHING_MAIN: LongMatchingBlock = {
  titleEn: 'Section B · Long-Passage Information Matching: How Digital Curation Rebuilt China’s Museum Renaissance',
  paragraphs: [
    {
      letter: 'A',
      anchorPhrase: 'reservation queues outpacing concert tickets',
      textEn: 'Over the past five summers, securing a weekend entry slot at major provincial museums has become harder than booking a pop concert. Young urban visitors now treat curated galleries not as mandatory school-trip chores, but as aesthetic sanctuaries from fast-paced digital feeds.',
    },
    {
      letter: 'B',
      anchorPhrase: 'high-resolution photogrammetry and spatial audio',
      textEn: 'Behind this resurgence lies a quiet technical revolution. Curators have partnered with optical engineers to deploy high-resolution photogrammetry and spatial audio, enabling visitors to inspect fragile Tang dynasty silk fragments without exposing artifacts to damaging light.',
    },
    {
      letter: 'C',
      anchorPhrase: 'fiscal sustainability via creative merchandise',
      textEn: 'Economic resilience has also strengthened regional institutions. Rather than depending exclusively on municipal grants, museums have designed research-backed stationery and ceramic replicas that fund conservation labs while extending cultural storytelling into everyday households.',
    },
    {
      letter: 'D',
      anchorPhrase: 'risk of superficial spectacle over scholarship',
      textEn: 'Yet veteran archaeologists voice measured caution. When immersive projection halls prioritize Instagram-friendly lighting over historical context, exhibitions risk reducing complex dynasties to superficial spectacle devoid of scholarly rigor.',
    },
    {
      letter: 'E',
      anchorPhrase: 'hybrid curation combining tactile labs with archival depth',
      textEn: 'Leading institutions have responded by adopting hybrid curation: pairing interactive restoration labs for teenagers with quiet archival reading rooms where researchers and enthusiasts can examine primary inscriptions at their own pace.',
    },
    {
      letter: 'F',
      anchorPhrase: 'rural county museums bridging local memory',
      textEn: 'Most encouragingly, the renaissance is no longer confined to coastal megacities. County-level museums across western provinces have begun archiving oral histories and local intangible heritage, anchoring regional identity amid rapid youth migration.',
    },
  ],
  statements: [
    {
      id: 'lm-1',
      statementEn: 'Optical scanning technologies allow guests to examine delicate historical textiles while keeping the originals safe.',
      answerLetter: 'B',
      anchorEvidence: 'inspect fragile Tang dynasty silk fragments without exposing artifacts to damaging light',
      noteZh: '锚点匹配：delicate historical textiles ↔ fragile silk fragments；optical scanning ↔ photogrammetry。',
      noteRu: 'Якорь: delicate textiles ↔ fragile silk fragments; optical scanning ↔ photogrammetry.',
    },
    {
      id: 'lm-2',
      statementEn: 'Experienced scholars warn that flashy visual effects can overshadow serious historical explanation.',
      answerLetter: 'D',
      anchorEvidence: 'prioritize Instagram-friendly lighting over historical context ... superficial spectacle',
      noteZh: '锚点匹配：experienced scholars ↔ veteran archaeologists；flashy effects ↔ superficial spectacle。',
      noteRu: 'Якорь: experienced scholars ↔ veteran archaeologists; flashy effects ↔ superficial spectacle.',
    },
    {
      id: 'lm-3',
      statementEn: 'Sales of academically grounded cultural products help finance artifact preservation.',
      answerLetter: 'C',
      anchorEvidence: 'research-backed stationery and ceramic replicas that fund conservation labs',
      noteZh: '锚点匹配：academically grounded products ↔ research-backed replicas；finance preservation ↔ fund conservation labs。',
      noteRu: 'Якорь: fund conservation labs ↔ finance artifact preservation.',
    },
    {
      id: 'lm-4',
      statementEn: 'Smaller inland venues are documenting spoken community traditions to preserve local heritage.',
      answerLetter: 'F',
      anchorEvidence: 'County-level museums across western provinces have begun archiving oral histories',
      noteZh: '锚点匹配：smaller inland venues ↔ county-level museums across western provinces；spoken traditions ↔ oral histories。',
      noteRu: 'Якорь: smaller inland venues ↔ county-level museums; spoken traditions ↔ oral histories.',
    },
    {
      id: 'lm-5',
      statementEn: 'Some galleries balance hands-on youth workshops with tranquil study areas for deep historical reading.',
      answerLetter: 'E',
      anchorEvidence: 'pairing interactive restoration labs for teenagers with quiet archival reading rooms',
      noteZh: '锚点匹配：hands-on youth workshops ↔ interactive restoration labs for teenagers。',
      noteRu: 'Якорь: hands-on workshops ↔ interactive restoration labs.',
    },
  ],
};

const CAREFUL_PASSAGES_PAIR: [CarefulReadingPassage, CarefulReadingPassage] = [
  {
    id: 'cr-1',
    titleEn: 'Passage 1 · Falsifiability, Reproducibility & the Replication Renaissance in Psychology',
    topicTag: 'Psychology & Philosophy of Science',
    paragraphs: [
      'A decade ago, headlines declared that experimental psychology had stumbled into an irreversible "replication crisis" after several eye-catching priming studies failed to reproduce in large multi-lab trials. Critics rushed to dismiss the entire discipline as unscientific, arguing that subjective human cognition could never match the clean predictability of classical physics.',
      'Such sweeping dismissal, however, overlooks how profoundly the crisis catalyzed methodological renewal. Inspired by Popperian falsifiability, psychological associations pioneered preregistration—requiring teams to publish hypotheses, sample sizes, and statistical thresholds before collecting a single observation. Open data repositories and adversarial collaborations, in which rival theorists co-design decisive experiments, have dramatically curtailed selective reporting.',
      'Equally important is recognizing that failure to replicate does not always signify fraud or sloppy statistics. Human behavior is embedded in cultural and institutional contexts; an intervention calibrated for undergraduates in one decade may behave differently when confounded by shifting media habits. Today, rather than chasing fragile headline effects, researchers emphasize cumulative meta-analyses and ecological validity—turning an initial reckoning into psychology’s most rigorous era.',
    ],
    authorAttitude: {
      en: 'Constructively optimistic & analytical (views the crisis as a catalyst for stronger science)',
      zh: '建设性乐观与理性剖析（认为危机倒逼了心理学方法论的严谨跃升）',
      ru: 'Конструктивно-оптимистичный и аналитический (кризис стал катализатором научной строгости)',
    },
    questions: [
      {
        id: 'cr1-q1',
        promptEn: 'What does the author say about critics who dismissed psychology as unscientific?',
        options: [
          'They ignored the major methodological reforms triggered by the crisis.',
          'They proved that human behavior is completely impossible to measure.',
          'They successfully forced all laboratories to abandon priming studies.',
          'They demonstrated that classical physics never faces replication issues.',
        ],
        answerIndex: 0,
        extremeTraps: ['completely impossible', 'all laboratories', 'never'],
        explanationZh: '第二段首句 Such sweeping dismissal, however, overlooks... 直接指出批评者忽视了危机催生的方法论革新；其余选项含 completely/all/never 绝对词。',
        explanationRu: 'Во 2-м абзаце: sweeping dismissal overlooks methodological renewal. Остальные варианты содержат крайние маркеры.',
      },
      {
        id: 'cr1-q2',
        promptEn: 'What is the primary purpose of preregistration in psychological research?',
        options: [
          'To commit to hypotheses and analytic criteria before viewing the data.',
          'To guarantee that every published experiment yields sensational results.',
          'To replace open data repositories with private peer review.',
          'To ensure undergraduate samples are strictly identical worldwide.',
        ],
        answerIndex: 0,
        extremeTraps: ['every', 'strictly identical'],
        explanationZh: '定位第二段 preregistration—requiring teams to publish hypotheses, sample sizes, and statistical thresholds before collecting a single observation。',
        explanationRu: 'Пререгистрация фиксирует гипотезы и статистические пороги до сбора данных.',
      },
      {
        id: 'cr1-q3',
        promptEn: 'According to Paragraph 3, why might a legitimate finding fail to replicate later?',
        options: [
          'Evolving social and media environments can alter contextual variables.',
          'Statistical software invariably corrupts archival datasets over time.',
          'Fraud is the sole explanation whenever replication rates decline.',
          'Meta-analyses deliberately exclude culturally diverse cohorts.',
        ],
        answerIndex: 0,
        extremeTraps: ['invariably', 'sole explanation'],
        explanationZh: '第三段指出人类行为嵌入文化与媒介变迁情境，并非总是造假；剔除 invariably / sole 绝对化干扰项。',
        explanationRu: 'Поведение зависит от меняющейся культурной и медиасреды; маркеры invariably и sole — ловушки.',
      },
    ],
  },
  {
    id: 'cr-2',
    titleEn: 'Passage 2 · Entropy, Supply-Chain Resilience & the Myth of Hyper-Efficiency',
    topicTag: 'Economics & Systems Physics',
    paragraphs: [
      'For thirty years, corporate strategists worshipped "just-in-time" lean manufacturing, stripping away spare inventory and single-sourcing critical components to maximize quarterly margins. Yet systems physicists long warned that networks optimized exclusively for peak efficiency operate perilously close to a phase transition: a minor local shock can cascade into global paralysis.',
      'Recent energy bottlenecks and maritime disruptions validated that warning. Firms that possessed zero buffer capacity suffered months of idle factories, erasing years of incremental cost savings overnight. In response, supply-chain architects are shifting from "just-in-time" toward "just-in-case" modularity—maintaining regional dual-sourcing, standardized parts, and real-time risk telemetry.',
      'Crucially, resilience does not imply abandoning global trade for costly self-sufficiency. Just as ecological systems survive shocks through functional redundancy rather than isolation, resilient economies preserve comparative advantage while distributing critical nodes across multiple corridors. Efficiency and robustness, once treated as mutually exclusive, are now recognized as dual pillars of sustainable competitiveness.',
    ],
    authorAttitude: {
      en: 'Balanced & systems-oriented (advocates combining efficiency with modular resilience)',
      zh: '系统辩证型（主张将效率与模块化韧性结合，反对走向孤立自给）',
      ru: 'Системный и взвешенный (сочетание эффективности и модульной устойчивости без изоляционизма)',
    },
    questions: [
      {
        id: 'cr2-q1',
        promptEn: 'Why did systems physicists caution against extreme "just-in-time" optimization?',
        options: [
          'Hyper-efficient networks lack buffers and can collapse from small shocks.',
          'Spare inventory always guarantees higher quarterly profit margins.',
          'Global maritime transport is permanently unsustainable.',
          'Lean manufacturing violates the second law of thermodynamics.',
        ],
        answerIndex: 0,
        extremeTraps: ['always', 'permanently'],
        explanationZh: '第一段指出过度追求峰值效率的网络贴近相变临界点，微小局部冲击即可引发全局瘫痪。',
        explanationRu: 'Сети без буфера работают на грани фазового перехода: малый шок вызывает системный сбой.',
      },
      {
        id: 'cr2-q2',
        promptEn: 'What does the author emphasize about building resilient supply chains in Paragraph 3?',
        options: [
          'It relies on distributed redundancy rather than retreating into isolation.',
          'It requires every nation to manufacture all components domestically.',
          'It proves that comparative advantage is completely obsolete.',
          'It sacrifices industrial competitiveness solely for ecological goals.',
        ],
        answerIndex: 0,
        extremeTraps: ['all components', 'completely obsolete', 'solely'],
        explanationZh: '第三段明确否定 costly self-sufficiency（孤立自给），强调通过多走廊分布式冗余兼顾比较优势。',
        explanationRu: 'Устойчивость строится на распределённой избыточности и сохранении сравнительных преимуществ.',
      },
    ],
  },
];

const TRANSLATION_POOL: TranslationTask[] = [
  {
    id: 'tr-1',
    topicZh: '绿色转型与新能源产业链（2026 高频预测）',
    topicRu: 'Зелёный переход и цепочки поставок ВИЭ (прогноз 2026)',
    sourceZh: '近年来，中国加快推进绿色低碳转型，可再生能源装机规模已连续多年位居世界首位。在碳中和目标的引领下，越来越多的传统工业园区正在被改造为智能零碳示范区，从而显著增强了新能源产业链的国际韧性与竞争力。与此同时，政府不仅强调技术创新，而且通过普惠补贴帮助中小企业缓解转型初期的成本压力。',
    sourceRu: 'В последние годы Китай ускорил зелёный низкоуглеродный переход, удерживая мировое лидерство по мощностям ВИЭ. Под руководством целей углеродной нейтральности всё больше традиционных промышленных парков модернизируются в умные зоны с нулевым уровнем выбросов, укрепляя устойчивость цепочек поставок. Одновременно государство акцентирует технологические инновации и помогает малому бизнесу смягчить переходные издержки.',
    clauses: [
      {
        zh: '近年来，中国加快推进绿色低碳转型，可再生能源装机规模已连续多年位居世界首位。',
        ru: 'В последние годы Китай ускорил зелёный переход, удерживая мировое лидерство по ВИЭ.',
        hintEn: 'In recent years, China has accelerated ... with its installed renewable capacity ranking first worldwide...',
      },
      {
        zh: '在碳中和目标的引领下，越来越多的传统工业园区正在被改造为智能零碳示范区，从而显著增强了新能源产业链的国际韧性与竞争力。',
        ru: 'Под эгидой углеродной нейтральности промпарки модернизируются в зоны нулевых выбросов, укрепляя устойчивость поставок.',
        hintEn: 'Guided by carbon-neutrality commitments, ... are being retrofitted into ..., thereby fortifying ...',
      },
      {
        zh: '与此同时，政府不仅强调技术创新，而且通过普惠补贴帮助中小企业缓解转型初期的成本压力。',
        ru: 'При этом правительство не только подчёркивает инновации, но и помогает МСП смягчить издержки перехода.',
        hintEn: 'Not only does the government emphasize technological innovation (zero-prep!), but it also mitigates transitional costs...',
      },
    ],
    modelC1En: 'In recent years, China has accelerated its green, low-carbon transition, with its installed renewable energy capacity ranking first worldwide for consecutive years. Guided by ambitious carbon-neutrality commitments, an increasing number of traditional industrial parks are being retrofitted into smart zero-carbon demonstration zones, thereby significantly fortifying the global resilience and competitiveness of its new-energy supply chains. Meanwhile, not only does the government emphasize technological innovation, but it also deploys inclusive subsidies to help small and medium-sized enterprises mitigate initial transitional cost pressures.',
    highlights: [
      { phrase: 'Guided by ambitious carbon-neutrality commitments', techniqueZh: '过去分词作状语（替代冗长 Under the guidance of...）', techniqueRu: 'Причастный оборот причины вместо громоздкого придаточного' },
      { phrase: 'are being retrofitted into', techniqueZh: '现在进行时被动语态（精准对应“正在被改造为”）', techniqueRu: 'Present Continuous Passive («в настоящее время модернизируются»)' },
      { phrase: 'thereby significantly fortifying', techniqueZh: '现在分词链作结果状语（thereby + V-ing）', techniqueRu: 'Причастие следствия (thereby + V-ing)' },
      { phrase: 'not only does the government emphasize', techniqueZh: '否定前置部分倒装 + 零介词 emphasize（不加 on）', techniqueRu: 'Частичная инверсия Not only does... + беспредложный emphasize' },
    ],
  },
  {
    id: 'tr-2',
    topicZh: '数字赋能非遗传承与博物馆热（文化类高频预测）',
    topicRu: 'Цифровое сохранение нематериального наследия и музеи',
    sourceZh: '随着数字技术与文化旅游的深度融合，中国各地的博物馆正迎来前所未有的青年参观热潮。通过三维扫描与沉浸式展演，许多濒临失传的非物质文化遗产得以生动再现，激发了年轻一代的文化认同感。值得注意的是，保护传统并非一味复古，而是借助现代设计让古老工艺融入当代生活，从而实现真正意义上的活态传承。',
    sourceRu: 'По мере интеграции цифровых технологий и культурного туризма музеи Китая переживают беспрецедентный приток молодёжи. Благодаря 3D-сканированию и иммерсивным выставкам редкие ремёсла нематериального наследия обретают новую жизнь. Важно, что сохранение традиций означает не слепое копирование прошлого, а интеграцию древних искусств в современную жизнь.',
    clauses: [
      {
        zh: '随着数字技术与文化旅游的深度融合，中国各地的博物馆正迎来前所未有的青年参观热潮。',
        ru: 'С интеграцией цифровых технологий музеи встречают небывалый приток молодёжи.',
        hintEn: 'With the deep integration of ..., museums across China are witnessing an unprecedented surge...',
      },
      {
        zh: '通过三维扫描与沉浸式展演，许多濒临失传的非物质文化遗产得以生动再现，激发了年轻一代的文化认同感。',
        ru: 'Через 3D-сканирование и иммерсивные шоу наследие возрождается, укрепляя культурную идентичность.',
        hintEn: 'Enabled by 3D scanning and immersive curation, ... have been vividly revitalized, fostering...',
      },
      {
        zh: '值得注意的是，保护传统并非一味复古，而是借助现代设计让古老工艺融入当代生活，从而实现真正意义上的活态传承。',
        ru: 'Примечательно, что сохранение традиций — это не слепое подражание старине, а живая передача через современный дизайн.',
        hintEn: 'Notably, preserving tradition entails not blind imitation of the past, but integrating ... so as to achieve living preservation.',
      },
    ],
    modelC1En: 'With the deep integration of digital technology and cultural tourism, museums across China are witnessing an unprecedented surge in young visitors. Enabled by 3D scanning and immersive exhibitions, numerous endangered forms of intangible cultural heritage have been vividly revitalized, fostering a deeper sense of cultural identity among younger generations. Notably, preserving tradition entails not blind imitation of antiquity, but integrating time-honored craftsmanship into contemporary daily life through modern design, thereby achieving genuine living preservation.',
    highlights: [
      { phrase: 'Enabled by 3D scanning and immersive exhibitions', techniqueZh: '过去分词短语前置（简洁引出技术赋能）', techniqueRu: 'Причастный оборот Enabled by...' },
      { phrase: 'have been vividly revitalized, fostering', techniqueZh: '现在完成时被动 + 现在分词结果伴随', techniqueRu: 'Present Perfect Passive + причастие следствия' },
      { phrase: 'entails not blind imitation ..., but integrating', techniqueZh: 'not ... but ... 高阶平行对比结构', techniqueRu: 'Академический контраст not A, but B' },
    ],
  },
  {
    id: 'tr-3',
    topicZh: '银发经济与社区适老化改造（民生/心理学预测）',
    topicRu: 'Серебряная экономика и адаптация городской среды',
    sourceZh: '面对人口老龄化的加速趋势，中国正大力发展银发经济，将其视为提升民生福祉与培育新增长点的重要引擎。不仅老旧社区的基础设施正在进行系统的适老化改造，而且越来越多融合心理关怀与智慧医疗的社区服务中心也应运而生。专家普遍认为，唯有兼顾物质照料与精神陪伴，方能有效缓解老年群体的城市孤独感。',
    sourceRu: 'Перед лицом ускоряющегося старения населения Китай активно развивает «серебряную экономику» как драйвер благополучия и роста. Не только инфраструктура старых кварталов проходит системную адаптацию, но и появляются центры, объединяющие психологическую поддержку и умную медицину. Эксперты сходятся во мнении: лишь сочетание материального ухода и душевного общения смягчит городское одиночество.',
    clauses: [
      {
        zh: '面对人口老龄化的加速趋势，中国正大力发展银发经济，将其视为提升民生福祉与培育新增长点的重要引擎。',
        ru: 'Сталкиваясь со старением населения, Китай развивает серебряную экономику как важный двигатель роста.',
        hintEn: 'Confronted with accelerating demographic aging, China is vigorously cultivating the silver economy...',
      },
      {
        zh: '不仅老旧社区的基础设施正在进行系统的适老化改造，而且越来越多融合心理关怀与智慧医疗的社区服务中心也应运而生。',
        ru: 'Не только модернизируются старые кварталы, но и возникают центры психологической и умной медпомощи.',
        hintEn: 'Not only is aging neighborhood infrastructure being systematically retrofitted, but community hubs ... have also emerged (active!).',
      },
      {
        zh: '专家普遍认为，唯有兼顾物质照料与精神陪伴，方能有效缓解老年群体的城市孤独感。',
        ru: 'Эксперты считают, что лишь баланс ухода и общения смягчит городское одиночество.',
        hintEn: 'It is widely contended by experts that only by balancing ... can urban solitude ... be effectively mitigated.',
      },
    ],
    modelC1En: 'Confronted with accelerating demographic aging, China is vigorously cultivating the silver economy as a pivotal engine for both public well-being and new economic momentum. Not only is aging neighborhood infrastructure being systematically retrofitted to become age-friendly, but a growing number of community hubs integrating psychological care and smart healthcare have also emerged. It is widely contended by experts that only by balancing material care with emotional companionship can urban solitude among older adults be effectively mitigated.',
    highlights: [
      { phrase: 'Not only is aging neighborhood infrastructure being systematically retrofitted', techniqueZh: 'Not only 倒装 + 现在进行时被动语态', techniqueRu: 'Инверсия Not only + Present Continuous Passive' },
      { phrase: 'have also emerged', techniqueZh: '不及物动词 emerge 严格使用主动完成时（避免误被动）', techniqueRu: 'Непереходный глагол emerge строго в активе' },
      { phrase: 'only by balancing ... can urban solitude ... be effectively mitigated', techniqueZh: 'Only + 状语前置引发主句倒装（六级 14 分档标志）', techniqueRu: 'Инверсия с Only by... (маркер высшего балла 14/15)' },
    ],
  },
];

export const CET6_MOCK_PAPERS: Cet6MockPaper[] = [
  {
    id: 'mock-01',
    code: 'CET-6 · 2026 预测卷 01',
    titleZh: '预测全真卷 01 · 认知心理、AI 卸载与绿色转型',
    titleRu: 'Вариант 01 · Когнитивная психология, ИИ и зелёный переход',
    focusDomain: 'Psychology & Green Policy',
    predictedYear: '2026-06',
    writing: WRITING_POOL[0],
    listening: LISTENING_BLOCKS_POOL,
    reading: {
      bankedCloze: BANKED_CLOZE_MAIN,
      longMatching: LONG_MATCHING_MAIN,
      carefulPassages: CAREFUL_PASSAGES_PAIR,
    },
    translation: TRANSLATION_POOL[0],
  },
  {
    id: 'mock-02',
    code: 'CET-6 · 2026 预测卷 02',
    titleZh: '预测全真卷 02 · 新能源图表、非遗复兴与供应链',
    titleRu: 'Вариант 02 · График ВИЭ, культурное наследие и поставки',
    focusDomain: 'Economics & Cultural Heritage',
    predictedYear: '2026-06',
    writing: WRITING_POOL[1],
    listening: [...LISTENING_BLOCKS_POOL].reverse(),
    reading: {
      bankedCloze: BANKED_CLOZE_MAIN,
      longMatching: LONG_MATCHING_MAIN,
      carefulPassages: [CAREFUL_PASSAGES_PAIR[1], CAREFUL_PASSAGES_PAIR[0]],
    },
    translation: TRANSLATION_POOL[1],
  },
  {
    id: 'mock-03',
    code: 'CET-6 · 2026 预测卷 03',
    titleZh: '预测全真卷 03 · 银发经济建议信与适老化翻译',
    titleRu: 'Вариант 03 · Серебряная экономика и городское одиночество',
    focusDomain: 'Sociology & Psychology',
    predictedYear: '2026-12',
    writing: WRITING_POOL[2],
    listening: LISTENING_BLOCKS_POOL,
    reading: {
      bankedCloze: BANKED_CLOZE_MAIN,
      longMatching: LONG_MATCHING_MAIN,
      carefulPassages: CAREFUL_PASSAGES_PAIR,
    },
    translation: TRANSLATION_POOL[2],
  },
  {
    id: 'mock-04',
    code: 'CET-6 · 2026 预测卷 04',
    titleZh: '预测全真卷 04 · 薪火相传名言与心理学可重复性',
    titleRu: 'Вариант 04 · Цитата о традициях и воспроизводимость науки',
    focusDomain: 'Philosophy & Culture',
    predictedYear: '2026-12',
    writing: WRITING_POOL[3],
    listening: [LISTENING_BLOCKS_POOL[2], LISTENING_BLOCKS_POOL[0], LISTENING_BLOCKS_POOL[1]],
    reading: {
      bankedCloze: BANKED_CLOZE_MAIN,
      longMatching: LONG_MATCHING_MAIN,
      carefulPassages: CAREFUL_PASSAGES_PAIR,
    },
    translation: TRANSLATION_POOL[1],
  },
  {
    id: 'mock-05',
    code: 'CET-6 · 2026 预测卷 05',
    titleZh: '预测全真卷 05 · 深度工作、行为经济学与银发治理',
    titleRu: 'Вариант 05 · Глубокая работа, поведенческая экономика',
    focusDomain: 'Behavioral Econ & Attention',
    predictedYear: '2026-12',
    writing: WRITING_POOL[0],
    listening: [LISTENING_BLOCKS_POOL[1], LISTENING_BLOCKS_POOL[2], LISTENING_BLOCKS_POOL[0]],
    reading: {
      bankedCloze: BANKED_CLOZE_MAIN,
      longMatching: LONG_MATCHING_MAIN,
      carefulPassages: [CAREFUL_PASSAGES_PAIR[1], CAREFUL_PASSAGES_PAIR[0]],
    },
    translation: TRANSLATION_POOL[2],
  },
  {
    id: 'mock-06',
    code: 'CET-6 · 2026 预测卷 06',
    titleZh: '预测全真卷 06 · 碳中和图表、熵增韧性与跨学科精读',
    titleRu: 'Вариант 06 · Декарбонизация, энтропия и междисциплинарное чтение',
    focusDomain: 'STEM & Policy Synthesis',
    predictedYear: '2026-12',
    writing: WRITING_POOL[1],
    listening: LISTENING_BLOCKS_POOL,
    reading: {
      bankedCloze: BANKED_CLOZE_MAIN,
      longMatching: LONG_MATCHING_MAIN,
      carefulPassages: CAREFUL_PASSAGES_PAIR,
    },
    translation: TRANSLATION_POOL[0],
  },
];

/**
 * Procedural Drill Generator: composes an unseen mixed CET-6 paper variation.
 */
export function generateProceduralMockPaper(seed = Date.now()): Cet6MockPaper {
  const wIdx = Math.abs(seed) % WRITING_POOL.length;
  const tIdx = Math.abs(Math.floor(seed / 7)) % TRANSLATION_POOL.length;
  const swapPassages = seed % 2 === 1;
  const codeNum = String((seed % 89) + 10);

  return {
    id: `proc-${seed}`,
    code: `CET-6 · 变体卷 #${codeNum}`,
    titleZh: `程序化动态变体卷 #${codeNum}（全新组合防背题）`,
    titleRu: `Процедурный микс-вариант #${codeNum} (новая комбинация)`,
    focusDomain: 'Dynamic Cross-Domain Mix',
    predictedYear: '2026-Dynamic',
    writing: WRITING_POOL[wIdx],
    listening: swapPassages ? [...LISTENING_BLOCKS_POOL].reverse() : LISTENING_BLOCKS_POOL,
    reading: {
      bankedCloze: BANKED_CLOZE_MAIN,
      longMatching: LONG_MATCHING_MAIN,
      carefulPassages: swapPassages
        ? [CAREFUL_PASSAGES_PAIR[1], CAREFUL_PASSAGES_PAIR[0]]
        : CAREFUL_PASSAGES_PAIR,
    },
    translation: TRANSLATION_POOL[tIdx],
  };
}
