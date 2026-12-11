export interface TenseCell {
  id: string;
  time: 'present' | 'past' | 'future';
  aspect: 'simple' | 'continuous' | 'perfect' | 'perfectContinuous';
  nameZh: string;
  nameRu: string;
  formula: string;
  exampleEn: string;
  academicUseZh: string;
  academicUseRu: string;
  l1TrapZh: string;
  l1TrapRu: string;
}

export interface ConditionalRule {
  id: string;
  type: string;
  nameZh: string;
  nameRu: string;
  formula: string;
  invertedForm?: string;
  exampleEn: string;
  noteZh: string;
  noteRu: string;
}

export interface PassiveRow {
  tense: string;
  active: string;
  passive: string;
  academicContextZh: string;
  academicContextRu: string;
}

export interface GuardrailItem {
  form: string;
  wrong: string;
  correct: string;
  zh: string;
  ru: string;
}

export interface SurgeryCase {
  id: string;
  brokenEn: string;
  fixedEn: string;
  traps: string[];
  hintZh: string;
  hintRu: string;
}

export interface RegisterCase {
  id: string;
  b1Prompt: string;
  modelC1: string;
  modelC2: string;
  guideZh: string;
  guideRu: string;
}

export interface ParaphraseCase {
  id: string;
  audioOrPassageEn: string;
  correctParaphraseEn: string;
  distractors: string[];
  signalZh: string;
  signalRu: string;
}

export interface SyntaxSegment {
  text: string;
  role: 'main' | 'participial' | 'relative' | 'prepositional' | 'inversion';
  noteZh: string;
  noteRu: string;
}

export interface SyntaxXrayCase {
  id: string;
  titleZh: string;
  titleRu: string;
  sourceTag: string;
  segments: SyntaxSegment[];
  fullZh: string;
  fullRu: string;
}

export const TENSE_MATRIX: TenseCell[] = [
  {
    id: 'pres-simple',
    time: 'present',
    aspect: 'simple',
    nameZh: '一般现在时',
    nameRu: 'Present Simple',
    formula: 'S + V / V-s',
    exampleEn: 'Cognitive heuristics streamline decisions under uncertainty.',
    academicUseZh: '陈述普遍科学规律、定义、模型结论与图表恒定事实。',
    academicUseRu: 'Научные законы, определения, выводы моделей и постоянные факты.',
    l1TrapZh: '中文无三单变化，常漏写 -s；条件从句“主将从现”须用一般现在时。',
    l1TrapRu: 'Частый пропуск окончания -s в 3-м лице; обязательно вместо will в if-придаточных.',
  },
  {
    id: 'pres-cont',
    time: 'present',
    aspect: 'continuous',
    nameZh: '现在进行时',
    nameRu: 'Present Continuous',
    formula: 'S + am/is/are + V-ing',
    exampleEn: 'Universities are recalibrating assessment standards for generative AI.',
    academicUseZh: '描述当前正在演变的宏观趋势（CET-6 作文背景句高频）。',
    academicUseRu: 'Текущие макротренды и переходные процессы (вводные фразы эссе CET-6).',
    l1TrapZh: '状态动词（know, consist of, belong to）一般不用于进行时。',
    l1TrapRu: 'Стативные глаголы (know, consist of, belong) не употребляются в Continuous.',
  },
  {
    id: 'pres-perf',
    time: 'present',
    aspect: 'perfect',
    nameZh: '现在完成时',
    nameRu: 'Present Perfect',
    formula: 'S + have/has + V-ed',
    exampleEn: 'In recent years, longitudinal studies have documented rising urban solitude.',
    academicUseZh: '文献综述核心时态；搭配 In recent years / Over the past decade。',
    academicUseRu: 'Базовое время для обзора литературы и фразы In recent years.',
    l1TrapZh: '避免与具体过去时间（in 2018 / yesterday）连用。',
    l1TrapRu: 'Нельзя сочетать с точным прошлым временем (in 2018); русскоязычные часто заменяют на Past Simple.',
  },
  {
    id: 'pres-perf-cont',
    time: 'present',
    aspect: 'perfectContinuous',
    nameZh: '现在完成进行时',
    nameRu: 'Present Perfect Continuous',
    formula: 'S + have/has been + V-ing',
    exampleEn: 'Policymakers have been grappling with demographic aging for two decades.',
    academicUseZh: '强调从过去持续至今且尚未结束的政策或科研博弈。',
    academicUseRu: 'Длительный процесс, начавшийся в прошлом и продолжающийся прямо сейчас.',
    l1TrapZh: '俄语常用现在时（уже 20 лет борются），英语必须用 have been + V-ing。',
    l1TrapRu: 'Русская интерференция: «уже 20 лет решают» требует have been + V-ing, а не Present Simple.',
  },
  {
    id: 'past-simple',
    time: 'past',
    aspect: 'simple',
    nameZh: '一般过去时',
    nameRu: 'Past Simple',
    formula: 'S + V-ed',
    exampleEn: 'The researchers operationalized solitude using standardized diary logs.',
    academicUseZh: '心理学与理工论文 Methods（实验方法）与历史事件叙述标准时态。',
    academicUseRu: 'Стандарт раздела Methods (методика эксперимента) и конкретных прошлых фактов.',
    l1TrapZh: '中文依靠时间副词表达过去，写作中极易忘记将动词变为过去式。',
    l1TrapRu: 'Обязательно при наличии конкретного маркера прошлого (in 2022, in the pilot trial).',
  },
  {
    id: 'past-cont',
    time: 'past',
    aspect: 'continuous',
    nameZh: '过去进行时',
    nameRu: 'Past Continuous',
    formula: 'S + was/were + V-ing',
    exampleEn: 'While participants were solving puzzles, EEG sensors tracked theta waves.',
    academicUseZh: '描述实验干预发生时的同步背景过程。',
    academicUseRu: 'Фоновый процесс в момент экспериментального вмешательства.',
    l1TrapZh: '切勿在无持续过程含义的瞬间动词上误用过去进行时。',
    l1TrapRu: 'Не смешивайте фоновый процесс (Past Continuous) с точечным событием (Past Simple).',
  },
  {
    id: 'past-perf',
    time: 'past',
    aspect: 'perfect',
    nameZh: '过去完成时',
    nameRu: 'Past Perfect',
    formula: 'S + had + V-ed',
    exampleEn: 'Before the subsidy took effect, rural startups had lacked reliable logistics.',
    academicUseZh: '表达“过去的过去”，明确政策实施或事件发生前的既有基线状态。',
    academicUseRu: 'Предшествование одному прошлому факту относительно другого (базовый уровень до реформы).',
    l1TrapZh: '需有明确的过去参照点，不可无故替代一般过去时。',
    l1TrapRu: 'Используйте только при явной точке отсчёта в прошлом.',
  },
  {
    id: 'past-perf-cont',
    time: 'past',
    aspect: 'perfectContinuous',
    nameZh: '过去完成进行时',
    nameRu: 'Past Perfect Continuous',
    formula: 'S + had been + V-ing',
    exampleEn: 'The cohort had been experiencing chronic sleep loss prior to clinical screening.',
    academicUseZh: '强调在某个过去节点之前持续累积的致因过程。',
    academicUseRu: 'Накопительный процесс, длившийся до конкретной точки в прошлом.',
    l1TrapZh: '翻译“此前一直处于……”时优先选用 had been + V-ing。',
    l1TrapRu: 'Точный эквивалент для «длительно испытывали до момента X».',
  },
  {
    id: 'fut-simple',
    time: 'future',
    aspect: 'simple',
    nameZh: '一般将来时',
    nameRu: 'Future Simple',
    formula: 'S + will + V-bare',
    exampleEn: 'Carbon pricing will compel high-emission sectors to accelerate green innovation.',
    academicUseZh: '政策推演、实证预测与 CET-6 作文结尾展望句。',
    academicUseRu: 'Прогнозы политики и заключительные выводы в эссе CET-6.',
    l1TrapZh: '在 if / unless / when 引导的条件和时间状语从句中严禁使用 will。',
    l1TrapRu: 'В придаточных условия и времени (if, unless, when) will не ставится.',
  },
  {
    id: 'fut-cont',
    time: 'future',
    aspect: 'continuous',
    nameZh: '将来进行时',
    nameRu: 'Future Continuous',
    formula: 'S + will be + V-ing',
    exampleEn: 'By next decade, aging economies will be allocating larger shares to eldercare.',
    academicUseZh: '描绘未来某一时间截面正在进行的长期结构性趋势。',
    academicUseRu: 'Структурный процесс, который будет разворачиваться в будущем периоде.',
    l1TrapZh: '用于正式礼貌预测，语气比单纯 will 更客观从容。',
    l1TrapRu: 'Звучит более академично и объективно для прогнозирования трендов.',
  },
  {
    id: 'fut-perf',
    time: 'future',
    aspect: 'perfect',
    nameZh: '将来完成时',
    nameRu: 'Future Perfect',
    formula: 'S + will have + V-ed',
    exampleEn: 'By 2030, China will have expanded renewable grid capacity beyond initial targets.',
    academicUseZh: '搭配 By 2030 / By the end of the decade 表达里程碑达成（六级翻译高分结构）。',
    academicUseRu: 'Маркеры By 2030 / By the end of the decade — достижение целевого рубежа (CET-6 перевод).',
    l1TrapZh: '看到“到 2030 年将建成/实现”时，用 will have + V-ed 明显优于普通 will。',
    l1TrapRu: 'Для «к 2030 году будет достигнуто» выбирайте will have + V3 вместо простого Future.',
  },
  {
    id: 'fut-perf-cont',
    time: 'future',
    aspect: 'perfectContinuous',
    nameZh: '将来完成进行时',
    nameRu: 'Future Perfect Continuous',
    formula: 'S + will have been + V-ing',
    exampleEn: 'By 2028, the longitudinal panel will have been tracking participants for twenty years.',
    academicUseZh: '强调截止至未来某时点，某项观测或政策已累计持续的时长。',
    academicUseRu: 'Подчёркивает накопленную длительность процесса к будущей контрольной дате.',
    l1TrapZh: '常与 for + 时间段连用，体现精密学术时序。',
    l1TrapRu: 'Обычно сочетается с for + период для точной академической хронологии.',
  },
];

export const CONDITIONAL_RULES: ConditionalRule[] = [
  {
    id: 'cond-0',
    type: 'Zero Conditional',
    nameZh: '零条件句（科学定律）',
    nameRu: 'Нулевой тип (научные законы)',
    formula: 'If + Present Simple, Present Simple',
    exampleEn: 'If thermal equilibrium occurs, net heat transfer drops to zero.',
    noteZh: '用于物理学、心理学普适机制与定义。',
    noteRu: 'Для универсальных законов физики, экономики и психологии.',
  },
  {
    id: 'cond-1',
    type: '1st Conditional + Should-Inversion',
    nameZh: '第一条件句与 Should 倒装（政策推演）',
    nameRu: '1-й тип и инверсия Should (прогноз политики)',
    formula: 'If + Present Simple, will/may + V-bare',
    invertedForm: 'Should + S + V-bare, S + will/may + V-bare',
    exampleEn: 'Should regulations tighten further, firms will diversify their supply chains.',
    noteZh: 'if/unless 从句绝不加 will；使用 Should 开头的倒装可瞬间提升作文至 C1 档。',
    noteRu: 'В придаточном if нет will; инверсия Should... мгновенно переводит эссе на уровень Grade A.',
  },
  {
    id: 'cond-2',
    type: '2nd Conditional + Were-Inversion',
    nameZh: '第二条件句与 Were 倒装（现在虚拟）',
    nameRu: '2-й тип и инверсия Were (нереальное настоящее)',
    formula: 'If + Past Simple (were), would/could + V-bare',
    invertedForm: 'Were it not for + N, S + would + V-bare',
    exampleEn: 'Were it not for active retrieval, learners would overestimate their retention.',
    noteZh: '正式学术写作中所有人称均用 were；Were it not for 是 CET-6 写作杀手锏。',
    noteRu: 'В академическом стиле используется формальное were; оборот Were it not for — маркер C1/C2.',
  },
  {
    id: 'cond-3',
    type: '3rd Conditional + Had-Inversion',
    nameZh: '第三条件句与 Had 倒装（过去反事实）',
    nameRu: '3-й тип и инверсия Had (контрфактическое прошлое)',
    formula: 'If + had + V-ed, would have + V-ed',
    invertedForm: 'Had + S + V-ed, S + would have + V-ed',
    exampleEn: 'Had policymakers invested earlier in grid storage, price spikes would have been mitigated.',
    noteZh: '用于反思历史决策或实验对照组假设。',
    noteRu: 'Для анализа альтернативных исторических решений и контрольных условий.',
  },
  {
    id: 'cond-mixed',
    type: 'Mixed Conditional',
    nameZh: '混合条件句（过去因 → 现在果）',
    nameRu: 'Смешанный тип (прошлая причина → нынешний результат)',
    formula: 'If + had + V-ed (past), S + would + V-bare (now)',
    exampleEn: 'Had universities reformed assessment earlier, educators would face less anxiety today.',
    noteZh: '高频高阶句型：连接历史政策失误与当下社会后果。',
    noteRu: 'Связывает прошлую причину с актуальными последствиями в настоящем.',
  },
];

export const PASSIVE_ROWS: PassiveRow[] = [
  {
    tense: 'Present Simple',
    active: 'Researchers operationalize the construct.',
    passive: 'The construct is operationalized across three scales.',
    academicContextZh: '定义、标准流程与普遍现象。',
    academicContextRu: 'Определения и стандартные процедуры.',
  },
  {
    tense: 'Present Continuous',
    active: 'Cities are retrofitting aging buildings.',
    passive: 'Aging urban infrastructure is being retrofitted for eldercare.',
    academicContextZh: 'CET-6 翻译“正在被改造/推进”核心句式。',
    academicContextRu: 'Текущие реформы («в настоящее время модернизируется»).',
  },
  {
    tense: 'Present Perfect',
    active: 'Scholars have empirically demonstrated this effect.',
    passive: 'This effect has been empirically demonstrated across cohorts.',
    academicContextZh: '文献综述中替代口语化 People have found。',
    academicContextRu: 'Обзор литературы вместо разговорного People have found.',
  },
  {
    tense: 'Modal Passive',
    active: 'Regulators must mitigate algorithmic bias.',
    passive: 'Algorithmic bias must be mitigated through transparent audits.',
    academicContextZh: '政策建议段高频客观表达。',
    academicContextRu: 'Объективные рекомендации в аналитических выводах.',
  },
  {
    tense: 'Impersonal Academic Frame',
    active: 'Many people think AI hurts deep reading.',
    passive: 'It is widely contended / acknowledged that excessive AI reliance erodes deep reading.',
    academicContextZh: '彻底替换中式低分套话 Many people think。',
    academicContextRu: 'Полная замена шаблона Many people think на академическую рамку.',
  },
];

export const INTRANSITIVE_NO_PASSIVE: GuardrailItem[] = [
  {
    form: 'occur / happen / take place',
    wrong: 'A sharp decline was occurred in 2024.',
    correct: 'A sharp decline occurred in 2024.',
    zh: '不及物动词“发生”，永远不加 be + V-ed。',
    ru: 'Непереходный глагол «происходить» — пассив невозможен.',
  },
  {
    form: 'arise / emerge',
    wrong: 'New ethical dilemmas have been arisen.',
    correct: 'New ethical dilemmas have arisen.',
    zh: '表示“出现/浮现”时严格主动语态。',
    ru: 'В значении «возникать» употребляется строго в активе.',
  },
  {
    form: 'consist of / belong to',
    wrong: 'The battery pack is consisted of four modules.',
    correct: 'The battery pack consists of four modules.',
    zh: 'consist of = be composed of，本身已是被动含义，绝不加 be。',
    ru: 'consist of уже имеет значение «состоять из» и не допускает пассива.',
  },
];

export const ZERO_PREP_GUARDRAILS: GuardrailItem[] = [
  { form: 'emphasize', wrong: 'emphasize on quality', correct: 'emphasize quality', zh: '及物动词，直接接宾语（place emphasis on 才用 on）。', ru: 'Переходный глагол без on (предлог нужен только с emphasis).' },
  { form: 'discuss', wrong: 'discuss about ethics', correct: 'discuss ethics', zh: '直接接讨论主题，禁加 about。', ru: 'Без about (устраняет русскую кальку «обсуждать о»).' },
  { form: 'address', wrong: 'address to the crisis', correct: 'address the crisis', zh: '表示“应对/解决”时直接接问题。', ru: 'В значении «решать проблему» используется без предлога.' },
  { form: 'lack', wrong: 'lack of funding', correct: 'lack funding / a lack of funding', zh: '动词 lack 零介词；名词 a lack of 用 of。', ru: 'Глагол lack без of; of только после существительного.' },
  { form: 'approach', wrong: 'approach to the problem', correct: 'approach the problem', zh: '动词直接接宾语；名词 an approach to 用 to。', ru: 'Глагол без to; существительное an approach to с to.' },
  { form: 'advocate', wrong: 'advocate for policy reform', correct: 'advocate policy reform', zh: '正式学术英语中直接接宾语更简洁凝练。', ru: 'В формальном стиле CET-6 употребляется напрямую без for.' },
  { form: 'affect / influence', wrong: 'affect on memory', correct: 'affect memory / have an effect on', zh: '动词直接接对象，避免与名词搭配混淆。', ru: 'Глаголы affect / influence не требуют on.' },
];

export const FIXED_PREP_GUARDRAILS: GuardrailItem[] = [
  { form: 'attribute A to B', wrong: 'attribute success for luck', correct: 'attribute success to discipline', zh: '将 A 归因于 B（六级必考）。', ru: 'Приписывать A причине B.' },
  { form: 'stem from', wrong: 'stem of / stem by', correct: 'stem from structural causes', zh: '源于（主动语态）。', ru: 'Проистекать из (только в активе).' },
  { form: 'cater to', wrong: 'cater for / cater with', correct: 'cater to aging consumers', zh: '迎合/满足特定群体需求。', ru: 'Удовлетворять спрос аудитории.' },
  { form: 'resort to', wrong: 'resort on / resort in', correct: 'resort to cognitive shortcuts', zh: '不得已诉诸于。', ru: 'Прибегать к (крайней мере).' },
  { form: 'refrain from', wrong: 'refrain to / refrain of', correct: 'refrain from hasty generalizations', zh: '克制/避免做某事（+ V-ing）。', ru: 'Воздерживаться от (+ V-ing).' },
  { form: 'grapple with', wrong: 'grapple against', correct: 'grapple with demographic shifts', zh: '努力攻克棘手难题。', ru: 'Бороться со сложной дилеммой.' },
  { form: 'conform to', wrong: 'conform with norms', correct: 'conform to ethical standards', zh: '遵守规范/从众。', ru: 'Соответствовать стандартам/нормам.' },
  { form: 'deprive A of B', wrong: 'deprive A from B', correct: 'deprive learners of agency', zh: '剥夺 A 的 B。', ru: 'Лишать A ресурса/права B.' },
  { form: 'culminate in', wrong: 'culminate to / with', correct: 'culminate in a treaty', zh: '最终以……告终。', ru: 'Завершаться, достигать кульминации в.' },
];

export const SUBJUNCTIVE_CONCESSION_CARDS = [
  {
    titleZh: '命令/建议虚拟语气（Mandative Subjunctive）',
    titleRu: 'Императивное сослагательное (Mandative Subjunctive)',
    formula: 'insist / propose / recommend / imperative / essential + that + S + (should) V-bare',
    exampleEn: 'It is imperative that every university establish transparent guidelines for AI-assisted research.',
    noteZh: '无论主语是第三人称单数还是过去时，从句动词恒用原形（establish，不加 -s）。',
    noteRu: 'После imperative/propose/insist глагол придаточного всегда стоит в голой форме без -s (establish).',
  },
  {
    titleZh: 'C1 倒装让步（Adj/Noun + as/though + S + V）',
    titleRu: 'Уступительная инверсия C1 (Adj + as + S + V)',
    formula: 'Flawed as the model was, it yielded crucial empirical insights.',
    exampleEn: 'Compelling though generative tools may appear, they cannot substitute for human metacognition.',
    noteZh: '把表语形容词提前至句首，构成六级作文与翻译的标志性高分让步句。',
    noteRu: 'Вынос прилагательного в начало предложения — эталонный маркер стиля C1/C2.',
  },
  {
    titleZh: '高频高阶让步连接词（albeit / notwithstanding / much as）',
    titleRu: 'Продвинутые союзы уступки (albeit / notwithstanding / much as)',
    formula: 'albeit + adj/phrase | notwithstanding + N | Much as + S + V',
    exampleEn: 'Much as digital platforms expand reach, they risk fragmenting deep attention, albeit unintentionally.',
    noteZh: 'albeit 后不接完整主谓从句；Much as 置于句首表示“尽管非常……”。',
    noteRu: 'После albeit ставится фраза без глагола; Much as в начале фразы заменяет громоздкое Although very much.',
  },
];

export const SURGERY_CASES: SurgeryCase[] = [
  {
    id: 'surg-1',
    brokenEn: 'Many people think that governments must emphasize on green transition, because severe climate risks were occurred despite of early warnings.',
    fixedEn: 'It is widely contended that governments must emphasize the green transition, because severe climate risks occurred despite early warnings.',
    traps: ['Many people think → It is widely contended', 'emphasize on → emphasize', 'were occurred → occurred', 'despite of → despite'],
    hintZh: '包含 4 处病灶：套话低语域、零介词动词、不及物误被动、despite 冗余介词。',
    hintRu: '4 ошибки: разговорный зачин, лишний предлог после emphasize, пассив у occur и despite of.',
  },
  {
    id: 'surg-2',
    brokenEn: 'According to my opinion, there have many students who lack of metacognition and depend from AI tools when they will write essays.',
    fixedEn: 'In my view, there are many students who lack metacognition and depend on AI tools when they write essays.',
    traps: ['According to my opinion → In my view', 'there have → there are', 'lack of (v.) → lack', 'depend from → depend on', 'when ... will → Present Simple'],
    hintZh: '包含 5 处中俄母语负迁移：according to my opinion、there have、lack of、depend from 与时间从句误用 will。',
    hintRu: '5 ошибок интерференции: according to my opinion, there have, lack of, depend from и will в придаточном времени.',
  },
  {
    id: 'surg-3',
    brokenEn: 'It is imperative that the committee discusses about how social isolation is consisted of multiple confounding variables.',
    fixedEn: 'It is imperative that the committee discuss how social isolation consists of multiple confounding variables.',
    traps: ['imperative that ... discusses → discuss (subjunctive)', 'discuss about → discuss', 'is consisted of → consists of'],
    hintZh: '综合考查虚拟语气动词原形、零介词 discuss 与不及物短语 consist of 禁被动。',
    hintRu: 'Сослагательное наклонение (discuss без -s), беспредложный discuss и запрет пассива для consist of.',
  },
];

export const REGISTER_CASES: RegisterCase[] = [
  {
    id: 'reg-1',
    b1Prompt: 'More and more young people very like using AI, and this is very important because it may solve some problems but also make memory worse.',
    modelC1: 'An increasing number of young learners genuinely value generative AI; while pivotal in streamlining routine tasks, excessive reliance risks eroding deep memory consolidation.',
    modelC2: 'As generative AI proliferates among university cohorts, its utility in mitigating routine friction must be weighed against habitual cognitive offloading that compromises long-term retention.',
    guideZh: '替换 more and more / very like / very important / solve problems / make worse，并加入让步框架。',
    guideRu: 'Замените more and more, very like, very important и make worse на академические коллокации C1/C2.',
  },
  {
    id: 'reg-2',
    b1Prompt: 'Older people feel lonely in big cities, so the government should spend more money to help them feel better.',
    modelC1: 'Urban solitude among aging cohorts calls for targeted public investment in community-based eldercare and intergenerational spaces.',
    modelC2: 'To mitigate chronic urban solitude amid rapid demographic aging, policymakers must prioritize fiscal allocation toward accessible community infrastructure and social integration.',
    guideZh: '运用无灵主语、名词化结构（urban solitude / demographic aging）与政策谓语（mitigate / prioritize）。',
    guideRu: 'Используйте номинализацию (urban solitude, demographic aging) и предикаты политики (mitigate, prioritize).',
  },
];

export const PARAPHRASE_CASES: ParaphraseCase[] = [
  {
    id: 'para-1',
    audioOrPassageEn: 'Paradoxically, while smartphones promise effortless connection, longitudinal logs show a marked erosion in face-to-face intimacy.',
    correctParaphraseEn: 'Digital connectivity has coincided with a decline in direct personal closeness.',
    distractors: [
      'Smartphones have completely eliminated all forms of human communication.',
      'Longitudinal researchers unanimously recommend banning mobile devices.',
      'Face-to-face intimacy is solely determined by household income.',
    ],
    signalZh: 'NEEA 经典同义替换：marked erosion ↔ decline；face-to-face intimacy ↔ direct personal closeness；剔除 completely / unanimously / solely 等绝对词。',
    signalRu: 'Классическая замена NEEA: marked erosion ↔ decline; исключайте крайние маркеры completely / unanimously / solely.',
  },
  {
    id: 'para-2',
    audioOrPassageEn: 'Rather than replacing curators, immersive holograms have prompted younger visitors to engage more deeply with intangible heritage.',
    correctParaphraseEn: 'Interactive digital displays have stimulated youth interest in traditional culture.',
    distractors: [
      'Museum curators are rapidly losing their jobs to holographic systems.',
      'Younger visitors show indifference toward traditional craftsmanship.',
      'Holograms are prohibitively expensive for regional museums.',
    ],
    signalZh: '捕捉 Rather than 否定前置与 prompted ... to engage deeply ↔ stimulated interest。',
    signalRu: 'Отследите отрицание Rather than и парафраз prompted to engage ↔ stimulated interest.',
  },
];

export const SYNTAX_XRAY_CASES: SyntaxXrayCase[] = [
  {
    id: 'xray-1',
    titleZh: 'CET-6 精读长难句 · 认知卸载与分词链',
    titleRu: 'Сложная фраза CET-6 · Когнитивная разгрузка и причастный оборот',
    sourceTag: 'Psychology & AI Reading',
    segments: [
      {
        text: 'Compelling though generative algorithms may appear,',
        role: 'inversion',
        noteZh: '倒装让步状语从句（形容词前置）',
        noteRu: 'Уступительная инверсия (прилагательное вынесено вперёд)',
      },
      {
        text: 'longitudinal studies demonstrate',
        role: 'main',
        noteZh: '主句主语 + 核心谓语',
        noteRu: 'Главное предложение: подлежащее + сказуемое',
      },
      {
        text: 'that habitual cognitive offloading,',
        role: 'main',
        noteZh: '宾语从句核心主语',
        noteRu: 'Подлежащее придаточного дополнительного',
      },
      {
        text: 'accelerated by effortless instant answers,',
        role: 'participial',
        noteZh: '过去分词后置定语（表被动成因）',
        noteRu: 'Причастный оборот (пассивная причина)',
      },
      {
        text: 'gradually erodes the metacognitive stamina',
        role: 'main',
        noteZh: '宾语从句核心谓语 + 宾语',
        noteRu: 'Сказуемое и дополнение придаточного',
      },
      {
        text: 'which underpins independent scientific inquiry',
        role: 'relative',
        noteZh: '定语从句修饰 metacognitive stamina',
        noteRu: 'Определительное придаточное к stamina',
      },
      {
        text: 'across complex interdisciplinary domains.',
        role: 'prepositional',
        noteZh: '介词链状语（界定适用域）',
        noteRu: 'Предложная группа области действия',
      },
    ],
    fullZh: '尽管生成式算法看似极具吸引力，但纵向研究表明，在毫不费力的即时答案加速推动下，习惯性认知卸载正逐步侵蚀支撑复杂跨学科独立科学探索的元认知耐力。',
    fullRu: 'Какими бы убедительными ни казались генеративные алгоритмы, лонгитюдные исследования доказывают: привычная когнитивная разгрузка, ускоряемая мгновенными ответами, постепенно подтачивает метакогнитивную выносливость, лежащую в основе независимого научного поиска.',
  },
  {
    id: 'xray-2',
    titleZh: 'CET-6 政策翻译长句 · 过去分词 + 非限定定语',
    titleRu: 'Аналитическая фраза CET-6 · Причастная цепочка и политика',
    sourceTag: 'Green Economy & Policy',
    segments: [
      {
        text: 'Driven by ambitious carbon-neutrality commitments,',
        role: 'participial',
        noteZh: '过去分词短语作原因状语',
        noteRu: 'Причастный оборот причины',
      },
      {
        text: 'regional manufacturers have retrofitted industrial corridors,',
        role: 'main',
        noteZh: '主句（现在完成时表延续成果）',
        noteRu: 'Главное предложение (Present Perfect)',
      },
      {
        text: 'thereby fortifying supply-chain resilience',
        role: 'participial',
        noteZh: '现在分词作自然结果状语（thereby + V-ing）',
        noteRu: 'Причастный оборот следствия (thereby + V-ing)',
      },
      {
        text: 'in sectors that once relied heavily',
        role: 'relative',
        noteZh: '限制性定语从句对比过往状态',
        noteRu: 'Определительное придаточное контраста с прошлым',
      },
      {
        text: 'on carbon-intensive imported inputs.',
        role: 'prepositional',
        noteZh: '固定介词链（rely on + 复合名词）',
        noteRu: 'Предложное дополнение (rely on)',
      },
    ],
    fullZh: '在宏大碳中和承诺的驱动下，区域制造业已对工业走廊实施绿色改造，从而在曾经高度依赖高碳进口投入品的领域加固了供应链韧性。',
    fullRu: 'Руководствуясь амбициозными целями углеродной нейтральности, региональные производители модернизировали промышленные коридоры, тем самым укрепив устойчивость цепочек поставок в отраслях, ранее зависевших от углеродоёмкого импорта.',
  },
];
