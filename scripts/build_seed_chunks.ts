import fs from 'fs';
import path from 'path';
import { FLAGSHIP_CARDS } from '../src/data/seedVocab';
import type { AtomicCard, CefrLevel, MajorDomain } from '../src/types/slovo';

type CompactEntry = [
  headword: string,
  ipa: string,
  pos: string,
  level: CefrLevel,
  domain: MajorDomain,
  subdomain: string,
  zh: string,
  ru: string,
  b1: string,
  c2: string,
  exampleEn: string,
  exampleZh: string,
  exampleRu: string,
];

const EXTRA_ACADEMIC_ENTRIES: CompactEntry[] = [
  // Additional Psychology flagship terms
  ['schemas', '/ˈskiːməz/', 'n.', 'C1', 'psychology', 'Cognitive Psychology', '认知图式（组织知识与预期的心理框架）', 'когнитивные схемы (ментальные структуры знаний)', 'mental patterns', 'hierarchical cognitive schemas', 'Prior knowledge shapes how new clinical observations fit into existing schemas.', '先验知识决定了新临床观察如何被纳入既有认知图式。', 'Прежний опыт определяет, как новые наблюдения встраиваются в схемы.'],
  ['confirmation bias', '/ˌkɒnfərˈmeɪʃən ˈbaɪəs/', 'n. phr.', 'B2', 'psychology', 'Social Psychology', '确认偏差（倾向于搜寻并采信支持原有信念的证据）', 'предвзятость подтверждения', 'one-sided belief bias', 'motivated confirmation bias', 'Confirmation bias causes investors to discount warnings that contradict bullish forecasts.', '确认偏差使投资者忽视与乐观预测相悖的警示信号。', 'Предвзятость подтверждения заставляет игнорировать противоречащие сигналы.'],
  ['executive function', '/ɪɡˈzekjətɪv ˈfʌŋkʃən/', 'n. phr.', 'C1', 'psychology', 'Neuropsychology', '执行功能（前额叶主导的抑制控制、计划与任务切换能力）', 'исполнительные функции префронтальной коры', 'self-control skills', 'prefrontal executive function architecture', 'Sleep fragmentation impairs executive function before subjective drowsiness appears.', '睡眠碎片化在主观困倦出现之前便已损害执行功能。', 'Фрагментация сна нарушает исполнительные функции ещё до субъективной сонливости.'],
  ['emotional regulation', '/ɪˈmoʊʃənəl ˌreɡjəˈleɪʃən/', 'n. phr.', 'B2', 'psychology', 'Clinical Psychology', '情绪调节（监控、评估与调整情绪反应强度和持续时间）', 'эмоциональная регуляция', 'managing feelings', 'cognitive reappraisal and emotional regulation', 'Cognitive reappraisal strengthens emotional regulation under high-stakes exam pressure.', '认知重评能强化高压考试情境下的情绪调节能力。', 'Когнитивная переоценка укрепляет эмоциональную регуляцию на экзамене.'],
  ['intrinsic motivation', '/ɪnˈtrɪnzɪk ˌmoʊtɪˈveɪʃən/', 'n. phr.', 'B2', 'psychology', 'Educational Psychology', '内在动机（源自活动本身兴趣与胜任感而非外部奖赏的驱动力）', 'внутренняя мотивация', 'inner drive', 'autonomous intrinsic motivation', 'Excessive monetary rewards can paradoxically crowd out intrinsic motivation in creative tasks.', '过度的物质奖励在创造性任务中反而可能挤出内在动机。', 'Чрезмерные внешние награды могут вытеснять внутреннюю мотивацию.'],
  ['conditioned response', '/kənˈdɪʃənd rɪˈspɒns/', 'n. phr.', 'B2', 'psychology', 'Behavioral Psychology', '条件反射（经由联想学习习得的自动刺激反应）', 'условный рефлекс', 'learned reaction', 'Pavlovian conditioned response', 'Notification chimes quickly trigger a conditioned response to check mobile screens.', '通知提示音会迅速触发查看手机屏幕的条件反射。', 'Звук уведомления быстро формирует условный рефлекс проверки экрана.'],
  ['psychometrics', '/ˌsaɪkoʊˈmetrɪks/', 'n.', 'C2', 'psychology', 'Psychometrics', '心理测量学（关于心理测验信度、效度与量表建构的定量学科）', 'психометрика (теория и методика психологических измерений)', 'mental testing math', 'item-response theory in psychometrics', 'Modern psychometrics calibrates test difficulty dynamically through item-response models.', '现代心理测量学通过项目反应模型动态校准测试难度。', 'Современная психометрика калибрует сложность тестов через модели IRT.'],
  ['cognitive load', '/ˈkɒɡnətɪv loʊd/', 'n. phr.', 'B2', 'psychology', 'Cognitive Psychology', '认知负荷（工作记忆在单位时间内承受的加工压力）', 'когнитивная нагрузка', 'mental workload', 'extraneous versus germane cognitive load', 'Cluttered interfaces impose extraneous cognitive load that slows active comprehension.', '杂乱界面会施加无关认知负荷，拖慢主动理解效率。', 'Перегруженный интерфейс создаёт лишнюю когнитивную нагрузку.'],
  ['learned helplessness', '/lɜːrnd ˈhelpləsnəs/', 'n. phr.', 'C1', 'psychology', 'Clinical Psychology', '习得性无助（长期反复受挫后放弃主动尝试的心理状态）', 'выученная беспомощность', 'giving up after failures', 'generalized learned helplessness', 'Unpredictable negative feedback can induce learned helplessness even when escape is possible.', '不可预测的负向反馈即使在存在出路时也可能诱发习得性无助。', 'Непредсказуемая негативная обратная связь способна вызвать выученную беспомощность.'],
  ['resilience', '/rɪˈzɪliəns/', 'n.', 'C1', 'psychology', 'Clinical Psychology', '心理韧性（逆境中保持适应力与快速复原的能力）', 'психологическая устойчивость, жизнестойкость', 'bouncing back', 'protective psychological resilience', 'Supportive peer networks buffer adolescents and nurture long-term emotional resilience.', '支持性同伴网络能够缓冲压力并培育长期情绪韧性。', 'Поддерживающая среда укрепляет долгосрочную эмоциональную устойчивость.'],
  ['prosocial', '/proʊˈsoʊʃəl/', 'adj.', 'C1', 'psychology', 'Social Psychology', '亲社会的（有益于他人或公共福祉的利他行为倾向）', 'просоциальный (направленный на благо других)', 'helpful to others', 'altruistic prosocial norms', 'Intergenerational volunteer labs cultivate prosocial trust across urban neighborhoods.', '跨代志愿实验室在城市社区中培育亲社会信任。', 'Межпоколенческие волонтёрские центры развивают просоциальное доверие.'],
  ['amygdala', '/əˈmɪɡdələ/', 'n.', 'C1', 'psychology', 'Neuropsychology', '杏仁核（大脑边缘系统中主导威胁探测与情绪记忆的核团）', 'миндалевидное тело (амигдала)', 'brain fear center', 'basolateral amygdala reactivity', 'Chronic sleep deprivation heightens amygdala reactivity to ambiguous social cues.', '慢性睡眠剥夺会增强杏仁核对模糊社交线索的过度反应。', 'Хронический недосып повышает реактивность амигдалы к социальным сигналам.'],
  // Additional CET-6 Core
  ['scrutinize', '/ˈskruːtɪnaɪz/', 'v.', 'C1', 'cet6', 'High-Frequency Verbs', '仔细审视，严格核查', 'тщательно изучать, подвергать проверке', 'check closely', 'forensically scrutinize empirical claims', 'Reviewers scrutinize statistical methodologies before endorsing novel policy claims.', '审稿人在认可新政策主张前会严格核查其统计方法。', 'Рецензенты тщательно проверяют статистическую методологию выводов.'],
  ['corroborate', '/kəˈrɒbəreɪt/', 'v.', 'C2', 'cet6', 'High-Frequency Verbs', '佐证，证实（以独立证据支持既有假说）', 'подтверждать, подкреплять доказательствами', 'back up', 'independently corroborate experimental findings', 'Archival trade records corroborate the archaeologists’ dating of the maritime route.', '档案贸易记录佐证了考古学家对该海运航线的断代。', 'Архивные записи подтверждают датировку торгового маршрута.'],
  ['ubiquitous', '/juːˈbɪkwɪtəs/', 'adj.', 'C1', 'cet6', 'Attitude & Description', '无处不在的，极为普遍的', 'вездесущий, повсеместный', 'everywhere', 'pervasively ubiquitous digital sensors', 'Ubiquitous smartphone connectivity has blurred the boundary between work and rest.', '无处不在的智能手机连接模糊了工作与休息的边界。', 'Повсеместная связь смартфонов размыла границу между работой и отдыхом.'],
  ['ephemeral', '/ɪˈfemərəl/', 'adj.', 'C2', 'cet6', 'Attitude & Description', '短暂的，转瞬即逝的', 'эфемерный, мимолетный', 'short-lived', 'ephemeral viral attention cycles', 'Scholars contrast ephemeral short-video trends with enduring literary traditions.', '学者们将转瞬即逝的短视频风潮与历久弥新的文学传统相对照。', 'Исследователи противопоставляют мимолётные тренды устойчивым традициям.'],
  ['pragmatic', '/præɡˈmætɪk/', 'adj.', 'C1', 'cet6', 'Attitude & Description', '务实的，注重实效的', 'прагматичный, практический', 'practical', 'calibrated pragmatic governance', 'A pragmatic policy roadmap balances climate ambition with regional employment stability.', '务实的政策路线图在气候雄心与区域就业稳定之间取得平衡。', 'Прагматичная дорожная карта совмещает климатические цели и занятость.'],
  ['unprecedented', '/ʌnˈpresɪdentɪd/', 'adj.', 'B2', 'cet6', 'CET-6 Core Adjectives', '史无前例的，空前的', 'беспрецедентный, небывалый', 'never seen before', 'historically unprecedented demographic shift', 'Museums reported unprecedented summer attendance following digital exhibition upgrades.', '数字展览升级后，各大博物馆录得空前的暑期客流量。', 'После цифрового обновления музеи зафиксировали беспрецедентную посещаемость.'],
  ['foster', '/ˈfɒstər/', 'v.', 'B2', 'cet6', 'High-Frequency Verbs', '培育，促进（创新、归属感、合作）', 'способствовать, взращивать, развивать', 'encourage', 'institutionally foster interdisciplinary synergy', 'Open science repositories foster transparent replication across international labs.', '开放科学数据仓库促进了跨国实验室间的透明复现。', 'Открытые репозитории способствуют прозрачной воспроизводимости исследований.'],
  ['undermine', '/ˌʌndərˈmaɪn/', 'v.', 'B2', 'cet6', 'High-Frequency Verbs', '逐渐削弱，破坏根基', 'подрывать, ослаблять', 'weaken slowly', 'insidiously undermine epistemic trust', 'Unverified synthetic citations undermine public trust in academic publishing.', '未经核实的合成引文会削弱公众对学术出版的信任。', 'Непроверенные синтетические ссылки подрывают доверие к публикациям.'],
  ['reconcile', '/ˈrekənsaɪl/', 'v.', 'C1', 'cet6', 'High-Frequency Verbs', '调和，使一致（矛盾或数据差异）', 'примирять, согласовывать противоречия', 'bring together', 'dialectically reconcile competing imperatives', 'Urban planners seek to reconcile heritage conservation with modern transit density.', '城市规划者力求在历史遗产保护与现代交通密度之间达成调和。', 'Градостроители стремятся согласовать охрану наследия и плотность транспорта.'],
  ['catalyst', '/ˈkætəlɪst/', 'n.', 'C1', 'cet6', 'Abstract Nouns', '催化剂，促成变革的关键动因', 'катализатор, мощный стимул перемен', 'trigger for change', 'structural institutional catalyst', 'The replication debate served as a catalyst for transparent research standards.', '可重复性争论成为了推动透明科研标准的催化剂。', 'Дискуссия о воспроизводимости стала катализатором открытых стандартов науки.'],
  // Additional Economics & Management
  ['incentive alignment', '/ɪnˈsentɪv əˈlaɪnmənt/', 'n. phr.', 'C1', 'economics', 'Strategy & Governance', '激励相容（使代理方与委托方利益目标一致的制度设计）', 'согласование стимулов (принцип совместимости стимулов)', 'matching goals and rewards', 'mechanism-design incentive alignment', 'Long-term equity vesting improves incentive alignment between executives and stakeholders.', '长期股权归属机制提升了管理层与利益相关方的激励相容度。', 'Долгосрочное наделение акциями усиливает согласование стимулов.'],
  ['opportunity cost', '/ˌɒpərˈtjuːnəti kɒst/', 'n. phr.', 'B2', 'economics', 'Microeconomics', '机会成本（选择某方案而放弃的最佳替代方案价值）', 'альтернативные издержки', 'hidden trade-off', 'marginal opportunity cost of capital', 'Students must weigh the opportunity cost of passive scrolling against deliberate study.', '学习者应权衡被动刷屏相对于刻意练习的机会成本。', 'Следует сопоставлять альтернативные издержки прокрастинации и глубокой учёбы.'],
  ['asymmetric information', '/ˌeɪsɪˈmetrɪk ˌɪnfərˈmeɪʃən/', 'n. phr.', 'C1', 'economics', 'Game Theory', '信息不对称（交易双方掌握关键信息不对等引发市场失灵）', 'асимметрия информации', 'unequal market knowledge', 'adverse selection under asymmetric information', 'Mandatory nutrition labels reduce asymmetric information in consumer food markets.', '强制营养标签降低了消费食品市场中的信息不对称。', 'Обязательная маркировка снижает информационную асимметрию на рынке.'],
  ['economies of scale', '/ɪˈkɒnəmiz əv skeɪl/', 'n. phr.', 'B2', 'economics', 'Operations', '规模经济（产出规模扩大带来的单位平均成本下降）', 'эффект масштаба', 'cheaper per unit at large size', 'industrial economies of scale', 'Solar panel costs plummeted largely due to global manufacturing economies of scale.', '光伏组件成本骤降很大程度上归功于全球制造业的规模经济。', 'Стоимость солнечных панелей резко снизилась благодаря эффекту масштаба.'],
  ['monopoly', '/məˈnɒpəli/', 'n.', 'B2', 'economics', 'Microeconomics', '垄断（单一主体控制市场供给与定价权）', 'монополия', 'single-seller control', 'platform natural monopoly', 'Antitrust regulators examine whether dominant digital ecosystems exercise monopoly power.', '反垄断监管机构审视占主导地位的数字生态是否行使垄断势力。', 'Антимонопольные органы оценивают рыночную власть цифровых платформ.'],
  // Additional Philosophy
  ['ontology', '/ɒnˈtɒlədʒi/', 'n.', 'C2', 'philosophy', 'Metaphysics', '本体论（探究“存在”之本质及实体分类的哲学分支）', 'онтология (учение о бытии и структуре сущего)', 'study of what exists', 'social and computational ontology', 'Computer scientists borrowed the term ontology to formalize structured knowledge graphs.', '计算机科学家借用“本体论”一词来形式化结构化知识图谱。', 'Информатика заимствовала понятие онтологии для формализации графов знаний.'],
  ['hermeneutics', '/ˌhɜːrməˈnjuːtɪks/', 'n.', 'C2', 'philosophy', 'Philosophy of Language', '诠释学（文本理解、语境解读与意义生成的哲学方法论）', 'герменевтика (теория и искусство толкования текстов)', 'art of interpretation', 'critical philosophical hermeneutics', 'Legal scholars rely on hermeneutics to interpret constitutional principles across eras.', '法学家依托诠释学跨越时代阐释宪法原则。', 'Юристы опираются на герменевтику при толковании норм в новых эпохах.'],
  ['deontology', '/ˌdiːɒnˈtɒlədʒi/', 'n.', 'C2', 'philosophy', 'Ethics', '义务论（依据行为本身是否合乎道德义务而非结果判断善恶）', 'деонтология (этика долга)', 'duty-based ethics', 'Kantian deontology', 'Medical privacy codes reflect deontology by safeguarding consent regardless of efficiency.', '医疗隐私规范体现了义务论精神，无论效率如何皆须守护知情同意。', 'Кодексы медицинской тайны отражают деонтологию, защищая согласие пациента.'],
  ['phenomenology', '/fəˌnɒmɪˈnɒlədʒi/', 'n.', 'C2', 'philosophy', 'Philosophy of Mind', '现象学（从第一人称视角严格描述意识体验结构的哲学传统）', 'феноменология (исследование структур сознательного опыта)', 'study of lived experience', 'Husserlian phenomenology', 'Clinical phenomenology captures how patients subjectively experience time during depression.', '临床现象学刻画患者在抑郁状态下对时间流逝的主观体验。', 'Клиническая феноменология описывает субъективное переживание времени.'],
  ['fallacy', '/ˈfæləsi/', 'n.', 'C1', 'philosophy', 'Logic', '逻辑谬误（看似合理但推理结构无效的论证缺陷）', 'логическая ошибка, софизм', 'broken logic', 'informal ad hominem fallacy', 'Identifying the straw-man fallacy sharpens analytical precision in CET-6 reading.', '识别稻草人谬误能敏锐提升六级阅读的逻辑判别力。', 'Распознавание логических ошибок повышает точность анализа в CET-6.'],
  // Additional Math & Physics
  ['variance', '/ˈveəriəns/', 'n.', 'B2', 'physics', 'Statistics & Probability', '方差（衡量随机变量观测值偏离均值离散程度的平方指标）', 'дисперсия (мера разброса значений относительно среднего)', 'spread of data', 'explained versus residual variance', 'High variance across small samples can mask subtle experimental effects.', '小样本中的高方差往往会掩盖细微的实验效应。', 'Высокая дисперсия в малых выборках способна скрыть реальный эффект.'],
  ['convergence', '/kənˈvɜːrdʒəns/', 'n.', 'C1', 'physics', 'Calculus & Analysis', '收敛（数列、级数或迭代算法逼近稳定极限的性质）', 'сходимость (приближение последовательности к пределу)', 'settling on one value', 'quadratic numerical convergence', 'Careful step-size tuning guarantees rapid convergence of gradient optimization.', '精细调节步长可确保梯度优化算法快速收敛。', 'Подбор шага гарантирует быструю сходимость градиентной оптимизации.'],
  ['thermodynamics', '/ˌθɜːrmoʊdaɪˈnæmɪks/', 'n.', 'B2', 'physics', 'Thermodynamics', '热力学（研究热量、功、熵与能量转换定律的物理学分支）', 'термодинамика', 'heat and energy physics', 'non-equilibrium thermodynamics', 'Thermodynamics sets an absolute ceiling on the conversion efficiency of thermal engines.', '热力学为热机的能量转换效率设定了绝对理论上限。', 'Термодинамика задаёт фундаментальный предел КПД тепловых машин.'],
  ['quantum decoherence', '/ˈkwɒntəm ˌdiːkoʊˈhɪərəns/', 'n. phr.', 'C2', 'physics', 'Quantum Physics', '量子退相干（量子系统因与环境相互作用而丧失相干叠加性的过程）', 'квантовая декогеренция', 'loss of quantum state', 'environment-induced quantum decoherence', 'Cryogenic shielding slows quantum decoherence inside superconducting processors.', '极低温屏蔽可延缓超导量子处理器内部的量子退相干过程。', 'Криогенное экранирование замедляет квантовую декогеренцию процессоров.'],
  ['bayesian', '/ˈbeɪziən/', 'adj.', 'C1', 'physics', 'Statistics & Probability', '贝叶斯的（随新实证证据动态更新先验概率的推断方法）', 'байесовский (обновление априорных вероятностей с учётом новых данных)', 'probability-updating', 'hierarchical Bayesian inference', 'Bayesian brain theories model perception as continuous updating of prior beliefs.', '贝叶斯大脑理论将知觉建模为对先验信念的持续概率更新。', 'Байесовские модели мозга описывают восприятие как обновление априорных оценок.'],
  ['causality', '/kɔːˈzæləti/', 'n.', 'C1', 'physics', 'Physics & Logic', '因果律（原因先于结果并决定结果的必然联系）', 'причинность, каузальность', 'cause and effect', 'relativistic and counterfactual causality', 'Observational correlation alone never establishes causality without controlled intervention.', '缺乏对照干预时，单纯的观测相关性永远无法确立因果关系。', 'Одна лишь корреляция без контроля не доказывает причинность.'],
];

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const expanded: AtomicCard[] = [
  ...FLAGSHIP_CARDS,
  ...EXTRA_ACADEMIC_ENTRIES.map((e): AtomicCard => ({
    id: `${e[4].slice(0, 3)}-${slugify(e[0])}`,
    headword: e[0],
    ipa: e[1],
    pos: e[2],
    level: e[3],
    domain: e[4],
    subdomain: e[5],
    meaningZh: e[6],
    meaningRu: e[7],
    registerVariants: {
      B1: e[8],
      B2: e[0],
      C1: `${e[0]} (academic register)`,
      C2: e[9],
    },
    examples: [
      {
        en: e[10],
        zh: e[11],
        ru: e[12],
        contextTag: e[5],
      },
    ],
    collocations: [],
    audioPath: `/audio/${e[4]}__${slugify(e[0])}.mp3`,
  })),
];

const packsDir = path.resolve(process.cwd(), 'public/data/packs');
const vocabDir = path.resolve(process.cwd(), 'public/data/vocab');
fs.mkdirSync(packsDir, { recursive: true });
fs.mkdirSync(vocabDir, { recursive: true });

const domains: MajorDomain[] = ['psychology', 'cet6', 'economics', 'philosophy', 'physics'];
for (const d of domains) {
  const subset = expanded.filter((c) => c.domain === d);
  fs.writeFileSync(path.join(packsDir, `${d}.json`), JSON.stringify(subset, null, 2), 'utf-8');
}

const levels: CefrLevel[] = ['B1', 'B2', 'C1', 'C2'];
for (const lvl of levels) {
  const subset = expanded.filter((c) => c.level === lvl);
  fs.writeFileSync(path.join(vocabDir, `${lvl.toLowerCase()}.json`), JSON.stringify(subset, null, 2), 'utf-8');
}

console.log(`Emitted ${expanded.length} cards across 5 domain packs and 4 CEFR level chunks.`);
