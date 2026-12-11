export type PrecisionExerciseMode = 'synonym' | 'collocation' | 'surgery';

export interface PrecisionExerciseItem {
  id: string;
  mode: PrecisionExerciseMode;
  topicTag: string;
  cefr: 'B2' | 'C1' | 'C2';
  promptEn: string;
  fullSentenceEn: string; // spoken by Gemini Studio Voice once answered or on listen
  options: [string, string, string, string];
  answerIndex: number;
  clueZh: string;
  clueRu: string;
  explanationZh: string;
  explanationRu: string;
}

export const PRECISION_EXERCISES: PrecisionExerciseItem[] = [
  // =========================================================================
  // MODE A: SYNONYM NUANCE DUEL (10 curated C1-C2 items)
  // =========================================================================
  {
    id: 'px-syn-01',
    mode: 'synonym',
    topicTag: 'Urban Policy & CET-6',
    cefr: 'C1',
    promptEn:
      'Constructing sunken pocket wetlands can substantially ______ flash-flood damage without relying solely on concrete tunnels.',
    fullSentenceEn:
      'Constructing sunken pocket wetlands can substantially mitigate flash-flood damage without relying solely on concrete tunnels.',
    options: ['mitigate', 'exacerbate', 'instigate', 'fabricate'],
    answerIndex: 0,
    clueZh: '语义方向：减轻/缓和灾害损失（中性偏正面学术动词）',
    clueRu: 'Смысл: смягчить ущерб от наводнений (академический глагол C1).',
    explanationZh:
      'mitigate（减轻、缓和风险/损失）与 damage 构成六级高频精准搭配；exacerbate 意为“加剧恶化”，方向相反；instigate 为“煽动”；fabricate 为“捏造”。',
    explanationRu:
      '«mitigate damage» — классическая коллокация уровня C1 («смягчить ущерб»). «exacerbate» имеет противоположный смысл («усугубить»).',
  },
  {
    id: 'px-syn-02',
    mode: 'synonym',
    topicTag: 'Research Methodology',
    cefr: 'C1',
    promptEn:
      'Independent longitudinal brain scans ______ the students’ self-reported improvement in sustained attention.',
    fullSentenceEn:
      'Independent longitudinal brain scans corroborated the students’ self-reported improvement in sustained attention.',
    options: ['confounded', 'corroborated', 'circumvented', 'repudiated'],
    answerIndex: 1,
    clueZh: '语境逻辑：独立客观数据“佐证/印证”了受试者的自述报告',
    clueRu: 'Контекст: независимые данные МРТ «подтвердили» самоотчёты студентов.',
    explanationZh:
      'corroborate 专指“用独立证据印证已有结论”；confound 表示“混淆变量干扰”；circumvent 是“规避绕开”；repudiate 是“断然否认”。',
    explanationRu:
      '«corroborate» означает подтверждать независимыми доказательствами; «confound» — искажать/смешивать переменные.',
  },
  {
    id: 'px-syn-03',
    mode: 'synonym',
    topicTag: 'Behavioral Economics',
    cefr: 'C1',
    promptEn:
      'A striking ______ emerged between shoppers’ stated enthusiasm for green products and their actual checkout decisions.',
    fullSentenceEn:
      'A striking discrepancy emerged between shoppers’ stated enthusiasm for green products and their actual checkout decisions.',
    options: ['consensus', 'discrepancy', 'redundancy', 'complacency'],
    answerIndex: 1,
    clueZh: '核心对照：口头宣称（stated）vs 实际行为（actual）之间的“落差/不一致”',
    clueRu: 'Контраст между заявленным намерением и реальным поведением на кассе.',
    explanationZh:
      'discrepancy 精准表达“两组本应一致的数据或言行之间的差异落差”；consensus（共识）语义相反；redundancy（冗余）；complacency（自满）。',
    explanationRu:
      '«discrepancy» точно передаёт расхождение между словами и фактами; «consensus» («согласие») противоречит смыслу.',
  },
  {
    id: 'px-syn-04',
    mode: 'synonym',
    topicTag: 'Psychology & Sleep',
    cefr: 'C1',
    promptEn:
      'Repeated midnight notifications leave sleep-deprived students markedly more ______ to impulsive reasoning errors.',
    fullSentenceEn:
      'Repeated midnight notifications leave sleep-deprived students markedly more susceptible to impulsive reasoning errors.',
    options: ['immune', 'indifferent', 'susceptible', 'averse'],
    answerIndex: 2,
    clueZh: '固定搭配：be ______ to errors（更容易受到负面影响/易犯错）',
    clueRu: 'Устойчивое управление: более «уязвимы / склонны» к импульсивным ошибкам.',
    explanationZh:
      'susceptible to（易受……影响、易犯……）是心理学与六级高频搭配；immune to（免疫于）语义相反；averse to（反感于）。',
    explanationRu:
      '«susceptible to» означает «подверженный / уязвимый к»; «immune to» («невосприимчивый») имеет обратный смысл.',
  },
  {
    id: 'px-syn-05',
    mode: 'synonym',
    topicTag: 'AI & Society',
    cefr: 'C2',
    promptEn:
      'Algorithmic echo chambers can quietly ______ social polarization by filtering out moderate counter-evidence.',
    fullSentenceEn:
      'Algorithmic echo chambers can quietly exacerbate social polarization by filtering out moderate counter-evidence.',
    options: ['alleviate', 'exacerbate', 'reconcile', 'substantiate'],
    answerIndex: 1,
    clueZh: '语义极性：使本已存在的问题（社会极化）进一步“恶化加剧”',
    clueRu: 'Полярность: сделать уже существующую проблему (поляризацию) ещё острее.',
    explanationZh:
      'exacerbate 专用于使负面问题或矛盾进一步恶化；alleviate（缓解）方向相反；reconcile（调和）；substantiate（证实）。',
    explanationRu:
      '«exacerbate» употребляется именно для усугубления негативных явлений; «alleviate» («облегчать») — антоним.',
  },
  {
    id: 'px-syn-06',
    mode: 'synonym',
    topicTag: 'Philosophy of Science',
    cefr: 'C2',
    promptEn:
      'Extraordinary claims about brain-training apps remain ______ until replicated across large, preregistered multi-lab trials.',
    fullSentenceEn:
      'Extraordinary claims about brain-training apps remain tentative until replicated across large, preregistered multi-lab trials.',
    options: ['tentative', 'irrefutable', 'ubiquitous', 'monolithic'],
    answerIndex: 0,
    clueZh: '学术谨慎语域：在未获多实验室复现前，结论仍属于“暂定的、试探性的”',
    clueRu: 'Научная осторожность: выводы остаются «предварительными» до воспроизведения.',
    explanationZh:
      'tentative（暂定的、待进一步验证的）是科学论文和六级阅读作者态度的核心高频词；irrefutable（无可辩驳的）过于绝对。',
    explanationRu:
      '«tentative» («предварительный, требующий проверки») — ключевое слово академического хеджирования.',
  },
  {
    id: 'px-syn-07',
    mode: 'synonym',
    topicTag: 'Public Policy & Digital Equity',
    cefr: 'C1',
    promptEn:
      'Because QR-code payments have become virtually ______ in urban life, ignoring senior usability excludes millions of citizens.',
    fullSentenceEn:
      'Because QR-code payments have become virtually ubiquitous in urban life, ignoring senior usability excludes millions of citizens.',
    options: ['obsolete', 'sporadic', 'ubiquitous', 'ambiguous'],
    answerIndex: 2,
    clueZh: '语境含义：在城市生活中几乎“无处不在、随处可见”',
    clueRu: 'Значение: стали практически «повсеместными» в городской жизни.',
    explanationZh:
      'ubiquitous（无处不在的）高频出现于六级科技与社会议论文；obsolete（过时淘汰的）；sporadic（零星偶发的）；ambiguous（模棱两可的）。',
    explanationRu:
      '«ubiquitous» («повсеместный») — частотное слово C1 в темах о технологиях; «sporadic» («спорадический») противоположно по смыслу.',
  },
  {
    id: 'px-syn-08',
    mode: 'synonym',
    topicTag: 'Cognitive Psychology',
    cefr: 'C2',
    promptEn:
      'Clear front-of-pack nutrition icons make hidden sugar content immediately ______ to hurried grocery shoppers.',
    fullSentenceEn:
      'Clear front-of-pack nutrition icons make hidden sugar content immediately salient to hurried grocery shoppers.',
    options: ['salient', 'latent', 'trivial', 'dormant'],
    answerIndex: 0,
    clueZh: '心理学高频词：使原本隐藏的信息瞬间变得“显眼、凸显、引人注意”',
    clueRu: 'Психологический термин: сделать скрытую информацию «ярко заметной / выпуклой».',
    explanationZh:
      'salient（显著的、凸显于知觉前台的）是认知心理学和行为经济学高频核心词；latent（潜在隐蔽的）和 dormant（休眠的）恰好相反。',
    explanationRu:
      '«salient» («выступающий на передний план восприятия») — антоним «latent» («скрытый»).',
  },

  // =========================================================================
  // MODE B: HIGH-FREQUENCY COLLOCATION CLOZE SPRINT (8 curated items)
  // =========================================================================
  {
    id: 'px-col-01',
    mode: 'collocation',
    topicTag: 'Digital Inclusion (CET-6 Translation)',
    cefr: 'C1',
    promptEn:
      'Age-inclusive smart kiosks help older residents ______ the digital divide with dignity.',
    fullSentenceEn:
      'Age-inclusive smart kiosks help older residents bridge the digital divide with dignity.',
    options: ['cross', 'bridge', 'jump', 'repair'],
    answerIndex: 1,
    clueZh: '六级翻译经典固定搭配：“跨越/弥合数字鸿沟”',
    clueRu: 'Устойчивая идиома CET-6: «преодолеть цифровой разрыв».',
    explanationZh:
      '英文地道表达为 bridge the digital divide（弥合数字鸿沟）；中式直译 cross / jump the divide 属于典型扣分项。',
    explanationRu:
      'Единственно идиоматичный глагол для «digital divide» в академическом английском — «bridge».',
  },
  {
    id: 'px-col-02',
    mode: 'collocation',
    topicTag: 'Zero-Preposition Redline',
    cefr: 'B2',
    promptEn:
      'Universities must proactively ______ the underlying causes of student burnout rather than offering superficial tips.',
    fullSentenceEn:
      'Universities must proactively address the underlying causes of student burnout rather than offering superficial tips.',
    options: ['address', 'address to', 'discuss about', 'emphasize on'],
    answerIndex: 0,
    clueZh: '零介词动词红线：及物动词直接接宾语，严禁多余介词！',
    clueRu: 'Красная линия: переходный глагол без лишнего предлога!',
    explanationZh:
      'address / discuss / emphasize 作动词时均为严格及物动词，绝不加 to / about / on。正确表达为 address the underlying causes。',
    explanationRu:
      'Глаголы address, discuss и emphasize являются строго переходными и не требуют предлогов to / about / on.',
  },
  {
    id: 'px-col-03',
    mode: 'collocation',
    topicTag: 'Academic Evidence',
    cefr: 'C1',
    promptEn:
      'Before adoption, every educational intervention should ______ rigorous empirical scrutiny.',
    fullSentenceEn:
      'Before adoption, every educational intervention should withstand rigorous empirical scrutiny.',
    options: ['withstand', 'suffer', 'obey', 'listen'],
    answerIndex: 0,
    clueZh: '学术高分搭配：“经受住严格的实证检验”',
    clueRu: 'Академическая коллокация: «выдержать строгую эмпирическую проверку».',
    explanationZh:
      'withstand scrutiny（经受住严格审视/检验）是六级阅读与 Band-14 议论文最常考的高级动宾搭配之一。',
    explanationRu:
      '«withstand scrutiny» («выдержать пристальную проверку») — эталонная академическая коллокация C1.',
  },
  {
    id: 'px-col-04',
    mode: 'collocation',
    topicTag: 'Causal Attribution',
    cefr: 'C1',
    promptEn:
      'Researchers primarily ______ the surge in online lifelong learning to flexible scheduling and career shifts.',
    fullSentenceEn:
      'Researchers primarily attribute the surge in online lifelong learning to flexible scheduling and career shifts.',
    options: ['contribute', 'attribute', 'distribute', 'substitute'],
    answerIndex: 1,
    clueZh: '六级形近词必考：______ A to B（把结果 A 归因于原因 B）',
    clueRu: 'Классическая пара CET-6: «относить следствие A на счёт причины B».',
    explanationZh:
      'attribute [结果] to [原因] 表示“归因于”；contribute to 后直接接结果（“促成……”），二者因果方向正好相反，是六级高频易混点！',
    explanationRu:
      '«attribute [следствие] to [причина]» — объяснять причиной; «contribute to» работает в обратном направлении («способствовать»).',
  },
  {
    id: 'px-col-05',
    mode: 'collocation',
    topicTag: 'CET-6 Band-14 Conclusion',
    cefr: 'C1',
    promptEn:
      'Curbing urban carbon emissions demands a ______ effort from municipal planners, enterprises, and citizens alike.',
    fullSentenceEn:
      'Curbing urban carbon emissions demands a concerted effort from municipal planners, enterprises, and citizens alike.',
    options: ['concerted', 'crowded', 'gathered', 'packed'],
    answerIndex: 0,
    clueZh: '六级作文结尾段金句搭配：“多方协同一致的共同努力”',
    clueRu: 'Золотая коллокация для заключения эссе: «скоординированные совместные усилия».',
    explanationZh:
      'a concerted effort（齐心协力的协同行动）比基础词 joint / together 更具公共政策与学术论证的分量。',
    explanationRu:
      '«a concerted effort» звучит существенно точнее и академичнее базового «working together».',
  },
  {
    id: 'px-col-06',
    mode: 'collocation',
    topicTag: 'Risk & Economics',
    cefr: 'C1',
    promptEn:
      'Circular supply chains allow manufacturers to ______ their exposure to volatile commodity markets.',
    fullSentenceEn:
      'Circular supply chains allow manufacturers to curb their exposure to volatile commodity markets.',
    options: ['curb', 'shrink up', 'drop down', 'destroy'],
    answerIndex: 0,
    clueZh: '经管高频动宾搭配：有效控制/降低对风险的敞口',
    clueRu: 'Экономическая коллокация: «сдерживать / ограничивать подверженность риску».',
    explanationZh:
      'curb exposure to / mitigate exposure to 是经管英语核心搭配；destroy 语义过于极端，不符合学术克制风格。',
    explanationRu:
      '«curb exposure to» — точный финансово-экономический оборот; «destroy» нарушает академический регистр.',
  },
  {
    id: 'px-col-07',
    mode: 'collocation',
    topicTag: 'Social Psychology',
    cefr: 'C1',
    promptEn:
      'Far from being ______ to polite small talk, commuters reported noticeably brighter moods after greeting neighbors.',
    fullSentenceEn:
      'Far from being averse to polite small talk, commuters reported noticeably brighter moods after greeting neighbors.',
    options: ['averse', 'adverse', 'reverse', 'diverse'],
    answerIndex: 0,
    clueZh: '六级形近词陷阱：be ______ to（反感、不情愿做某事）vs 不利的',
    clueRu: 'Ловушка паронимов: «испытывать неприязнь к» (о людях) vs «неблагоприятный».',
    explanationZh:
      'be averse to 用于人（“反感/不愿”）；adverse 用于事物（如 adverse weather / adverse effects，“不利的”），六级完形极高频考点！',
    explanationRu:
      '«averse to» относится к людям («неохотно/неприязненно»), тогда как «adverse» описывает условия или последствия («неблагоприятный»).',
  },
  {
    id: 'px-col-08',
    mode: 'collocation',
    topicTag: 'Cognitive Habits',
    cefr: 'C1',
    promptEn:
      'Consistent daily reading quietly ______ small lexical gains into lasting fluency over an academic year.',
    fullSentenceEn:
      'Consistent daily reading quietly compounds small lexical gains into lasting fluency over an academic year.',
    options: ['compounds', 'piles up', 'stuffs', 'heaps'],
    answerIndex: 0,
    clueZh: '名言哲理写作高分动词：像复利一样将微小进步“滚雪球式累积为”持久飞跃',
    clueRu: 'Выразительный глагол C1: «приумножает по принципу сложного процента».',
    explanationZh:
      'compound A into B（将微小增量复利式累积成质变）极具画面感与学术质感，是六级名言哲理作文的高分利器。',
    explanationRu:
      'Глагол «compounds A into B» идеально передаёт эффект накопления ежедневных усилий в эссе по цитате.',
  },

  // =========================================================================
  // MODE C: BAND-14 SENTENCE SURGERY & REGISTER UPGRADE (6 curated items)
  // =========================================================================
  {
    id: 'px-srg-01',
    mode: 'surgery',
    topicTag: 'Chinglish Comma-Splice Fix',
    cefr: 'C1',
    promptEn:
      'Upgrade this weak B1 draft to Band-14 CET-6: "There are more and more students use phones in class, it is very bad for their study."',
    fullSentenceEn:
      'An increasing number of students check smartphones during lectures, which severely fragments their sustained attention.',
    options: [
      'There are more and more students using phones in class, it harms their study very much.',
      'An increasing number of students check smartphones during lectures, which severely fragments their sustained attention.',
      'More and more students are used phones in class and it is very bad to study.',
      'Because many students use phones in class, so their learning becomes bad.',
    ],
    answerIndex: 1,
    clueZh: '诊断要点：消除 There are + 动词双谓语、消除逗号拼接（comma splice）、避免 Because...so 连用',
    clueRu: 'Исправьте двойное сказуемое, склейку предложений через запятую и «Because... so».',
    explanationZh:
      'B 项彻底消除双谓语和逗号拼接，用非限制性定语从句 which severely fragments their sustained attention 精准升级表达，达到六级 14 分档。',
    explanationRu:
      'Вариант B устраняет грамматические ошибки и использует точный академический оборот с «which severely fragments».',
  },
  {
    id: 'px-srg-02',
    mode: 'surgery',
    topicTag: 'Inversion & Emphasis',
    cefr: 'C2',
    promptEn:
      'Select the strongest Band-14 concluding sentence using negative-adverbial inversion:',
    fullSentenceEn:
      'Only through concerted institutional reform and personal discipline can campuses cultivate genuine digital well-being.',
    options: [
      'Only through concerted institutional reform and personal discipline campuses can cultivate genuine digital well-being.',
      'Only through concerted institutional reform and personal discipline can campuses cultivate genuine digital well-being.',
      'Only through concerted institutional reform and personal discipline do can campuses cultivate digital well-being.',
      'Only concerted institutional reform and personal discipline can cultivate campuses digital well-being.',
    ],
    answerIndex: 1,
    clueZh: '语法铁律：Only + 介词短语置于句首修饰状语时，主句必须发生部分倒装（情态动词 can 提前至主语前）',
    clueRu: 'Правило инверсии: при вынесении «Only + обстоятельство» в начало модальный глагол «can» ставится перед подлежащим.',
    explanationZh:
      'Only + 状语置句首触发主句部分倒装：can campuses cultivate...；A 项漏倒装，C 项助动词重复，是六级作文最易拿分也最易写错的亮眼句型。',
    explanationRu:
      'Конструкция «Only through ... can campuses cultivate» демонстрирует безупречную частичную инверсию уровня Band-14.',
  },
  {
    id: 'px-srg-03',
    mode: 'surgery',
    topicTag: 'Intransitive Passive Trap',
    cefr: 'C1',
    promptEn:
      'Fix the L1 passive-voice trap: "Great changes have been occurred in rural transportation since high-speed rail was built."',
    fullSentenceEn:
      'Profound transformations have occurred in regional connectivity since the high-speed rail network was expanded.',
    options: [
      'Great changes have been happened in regional connectivity since high-speed rail was expanded.',
      'Profound transformations have occurred in regional connectivity since the high-speed rail network was expanded.',
      'Profound transformations were occurred in regional connectivity since high-speed rail expanded.',
      'It has been occurred profound transformations in regional connectivity.',
    ],
    answerIndex: 1,
    clueZh: '高频红线：occur / happen / emerge / arise 均为不及物动词，绝对禁止被动语态！',
    clueRu: 'Красная линия: глаголы occur / happen / emerge непереходные и никогда не ставятся в пассив!',
    explanationZh:
      'occur 为不及物动词，严禁 have been occurred / were occurred；B 项同时将 great changes 升级为 profound transformations，一举双得。',
    explanationRu:
      'Глагол «occur» не образует пассив; вариант B исправляет залог и поднимает лексику до C1 («profound transformations»).',
  },
  {
    id: 'px-srg-04',
    mode: 'surgery',
    topicTag: 'Participle Subordination (Translation)',
    cefr: 'C1',
    promptEn:
      'Choose the most idiomatic C-E translation for: "面对激烈的学业竞争，许多高校开始重视同伴心理互助。"',
    fullSentenceEn:
      'Confronted with intense academic competition, many universities are placing greater priority on peer mental-health support.',
    options: [
      'Confronting with intense academic competition, many universities begin to pay attention to peer help.',
      'Confronted with intense academic competition, many universities are placing greater priority on peer mental-health support.',
      'Facing with intense academic competition, there are many universities value peer mental help.',
      'Because facing intense academic competition, so universities attach importance to peer support.',
    ],
    answerIndex: 1,
    clueZh: '分词逻辑主语：be confronted with（面对）省略 be 作状语用 Confronted with；facing 直接接宾语不加 with',
    clueRu: 'Причастный оборот: «Confronted with...» (без лишнего with после facing и без Because... so).',
    explanationZh:
      'be confronted with 简化为过去分词状语 Confronted with...；A 项主动被动误用，C 项 facing 多余 with 且双谓语，D 项 Because...so 致命错误。',
    explanationRu:
      'Вариант B грамматически безупречен: «Confronted with...» + точная академическая коллокация «placing greater priority on».',
  },
  {
    id: 'px-srg-05',
    mode: 'surgery',
    topicTag: 'Concessive Thesis Opening',
    cefr: 'C1',
    promptEn:
      'Upgrade this flat B1 thesis: "AI tools are fast and convenient, but reading original books is still very important."',
    fullSentenceEn:
      'While AI tools undeniably streamline information retrieval, engaging directly with primary texts remains indispensable for critical reasoning.',
    options: [
      'Although AI tools are very fast, but reading original books is still very important for us.',
      'While AI tools undeniably streamline information retrieval, engaging directly with primary texts remains indispensable for critical reasoning.',
      'AI tools are fast and convenient, however reading original books is indispensable.',
      'Despite AI tools streamline information retrieval, primary texts remain very important.',
    ],
    answerIndex: 1,
    clueZh: '高分立论句：While 让步从句 + 精准动词 streamline + 形容词 indispensable；避开 Although...but 与 Despite + 句子错误',
    clueRu: 'Уступительное «While...» вместо ошибочных «Although... but» и «Despite + предложение».',
    explanationZh:
      'A 项犯了 Although...but 连用错误；C 项 however 无法用逗号直接连接两主句；D 项 despite 后不能直接接从句；B 项为标准 Band-14 示范。',
    explanationRu:
      'Вариант B избегает всех типовых синтаксических ошибок (Although...but, comma splice с however, Despite + clause).',
  },
  {
    id: 'px-srg-06',
    mode: 'surgery',
    topicTag: 'Subjunctive Mood Trigger',
    cefr: 'C2',
    promptEn:
      'Select the grammatically rigorous C2 sentence triggered by "It is imperative that...":',
    fullSentenceEn:
      'It is imperative that every municipal transit app incorporate legible typography and clear audio prompts for older riders.',
    options: [
      'It is imperative that every municipal transit app incorporates legible typography for older riders.',
      'It is imperative that every municipal transit app incorporate legible typography and clear audio prompts for older riders.',
      'It is imperative for every municipal transit app incorporating legible typography.',
      'It is imperative that every municipal transit app will incorporate legible typography.',
    ],
    answerIndex: 1,
    clueZh: '学术虚拟语气：It is imperative / essential / vital that + 主语 + (should) 动词原形！',
    clueRu: 'Сослагательное наклонение (Mandative Subjunctive): после «It is imperative that» используется инфинитив без -s.',
    explanationZh:
      'imperative that 引导的主语从句采用虚拟语气，谓语用 (should) + 动词原形 incorporate（单数主语 app 后绝不加 -s），是 C2 学术写作的标志性语法亮点。',
    explanationRu:
      'После «It is imperative that» требуется форма сослагательного наклонения «incorporate» без окончания -s.',
  },
];

export interface PrecisionArenaScore {
  correct: number;
  answered: number;
  total: number;
  accuracy: number;
  bestStreak: number;
  bandHint: string;
}

/**
 * Pure grading utility for the Advanced Precision Arena (unit-tested via node:test).
 */
export function gradePrecisionArenaSession(
  items: PrecisionExerciseItem[],
  choices: Record<string, number>
): PrecisionArenaScore {
  let correct = 0;
  let answered = 0;
  let streak = 0;
  let bestStreak = 0;

  for (const item of items) {
    const chosen = choices[item.id];
    if (chosen === undefined) {
      streak = 0;
      continue;
    }
    answered += 1;
    if (chosen === item.answerIndex) {
      correct += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
    } else {
      streak = 0;
    }
  }

  const accuracy = answered > 0 ? correct / answered : 0;
  const bandHint =
    accuracy >= 0.85
      ? 'Band 14 · C1–C2 Precision'
      : accuracy >= 0.65
        ? 'Band 11 · Solid CET-6'
        : 'Building Core Accuracy';

  return {
    correct,
    answered,
    total: items.length,
    accuracy,
    bestStreak,
    bandHint,
  };
}
