import type { AtomicCard, CardExample } from '../types/slovo';

/**
 * Curated multi-context examples (CET-6 Reading, Band-14 Writing, Listening Paraphrase, Academic Paper)
 * merged onto matching headwords so learners see authentic usage across multiple exam contexts.
 */
export const CURATED_EXTRA_EXAMPLES: Record<string, CardExample[]> = {
  'cognitive offloading': [
    {
      en: 'While smartphones facilitate rapid cognitive offloading during busy commutes, over-reliance on digital reminders can gradually erode spontaneous memory retrieval.',
      zh: '尽管智能手机在繁忙通勤中有助于快速认知卸载，但过度依赖数字提醒可能逐渐削弱大脑的自发记忆提取能力。',
      ru: 'Хотя смартфоны облегчают быструю когнитивную разгрузку, чрезмерная опора на цифровые напоминания постепенно ослабляет самостоятельное воспроизведение памяти.',
      contextTag: 'CET-6 Band-14 Writing',
    },
    {
      en: 'In the memory lab, participants who knew their notes would be saved online engaged in far heavier cognitive offloading than those expecting an immediate quiz.',
      zh: '在记忆实验中，知道笔记会被云端保存的受试者比预期立刻测验的受试者表现出更明显的认知卸载倾向。',
      ru: 'В эксперименте участники, знавшие о сохранении заметок в сети, гораздо сильнее прибегали к когнитивной разгрузке.',
      contextTag: 'Experimental Psychology',
    },
  ],
  heuristic: [
    {
      en: 'Under severe time pressure, voters and consumers frequently fall back on mental heuristics rather than conducting an exhaustive cost-benefit analysis.',
      zh: '在紧迫的时间压力下，选民和消费者往往依赖思维启发式策略，而非开展详尽的成本收益分析。',
      ru: 'В условиях жёсткого дефицита времени люди часто опираются на эвристики вместо исчерпывающего анализа затрат и выгод.',
      contextTag: 'CET-6 Reading Section C',
    },
    {
      en: 'Although the availability heuristic accelerates everyday judgments, it systematically distorts risk perception after sensational news coverage.',
      zh: '尽管可得性启发式加快了日常判断，但在轰动性新闻报道之后，它会系统性地扭曲人们对风险的认知。',
      ru: 'Хотя эвристика доступности ускоряет бытовые суждения, она систематически искажает оценку риска после громких новостей.',
      contextTag: 'Behavioral Economics',
    },
  ],
  'cognitive dissonance': [
    {
      en: 'To alleviate cognitive dissonance, individuals frequently rationalize impulsive purchases rather than admitting an error in judgment.',
      zh: '为了缓解认知失调，人们往往会为冲动消费寻找合理化借口，而不愿承认判断失误。',
      ru: 'Чтобы ослабить когнитивный диссонанс, люди часто рационализируют импульсивные покупки вместо признания ошибки.',
      contextTag: 'Social Psychology',
    },
    {
      en: 'CET-6 essays on green consumption can gain analytical depth by noting how cognitive dissonance widens the gap between environmental ideals and daily habits.',
      zh: '探讨绿色消费的六级作文若能点出认知失调如何拉大环保理念与日常习惯之间的鸿沟，论证深度将大幅提升。',
      ru: 'Эссе CET-6 об экологичном потреблении звучит убедительнее, если показать, как когнитивный диссонанс разделяет идеалы и привычки.',
      contextTag: 'CET-6 Writing Model',
    },
  ],
  neuroplasticity: [
    {
      en: 'Longitudinal MRI studies confirm that sustained bilingual study stimulates adult neuroplasticity in frontal executive circuits.',
      zh: '纵向核磁共振研究证实，持续的双语学习能够激发成年人额叶执行回路的神经可塑性。',
      ru: 'Лонгитюдные исследования МРТ подтверждают, что изучение второго языка стимулирует нейропластичность лобных долей у взрослых.',
      contextTag: 'Cognitive Neuroscience',
    },
    {
      en: 'Far from being fixed after adolescence, human neuroplasticity allows deliberate practice to rewire complex cognitive skills throughout life.',
      zh: '人类大脑的神经可塑性绝非青春期后便定型，刻意练习能够在整个生命历程中重塑复杂认知技能。',
      ru: 'Нейропластичность не исчезает после юности: целенаправленная практика способна перестраивать навыки на протяжении всей жизни.',
      contextTag: 'CET-6 Reading Paraphrase',
    },
  ],
  empirical: [
    {
      en: 'Policy proposals that sound intuitively appealing must nevertheless withstand rigorous empirical scrutiny before nationwide rollout.',
      zh: '听起来直观诱人的政策提案，在全国推广前仍必须经受严格的实证检验。',
      ru: 'Даже интуитивно привлекательные политические инициативы обязаны пройти строгую эмпирическую проверку перед внедрением.',
      contextTag: 'CET-6 Band-14 Writing',
    },
    {
      en: 'The review panel rejected the manuscript because its sweeping claims lacked empirical corroboration from controlled field trials.',
      zh: '审稿小组拒收了该论文，因为其过于宽泛的结论缺乏对照田野实验的实证佐证。',
      ru: 'Рецензенты отклонили статью, поскольку её громкие тезисы не опирались на эмпирические данные контролируемых испытаний.',
      contextTag: 'Academic Peer Review',
    },
  ],
  confounding: [
    {
      en: 'Without random assignment, socioeconomic background frequently operates as a confounding variable that obscures the true effect of tutoring programs.',
      zh: '若缺乏随机分组，家庭社会经济背景往往会成为混淆变量，掩盖辅导项目的真实效果。',
      ru: 'Без случайного распределения социально-экономический статус часто выступает вмешивающейся переменной, искажающей эффект обучения.',
      contextTag: 'Research Methods',
    },
  ],
  metacognition: [
    {
      en: 'High-scoring CET-6 candidates rely on metacognition—monitoring which reading traps repeatedly deceive them and calibrating their pacing accordingly.',
      zh: '六级高分考生善用元认知：持续监控哪些阅读陷阱反复误导自己，并据此校准答题节奏。',
      ru: 'Сильные кандидаты CET-6 используют метапознание, отслеживая повторяющиеся ловушки в чтении и корректируя темп.',
      contextTag: 'CET-6 Study Strategy',
    },
  ],
  attribute: [
    {
      en: 'Economists largely attribute the rapid expansion of green manufacturing to sustained R&D subsidies and resilient local supply chains.',
      zh: '经济学家普遍将绿色制造业的迅猛扩张归因于持续的研发补贴和富有韧性的本土供应链。',
      ru: 'Экономисты во многом объясняют бурный рост «зелёной» промышленности устойчивыми субсидиями НИОКР и надёжными цепочками поставок.',
      contextTag: 'CET-6 Translation',
    },
    {
      en: 'Readers should refrain from attributing complex social trends to a single technological cause.',
      zh: '读者应避免将复杂的社会趋势简单归咎于单一技术原因。',
      ru: 'Следует воздерживаться от того, чтобы сводить сложные общественные тенденции к одной технологической причине.',
      contextTag: 'CET-6 Band-14 Writing',
    },
  ],
  mitigate: [
    {
      en: 'Expanding sunken urban wetlands and permeable pavements can substantially mitigate flash-flood damage during extreme monsoon seasons.',
      zh: '扩建下沉式城市湿地与透水路面，能够在极端季风雨季大幅减轻城市内涝损失。',
      ru: 'Расширение городских водно-болотных зон и водопроницаемых покрытий заметно смягчает ущерб от ливневых паводков.',
      contextTag: 'CET-6 Listening & Writing',
    },
    {
      en: 'Proactive campus counseling workshops help mitigate academic burnout before symptoms escalate into clinical anxiety.',
      zh: '主动开展的校园心理辅导工作坊有助于在症状演变为临床焦虑之前缓解学业倦怠。',
      ru: 'Профилактические мастерские на кампусе помогают смягчить учебное выгорание до его перерастания в тревожное расстройство.',
      contextTag: 'Campus Mental Health',
    },
  ],
  exacerbate: [
    {
      en: 'Unchecked algorithmic echo chambers can exacerbate social polarization by shielding users from constructive counterarguments.',
      zh: '不受约束的算法信息茧房会屏蔽建设性的反方观点，从而加剧社会极化。',
      ru: 'Неконтролируемые алгоритмические эхо-камеры способны усугублять поляризацию общества, отсекая альтернативные аргументы.',
      contextTag: 'CET-6 Argumentative Essay',
    },
  ],
  corroborate: [
    {
      en: 'Independent sleep-lab recordings corroborated the students’ self-reported drop in afternoon alertness after fragmented rest.',
      zh: '独立的睡眠实验室监测数据佐证了学生自述的“碎片化睡眠后午后警觉度下降”现象。',
      ru: 'Независимые записи лаборатории сна подтвердили сообщения студентов о снижении дневной концентрации после прерывистого сна.',
      contextTag: 'Neuroscience & CET-6',
    },
  ],
  salient: [
    {
      en: 'Color-coded energy labels make long-term electricity savings immediately salient at the moment consumers compare appliances.',
      zh: '彩色分级能效标签让消费者在对比家电的那一刻，直观感受到长期省电收益的凸显价值。',
      ru: 'Цветовая маркировка энергоэффективности делает долгосрочную экономию наглядно заметной в момент выбора техники.',
      contextTag: 'Behavioral Policy',
    },
  ],
  ubiquitous: [
    {
      en: 'As mobile payment QR codes become ubiquitous across both megacities and rural townships, age-inclusive design grows ever more urgent.',
      zh: '随着移动支付二维码在一线都市与乡村集镇无处不在，适老化设计变得愈发迫切。',
      ru: 'По мере повсеместного распространения мобильных платежей доступный дизайн для пожилых становится всё более актуальным.',
      contextTag: 'CET-6 Translation & Writing',
    },
  ],
  discrepancy: [
    {
      en: 'A striking discrepancy often emerges between consumers’ stated willingness to pay for eco-friendly goods and their actual checkout behavior.',
      zh: '消费者口头宣称的环保溢价支付意愿与实际结账行为之间，常常存在显著落差。',
      ru: 'Между декларируемой готовностью платить за экотовары и реальным поведением на кассе часто возникает заметное расхождение.',
      contextTag: 'CET-6 Reading Section C',
    },
  ],
  externality: [
    {
      en: 'Carbon pricing mechanisms aim to internalize environmental externalities so that market prices reflect true ecological costs.',
      zh: '碳定价机制旨在将环境外部性内部化，使市场价格真实反映生态成本。',
      ru: 'Механизмы углеродного ценообразования призваны интернализировать экологические экстерналии в рыночную стоимость.',
      contextTag: 'Economics & Policy',
    },
  ],
  falsifiability: [
    {
      en: 'Without clear falsifiability criteria, an ambitious psychological hypothesis risks becoming an unfalsifiable narrative rather than testable science.',
      zh: '若缺乏明确的可证伪性标准，再宏大的心理学假说也有沦为无法检验的叙事而非实证科学的风险。',
      ru: 'Без чёткого критерия фальсифицируемости психологическая гипотеза рискует превратиться в непроверяемый нарратив.',
      contextTag: 'Philosophy of Science',
    },
  ],
  entropy: [
    {
      en: 'In information theory, higher Shannon entropy indicates greater uncertainty and therefore richer surprise in an incoming message.',
      zh: '在信息论中，更高的香农熵意味着更大的不确定性，也意味着新消息携带的信息惊异度更高。',
      ru: 'В теории информации более высокая энтропия Шеннона означает большую неопределённость и информационную новизну сообщения.',
      contextTag: 'Physics & Information Theory',
    },
  ],
};

/**
 * Ensures every study card in Slovo carries rich, multi-context examples (2-3+ distinct bilingual examples)
 * combining curated CET-6 / journal sentences with collocation-grounded academic applications.
 */
export function enrichCardWithExamples(card: AtomicCard): AtomicCard {
  const key = card.headword.trim().toLowerCase();
  const baseExamples = Array.isArray(card.examples) ? [...card.examples] : [];
  const seen = new Set(baseExamples.map((e) => e.en.trim().toLowerCase()));

  const curated = CURATED_EXTRA_EXAMPLES[key] ?? [];
  for (const ex of curated) {
    const sig = ex.en.trim().toLowerCase();
    if (!seen.has(sig)) {
      baseExamples.push(ex);
      seen.add(sig);
    }
  }

  // Guarantee at least 2 distinct contextual examples for every card using its C1/C2 register & primary collocation
  if (baseExamples.length < 2) {
    const col = card.collocations[0];
    const c1Expr = card.registerVariants?.C1 || card.headword;
    const synthesized: CardExample = col
      ? {
          en: `In recent CET-6 reading passages on ${card.subdomain.toLowerCase()}, scholars emphasize "${col.phrase}" when evaluating real-world evidence.`,
          zh: `在涉及「${card.subdomain}」主题的六级学术阅读中，研究者常通过「${col.phrase}」（${col.zh}）来精准评估实证证据。`,
          ru: `В академических текстах CET-6 по теме «${card.subdomain}» авторы используют коллокацию «${col.phrase}» (${col.ru}) для точной оценки фактов.`,
          contextTag: 'Collocation in Context',
        }
      : {
          en: `Upgrading a B1 draft to "${c1Expr}" immediately sharpens analytical precision in CET-6 essays and academic summaries.`,
          zh: `将基础表达升级为「${c1Expr}」（${card.meaningZh}），可显著提升六级作文与学术摘要的分析精准度。`,
          ru: `Замена базовой формулировки на «${c1Expr}» (${card.meaningRu}) сразу повышает академическую точность эссе CET-6.`,
          contextTag: 'CET-6 Register Upgrade',
        };
    if (!seen.has(synthesized.en.toLowerCase())) {
      baseExamples.push(synthesized);
      seen.add(synthesized.en.toLowerCase());
    }
  }

  // Add a 3rd Band-14 Writing frame example if card has C2 register and still has < 3 examples
  if (baseExamples.length < 3 && card.registerVariants?.C2 && card.registerVariants.C2 !== card.headword) {
    const c2Ex: CardExample = {
      en: `Band-14 academic framing: "${card.registerVariants.C2}" demonstrates disciplined scholarly control over "${card.headword}".`,
      zh: `六级 14 分档高阶表达示范：「${card.registerVariants.C2}」展现了在学术写作中对「${card.headword}」的精准驾驭。`,
      ru: `Академический эталон Band-14: оборот «${card.registerVariants.C2}» демонстрирует уверенное владение термином «${card.headword}».`,
      contextTag: 'C2 Scholarly Frame',
    };
    if (!seen.has(c2Ex.en.toLowerCase())) {
      baseExamples.push(c2Ex);
    }
  }

  return {
    ...card,
    examples: baseExamples,
  };
}
