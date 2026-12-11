import type { AtomicCard, Cet6DrillCategory, Locale, MajorDomain } from '../types/slovo';

export interface TheoryPoint {
  labelZh: string;
  labelRu: string;
  bodyZh: string;
  bodyRu: string;
  exampleEn?: string;
}

export interface InlineTheoryGuide {
  id: string;
  titleZh: string;
  titleRu: string;
  summaryZh: string;
  summaryRu: string;
  points: TheoryPoint[];
}

export const DOMAIN_THEORY: Record<MajorDomain, InlineTheoryGuide> = {
  psychology: {
    id: 'theory-domain-psychology',
    titleZh: '心理学学术词汇与阅读精研方法论',
    titleRu: 'Теория и методика: академическая психология',
    summaryZh: '六级社科阅读与专业论文中，心理学词汇高度依赖希腊/拉丁词根与“构念—变量—机制”三层逻辑。',
    summaryRu: 'В научных текстах и CET-6 психологическая лексика строится на греко-латинских корнях и триаде «конструкт → переменная → механизм».',
    points: [
      {
        labelZh: '高频核心词根解码',
        labelRu: 'Ключевые греко-латинские корни',
        bodyZh: 'cogn-（认知）、affect-（情感体验，非“影响”）、neuro-（神经）、intero-/extero-（内/外感受）、meta-（元/自我监控）。',
        bodyRu: 'cogn- (познание), affect- (эмоциональный опыт), neuro- (нервная система), meta- (саморегуляция), -pathy/-phobia.',
        exampleEn: 'metacognition · neuroplasticity · affective forecasting',
      },
      {
        labelZh: '实验设计高频区分',
        labelRu: 'Различение методов исследования',
        bodyZh: '读心理学文章紧盯三组对立：correlational（相关）≠ causal（因果）；longitudinal（纵向追踪）vs cross-sectional（横断）；confounding variable（混淆变量）决定结论是否可靠。',
        bodyRu: 'Всегда различайте correlation (корреляция) и causation (причинность), longitudinal и cross-sectional, а также confounding variables.',
        exampleEn: 'Correlation does not establish causation without controlling confounding variables.',
      },
      {
        labelZh: '六级作文迁移策略',
        labelRu: 'Применение в эссе CET-6',
        bodyZh: '在“AI 依赖、情绪压力、专注力、大学生习惯”话题中，自然嵌入 cognitive offloading、self-efficacy、inhibitory control 可迅速拉开 Band 11 与 Band 14 差距。',
        bodyRu: 'Внедрение терминов cognitive offloading, self-efficacy и inhibitory control мгновенно переводит эссе в диапазон Band 14.',
      },
    ],
  },
  cet6: {
    id: 'theory-domain-cet6',
    titleZh: 'CET-6 核心学术词库攻克法则',
    titleRu: 'Стратегия освоения ядра лексики CET-6',
    summaryZh: '六级高分不靠背生僻词，而靠吃透“学术极性、零介词/固定介词、以及 B1→C1 同义替换链”。',
    summaryRu: 'Высокий балл CET-6 определяется точностью полярности, управлением предлогов и цепочками перефразирования B1→C1.',
    points: [
      {
        labelZh: '情感极性与语境锁死',
        labelRu: 'Полярность и контекстная точность',
        bodyZh: 'exacerbate / undermine / erode 严格搭配负面对象；mitigate / ameliorate 改善困境；enhance / bolster 强化正面能力。选词填空先判正负极性可瞬间排除一半干扰项。',
        bodyRu: 'exacerbate / undermine — строго негативная полярность; mitigate / ameliorate — смягчение проблем; bolster / enhance — усиление позитива.',
        exampleEn: 'mitigate adverse risks · exacerbate structural disparities',
      },
      {
        labelZh: '零介词与固定介词红线',
        labelRu: 'Глаголы без предлогов и фиксированное управление',
        bodyZh: '及物零介词：emphasize / discuss / address / lack / affect 直接接宾语；固定介词：attribute A to B、commensurate with、stem from、refrain from。',
        bodyRu: 'Прямое дополнение без предлога: emphasize, discuss, address, lack, affect; фиксированные пары: attribute A to B, commensurate with, refrain from.',
      },
      {
        labelZh: '态度信号副词雷达',
        labelRu: 'Наречия-сигналы авторской позиции',
        bodyZh: 'ostensibly（表面上实则不然）、paradoxically（悖论的是）、albeit（尽管）几乎总引领六级阅读题眼与长难句转折核心。',
        bodyRu: 'ostensibly, paradoxically и albeit почти всегда маркируют ключевой поворот мысли в чтении CET-6.',
      },
    ],
  },
  economics: {
    id: 'theory-domain-economics',
    titleZh: '经济与管理学术英语理论框架',
    titleRu: 'Теоретический каркас: экономика и менеджмент',
    summaryZh: '经管语篇围绕“稀缺性、激励相容、边际变化与市场失灵”四大支点展开，读懂概念关系即可透视全文逻辑。',
    summaryRu: 'Тексты по экономике строятся вокруг 4 осей: ограниченность ресурсов, стимулы, предельные изменения и провалы рынка.',
    points: [
      {
        labelZh: '激励与市场失灵链条',
        labelRu: 'Стимулы и провалы рынка',
        bodyZh: 'asymmetric information（信息不对称）→ 签约前引发 adverse selection（逆向选择），签约后诱发 moral hazard（道德风险）；externalities（外部性）需通过碳税或补贴 internalize（内部化）。',
        bodyRu: 'asymmetric information ведёт к adverse selection (до сделки) и moral hazard (после); externalities требуют интернализации.',
        exampleEn: 'Carbon pricing compels firms to internalize negative externalities.',
      },
      {
        labelZh: '高频易混财经词对',
        labelRu: 'Частые пары-ловушки',
        bodyZh: 'liquidity（短期变现/现金流）≠ solvency（长期资产大于负债）；comparative advantage（宏观比较优势）≠ competitive advantage（企业竞争壁垒）；principal（委托人）≠ principle（原则）。',
        bodyRu: 'liquidity ≠ solvency; comparative advantage ≠ competitive advantage; principal ≠ principle.',
      },
    ],
  },
  philosophy: {
    id: 'theory-domain-philosophy',
    titleZh: '哲学与批判性论证核心理论',
    titleRu: 'Теория: философия и критическая аргументация',
    summaryZh: '哲学阅读考查概念划界与论证有效性；掌握本体论、认识论与伦理学三大分支即可从容应对抽象议论文。',
    summaryRu: 'Философские тексты требуют точности понятийных границ: различайте онтологию, эпистемологию и этику.',
    points: [
      {
        labelZh: '三大分析维度',
        labelRu: 'Три оси анализа',
        bodyZh: 'Ontology（本体论：何物存在）· Epistemology（认识论：如何确知与证伪 falsifiability）· Ethics（伦理学：deontological 义务规则 vs utilitarian 结果效用）。',
        bodyRu: 'Онтология (что существует) · Эпистемология (как проверяем знание, falsifiability) · Этика (deontological vs utilitarian).',
        exampleEn: 'Popperian falsifiability demarcates empirical science from unfalsifiable dogma.',
      },
      {
        labelZh: '逻辑有效性与前提真实',
        labelRu: 'Валидность формы vs истинность посылок',
        bodyZh: '三段论（syllogism）区分 valid（形式推理无误）与 sound（前提真实且推导有效）；批判性写作善用 epistemic humility 平衡立论。',
        bodyRu: 'Различайте valid (корректная форма вывода) и sound (истинные посылки + верная форма).',
      },
    ],
  },
  physics: {
    id: 'theory-domain-physics',
    titleZh: '数学与物理学术术语结构理论',
    titleRu: 'Теория терминологии: математика и физика',
    summaryZh: '数理术语强调严格定义与边界条件；准确区分确定性/随机性、线性/非线性与守恒不变量，杜绝日常词义误读。',
    summaryRu: 'Точные науки требуют строгости границ: различайте детерминизм/стохастику, линейность и инварианты.',
    points: [
      {
        labelZh: '概率与动态演化模型',
        labelRu: 'Вероятность и динамика систем',
        bodyZh: 'stochastic（服从分布的随机过程，非杂乱无章）、asymptotic（渐近趋近极限）、bifurcation（越过临界阈值发生系统分岔质变）。',
        bodyRu: 'stochastic (вероятностный закон), asymptotic (стремление к пределу), bifurcation (пороговый фазовый переход).',
        exampleEn: 'Estimator variance exhibits asymptotic convergence as sample size increases.',
      },
      {
        labelZh: '跨学科通用量度',
        labelRu: 'Междисциплинарные метрики',
        bodyZh: 'entropy（热力学无序度 / 香农信息不确定性）、covariance（协方差，标准化得 correlation）、invariant（变换下守恒的不变量）。',
        bodyRu: 'entropy (термодинамика и теория информации), covariance vs correlation, invariant (законы сохранения).',
      },
    ],
  },
};

export const GRAMMAR_MODULE_THEORY: Record<
  'tenses' | 'conditionals' | 'passive' | 'subjunctive' | 'guardrails',
  InlineTheoryGuide
> = {
  tenses: {
    id: 'theory-grammar-tenses',
    titleZh: '英语 12 时态核心原理：时间轴 × 体貌视角',
    titleRu: 'Теория 12 времён: Ось времени × Аспект (Aspect)',
    summaryZh: '英语时态并非 12 条孤立公式，而是“3 个时间坐标（过去/现在/将来）× 4 种观察视角（一般/进行/完成/完成进行）”的逻辑矩阵。',
    summaryRu: '12 времён — это не хаотичные формулы, а строгая матрица: 3 точки времени × 4 аспекта наблюдения.',
    points: [
      {
        labelZh: '一般体 vs 完成体本质差异',
        labelRu: 'Simple vs Perfect: ключевое различие',
        bodyZh: 'Past Simple 锚定“已封闭的过去时间点”（in 2022 / yesterday）；Present Perfect 强调“过去动作延伸至今的现存结果或持续影响力”，绝不能与具体过去时间点连用。',
        bodyRu: 'Past Simple фиксирует закрытый момент в прошлом; Present Perfect связывает прошлое действие с результатом в настоящем.',
        exampleEn: 'The study ended in 2023 (Past Simple) vs. Research has reshaped policy since 2023 (Present Perfect).',
      },
      {
        labelZh: '学术论文与六级写作黄金时态分工',
        labelRu: 'Распределение времён в академическом тексте',
        bodyZh: '普遍真理与客观现象用 Present Simple；具体实验步骤与历史数据用 Past Simple；文献综述与趋势总结用 Present Perfect（Recent studies have demonstrated that...）。',
        bodyRu: 'Общие законы — Present Simple; методы/данные эксперимента — Past Simple; обзор трендов — Present Perfect.',
      },
    ],
  },
  conditionals: {
    id: 'theory-grammar-conditionals',
    titleZh: '条件句与倒装虚拟深度理论',
    titleRu: 'Теория условных предложений и формальной инверсии',
    summaryZh: '六级写作与阅读最常失分点在于“主将从现误加 will”以及“混合时间条件句（过去因 → 现在果）”和省略 if 的正式倒装。',
    summaryRu: 'Главные зоны роста в CET-6: запрет will в придаточном условия, смешанные условные (Mixed) и инверсия без if.',
    points: [
      {
        labelZh: '中俄母语高频错：if 从句禁加 will',
        labelRu: 'Ловушка L1: никакого will после if / unless',
        bodyZh: '真实条件句（First Conditional）描述未来假设时，if/unless 从句必须用一般现在时表将来。',
        bodyRu: 'В придаточных с if / unless для будущего используется Present Simple, а не Future.',
        exampleEn: 'Unless regulators intervene promptly, algorithmic bias will deepen.',
      },
      {
        labelZh: 'Band 14 倒装升级公式（省略 if）',
        labelRu: 'Инверсия уровня Band 14 (опущение if)',
        bodyZh: '将 Were / Had / Should 提前至句首可省去 if，大幅提升议论文书面正式度：Had policymakers acted earlier... / Were universities to integrate... / Should funding decline...。',
        bodyRu: 'Вынос Were / Had / Should в начало заменяет if и мгновенно повышает регистр эссе до C1–C2.',
        exampleEn: 'Had institutions invested earlier, the transition would now be far smoother.',
      },
    ],
  },
  passive: {
    id: 'theory-grammar-passive',
    titleZh: '被动语态边界：及物被动 vs 不及物禁被动',
    titleRu: 'Границы пассивного залога: переходные vs непереходные глаголы',
    summaryZh: '学术英语善用被动语态保持客观视角，但对不及物动词误用被动是六级翻译与写作最致命的语法硬伤。',
    summaryRu: 'Пассив создаёт научную объективность, но пассив от непереходных глаголов — критическая ошибка в CET-6.',
    points: [
      {
        labelZh: '绝对禁止被动的高频不及物动词',
        labelRu: 'Глаголы, запрещённые в пассиве',
        bodyZh: 'occur / happen / arise / emerge / take place / consist of / belong to / disappear 永远只能用主动语态（说 an issue occurred，绝不说 was occurred）。',
        bodyRu: 'occur, happen, arise, emerge, take place, consist of, belong to употребляются ТОЛЬКО в активном залоге.',
        exampleEn: 'A structural shift emerged rapidly (never: was emerged).',
      },
      {
        labelZh: '学术客观化被动框架',
        labelRu: 'Академические безличные пассивные рамки',
        bodyZh: '用 It is widely contended / acknowledged / empirically documented that... 替代口语化 Many people think that...。',
        bodyRu: 'Заменяйте разговорное Many people think на It is widely acknowledged / empirically documented that...',
      },
    ],
  },
  subjunctive: {
    id: 'theory-grammar-subjunctive',
    titleZh: '虚拟语气与正式让步架构理论',
    titleRu: 'Сослагательное наклонение и академическая уступка',
    summaryZh: '六级写作建议段与辩证让步段的核心语法武器：原形动词虚拟式（Mandative Subjunctive）与非对称让步连接词。',
    summaryRu: 'Грамматический фундамент сильного эссе: мандативный субъюнктив (bare infinitive) и точные союзы уступки.',
    points: [
      {
        labelZh: '建议/要求类形容词与动词触发原形虚拟',
        labelRu: 'Глаголы и прилагательные, требующие bare infinitive',
        bodyZh: 'It is imperative / essential / vital that + 主语 + (should) + 动词原形；recommend / propose / insist / demand that + 主语 + 动词原形（第三人称单数也不加 -s！）。',
        bodyRu: 'После imperative, vital, recommend, insist, demand в that-придаточном ставится чистый инфинитив без -s.',
        exampleEn: 'It is imperative that every university establish transparent AI ethics guidelines.',
      },
      {
        labelZh: '让步连词词性铁律',
        labelRu: 'Грамматические рамки союзов уступки',
        bodyZh: 'although / whereas / while 接完整主谓从句；despite / in spite of / notwithstanding 接名词或动名词短语（绝不写 despite of！）；albeit 接形容词或介词短语。',
        bodyRu: 'although + придаточное; despite / notwithstanding + существительное (без of!); albeit + фраза/прилагательное.',
      },
    ],
  },
  guardrails: {
    id: 'theory-grammar-guardrails',
    titleZh: '母语负迁移防护理论：防中式与俄式英语陷阱',
    titleRu: 'Теория интерференции L1: защита от Chinglish и Ruslish',
    summaryZh: '90% 的六级语法扣分源于把汉语或俄语的动词配价直接套进英语。建立“动词框架记忆”比孤立背词更有效。',
    summaryRu: '90% ошибок в CET-6 вызваны калькированием управления глаголов из китайского или русского языков.',
    points: [
      {
        labelZh: '中式负迁移三大重灾区',
        labelRu: 'Три главные ловушки Chinglish',
        bodyZh: '① 存在句误用 there have（应为 there exist / there are）；② 零介词动词加多余介词（emphasize on / discuss about / lack of作动词）；③ 副词 very 直接修饰动词（very like → genuinely enjoy）。',
        bodyRu: '1) there have → there exist; 2) лишние предлоги (emphasize on, discuss about); 3) very + глагол → strongly / genuinely.',
      },
      {
        labelZh: '俄式负迁移三大重灾区',
        labelRu: 'Три главные ловушки Ruslish',
        bodyZh: '① depend from（зависеть от → depend on）；② explain me（объясни мне → explain to me）；③ according to my opinion（по моему мнению → in my view / I contend that）。',
        bodyRu: '1) depend from → depend on; 2) explain me → explain to me; 3) according to my opinion → in my view.',
      },
    ],
  },
};

export const DRILL_PILLAR_THEORY: Record<Cet6DrillCategory, InlineTheoryGuide> = {
  listening: {
    id: 'theory-drill-listening',
    titleZh: 'CET-6 听力精听方法论：视听一致陷阱与同义替换定律',
    titleRu: 'Методика аудирования CET-6: закон перефразирования',
    summaryZh: '六级听力（248.5分，占35%）不再盲目靠“听到原词就选”，高分区核心在于捕捉转折信号词后的高层同义改写。',
    summaryRu: 'Аудирование CET-6 (35% балла) проверяет не совпадение слов, а понимание перефразирования после маркеров контраста.',
    points: [
      {
        labelZh: '黄金三大出题锚点',
        labelRu: 'Три золотых якоря вопросов',
        bodyZh: '① 开头前 3 句定主旨；② 转折/对比词（however, ironically, yet, whereas, rather than）后 85% 藏着正确答案；③ 因果与建议（consequently, recommend, urge）紧扣末题。',
        bodyRu: '1) Первые 3 фразы задают тему; 2) после however / ironically / yet почти всегда звучит ответ; 3) выводы в финале.',
      },
      {
        labelZh: '盲听两遍 + 短语听写法',
        labelRu: 'Метод слепого прослушивания и диктанта',
        bodyZh: '先不看原文听两遍抓大意与信号词，完成核心学术短语听写并提交 MCQ，最后再对照同义替换雷达复盘“原文词 → 选项词”的映射关系。',
        bodyRu: 'Сначала слушайте без текста дважды, впишите ключевую фразу, выберите ответы и затем сверьте карту перефразирования.',
      },
    ],
  },
  cloze: {
    id: 'theory-drill-cloze',
    titleZh: '选词填空（15 选 10）三步精准排除算法',
    titleRu: 'Алгоритм Banked Cloze (15→10): 3 шага отбора',
    summaryZh: 'Banked Cloze 本质是“句法槽位词性判定 + 情感极性筛查 + 学术搭配验证”，按算法做题可将正确率稳定推至 8/10 以上。',
    summaryRu: 'Banked Cloze решается алгоритмически: часть речи слота → полярность контекста → академическая коллокация.',
    points: [
      {
        labelZh: '第一步：先给 15 个词标词性池',
        labelRu: 'Шаг 1: классификация 15 слов по частям речи',
        bodyZh: '将 15 词迅速分入四大池：名词(n.)、动词(v.，细分为原形/三单/过去分词/ing)、形容词(adj.)、副词(adv.)。每个空通常只剩 2–4 个候选词。',
        bodyRu: 'Разбейте 15 слов на 4 группы (n., v., adj., adv. с учётом форм -ed/-ing/-s) — выбор сузится до 2–4 вариантов.',
      },
      {
        labelZh: '第二步：用极性 (+ / − / 0) 与搭配一锤定音',
        labelRu: 'Шаг 2: полярность (+ / − / 0) и сочетаемость',
        bodyZh: '观察空格前后有无转折词（yet / rather than / merely）判断语义褒贬，再检验固定搭配（如 erode motivation、discern subtle differences）。',
        bodyRu: 'Проверьте эмоциональную полярность и устойчивую академическую сочетаемость (напр., erode motivation).',
      },
    ],
  },
  reading: {
    id: 'theory-drill-reading',
    titleZh: '仔细阅读（Section C）NEEA 五大干扰项排雷图谱',
    titleRu: 'Чтение CET-6 (Section C): 5 типов ловушек NEEA',
    summaryZh: '仔细阅读每题高达 14.2 分，是冲刺 600+ 的绝对胜负手。识别命题人最惯用的五类错误选项可极大提高准确率。',
    summaryRu: 'Каждый вопрос Section C стоит 14.2 балла. Знание 5 архетипов дистракторов NEEA защищает от потерь.',
    points: [
      {
        labelZh: '五大经典干扰项原型',
        labelRu: 'Пять архетипов дистракторов',
        bodyZh: '① 极端绝对化（only / always / completely / eliminate）；② 偷换因果或因果倒置；③ 范围过度外推（局部样本 → 所有人）；④ 张冠李戴（把 A 学者观点安给 B）；⑤ 正话反说。',
        bodyRu: '1) Абсолютизация (always/only/never); 2) подмена причины и следствия; 3) сверхобобщение; 4) подмена автора мнения; 5) инверсия смысла.',
      },
      {
        labelZh: '正确答案的“克制同义改写”特征',
        labelRu: 'Признак верного ответа: сдержанность',
        bodyZh: '高分正确项往往措辞审慎客观（may / tend to / partially / hinges on），且用上位概括词替换原文具体细节。',
        bodyRu: 'Верный вариант обычно сдержан по тону (tend to, partially, depends on) и обобщает детали текста.',
      },
    ],
  },
  translation: {
    id: 'theory-drill-translation',
    titleZh: 'CET-6 汉译英段落翻译核心理论：意合转形合',
    titleRu: 'Теория перевода CET-6: от паратаксиса к гипотаксису',
    summaryZh: '汉语重“意合”（流水短句按时间顺序排列），英语重“形合”（一个核心主干 + 从句/分词/介词短语嵌套）。切忌逐字直译！',
    summaryRu: 'Китайский текст паратактичен (цепочка коротких фраз), академический английский — гипотактичен (главная основа + причастные и придаточные обороты).',
    points: [
      {
        labelZh: '定主干 → 降次要动作 → 嵌修饰语',
        labelRu: 'Главное ядро → причастия → придаточные',
        bodyZh: '每读完一句中文先提炼唯一主谓宾主干，把其余伴随动作降级为 V-ing 分词短语、with 复合结构或非限制性定语从句（which...）。',
        bodyRu: 'Выделите главное подлежащее и сказуемое, а вторичные действия сверните в причастия (-ing/-ed) или придаточные с which.',
        exampleEn: 'Museums harness 3D scanning, liberating priceless artifacts from glass cases.',
      },
      {
        labelZh: '无主句与中国特色概念处理',
        labelRu: 'Безличные фразы и культурные реалии',
        bodyZh: '中文无主句可用被动语态、there exist 或抽象名词作主语（Technological empowerment has broadened...）自然化解。',
        bodyRu: 'Используйте пассив, конструкцию there exist или абстрактное подлежащее для естественного академического звучания.',
      },
    ],
  },
  writing: {
    id: 'theory-drill-writing',
    titleZh: 'CET-6 Band 14 高分作文架构理论',
    titleRu: 'Архитектура эссе CET-6 уровня Band 14 (150–200 слов)',
    summaryZh: '六级写作阅卷核心看三点：立场辩证清晰、句式层次丰富（倒装/非限制定从/让步）、以及零低级母语陷阱。',
    summaryRu: 'Экзаменаторы оценивают три опоры: взвешенный тезис, синтаксическое разнообразие и отсутствие ошибок интерференции.',
    points: [
      {
        labelZh: '三段式高分骨架（160–195 词最佳）',
        labelRu: 'Трёхчастный каркас (оптимум 160–195 слов)',
        bodyZh: '段1（40词）：现象切入 + 明确辩证论点；段2（90词）：两个递进分论点 + 一句简短让步反驳（Admittedly... Yet...）；段3（45词）：制度与个人双维度可行建议 + 升华收尾。',
        bodyRu: 'Абзац 1 (~40 сл.): тезис; Абзац 2 (~90 сл.): 2 аргумента + уступка и опровержение (Admittedly... Yet...); Абзац 3 (~45 сл.): меры и вывод.',
      },
      {
        labelZh: '词汇升格三原则',
        labelRu: 'Три правила апгрейда регистра',
        bodyZh: '去掉 very important / more and more / many people think，换为 paramount / proliferating / it is widely contended that，并保证每篇至少 1 处 C1 动词与 1 处复合从句。',
        bodyRu: 'Уберите very important / more and more / many people think и добавьте минимум один сложный оборот (инверсия или причастие).',
      },
    ],
  },
  precision: {
    id: 'theory-drill-precision',
    titleZh: 'C1–C2 精准词汇辨析、高频搭配与句法手术方法论',
    titleRu: 'Методика арены точности C1–C2: синонимы, коллокации и синтаксис',
    summaryZh: '冲刺六级 600+ 的最后一道门槛不是“认识多少词”，而是能否在真实语境中精准区分近义极性、锁定地道搭配并彻底根除中俄母语句法红线。',
    summaryRu: 'Выход на 600+ в CET-6 решает не объём словаря, а точность выбора синонима, идиоматичность коллокаций и чистый академический синтаксис.',
    points: [
      {
        labelZh: '近义辨析三维标尺',
        labelRu: 'Три оси различения синонимов',
        bodyZh: '每次辨析从三处切入：① 情感极性（mitigate 缓解负面 vs bolster 强化正面）；② 搭配对象（averse to 用于人 vs adverse 用于环境结果）；③ 学术克制度（tentative 替代绝对词）。',
        bodyRu: 'Проверяйте по трём осям: 1) полярность (mitigate vs bolster); 2) объект управления (averse vs adverse); 3) сдержанность (tentative).',
        exampleEn: 'corroborate independent evidence · mitigate systemic risks · remain tentative',
      },
      {
        labelZh: '句法手术四大提分抓手',
        labelRu: 'Четыре рычага синтаксического апгрейда',
        bodyZh: '用 While 让步替代 Although...but，用 Only + 状语倒装强化结尾段，严守不及物动词禁被动红线（occur / emerge），并在 imperative that 从句中使用原形虚拟语气。',
        bodyRu: 'Уступка «While...», инверсия «Only through... can», запрет пассива для occur/emerge и мандативный субъюнктив после imperative that.',
      },
    ],
  },
};

export const CET6_EXAM_THEORY: InlineTheoryGuide = {
  id: 'theory-cet6-exam',
  titleZh: 'NEEA CET-6 710 分常模换算与 130 分钟配速理论',
  titleRu: 'Теория шкалы NEEA 710 и тайм-менеджмент 130 минут',
  summaryZh: '六级总分 710 并非简单百分制，而是基于全国大学生常模的百分位正态换算（报道分均值 500，标准差 70）。',
  summaryRu: 'Шкала CET-6 (220–710) — это нормированный процентильный пересчёт относительно национальной выборки студентов.',
  points: [
    {
      labelZh: '四大板块分值权重与冲 600+ 杠杆',
      labelRu: 'Вес разделов и рычаги выхода на 600+',
      bodyZh: '听力 35%（248.5分）与阅读 35%（248.5分）合计占 70%！其中仔细阅读 Section C 单题 14.2 分、听力讲座 Section C 单题 14.2 分，是提分杠杆最高的两大题型。',
      bodyRu: 'Аудирование (35%) и чтение (35%) дают 70% балла. Наивысший вес одного вопроса — в Section C аудирования и чтения (по 14.2 балла).',
    },
    {
      labelZh: '130 分钟严苛时间分配律',
      labelRu: 'Жёсткое распределение 130 минут',
      bodyZh: '写作 30 分钟（前 25 分钟成稿，5 分钟查零介词与单复数）→ 听力 30 分钟（边听边涂卡，结束即收卷）→ 阅读 40 分钟（选词 7m + 匹配 12m + 精读 21m）→ 翻译 30 分钟。',
      bodyRu: 'Эссе 30 мин → Аудирование 30 мин (сразу в бланк) → Чтение 40 мин (7+12+21) → Перевод 30 мин.',
    },
  ],
};

/**
 * Resolves rich lexical theory for ANY AtomicCard (explicitly authored or deterministically synthesized
 * from wordFamily, registerVariants, collocations, and grammar guardrails so every card has deep study theory).
 */
export function resolveCardLexicalTheory(
  card: AtomicCard,
  locale: Locale
): {
  etymology: string;
  examUsage: string;
  synonymContrast: Array<{ term: string; nuance: string }>;
} {
  const wf = card.wordFamily
    ? Object.entries(card.wordFamily)
        .filter(([, v]) => Boolean(v))
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · ')
    : '';

  const etymology =
    locale === 'zh-CN'
      ? card.etymologyZh ||
        (wf
          ? `词族形态网络：${wf}。建议结合 ${card.subdomain} 学科语义场记忆其词性派生与重音规律（${card.ipa}）。`
          : `核心词形与语域定位：属于 ${card.subdomain}（${card.level}）核心学术词项，注意发音重音 ${card.ipa} 与词性 ${card.pos}。`)
      : card.etymologyRu ||
        (wf
          ? `Словообразовательное гнездо: ${wf}. Запоминайте в связке с полем «${card.subdomain}» и ударением ${card.ipa}.`
          : `Академический термин уровня ${card.level} (${card.subdomain}); обратите внимание на ударение ${card.ipa} и часть речи ${card.pos}.`);

  const examUsage =
    locale === 'zh-CN'
      ? card.examUsageZh ||
        (card.zeroPrepFlag
          ? `六级红线考点：${card.headword} 为零介词及物动词，直接接宾语，写作与翻译中切勿受汉语影响误加多余介词。`
          : card.fixedPrepRule
            ? `六级固定搭配考点：务必锁定结构「${card.fixedPrepRule}」，常在选词填空与翻译评分点中出现。`
            : `六级语域升格：写作与阅读同义替换中，可用「${card.registerVariants.C1}」替代平淡的 B1 表达「${card.registerVariants.B1}」。`)
      : card.examUsageRu ||
        (card.zeroPrepFlag
          ? `Правило CET-6: глагол «${card.headword}» переходный и употребляется БЕЗ предлога.`
          : card.fixedPrepRule
            ? `Фиксированное управление CET-6: «${card.fixedPrepRule}» — проверяется в Banked Cloze и переводе.`
            : `Апгрейд регистра CET-6: заменяйте базовое «${card.registerVariants.B1}» на академическое «${card.registerVariants.C1}».`);

  const synonymContrast =
    card.synonymContrast && card.synonymContrast.length > 0
      ? card.synonymContrast.map((item) => ({
          term: item.term,
          nuance: locale === 'zh-CN' ? item.nuanceZh : item.nuanceRu,
        }))
      : [
          {
            term: card.registerVariants.B2,
            nuance:
              locale === 'zh-CN'
                ? `B2 通用学术表达，语域中性；而 ${card.headword}（${card.level}）在专业精确度上更胜一筹。`
                : `Нейтральный академический эквивалент B2; «${card.headword}» (${card.level}) точнее в научной прозе.`,
          },
          {
            term: card.registerVariants.C2,
            nuance:
              locale === 'zh-CN'
                ? 'C2 高阶发表级搭配，适合高分论文结论与六级 Band 14 升华句。'
                : 'Уровень C2 для научных публикаций и сильных выводов эссе Band 14.',
          },
        ];

  return { etymology, examUsage, synonymContrast };
}
