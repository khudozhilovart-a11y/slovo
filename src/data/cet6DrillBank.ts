export interface ListeningDrillItem {
  id: string;
  topicTag: string;
  titleZh: string;
  titleRu: string;
  scriptEn: string;
  dictationPromptEn: string;
  dictationAnswer: string;
  attitudeCue: string;
  paraphrasePair: { spoken: string; examOption: string };
  questions: Array<{
    id: string;
    promptEn: string;
    options: [string, string, string, string];
    answerIndex: number;
    explanationZh: string;
    explanationRu: string;
  }>;
}

export interface ClozeDrillWord {
  code: string;
  word: string;
  pos: 'n.' | 'v.' | 'adj.' | 'adv.';
  polarity: '+' | '-' | '0';
}

export interface ClozeDrillItem {
  id: string;
  topicTag: string;
  titleEn: string;
  titleZh: string;
  titleRu: string;
  segments: string[]; // length = blanks + 1
  wordBank: ClozeDrillWord[];
  answers: string[]; // codes
  explanationsZh: string[];
  explanationsRu: string[];
}

export interface ReadingDrillItem {
  id: string;
  topicTag: string;
  titleEn: string;
  titleZh: string;
  titleRu: string;
  paragraphs: string[];
  authorAttitude: { en: string; zh: string; ru: string };
  questions: Array<{
    id: string;
    promptEn: string;
    options: [string, string, string, string];
    answerIndex: number;
    extremeTraps: string[];
    evidenceEn: string;
    explanationZh: string;
    explanationRu: string;
  }>;
}

export interface TranslationDrillItem {
  id: string;
  topicTag: string;
  titleZh: string;
  titleRu: string;
  sourceZh: string;
  sourceRu: string;
  clauses: Array<{ zh: string; ru: string; hintEn: string }>;
  requiredKeywords: string[];
  modelC1En: string;
  techniques: Array<{ phrase: string; noteZh: string; noteRu: string }>;
}

export interface WritingDrillItem {
  id: string;
  genre: 'argumentative' | 'chart' | 'quote' | 'solution';
  titleZh: string;
  titleRu: string;
  taskEn: string;
  weakB1En: string;
  targetKeywords: string[];
  modelBand14En: string;
  skeletonFrames: string[];
  tipZh: string;
  tipRu: string;
}

export const LISTENING_DRILLS: ListeningDrillItem[] = [
  {
    id: 'dl-listen-01',
    topicTag: 'Cognitive Psychology',
    titleZh: '认知卸载与深度记忆留存',
    titleRu: 'Когнитивная разгрузка и долговременная память',
    scriptEn:
      'Many university students assume that photographing lecture slides helps them retain complex theories. However, controlled memory experiments reveal the opposite: when learners rely on cameras to store information, they unconsciously delegate encoding to their devices—a phenomenon psychologists term cognitive offloading. Ironically, students who take concise handwritten notes recall nearly thirty-five percent more conceptual links a week later.',
    dictationPromptEn: 'Psychologists refer to relying on digital devices to store memory as ______.',
    dictationAnswer: 'cognitive offloading',
    attitudeCue: 'However / Ironically',
    paraphrasePair: {
      spoken: 'unconsciously delegate encoding to their devices',
      examOption: 'shift mental storage onto external tools without realizing it',
    },
    questions: [
      {
        id: 'dl-listen-01-q1',
        promptEn: 'What do controlled memory experiments reveal about photographing lecture slides?',
        options: [
          'It doubles the speed of conceptual recall after one week.',
          'It leads students to shift mental storage onto external tools without realizing it.',
          'It eliminates the need for reviewing lecture materials before exams.',
          'It works better than handwritten notes for complex theories.',
        ],
        answerIndex: 1,
        explanationZh: '原文中 delegate encoding to their devices 对应选项 B 中的 shift mental storage onto external tools，属于典型六级同义替换。',
        explanationRu: 'Фраза «delegate encoding to their devices» в аудио синонимична варианту B («shift mental storage onto external tools»).',
      },
      {
        id: 'dl-listen-01-q2',
        promptEn: 'According to the speaker, which habit improves recall a week later?',
        options: [
          'Recording full audio lectures at high speed.',
          'Reviewing slide photos immediately after class.',
          'Writing brief notes by hand during lectures.',
          'Memorizing textbook definitions verbatim.',
        ],
        answerIndex: 2,
        explanationZh: '结尾句指出 take concise handwritten notes 的学生一周后概念联结回忆率高出近 35%。',
        explanationRu: 'В конце диктор отмечает, что краткие рукописные конспекты повышают запоминание концептуальных связей почти на 35%.',
      },
    ],
  },
  {
    id: 'dl-listen-02',
    topicTag: 'Behavioral Economics',
    titleZh: '默认选项如何重塑绿色消费决策',
    titleRu: 'Как опции по умолчанию меняют экологический выбор',
    scriptEn:
      'Policy makers often launch expensive awareness campaigns hoping citizens will switch to renewable electricity tariffs. Yet field studies across three European municipalities show that merely altering the default enrollment option boosts green-energy adoption from twelve percent to over sixty-eight percent. Rather than restricting freedom of choice, thoughtful choice architecture lowers the cognitive friction that causes people to procrastinate.',
    dictationPromptEn: 'Thoughtful ______ lowers the cognitive friction that causes procrastination.',
    dictationAnswer: 'choice architecture',
    attitudeCue: 'Yet / Rather than',
    paraphrasePair: {
      spoken: 'lowers the cognitive friction that causes people to procrastinate',
      examOption: 'reduces the mental effort that delays action',
    },
    questions: [
      {
        id: 'dl-listen-02-q1',
        promptEn: 'Why did green-energy adoption rise sharply in the three municipalities?',
        options: [
          'Electricity prices were reduced by sixty-eight percent.',
          'Citizens were fined for staying on conventional tariffs.',
          'The default enrollment setting was redesigned.',
          'Awareness campaigns were broadcast on national television.',
        ],
        answerIndex: 2,
        explanationZh: '转折词 Yet 后给出核心考点：仅改变默认选项（altering the default enrollment option）即让采纳率从 12% 升至 68% 以上。',
        explanationRu: 'После маркера «Yet» следует ключевой факт: изменение настройки по умолчанию подняло участие с 12% до более чем 68%.',
      },
      {
        id: 'dl-listen-02-q2',
        promptEn: 'How does the speaker characterize thoughtful choice architecture?',
        options: [
          'It secretly limits consumers from choosing freely.',
          'It reduces the mental effort that delays action.',
          'It replaces all government environmental regulations.',
          'It requires complex mathematical literacy from citizens.',
        ],
        answerIndex: 1,
        explanationZh: 'lowers the cognitive friction 对应 reduces the mental effort，causes people to procrastinate 对应 delays action。',
        explanationRu: '«lowers the cognitive friction» соответствует «reduces the mental effort», а прокрастинация — откладыванию действий.',
      },
    ],
  },
  {
    id: 'dl-listen-03',
    topicTag: 'Neuroscience & Sleep',
    titleZh: '碎片化睡眠与前额叶执行控制',
    titleRu: 'Фрагментированный сон и исполнительный контроль мозга',
    scriptEn:
      'People commonly assume that getting seven total hours of sleep guarantees sharp daytime focus. Crucially, neuroimaging research indicates that uninterrupted sleep continuity matters just as much as total duration. Even when total sleep time stays constant, repeated micro-awakenings triggered by late-night phone notifications impair prefrontal regulation, leaving individuals far more susceptible to impulsive errors the following morning.',
    dictationPromptEn: 'Neuroimaging research indicates that uninterrupted ______ matters as much as total duration.',
    dictationAnswer: 'sleep continuity',
    attitudeCue: 'Crucially / Even when',
    paraphrasePair: {
      spoken: 'more susceptible to impulsive errors',
      examOption: 'more prone to hasty mistakes',
    },
    questions: [
      {
        id: 'dl-listen-03-q1',
        promptEn: 'What common assumption does the neuroimaging research challenge?',
        options: [
          'Seven hours of total sleep automatically ensures sharp concentration.',
          'Phone notifications only affect teenagers during exam week.',
          'Prefrontal activity stops completely during deep sleep.',
          'Short daytime naps are harmful to memory consolidation.',
        ],
        answerIndex: 0,
        explanationZh: '首句给出常见误区，随后 Crucially 引出反驳：总时长 7 小时并不自动保证专注，睡眠连续性同样关键。',
        explanationRu: 'Первое предложение вводит миф, а слово «Crucially» опровергает его: важна не только длительность, но и непрерывность сна.',
      },
      {
        id: 'dl-listen-03-q2',
        promptEn: 'What consequence of repeated micro-awakenings is mentioned?',
        options: [
          'Complete loss of long-term biographical memory.',
          'Higher likelihood of making hasty mistakes the next morning.',
          'Permanent damage to auditory processing pathways.',
          'Increased alertness during late-evening study sessions.',
        ],
        answerIndex: 1,
        explanationZh: 'susceptible to impulsive errors 同义替换为 prone to / higher likelihood of hasty mistakes。',
        explanationRu: '«susceptible to impulsive errors» перефразировано как повышенная склонность к поспешным ошибкам.',
      },
    ],
  },
  {
    id: 'dl-listen-04',
    topicTag: 'Urban Sustainability',
    titleZh: '海绵城市微湿地与极端降雨缓冲',
    titleRu: '«Губчатые города» и буферизация ливней',
    scriptEn:
      'For decades, metropolitan engineers relied predominantly on concrete drainage tunnels to flush storm water out of city centers as rapidly as possible. Nevertheless, intensifying monsoon downpours have repeatedly overwhelmed rigid underground pipes. In response, planners are integrating permeable pavements and sunken pocket wetlands that absorb runoff locally, simultaneously cooling urban heat islands by up to three degrees Celsius.',
    dictationPromptEn: 'Planners are integrating ______ and sunken wetlands to absorb runoff locally.',
    dictationAnswer: 'permeable pavements',
    attitudeCue: 'Nevertheless / In response',
    paraphrasePair: {
      spoken: 'overwhelmed rigid underground pipes',
      examOption: 'exceeded the capacity of traditional drainage systems',
    },
    questions: [
      {
        id: 'dl-listen-04-q1',
        promptEn: 'Why are cities moving beyond concrete drainage tunnels alone?',
        options: [
          'Concrete materials are no longer legally permitted in urban zones.',
          'Heavier storm downpours have exceeded the capacity of traditional pipes.',
          'Underground tunnels raise urban temperatures by three degrees.',
          'Drainage networks cannot be constructed near residential districts.',
        ],
        answerIndex: 1,
        explanationZh: 'Nevertheless 强调更强季风暴雨屡次超出刚性地下管道承载力（overwhelmed rigid underground pipes）。',
        explanationRu: 'После «Nevertheless» объясняется, что усиление ливней перегружает традиционные бетонные трубы.',
      },
      {
        id: 'dl-listen-04-q2',
        promptEn: 'What additional benefit do sunken pocket wetlands provide?',
        options: [
          'They generate hydroelectric power for subway stations.',
          'They lower urban heat-island temperatures noticeably.',
          'They eliminate all municipal water-treatment costs.',
          'They double the speed of commuter road traffic.',
        ],
        answerIndex: 1,
        explanationZh: 'simultaneously 给出并列附加收益：可使城市热岛降温高达 3 摄氏度。',
        explanationRu: 'Слово «simultaneously» вводит второй плюс: снижение температуры городского острова тепла до 3 °C.',
      },
    ],
  },
  {
    id: 'dl-listen-05',
    topicTag: 'Philosophy of Science',
    titleZh: '心理学复制危机与预注册实验',
    titleRu: 'Кризис воспроизводимости и пререгистрация исследований',
    scriptEn:
      'When several headline psychological findings failed to replicate in large multi-lab trials, critics initially feared that behavioral science was fundamentally unreliable. On closer inspection, however, the real culprit was publication bias: journals overwhelmingly rewarded surprising positive results while leaving null findings unpublished. Today, study preregistration—publicly locking hypotheses and statistical methods before collecting data—is restoring methodological rigor across the discipline.',
    dictationPromptEn: 'Journals left null findings unpublished due to systemic ______.',
    dictationAnswer: 'publication bias',
    attitudeCue: 'On closer inspection, however',
    paraphrasePair: {
      spoken: 'locking hypotheses and statistical methods before collecting data',
      examOption: 'documenting research designs prior to gathering evidence',
    },
    questions: [
      {
        id: 'dl-listen-05-q1',
        promptEn: 'What did closer inspection identify as the primary cause of failed replications?',
        options: [
          'Insufficient funding for university psychology laboratories.',
          'Journals favoring eye-catching positive findings over null results.',
          'Students refusing to participate in multi-lab surveys.',
          'Outdated statistical software used in older studies.',
        ],
        answerIndex: 1,
        explanationZh: 'On closer inspection, however 后指出真正原因是发表偏倚（publication bias）：期刊偏好惊人阳性结果而忽视零结果。',
        explanationRu: 'После «On closer inspection, however» указана главная причина — систематическая предвзятость публикаций.',
      },
      {
        id: 'dl-listen-05-q2',
        promptEn: 'What does study preregistration require researchers to do?',
        options: [
          'Submit manuscripts anonymously to at least five journals.',
          'Document hypotheses and analytical plans before gathering data.',
          'Exclude all unexpected findings from published papers.',
          'Repeat every laboratory experiment three times before writing.',
        ],
        answerIndex: 1,
        explanationZh: '破折号后的同位语解释直接对应选项 B。',
        explanationRu: 'Определение в тире («locking hypotheses and statistical methods before collecting data») прямо соответствует варианту B.',
      },
    ],
  },
  {
    id: 'dl-listen-06',
    topicTag: 'Higher Education & AI',
    titleZh: '生成式 AI 时代的批判性评估能力',
    titleRu: 'Критическая оценка в эпоху генеративного ИИ',
    scriptEn:
      'As automated writing tools become ubiquitous on campuses, some educators advocate banning them outright during coursework. Yet longitudinal classroom trials suggest that outright prohibition rarely prepares graduates for modern analytical careers. Instead, universities achieving the strongest writing gains teach students to interrogate model outputs—verifying primary citations, detecting subtle logical leaps, and articulating an independent scholarly voice.',
    dictationPromptEn: 'Strong curricula train students to verify primary citations and detect subtle ______.',
    dictationAnswer: 'logical leaps',
    attitudeCue: 'Yet / Instead',
    paraphrasePair: {
      spoken: 'interrogate model outputs',
      examOption: 'critically audit AI-generated claims',
    },
    questions: [
      {
        id: 'dl-listen-06-q1',
        promptEn: 'What do longitudinal classroom trials suggest about banning AI writing tools completely?',
        options: [
          'It immediately improves citation accuracy in undergraduate essays.',
          'It fails to equip graduates for real-world analytical professions.',
          'It lowers university software licensing budgets significantly.',
          'It encourages students to read more printed reference books.',
        ],
        answerIndex: 1,
        explanationZh: 'Yet 后明确指出全面禁止（outright prohibition）难以让毕业生适应现代分析类职业。',
        explanationRu: 'После «Yet» говорится, что полный запрет редко готовит выпускников к современной аналитической работе.',
      },
      {
        id: 'dl-listen-06-q2',
        promptEn: 'Which instructional approach produced the strongest writing gains?',
        options: [
          'Replacing essays entirely with timed multiple-choice exams.',
          'Allowing students to submit unedited drafts generated by software.',
          'Training students to audit AI claims, verify sources, and build original arguments.',
          'Requiring every course to eliminate digital research databases.',
        ],
        answerIndex: 2,
        explanationZh: 'Instead 后的三项平行动作（verifying primary citations, detecting subtle logical leaps, articulating an independent voice）对应选项 C。',
        explanationRu: 'Три действия после «Instead» точно суммированы в варианте C.',
      },
    ],
  },
  {
    id: 'dl-listen-07',
    topicTag: 'Silver Economy',
    titleZh: '老龄化社会的适老化数字服务设计',
    titleRu: 'Доступный цифровой дизайн в стареющем обществе',
    scriptEn:
      'While mobile payment apps and online hospital booking have streamlined daily errands for younger commuters, rapid digitization has inadvertently erected barriers for older adults. Remarkably, usability labs found that simplifying interfaces—using legible typography, clear verbal prompts, and predictable navigation—boosted task completion not only among seniors over seventy, but also among hurried commuters of every age.',
    dictationPromptEn: 'Rapid digitization has inadvertently erected ______ for older adults.',
    dictationAnswer: 'barriers',
    attitudeCue: 'While / Remarkably',
    paraphrasePair: {
      spoken: 'boosted task completion ... among hurried commuters of every age',
      examOption: 'improved usability across all age groups',
    },
    questions: [
      {
        id: 'dl-listen-07-q1',
        promptEn: 'What unintended side effect of rapid digitization is noted by the speaker?',
        options: [
          'Hospitals have reduced the number of outpatient appointments.',
          'Older citizens face new obstacles when handling routine services.',
          'Younger commuters spend more time waiting in bank queues.',
          'Mobile payment networks experience frequent security outages.',
        ],
        answerIndex: 1,
        explanationZh: 'inadvertently erected barriers for older adults 对应选项 B（给老年人办理日常事务带来新障碍）。',
        explanationRu: '«inadvertently erected barriers for older adults» означает появление новых препятствий для пожилых граждан.',
      },
      {
        id: 'dl-listen-07-q2',
        promptEn: 'What was remarkable about the usability-lab findings?',
        options: [
          'Older users preferred smaller fonts on compact screens.',
          'Clearer, calmer interface design benefited users of every age group.',
          'Voice prompts slowed down task completion for young adults.',
          'Seniors preferred visiting offices in person regardless of design.',
        ],
        answerIndex: 1,
        explanationZh: 'Remarkably 引出“路缘切口效应”：更清晰友好的界面不仅帮助 70 岁以上长者，也惠及所有年龄段用户。',
        explanationRu: 'После «Remarkably» подчёркивается, что понятный интерфейс помог пользователям всех возрастов.',
      },
    ],
  },
  {
    id: 'dl-listen-08',
    topicTag: 'Public Health & Psychology',
    titleZh: '自然接触与城市居民注意力恢复',
    titleRu: 'Контакт с природой и восстановление внимания горожан',
    scriptEn:
      'Attention restoration theory posits that navigating dense traffic and constant notifications continuously drains directed executive focus. Conversely, spending just twenty minutes walking along a tree-lined canal engages effortless fascination, allowing overworked neural circuits to replenish. Notably, participants did not need remote wilderness hikes; even modest neighborhood parks yielded measurable drops in stress hormone levels.',
    dictationPromptEn: 'Navigating dense traffic continuously drains directed ______.',
    dictationAnswer: 'executive focus',
    attitudeCue: 'Conversely / Notably',
    paraphrasePair: {
      spoken: 'even modest neighborhood parks yielded measurable drops in stress hormone levels',
      examOption: 'small local green spaces can noticeably lower physiological stress',
    },
    questions: [
      {
        id: 'dl-listen-08-q1',
        promptEn: 'According to attention restoration theory, why does a twenty-minute walk among trees help?',
        options: [
          'It forces the brain to memorize complex spatial routes.',
          'It gives overworked focus circuits a chance to recover effortlessly.',
          'It replaces the need for regular cardiovascular exercise.',
          'It increases adrenaline levels during afternoon work.',
        ],
        answerIndex: 1,
        explanationZh: 'Conversely 指出柔和自然景观引发无意识专注，让过度消耗的神经回路得以恢复（replenish）。',
        explanationRu: 'После «Conversely» объясняется, что прогулка среди деревьев позволяет перегруженным нейронным сетям восстановиться.',
      },
      {
        id: 'dl-listen-08-q2',
        promptEn: 'What does the speaker emphasize with the word "notably"?',
        options: [
          'Wilderness expeditions are far superior to city parks.',
          'Small neighborhood parks are enough to measurably lower stress.',
          'Stress hormones remain unchanged unless walks exceed two hours.',
          'Only rural residents experience attention restoration.',
        ],
        answerIndex: 1,
        explanationZh: 'Notably 后强调无需远赴荒野，社区小公园即可带来可测量的压力激素下降。',
        explanationRu: 'Слово «Notably» выделяет вывод: даже небольшие районные парки заметно снижают уровень гормонов стресса.',
      },
    ],
  },
  {
    id: 'dl-listen-09',
    topicTag: 'Education & Micro-Credentials',
    titleZh: '高校微证书与跨学科复合能力培养',
    titleRu: 'Микроквалификации в вузах и междисциплинарные навыки',
    scriptEn:
      'Traditional four-year degree programs often struggle to update curricula as fast as emerging industries evolve. Rather than replacing foundational majors, however, progressive universities are introducing stackable micro-credentials—short, project-based modules in data ethics, clinical communication, or sustainable design. Employers report that graduates who pair deep disciplinary theory with verified practical modules adapt nearly twice as quickly during their first year on the job.',
    dictationPromptEn: 'Progressive universities are introducing stackable ______ alongside foundational majors.',
    dictationAnswer: 'micro-credentials',
    attitudeCue: 'Rather than / however',
    paraphrasePair: {
      spoken: 'adapt nearly twice as quickly during their first year on the job',
      examOption: 'transition far more smoothly into early career roles',
    },
    questions: [
      {
        id: 'dl-listen-09-q1',
        promptEn: 'How are progressive universities using stackable micro-credentials?',
        options: [
          'To abolish traditional four-year academic degrees altogether.',
          'To complement foundational majors with agile project-based modules.',
          'To shorten university study to six months for every student.',
          'To replace final examinations with informal employer interviews.',
        ],
        answerIndex: 1,
        explanationZh: 'Rather than replacing foundational majors 后指出微证书用于补充主修学科，选 B。',
        explanationRu: 'После «Rather than replacing» подчёркивается, что модули дополняют, а не заменяют базовую специальность (B).',
      },
      {
        id: 'dl-listen-09-q2',
        promptEn: 'What do employers observe about graduates who combine theory with verified practical modules?',
        options: [
          'They demand twice the starting salary of other graduates.',
          'They transition far more smoothly into early career roles.',
          'They prefer remote freelance work over corporate teams.',
          'They struggle to apply theoretical principles in practice.',
        ],
        answerIndex: 1,
        explanationZh: 'adapt nearly twice as quickly 同义替换为 transition far more smoothly。',
        explanationRu: '«adapt nearly twice as quickly» перефразировано как более плавный переход к работе (B).',
      },
    ],
  },
  {
    id: 'dl-listen-10',
    topicTag: 'Acoustic Ecology',
    titleZh: '城市声景设计与安静公共空间的认知红利',
    titleRu: 'Городской звуковой ландшафт и когнитивная польза тишины',
    scriptEn:
      'Urban planners typically measure environmental health through air quality and green canopy coverage, yet acoustic pollution rarely receives equal scrutiny. Continuous low-frequency traffic rumble elevates baseline cortisol even while residents consciously tune it out. Consequently, acoustic ecologists are redesigning city plazas with terraced timber baffles and flowing water features that mask harsh mechanical noise, restoring conversational clarity and calm focus.',
    dictationPromptEn: 'Continuous low-frequency traffic rumble elevates baseline ______ even when ignored.',
    dictationAnswer: 'cortisol',
    attitudeCue: 'yet / Consequently',
    paraphrasePair: {
      spoken: 'elevates baseline cortisol even while residents consciously tune it out',
      examOption: 'triggers physiological stress even when people stop noticing the noise',
    },
    questions: [
      {
        id: 'dl-listen-10-q1',
        promptEn: 'What overlooked effect of continuous traffic rumble does the speaker highlight?',
        options: [
          'It triggers physiological stress even when residents stop consciously noticing it.',
          'It improves speech clarity across open public plazas.',
          'It disappears completely once people wear ordinary headphones.',
          'It affects only residents living above the tenth floor.',
        ],
        answerIndex: 0,
        explanationZh: 'elevates baseline cortisol 对应 triggers physiological stress，tune it out 对应 stop noticing。',
        explanationRu: 'Повышение базового кортизола даже при привыкании к шуму соответствует варианту A.',
      },
      {
        id: 'dl-listen-10-q2',
        promptEn: 'How are acoustic ecologists mitigating harsh mechanical noise in city plazas?',
        options: [
          'By banning all pedestrian conversations near main avenues.',
          'By installing terraced timber barriers and water features that soften urban sound.',
          'By enclosing every neighborhood park inside glass domes.',
          'By broadcasting classical music through street loudspeakers.',
        ],
        answerIndex: 1,
        explanationZh: 'Consequently 后提到木质阶梯挡板与流水景观用于遮蔽刺耳机械噪音，选 B。',
        explanationRu: 'После «Consequently» указаны деревянные экраны и водные элементы для маскировки механического шума (B).',
      },
    ],
  },
];

export const CLOZE_DRILLS: ClozeDrillItem[] = [
  {
    id: 'dl-cloze-01',
    topicTag: 'Cognitive Psychology',
    titleEn: 'Desirable Difficulty in University Learning',
    titleZh: '大学深度学习中的“良性困难”效应',
    titleRu: '«Желаемая трудность» в университетском обучении',
    segments: [
      'Students often equate smooth, effortless rereading with genuine mastery. Yet cognitive psychologists have long demonstrated that strategies which feel ',
      ' in the moment frequently yield fragile recall weeks later. By contrast, introducing what researchers call "desirable difficulties"—such as spacing study sessions apart or retrieving concepts from memory without ',
      ' notes—compels the brain to reconstruct pathways actively. Initially, this approach can feel ',
      ' because learners make more errors during practice. Nevertheless, longitudinal classroom studies confirm that active retrieval ',
      ' retention dramatically over an entire semester. When instructors interleave related problem types rather than grouping identical drills together, students learn to ',
      ' subtle structural differences across questions. Crucially, the goal is not to create arbitrary confusion, which merely ',
      ' motivation; rather, effective difficulty must remain calibrated to the learner’s current ',
      '. Once students recognize that momentary struggle signals neural growth rather than personal ',
      ', they adopt more resilient study habits that ',
      ' far beyond a single final exam, fostering durable academic ',
      '.',
    ],
    wordBank: [
      { code: 'A', word: 'accessible', pos: 'adj.', polarity: '+' },
      { code: 'B', word: 'competence', pos: 'n.', polarity: '+' },
      { code: 'C', word: 'consulting', pos: 'v.', polarity: '0' },
      { code: 'D', word: 'discern', pos: 'v.', polarity: '+' },
      { code: 'E', word: 'erodes', pos: 'v.', polarity: '-' },
      { code: 'F', word: 'extend', pos: 'v.', polarity: '0' },
      { code: 'G', word: 'fluency', pos: 'n.', polarity: '+' },
      { code: 'H', word: 'frustrating', pos: 'adj.', polarity: '-' },
      { code: 'I', word: 'inadequacy', pos: 'n.', polarity: '-' },
      { code: 'J', word: 'passively', pos: 'adv.', polarity: '-' },
      { code: 'K', word: 'reinforces', pos: 'v.', polarity: '+' },
      { code: 'L', word: 'seamless', pos: 'adj.', polarity: '+' },
      { code: 'M', word: 'autonomy', pos: 'n.', polarity: '+' },
      { code: 'N', word: 'rigidly', pos: 'adv.', polarity: '-' },
      { code: 'O', word: 'temporarily', pos: 'adv.', polarity: '0' },
    ],
    answers: ['L', 'C', 'H', 'K', 'D', 'E', 'B', 'I', 'F', 'M'],
    explanationsZh: [
      'feel 后接形容词作表语，与上文 smooth, effortless 呼应，选 L (seamless，顺畅无阻的)。',
      '介词 without 后接动名词，without consulting notes 表示“不翻看笔记”，选 C。',
      '后文 because learners make more errors 提示负面体验形容词，选 H (frustrating，令人挫败的)。',
      '单数主语 active retrieval 后缺第三人称单数及物动词，“巩固记忆”选 K (reinforces)。',
      'learn to 后接动词原形，“辨别细微结构差异”固定搭配选 D (discern)。',
      '定语从句缺三单动词，与“任意制造困惑”匹配负面动词“侵蚀动力”，选 E (erodes)。',
      'current 后接名词，“与当前能力水平校准”选 B (competence)。',
      'personal 后接贬义名词，与 neural growth 对比，选 I (inadequacy，能力不足)。',
      '定语从句先行词 habits 为复数，缺动词原形，extend far beyond 表示“远远超越”，选 F。',
      'academic 后接正面抽象名词，“培养持久的学术自主力”选 M (autonomy)。',
    ],
    explanationsRu: [
      'После feel нужно прилагательное, перекликающееся с smooth/effortless: L (seamless).',
      'После предлога without нужен герундий: without consulting notes — C.',
      'Причина «больше ошибок на практике» задаёт отрицательное прилагательное: H (frustrating).',
      'Глагол в 3-м лице ед. ч. к подлежащему active retrieval: K (reinforces).',
      'После learn to нужен инфинитив «различать тонкие структурные отличия»: D (discern).',
      'Отрицательный глагол в 3-м лице ед. ч. («подрывает мотивацию»): E (erodes).',
      'Существительное после current («текущий уровень компетенции»): B (competence).',
      'Контраст с neural growth требует негативного существительного: I (inadequacy).',
      'Устойчивое сочетание extend far beyond («выходить далеко за рамки»): F.',
      'Позитивное абстрактное существительное «академическая самостоятельность»: M (autonomy).',
    ],
  },
  {
    id: 'dl-cloze-02',
    topicTag: 'Economics & Innovation',
    titleEn: 'Why Circular Supply Chains Outperform Linear Models',
    titleZh: '为何循环供应链优于传统线性模式',
    titleRu: 'Почему циклические цепочки поставок превосходят линейные',
    segments: [
      'Throughout the twentieth century, industrial manufacturing followed a linear path: extract raw materials, assemble goods, and ',
      ' them once worn out. As commodity prices grew increasingly ',
      ', forward-looking enterprises began questioning whether waste was truly unavoidable. Under a circular model, products are engineered for modular repair so that valuable components can be ',
      ' rather than incinerated. Although redesigning factories requires substantial ',
      ' investment, long-term ledger audits show that firms dramatically ',
      ' their exposure to supply shocks. Moreover, consumers have become far more ',
      ' of superficial sustainability slogans, rewarding brands that publish ',
      ' lifecycle data. Regulators are also accelerating the shift by introducing right-to-repair statutes that ',
      ' manufacturers to supply spare parts for up to a decade. Ultimately, circular design aligns ecological ',
      ' with commercial ',
      '.',
    ],
    wordBank: [
      { code: 'A', word: 'compel', pos: 'v.', polarity: '0' },
      { code: 'B', word: 'discard', pos: 'v.', polarity: '-' },
      { code: 'C', word: 'mitigate', pos: 'v.', polarity: '+' },
      { code: 'D', word: 'reclaimed', pos: 'v.', polarity: '+' },
      { code: 'E', word: 'skeptical', pos: 'adj.', polarity: '-' },
      { code: 'F', word: 'stewardship', pos: 'n.', polarity: '+' },
      { code: 'G', word: 'upfront', pos: 'adj.', polarity: '0' },
      { code: 'H', word: 'verifiable', pos: 'adj.', polarity: '+' },
      { code: 'I', word: 'viability', pos: 'n.', polarity: '+' },
      { code: 'J', word: 'volatile', pos: 'adj.', polarity: '-' },
      { code: 'K', word: 'abruptly', pos: 'adv.', polarity: '-' },
      { code: 'L', word: 'fragmented', pos: 'adj.', polarity: '-' },
      { code: 'M', word: 'amplifies', pos: 'v.', polarity: '0' },
      { code: 'N', word: 'surplus', pos: 'n.', polarity: '+' },
      { code: 'O', word: 'endure', pos: 'v.', polarity: '+' },
    ],
    answers: ['B', 'J', 'D', 'G', 'C', 'E', 'H', 'A', 'F', 'I'],
    explanationsZh: [
      '与 extract, assemble 构成三连动词原形，“用旧即丢弃”选 B (discard)。',
      'grew increasingly 后接形容词，“大宗商品价格日益波动”选 J (volatile)。',
      'can be 后接过去分词构成被动语态，“有价值部件得以回收再利用”选 D (reclaimed)。',
      '修饰 investment，“前期先期投入”高频经管搭配选 G (upfront)。',
      '主语 firms 为复数，mitigate exposure to shocks（降低冲击风险）为六级黄金搭配，选 C。',
      'be skeptical of（对……持怀疑态度）固定搭配，对应 superficial slogans，选 E。',
      '修饰 lifecycle data，“可核验的生命周期数据”选 H (verifiable)。',
      'statutes that 后接动词原形，compel sb. to do（强制要求某方做）选 A。',
      'ecological 后接名词，“生态守护责任”选 F (stewardship)。',
      'commercial 后接名词，“商业可行性”选 I (viability)。',
    ],
    explanationsRu: [
      'Третий однородный инфинитив после extract и assemble («выбрасывать»): B (discard).',
      'Прилагательное после grew increasingly («волатильные цены»): J (volatile).',
      'Причастие прошедшего времени в пассиве («извлекаться повторно»): D (reclaimed).',
      'Устойчивое финансовое сочетание upfront investment («первоначальные вложения»): G.',
      'Классическая коллокация mitigate exposure to shocks («смягчить уязвимость»): C.',
      'Фиксированный предлог skeptical of («скептически относиться к»): E.',
      'Прилагательное к lifecycle data («проверяемые данные»): H (verifiable).',
      'Глагол к множественному statutes: compel manufacturers to supply — A.',
      'Устойчивое сочетание ecological stewardship («экологическая ответственность»): F.',
      'Парное существительное commercial viability («коммерческая жизнеспособность»): I.',
    ],
  },
  {
    id: 'dl-cloze-03',
    topicTag: 'Social Psychology',
    titleEn: 'Micro-Interactions and Urban Social Trust',
    titleZh: '微互动如何滋养城市社会信任',
    titleRu: 'Микровзаимодействия и социальное доверие в мегаполисах',
    segments: [
      'Urban loneliness is frequently attributed to crowded schedules and digital distraction. Yet sociologists emphasize that a city’s emotional climate also depends heavily on "weak ties"—brief, ',
      ' exchanges with baristas, neighbors, and fellow commuters. Unlike close friendships that require intense emotional ',
      ', these passing encounters cost almost no effort while steadily ',
      ' a sense of civic belonging. When neighborhoods lose walkable plazas and local libraries, residents experience fewer ',
      ' conversations, causing mutual suspicion to ',
      '. Field experiments in which commuters were gently encouraged to greet seatmates showed that participants consistently ',
      ' how warmly strangers would respond. Far from being ',
      ' to polite conversation, most passengers reported noticeably brighter moods afterward. Urban planners therefore argue that investing in welcoming public benches and shaded courtyards is not a decorative ',
      ', but a vital piece of social ',
      ' that keeps diverse communities ',
      '.',
    ],
    wordBank: [
      { code: 'A', word: 'averse', pos: 'adj.', polarity: '-' },
      { code: 'B', word: 'cohesive', pos: 'adj.', polarity: '+' },
      { code: 'C', word: 'cordial', pos: 'adj.', polarity: '+' },
      { code: 'D', word: 'cultivating', pos: 'v.', polarity: '+' },
      { code: 'E', word: 'infrastructure', pos: 'n.', polarity: '0' },
      { code: 'F', word: 'luxury', pos: 'n.', polarity: '0' },
      { code: 'G', word: 'mount', pos: 'v.', polarity: '-' },
      { code: 'H', word: 'spontaneous', pos: 'adj.', polarity: '+' },
      { code: 'I', word: 'underestimated', pos: 'v.', polarity: '-' },
      { code: 'J', word: 'upkeep', pos: 'n.', polarity: '0' },
      { code: 'K', word: 'abundant', pos: 'adj.', polarity: '+' },
      { code: 'L', word: 'reluctantly', pos: 'adv.', polarity: '-' },
      { code: 'M', word: 'dissipate', pos: 'v.', polarity: '-' },
      { code: 'N', word: 'outweighed', pos: 'v.', polarity: '0' },
      { code: 'O', word: 'rigorously', pos: 'adv.', polarity: '0' },
    ],
    answers: ['C', 'J', 'D', 'H', 'G', 'I', 'A', 'F', 'E', 'B'],
    explanationsZh: [
      '修饰 exchanges，与 brief 并列，“友善热情的短暂交流”选 C (cordial)。',
      'emotional 后接名词，“情感维系投入”选 J (upkeep)。',
      'while 后接现在分词作伴随状语，“稳步培育归属感”选 D (cultivating)。',
      '修饰 conversations，“自发偶遇的对话”选 H (spontaneous)。',
      'cause suspicion to 后接动词原形，“导致猜忌上升”选 G (mount)。',
      '主句过去时，“持续低估了陌生人的友善回应”选 I (underestimated)。',
      'be averse to（反感、抗拒）固定介词搭配，选 A。',
      'not a decorative luxury（并非装饰性奢侈品）构成 not...but 对比，选 F。',
      'social infrastructure（社会基础设施）为社会学高频核心术语，选 E。',
      'keep communities 后接形容词作宾补，“保持多元社区凝聚力”选 B (cohesive)。',
    ],
    explanationsRu: [
      'Прилагательное к exchanges («дружелюбные краткие обмены»): C (cordial).',
      'Существительное после emotional («эмоциональное поддержание»): J (upkeep).',
      'Причастие после while («постепенно взращивая чувство принадлежности»): D (cultivating).',
      'Прилагательное к conversations («спонтанные беседы»): H (spontaneous).',
      'Инфинитив после cause suspicion to («нарастать»): G (mount).',
      'Прошедшее время («систематически недооценивали»): I (underestimated).',
      'Устойчивое управление averse to («испытывать неприязнь к»): A.',
      'Контраст not a decorative luxury («не декоративная роскошь»): F.',
      'Социологический термин social infrastructure («социальная инфраструктура»): E.',
      'Прилагательное-предикатив после keep communities («сплочёнными»): B (cohesive).',
    ],
  },
  {
    id: 'dl-cloze-04',
    topicTag: 'Cognitive Neuroscience',
    titleEn: 'Why Deep Reading Requires Unhurried Mental Space',
    titleZh: '深度阅读为何需要从容的认知留白',
    titleRu: 'Почему глубокое чтение требует неторопливого ментального пространства',
    segments: [
      'Skimming headlines and rapid chat threads trains the brain to hunt for isolated keywords at breakneck speed. While this habit proves ',
      ' when triaging urgent emails, neuroscientists warn that it can gradually ',
      ' the neural circuitry required for sustained, analytical reading. Unlike simple decoding, deep reading invites the mind to ',
      ' complex arguments, verify hidden assumptions, and experience genuine ',
      ' with unfamiliar perspectives. When readers constantly switch tabs every thirty seconds, working memory becomes ',
      ', leaving little bandwidth for long-term conceptual synthesis. Encouragingly, longitudinal campus interventions show that even brief daily sessions of ',
      ' print reading can rapidly ',
      ' mental endurance. Students who set aside twenty distraction-free minutes each evening not only comprehend dense scholarly prose more ',
      ', but also write essays marked by stronger structural ',
      ' and intellectual ',
      '.',
    ],
    wordBank: [
      { code: 'A', word: 'coherence', pos: 'n.', polarity: '+' },
      { code: 'B', word: 'empathy', pos: 'n.', polarity: '+' },
      { code: 'C', word: 'erode', pos: 'v.', polarity: '-' },
      { code: 'D', word: 'effortlessly', pos: 'adv.', polarity: '+' },
      { code: 'E', word: 'evaluate', pos: 'v.', polarity: '+' },
      { code: 'F', word: 'fragmented', pos: 'adj.', polarity: '-' },
      { code: 'G', word: 'practical', pos: 'adj.', polarity: '+' },
      { code: 'H', word: 'restore', pos: 'v.', polarity: '+' },
      { code: 'I', word: 'rigor', pos: 'n.', polarity: '+' },
      { code: 'J', word: 'uninterrupted', pos: 'adj.', polarity: '+' },
      { code: 'K', word: 'abruptly', pos: 'adv.', polarity: '-' },
      { code: 'L', word: 'neglected', pos: 'v.', polarity: '-' },
      { code: 'M', word: 'superficial', pos: 'adj.', polarity: '-' },
      { code: 'N', word: 'amplify', pos: 'v.', polarity: '0' },
      { code: 'O', word: 'fatigue', pos: 'n.', polarity: '-' },
    ],
    answers: ['G', 'C', 'E', 'B', 'F', 'J', 'H', 'D', 'A', 'I'],
    explanationsZh: [
      'proves 后接表语形容词，“处理紧急邮件时很实用”选 G (practical)。',
      'can gradually 后接动词原形，warning 提示负面词，“侵蚀神经回路”选 C (erode)。',
      'invite the mind to 后接动词原形，“评估复杂论点”选 E (evaluate)。',
      'genuine 后接正面名词，“对陌生视角产生真正共情”选 B (empathy)。',
      'becomes 后接贬义形容词，“工作记忆变得支离破碎”选 F (fragmented)。',
      '修饰 print reading，“不被打断的纸质阅读”选 J (uninterrupted)。',
      'can rapidly 后接动词原形，“迅速恢复心智耐力”选 H (restore)。',
      '修饰动词 comprehend，需副词，“更游刃有余地理解”选 D (effortlessly)。',
      'structural 后接名词，“更强的结构连贯性”选 A (coherence)。',
      'intellectual 后接名词，“学术严谨度”选 I (rigor)。',
    ],
    explanationsRu: [
      'Прилагательное после proves («практичной при сортировке писем»): G (practical).',
      'Негативный глагол после warn («постепенно подтачивать»): C (erode).',
      'Инфинитив («оценивать сложные аргументы»): E (evaluate).',
      'Существительное после genuine («эмпатию к новым взглядам»): B (empathy).',
      'Прилагательное («фрагментированной»): F (fragmented).',
      'Прилагательное к print reading («непрерывного чтения»): J (uninterrupted).',
      'Инфинитив («восстанавливать умственную выносливость»): H (restore).',
      'Наречие к comprehend («легче и свободнее»): D (effortlessly).',
      'Устойчивое сочетание structural coherence («структурная связность»): A.',
      'Академическая пара intellectual rigor («интеллектуальная строгость»): I.',
    ],
  },
];

export const READING_DRILLS: ReadingDrillItem[] = [
  {
    id: 'dl-read-01',
    topicTag: 'Behavioral Science',
    titleEn: 'The Paradox of Hyper-Personalized Algorithms',
    titleZh: '过度个性化推荐算法的“探索悖论”',
    titleRu: 'Парадокс гиперперсонализированных алгоритмов',
    paragraphs: [
      'Recommendation engines promise to save users from decision fatigue by predicting their preferences with uncanny speed. In the short term, clicking through tailor-made playlists and curated reading feeds feels unmistakably convenient. Yet behavioral scientists studying long-term media consumption have identified a subtle trade-off: when platforms optimize purely for immediate engagement, they steadily narrow the horizon of unfamiliar ideas a user ever encounters.',
      'This narrowing effect is rarely experienced as coercion. Rather, it operates through gentle frictionlessness—reinforcing past tastes until intellectual curiosity atrophies from disuse. In a twelve-month field study comparing two news-feed designs, readers exposed to a modest fifteen-percent "serendipity quota" of cross-disciplinary articles initially clicked slightly less often, but later reported significantly higher satisfaction and stronger recall of public-policy issues.',
      'The implication for technology designers is nuanced. Personalization need not be abandoned; rather, humane algorithms should balance relevance with calibrated surprise, treating human taste not as a static archive to be mirrored, but as an evolving capacity worth stretching.',
    ],
    authorAttitude: {
      en: 'Balanced and constructively critical — affirms convenience while advocating calibrated serendipity',
      zh: '理性审慎且具建设性——肯定算法便捷，同时主张引入适度“意外发现”以拓展认知视野',
      ru: 'Сбалансированная и конструктивно-критическая — признаёт удобство, но защищает дозированную новизну',
    },
    questions: [
      {
        id: 'dl-read-01-q1',
        promptEn: 'What subtle trade-off of engagement-optimized algorithms do behavioral scientists highlight?',
        options: [
          'They completely abolish users’ ability to make independent choices.',
          'They gradually shrink the range of unfamiliar perspectives users encounter.',
          'They force readers to pay higher fees for curated newsletters.',
          'They intentionally conceal breaking public-policy announcements.',
        ],
        answerIndex: 1,
        extremeTraps: ['completely abolish', 'intentionally conceal'],
        evidenceEn:
          'when platforms optimize purely for immediate engagement, they steadily narrow the horizon of unfamiliar ideas a user ever encounters.',
        explanationZh: 'A 项含极端词 completely abolish，原文明确说并非强制；B 项精准对应 steadily narrow the horizon of unfamiliar ideas。',
        explanationRu: 'Вариант A содержит крайнюю ловушку «completely abolish»; вариант B точно передаёт «steadily narrow the horizon of unfamiliar ideas».',
      },
      {
        id: 'dl-read-01-q2',
        promptEn: 'What did the twelve-month study show about adding a 15% serendipity quota?',
        options: [
          'It immediately boosted daily clicks while lowering long-term enjoyment.',
          'It caused most participants to quit reading online news entirely.',
          'It slightly reduced initial clicks yet deepened satisfaction and policy recall later.',
          'It worked only for readers who already studied behavioral science.',
        ],
        answerIndex: 2,
        extremeTraps: ['quit ... entirely', 'worked only for'],
        evidenceEn:
          'initially clicked slightly less often, but later reported significantly higher satisfaction and stronger recall of public-policy issues.',
        explanationZh: '第二段转折句直接对应 C 项；B/D 均含有典型六级绝对化干扰词（entirely / only）。',
        explanationRu: 'Контраст во втором абзаце прямо соответствует C; варианты B и D используют крайние дистракторы (entirely / only).',
      },
      {
        id: 'dl-read-01-q3',
        promptEn: 'What does the author recommend in the final paragraph?',
        options: [
          'Outlawing personalization software across all digital media.',
          'Treating user preferences as fixed patterns that never change.',
          'Combining personal relevance with intentional exposure to fresh domains.',
          'Replacing algorithmic feeds exclusively with printed broadsheets.',
        ],
        answerIndex: 2,
        extremeTraps: ['Outlawing ... all', 'never change', 'exclusively'],
        evidenceEn:
          'Personalization need not be abandoned; rather, humane algorithms should balance relevance with calibrated surprise.',
        explanationZh: '末段明确反对一刀切废除，主张相关性与“校准后的惊喜”并行，选 C。',
        explanationRu: 'Автор не предлагает запрещать персонализацию, а советует сочетать релевантность с дозированной новизной (C).',
      },
    ],
  },
  {
    id: 'dl-read-02',
    topicTag: 'Psychology & Learning',
    titleEn: 'Why Bilingual Brains Excel at Executive Switching',
    titleZh: '双语大脑为何擅长执行功能切换',
    titleRu: 'Почему билингвальный мозг эффективнее переключает внимание',
    paragraphs: [
      'A century ago, educational theorists worried that raising or educating students in multiple languages might divide mental resources and slow verbal mastery. Modern cognitive neuroscience has thoroughly overturned that assumption. Brain imaging demonstrates that when fluent bilinguals read or converse in one language, their other lexical system remains quietly active in the background.',
      'Managing two co-activated languages requires the brain’s anterior cingulate cortex and dorsolateral prefrontal networks to continuously select target words while inhibiting interference. Over years of study—even among university students who acquire a second academic language in adulthood—this quiet mental juggling strengthens attentional control and reduces the cognitive penalty of switching between complex analytical tasks.',
      'Researchers caution, however, against romanticizing bilingualism as a magic cure-all. The executive advantage emerges most reliably among learners who actively alternate between languages in substantive contexts rather than passively recognizing isolated vocabulary lists.',
    ],
    authorAttitude: {
      en: 'Evidence-driven and measured — validates neural benefits while noting active-use boundary conditions',
      zh: '客观实证且严谨克制——肯定神经机制收益，同时指出须在真实深度语境中主动切换方能显现',
      ru: 'Доказательная и взвешенная — подтверждает пользу для мозга, но указывает условие активной практики',
    },
    questions: [
      {
        id: 'dl-read-02-q1',
        promptEn: 'How has modern cognitive neuroscience responded to early fears about multilingual learning?',
        options: [
          'It confirmed that speaking two languages slows verbal development permanently.',
          'It proved that both language systems stay concurrently active rather than causing harm.',
          'It revealed that adult learners can never activate prefrontal networks.',
          'It suggested separating languages strictly until university graduation.',
        ],
        answerIndex: 1,
        extremeTraps: ['permanently', 'can never'],
        evidenceEn:
          'Modern cognitive neuroscience has thoroughly overturned that assumption... their other lexical system remains quietly active in the background.',
        explanationZh: '首段直接否定早期担忧，指出双语词汇系统在后台持续协同激活，选 B。',
        explanationRu: 'Современная нейронаука опровергла прежние опасения и показала фоновую соактивацию обеих языковых систем (B).',
      },
      {
        id: 'dl-read-02-q2',
        promptEn: 'According to the passage, under what condition does the executive advantage appear most reliably?',
        options: [
          'When learners memorize isolated word lists without speaking or reading.',
          'Only when a person grows up bilingual before age five.',
          'When learners actively switch between languages in meaningful tasks.',
          'When students avoid learning grammar rules altogether.',
        ],
        answerIndex: 2,
        extremeTraps: ['Only when', 'altogether'],
        evidenceEn:
          'The executive advantage emerges most reliably among learners who actively alternate between languages in substantive contexts.',
        explanationZh: '末段限定边界条件：须在实质性语境中主动切换语言（actively alternate in substantive contexts），而非被动背孤立词表。',
        explanationRu: 'В последнем абзаце уточняется: преимущество проявляется при активном переключении языков в содержательных задачах (C).',
      },
    ],
  },
  {
    id: 'dl-read-03',
    topicTag: 'Economics & Public Policy',
    titleEn: 'Beyond GDP: Measuring Civic Well-Being and Time Wealth',
    titleZh: '超越 GDP：衡量公民福祉与“时间财富”',
    titleRu: 'За пределами ВВП: измерение благополучия и «богатства времени»',
    paragraphs: [
      'Gross Domestic Product was originally crafted in the 1930s to track wartime industrial output, never to serve as an exhaustive scorecard of human flourishing. Yet for decades, public debates treated quarterly GDP growth as virtually synonymous with national progress—even when longer commutes, air pollution cleanup, and stress-related medical bills ironically inflated market expenditure.',
      'In response, several countries and metropolitan regions now publish complementary well-being dashboards alongside fiscal accounts. Among the most telling metrics is "time wealth"—the discretionary hours households retain for rest, family care, lifelong study, and community life. Economists analyzing household surveys note that once basic material security is reached, gaining an extra hour of unhurried daily time predicts higher life satisfaction more strongly than a comparable rise in disposable income.',
      'Critics rightly point out that qualitative indicators are harder to standardize internationally than monetary totals. Still, proponents contend that refusing to measure what societies genuinely value ensures that policy remains blind to hidden social costs.',
    ],
    authorAttitude: {
      en: 'Analytical and reform-minded — acknowledges measurement hurdles while endorsing complementary well-being metrics',
      zh: '理性务实且支持革新——正视指标标准化难题，同时支持以福祉与时间财富指标补充 GDP',
      ru: 'Аналитическая и реформаторская — признаёт трудности стандартизации, но поддерживает дополнение ВВП метриками благополучия',
    },
    questions: [
      {
        id: 'dl-read-03-q1',
        promptEn: 'Why does the author mention pollution cleanup and stress-related medical bills?',
        options: [
          'To prove that industrial economies no longer need financial budgets.',
          'To illustrate how GDP can rise even when everyday quality of life declines.',
          'To argue that healthcare spending should be excluded from national records.',
          'To show that GDP was invented primarily for medical research.',
        ],
        answerIndex: 1,
        extremeTraps: ['no longer need', 'primarily for medical'],
        evidenceEn:
          'even when longer commutes, air pollution cleanup, and stress-related medical bills ironically inflated market expenditure.',
        explanationZh: '首段例证功能题：说明负面社会成本反而会推高 GDP 账面支出，揭示其作为唯一福祉指标的局限。',
        explanationRu: 'Примеры в первом абзаце показывают парадокс: социальные издержки могут повышать ВВП при снижении качества жизни (B).',
      },
      {
        id: 'dl-read-03-q2',
        promptEn: 'What do household surveys reveal once basic material security is met?',
        options: [
          'Disposable income becomes completely irrelevant to every family.',
          'Unhurried daily time correlates more strongly with life satisfaction than an equivalent income bump.',
          'Citizens prefer longer workweeks in exchange for larger apartments.',
          'Time wealth can only be measured in rural agricultural towns.',
        ],
        answerIndex: 1,
        extremeTraps: ['completely irrelevant', 'can only be'],
        evidenceEn:
          'gaining an extra hour of unhurried daily time predicts higher life satisfaction more strongly than a comparable rise in disposable income.',
        explanationZh: '第二段结尾句直接对应 B 项，A/D 项均含绝对化陷阱词。',
        explanationRu: 'Последняя фраза второго абзаца прямо подтверждает B; варианты A и D содержат крайние обобщения.',
      },
    ],
  },
  {
    id: 'dl-read-04',
    topicTag: 'Psychology & Learning Science',
    titleEn: 'The Illusion of Competence in Passive Highlighting',
    titleZh: '被动划线中的“熟练度错觉”与元认知校准',
    titleRu: 'Иллюзия компетентности при пассивном выделении текста',
    paragraphs: [
      'Walk into any university library before midterm week and you will see textbooks painted in bright neon stripes. Highlighting feels productive because each familiar paragraph glides smoothly through short-term visual memory. Cognitive psychologists, however, describe this sensation as the "illusion of competence": fluency during rereading is easily mistaken for durable comprehension.',
      'In controlled comparisons across three undergraduate cohorts, students who highlighted and reread chapters twice scored markedly lower on delayed conceptual transfer tests than peers who closed the book and wrote brief recall summaries from memory. Crucially, before taking the test, the highlighting group predicted significantly higher scores—demonstrating how poorly intuition tracks actual neural encoding.',
      'Educators do not urge learners to discard highlighters entirely. Rather, marking a text pays dividends only when paired with active interrogation: turning highlighted claims into self-test questions, sketching causal diagrams, and revisiting difficult concepts after a deliberate delay.',
    ],
    authorAttitude: {
      en: 'Diagnostic and pragmatic — exposes passive fluency traps while offering actionable active-recall upgrades',
      zh: '诊断清晰且务实——揭示被动流畅度错觉，同时给出可落地的“划线+自测提问”升级方案',
      ru: 'Диагностическая и прагматичная — вскрывает иллюзию беглости и предлагает метод активного припоминания',
    },
    questions: [
      {
        id: 'dl-read-04-q1',
        promptEn: 'What does the author mean by the "illusion of competence"?',
        options: [
          'Students deliberately exaggerate their exam preparation to classmates.',
          'Mistaking smooth familiarity during rereading for lasting conceptual mastery.',
          'Refusing to use printed textbooks during midterm examinations.',
          'Believing that neon highlighters damage visual memory permanently.',
        ],
        answerIndex: 1,
        extremeTraps: ['deliberately exaggerate', 'permanently'],
        evidenceEn:
          'fluency during rereading is easily mistaken for durable comprehension.',
        explanationZh: '首段冒号后直接给出定义：重读时的顺畅感被误当成牢固理解，选 B。',
        explanationRu: 'Определение после двоеточия в первом абзаце точно соответствует варианту B.',
      },
      {
        id: 'dl-read-04-q2',
        promptEn: 'What is the educators’ balanced recommendation regarding highlighting?',
        options: [
          'Ban highlighters from all university reading rooms immediately.',
          'Pair selective marking with active self-testing and spaced retrieval.',
          'Highlight every sentence twice before writing a summary.',
          'Avoid reading textbooks in favor of watching short summaries.',
        ],
        answerIndex: 1,
        extremeTraps: ['Ban ... from all', 'every sentence'],
        evidenceEn:
          'marking a text pays dividends only when paired with active interrogation: turning highlighted claims into self-test questions.',
        explanationZh: '末段否定一刀切禁用，主张将划线与主动提问自测、间隔提取相结合，选 B。',
        explanationRu: 'В конце автор подчёркивает, что выделение работает в связке с самопроверкой и интервальным повторением (B).',
      },
    ],
  },
];

export const TRANSLATION_DRILLS: TranslationDrillItem[] = [
  {
    id: 'dl-trans-01',
    topicTag: 'Digital Culture',
    titleZh: '数字博物馆与文化遗产的活态传承',
    titleRu: 'Цифровые музеи и живое наследие культуры',
    sourceZh:
      '近年来，中国各大博物馆积极运用三维扫描与虚拟现实技术，使珍贵文物突破展柜限制，走进大众日常生活。观众不仅可以在线细致欣赏青铜器与古画的纹理细节，还能通过互动展览深入了解其背后的历史脉络。数字技术的赋能不仅拓宽了文化传播的边界，也让年轻一代以更亲切的方式感受中华文明的深厚底蕴。',
    sourceRu:
      'В последние годы крупные музеи Китая активно применяют 3D-сканирование и виртуальную реальность, позволяя ценным реликвиям выйти за пределы витрин в повседневную жизнь. Посетители могут не только детально рассмотреть узоры бронзы и древних свитков онлайн, но и глубже понять их исторический контекст через интерактивные экспозиции. Цифровые технологии расширяют границы культурного обмена и помогают молодому поколению ближе почувствовать глубину китайской цивилизации.',
    clauses: [
      {
        zh: '积极运用三维扫描与虚拟现实技术，使珍贵文物突破展柜限制',
        ru: 'активно применяют 3D-сканирование и VR, выводя реликвии за пределы витрин',
        hintEn: 'actively harness 3D scanning and VR technologies to liberate priceless artifacts from glass display cases',
      },
      {
        zh: '不仅可以在线细致欣赏纹理细节，还能深入了解历史脉络',
        ru: 'могут не только рассмотреть детали онлайн, но и понять исторический контекст',
        hintEn: 'not only examine intricate textures online, but also gain deeper insight into the historical context',
      },
      {
        zh: '拓宽文化传播边界，以更亲切的方式感受深厚底蕴',
        ru: 'расширяют границы распространения культуры и делают наследие ближе молодёжи',
        hintEn: 'broaden the reach of cultural dissemination ... appreciate the profound heritage in a more approachable manner',
      },
    ],
    requiredKeywords: ['museum', 'virtual reality', 'artifact', 'interactive', 'cultural', 'generation'],
    modelC1En:
      'In recent years, major museums across China have actively harnessed 3D scanning and virtual reality technologies, liberating priceless artifacts from glass display cases and bringing them into everyday public life. Visitors can not only examine the intricate textures of ancient bronzes and classical paintings online, but also gain deeper insight into their historical context through interactive exhibitions. Powered by digital innovation, museums have broadened the reach of cultural dissemination while enabling younger generations to appreciate the profound heritage of Chinese civilization in a far more approachable manner.',
    techniques: [
      {
        phrase: 'liberating priceless artifacts from glass display cases',
        noteZh: '“突破展柜限制”用现在分词短语作结果状语，避免中式逐字直译 break display cabinet limits。',
        noteRu: 'Причастный оборот «liberating ... from glass display cases» звучит гораздо естественнее дословного перевода.',
      },
      {
        phrase: 'Powered by digital innovation',
        noteZh: '“数字技术的赋能”转化为过去分词状语，主语保持 museums，句法紧凑地道。',
        noteRu: 'Причастный оборот «Powered by...» изящно заменяет тяжеловесное подлежащее.',
      },
    ],
  },
  {
    id: 'dl-trans-02',
    topicTag: 'Silver Economy',
    titleZh: '银发经济与智慧养老社区建设',
    titleRu: '«Серебряная экономика» и умные сообщества для пожилых',
    sourceZh:
      '随着人口老龄化进程加快，发展银发经济已成为中国增进民生福祉与培育新消费动能的重要举措。越来越多城市正在打造嵌入式社区养老服务中心，将助餐、康复护理与智能健康监测融为一体。与此同时，企业不断推出操作简便的适老化智能产品，帮助老年人跨越“数字鸿沟”，安享更有尊严、更具品质的晚年生活。',
    sourceRu:
      'По мере ускорения старения населения развитие «серебряной экономики» стало для Китая важной мерой повышения благосостояния и стимулирования нового потребительского спроса. Всё больше городов создают районные центры ухода, объединяющие питание, реабилитацию и умный мониторинг здоровья. Одновременно компании выпускают интуитивные устройства для пожилых, помогая преодолеть «цифровой разрыв» и обеспечить достойную старость.',
    clauses: [
      {
        zh: '增进民生福祉与培育新消费动能的重要举措',
        ru: 'важная мера для благосостояния граждан и нового спроса',
        hintEn: 'a vital initiative to enhance public well-being and foster new engines of consumption',
      },
      {
        zh: '将助餐、康复护理与智能健康监测融为一体',
        ru: 'объединяющие питание, реабилитацию и умный мониторинг здоровья',
        hintEn: 'integrating meal assistance, rehabilitative care, and smart health monitoring under one roof',
      },
      {
        zh: '帮助老年人跨越“数字鸿沟”，安享更有尊严的晚年生活',
        ru: 'помогая преодолеть цифровой разрыв и жить достойно',
        hintEn: 'bridge the digital divide and enjoy a more dignified, fulfilling later life',
      },
    ],
    requiredKeywords: ['aging', 'silver economy', 'community', 'health', 'digital divide', 'dignified'],
    modelC1En:
      'As population aging accelerates, developing the silver economy has become a vital initiative in China to enhance public well-being and foster new engines of consumption. An increasing number of cities are building neighborhood-based elderly care centers that integrate meal assistance, rehabilitative care, and smart health monitoring under one roof. Meanwhile, enterprises are continually introducing user-friendly, age-inclusive smart devices to help older adults bridge the digital divide and enjoy a more dignified, higher-quality later life.',
    techniques: [
      {
        phrase: 'bridge the digital divide',
        noteZh: '“跨越数字鸿沟”的英语固定搭配为 bridge the digital divide（不可直译 cross digital ditch）。',
        noteRu: 'Устойчивая английская идиома для «преодолеть цифровой разрыв» — bridge the digital divide.',
      },
      {
        phrase: 'age-inclusive smart devices',
        noteZh: '“适老化智能产品”译作 age-inclusive / senior-friendly smart devices，精准符合国际公共政策语域。',
        noteRu: 'Термин «age-inclusive smart devices» точно отражает современный международный стандарт.',
      },
    ],
  },
  {
    id: 'dl-trans-03',
    topicTag: 'Green Mobility',
    titleZh: '新能源汽车与绿色低碳转型',
    titleRu: 'Электромобили и зелёный низкоуглеродный переход',
    sourceZh:
      '过去十年间，中国新能源汽车产业实现了跨越式发展，不仅完善了从动力电池到智能座舱的完整产业链，也在全球绿色转型中发挥着积极作用。随着充电基础设施向乡镇延伸，越来越多家庭在购车时优先考虑能耗更低、驾驶体验更安静的电动车型。这一转变显著减少了城市交通碳排放，也为可持续出行树立了新标杆。',
    sourceRu:
      'За последнее десятилетие индустрия электромобилей в Китае совершила качественный рывок, сформировав полную цепочку от тяговых батарей до умных салонов и играя активную роль в глобальном зелёном переходе. По мере расширения зарядной инфраструктуры в малые города всё больше семей выбирают экономичные и тихие электромобили, снижая выбросы углерода и задавая новый стандарт устойчивой мобильности.',
    clauses: [
      {
        zh: '实现了跨越式发展，完善了完整产业链',
        ru: 'совершила качественный рывок и построила полную цепочку',
        hintEn: 'achieved leapfrog growth, building a comprehensive industrial chain',
      },
      {
        zh: '充电基础设施向乡镇延伸，优先考虑能耗更低的电动车型',
        ru: 'зарядная инфраструктура расширяется, семьи выбирают экономичные электромобили',
        hintEn: 'charging infrastructure extends into rural townships ... prioritize energy-efficient electric models',
      },
      {
        zh: '显著减少城市交通碳排放，树立可持续出行新标杆',
        ru: 'заметно снижает выбросы и задаёт новый стандарт',
        hintEn: 'curbed urban transport carbon emissions and set a new benchmark for sustainable mobility',
      },
    ],
    requiredKeywords: ['electric', 'industrial chain', 'charging', 'carbon', 'sustainable', 'benchmark'],
    modelC1En:
      'Over the past decade, China’s new-energy vehicle sector has achieved remarkable leapfrog growth, establishing a comprehensive industrial chain spanning power batteries to intelligent cabins while playing an active role in the global green transition. As charging infrastructure extends into smaller towns and rural areas, an increasing share of households prioritize quieter, more energy-efficient electric models when purchasing a car. This shift has significantly curbed urban transport carbon emissions and set a new benchmark for sustainable mobility.',
    techniques: [
      {
        phrase: 'spanning power batteries to intelligent cabins',
        noteZh: '用 spanning A to B 替代臃肿的 from A to B，展现 C1 凝练句法。',
        noteRu: 'Конструкция «spanning A to B» звучит академичнее и компактнее.',
      },
      {
        phrase: 'curbed urban transport carbon emissions',
        noteZh: '动词 curb（遏制/显著减少）比基础词 cut/reduce 更贴合六级高分语域。',
        noteRu: 'Глагол «curb» относится к уровню C1 и ценится выше базового «reduce».',
      },
    ],
  },
  {
    id: 'dl-trans-04',
    topicTag: 'Mental Health & Campus',
    titleZh: '高校心理健康支持与同伴互助',
    titleRu: 'Психологическая поддержка и взаимопомощь в вузах',
    sourceZh:
      '面对学业竞争与未来职业规划的双重压力，越来越多高校开始高度重视大学生的心理健康服务。除了配备专业心理咨询师外，许多学校还设立了同伴互助工作坊与正念减压课程，鼓励学生坦诚交流困惑、及时寻求支持。实践表明，一个包容、友善的校园支持网络能够有效缓解焦虑情绪，助力青年学子稳步成长。',
    sourceRu:
      'Сталкиваясь с двойным давлением учебной конкуренции и планирования карьеры, всё больше университетов уделяют приоритетное внимание психологической поддержке студентов. Помимо профессиональных консультантов, вузы открывают мастерские взаимопомощи и курсы осознанности, поощряя открытый диалог. Практика показывает, что дружелюбная сеть поддержки эффективно снижает тревожность и помогает молодым людям уверенно развиваться.',
    clauses: [
      {
        zh: '面对学业竞争与未来职业规划的双重压力',
        ru: 'сталкиваясь с двойным давлением учёбы и карьеры',
        hintEn: 'Confronted with the dual pressures of academic competition and career planning',
      },
      {
        zh: '设立同伴互助工作坊与正念减压课程',
        ru: 'открывают мастерские взаимопомощи и курсы осознанности',
        hintEn: 'launched peer-support workshops and mindfulness-based stress-reduction courses',
      },
      {
        zh: '包容、友善的校园支持网络有效缓解焦虑情绪',
        ru: 'дружелюбная сеть поддержки снижает тревожность',
        hintEn: 'an inclusive, supportive campus network can effectively alleviate anxiety',
      },
    ],
    requiredKeywords: ['pressure', 'mental health', 'peer', 'mindfulness', 'anxiety', 'campus'],
    modelC1En:
      'Confronted with the dual pressures of academic competition and future career planning, an increasing number of universities are placing high priority on student mental health services. Beyond staffing professional counselors, many campuses have launched peer-support workshops and mindfulness-based stress-reduction courses that encourage students to voice concerns openly and seek help promptly. Experience demonstrates that an inclusive, compassionate campus support network can effectively alleviate anxiety and empower young scholars to thrive steadily.',
    techniques: [
      {
        phrase: 'Confronted with the dual pressures of...',
        noteZh: '无主句开头用过去分词短语引导，自然引出主语 universities，杜绝中式流水句。',
        noteRu: 'Причастный оборот в начале предложения задаёт строгий академический ритм.',
      },
      {
        phrase: 'alleviate anxiety and empower young scholars to thrive',
        noteZh: 'alleviate anxiety + empower ... to thrive 兼顾心理学精准搭配与流畅节奏。',
        noteRu: 'Точные психологические коллокации уровня C1: «alleviate anxiety» и «empower to thrive».',
      },
    ],
  },
  {
    id: 'dl-trans-05',
    topicTag: 'Cultural Heritage & Youth',
    titleZh: '非物质文化遗产与青年守正创新',
    titleRu: 'Нематериальное культурное наследие и творчество молодёжи',
    sourceZh:
      '近年来，越来越多中国年轻人主动走近非物质文化遗产，将传统刺绣、木雕与古法造纸融入当代生活设计。借助短视频与创意市集，原本藏于深巷的老手艺重新赢得都市消费者的青睐。年轻一代的参与不仅为古老技艺注入了崭新活力，也让文化自信在日常器物中薪火相传。',
    sourceRu:
      'В последние годы всё больше молодых людей в Китае обращаются к нематериальному культурному наследию, внедряя традиционную вышивку, резьбу по дереву и древнее бумагоделание в современный дизайн. Благодаря коротким видео и творческим ярмаркам старинные ремёсла вновь завоёвывают признание горожан, наполняя традиции новой энергией.',
    clauses: [
      {
        zh: '主动走近非物质文化遗产，将传统工艺融入当代设计',
        ru: 'обращаются к нематериальному наследию, внедряя ремёсла в дизайн',
        hintEn: 'actively embracing intangible cultural heritage, weaving traditional embroidery ... into contemporary lifestyle design',
      },
      {
        zh: '借助短视频与创意市集，重新赢得都市消费者青睐',
        ru: 'благодаря коротким видео и ярмаркам вновь завоёвывают признание',
        hintEn: 'Amplified by short-form videos and creative markets ... have won renewed acclaim among urban consumers',
      },
      {
        zh: '注入崭新活力，让文化自信薪火相传',
        ru: 'наполняют новой энергией и передают культурную уверенность дальше',
        hintEn: 'infused timeless crafts with fresh vitality ... ensuring cultural confidence is carried forward',
      },
    ],
    requiredKeywords: ['intangible cultural heritage', 'embroidery', 'contemporary', 'consumers', 'vitality', 'cultural'],
    modelC1En:
      'In recent years, a growing number of young Chinese have actively embraced intangible cultural heritage, weaving traditional embroidery, woodcarving, and ancient papermaking into contemporary lifestyle design. Amplified by short-form videos and creative markets, time-honored crafts once tucked away in quiet alleys have won renewed acclaim among urban consumers. Youth engagement has not only infused ancient skills with fresh vitality, but also ensured that cultural confidence is carried forward through everyday objects.',
    techniques: [
      {
        phrase: 'weaving traditional embroidery ... into contemporary lifestyle design',
        noteZh: '“融入设计”用动词 weave A into B 比 put A into B 更具画面感与 C1 表达力。',
        noteRu: 'Глагол «weaving A into B» звучит намного выразительнее и точнее базового «putting».',
      },
      {
        phrase: 'infused ancient skills with fresh vitality',
        noteZh: '“注入崭新活力”固定高分搭配 infuse A with fresh vitality，六级文化类翻译万能金句。',
        noteRu: 'Эталонная академическая коллокация для перевода: «infuse A with fresh vitality».',
      },
    ],
  },
];

export const WRITING_DRILLS: WritingDrillItem[] = [
  {
    id: 'dl-write-01',
    genre: 'argumentative',
    titleZh: '议论文破题句：从 B1 流水句升格至 Band-14 对比立论',
    titleRu: 'Вводный тезис эссе: апгрейд с B1 до Band-14',
    taskEn:
      'Topic: Should university students rely heavily on AI summaries instead of reading full academic papers? Rewrite the weak B1 opening into a nuanced Band-14 CET-6 thesis sentence.',
    weakB1En:
      'Many students like to use AI summaries because they are fast, but I think reading full papers is still very important for learning.',
    targetKeywords: ['while', 'efficiency', 'critical', 'comprehension', 'indispensable'],
    modelBand14En:
      'While AI-generated summaries undeniably offer rapid efficiency when screening literature, engaging directly with complete academic papers remains indispensable for cultivating deep comprehension and critical reasoning.',
    skeletonFrames: [
      'While [popular tool/trend] undeniably offers [short-term gain], [core practice] remains indispensable for cultivating [long-term capability].',
      'Rather than viewing [A] and [B] as mutually exclusive, universities should calibrate [balanced policy].',
    ],
    tipZh: '六级作文 14 分档核心：用 While 让步从句取代 but 并列句，用 undeniably / indispensable / cultivating 替代 very important。',
    tipRu: 'Секрет Band-14 в CET-6: замените «but» на уступительное «While...», а «very important» на точные академические слова (indispensable, cultivating).',
  },
  {
    id: 'dl-write-02',
    genre: 'chart',
    titleZh: '图表趋势段：用精确动词与数据对比描述上升轨迹',
    titleRu: 'Описание графика: точные глаголы и сопоставление данных',
    taskEn:
      'Chart Data: Online lifelong-learning enrollment among Chinese young adults rose from 24% in 2020 to 63% in 2026. Upgrade the flat B1 description into a crisp Band-14 data paragraph.',
    weakB1En:
      'The chart shows that online learning went up a lot from 24% in 2020 to 63% in 2026, which means young people study more online now.',
    targetKeywords: ['illustrates', 'surge', 'more than doubled', 'driven by', 'flexibility'],
    modelBand14En:
      'As the chart clearly illustrates, participation in online lifelong learning among young adults surged dramatically between 2020 and 2026, more than doubling from 24% to 63%—a structural shift largely driven by flexible scheduling and evolving skill demands.',
    skeletonFrames: [
      'As the chart clearly illustrates, [metric] surged/climbed steadily from [X%] in [Year 1] to [Y%] in [Year 2], more than doubling over six years.',
      'This striking upward trajectory is largely driven by [Cause 1] alongside [Cause 2].',
    ],
    tipZh: '图表题切忌 went up a lot！结合比例倍数（more than doubling）+ 破折号同位语解释成因（a structural shift largely driven by...）。',
    tipRu: 'Избегайте «went up a lot»: используйте «surged», кратное сравнение («more than doubling») и пояснение причин через тире.',
  },
  {
    id: 'dl-write-03',
    genre: 'quote',
    titleZh: '名言哲理段：将抽象格言转化为大学学习的具体论证',
    titleRu: 'Эссе по цитате: перевод метафоры в конкретный аргумент',
    taskEn:
      'Quote: "Patience and steady discipline outweigh sudden bursts of enthusiasm." Upgrade the vague B1 body sentence into a vivid Band-14 academic argument.',
    weakB1En:
      'This quote tells us that working hard every day is better than only working hard when we feel excited, because we can get good results.',
    targetKeywords: ['underscores', 'sustained', 'fleeting', 'compounds', 'mastery'],
    modelBand14En:
      'This maxim underscores a fundamental psychological truth: whereas fleeting enthusiasm fades once novelty wears off, sustained daily discipline quietly compounds small gains into lasting intellectual mastery.',
    skeletonFrames: [
      'This maxim underscores a fundamental truth: whereas [short-lived trait] fades quickly, [enduring habit] steadily compounds into [lasting outcome].',
      'Nowhere is this principle more evident than in [concrete university example].',
    ],
    tipZh: '名言题高分结构：maxim underscores + whereas 精准对比 + 动词 compound（复利积累）瞬间拉升表达质感。',
    tipRu: 'Сильная формула для эссе по цитате: «This maxim underscores...», контраст с «whereas» и выразительный глагол «compounds».',
  },
  {
    id: 'dl-write-04',
    genre: 'solution',
    titleZh: '建议收束段：提出多方协同的可执行解决方案',
    titleRu: 'Заключение с решением: скоординированные меры',
    taskEn:
      'Topic: Reducing digital distraction among college students. Upgrade the generic B1 conclusion into an authoritative Band-14 policy recommendation.',
    weakB1En:
      'In conclusion, schools and students should work together to stop phone addiction so everyone can study better in the future.',
    targetKeywords: ['concerted', 'cultivate', 'boundaries', 'reclaim', 'sustained'],
    modelBand14En:
      'In sum, curbing digital distraction demands a concerted effort: universities should design distraction-free study sanctuaries while students cultivate intentional screen boundaries to reclaim sustained attention.',
    skeletonFrames: [
      'In sum, addressing [issue] demands a concerted effort: [institution] should [structural step] while individuals cultivate [personal habit].',
      'Only through such joint commitment can we foster [desired future outcome].',
    ],
    tipZh: '结尾段避免空洞喊口号 work together；采用“主语 A 制度措施 + while 主语 B 个人边界”的双层具体落地架构。',
    tipRu: 'Замените шаблон «work together» на конкретную связку: институциональная мера вуза + личные границы студента через «while».',
  },
  {
    id: 'dl-write-05',
    genre: 'quote',
    titleZh: '学术谦逊名言段：辩证立论“承认无知是真知的起点”',
    titleRu: 'Эссе по цитате об интеллектуальной скромности (Band-14)',
    taskEn:
      'Quote: "True wisdom begins when we recognize the limits of what we know." Upgrade the simplistic B1 paragraph into a nuanced Band-14 CET-6 argument.',
    weakB1En:
      'This sentence is very good because if people think they know everything, they will stop learning and make big mistakes.',
    targetKeywords: ['humility', 'assumptions', 'empirical', 'scrutiny', 'cultivates'],
    modelBand14En:
      'This aphorism illuminates the enduring value of intellectual humility: whereas overconfidence blinds us to hidden assumptions, acknowledging the boundaries of our knowledge cultivates openness to empirical scrutiny and continuous growth.',
    skeletonFrames: [
      'This aphorism illuminates the enduring value of [virtue]: whereas [flaw] blinds us to [risk], [practice] cultivates [outcome].',
      'In an era of algorithmic certainty, such epistemic modesty proves more indispensable than ever.',
    ],
    tipZh: '名言段使用 illuminates + intellectual humility + empirical scrutiny 瞬间建立 C1–C2 学术辩证质感。',
    tipRu: 'Связка «illuminates», «intellectual humility» и «empirical scrutiny» мгновенно переводит эссе в диапазон Band 14.',
  },
];

/**
 * Pure grading utilities (unit-tested via node:test)
 */
export function gradeBankedClozeDrill(
  item: ClozeDrillItem,
  selectedAnswers: Record<number, string>
): { correct: number; total: number; accuracy: number; wrongIndices: number[] } {
  const total = item.answers.length;
  let correct = 0;
  const wrongIndices: number[] = [];
  for (let i = 0; i < total; i += 1) {
    if ((selectedAnswers[i] || '').toUpperCase() === item.answers[i].toUpperCase()) {
      correct += 1;
    } else {
      wrongIndices.push(i);
    }
  }
  return {
    correct,
    total,
    accuracy: total > 0 ? correct / total : 0,
    wrongIndices,
  };
}

export function evaluateKeywordCoverage(
  userText: string,
  requiredKeywords: string[]
): { matched: string[]; missing: string[]; coverage: number } {
  const normalized = userText.toLowerCase();
  const matched: string[] = [];
  const missing: string[] = [];
  for (const kw of requiredKeywords) {
    if (normalized.includes(kw.toLowerCase())) {
      matched.push(kw);
    } else {
      missing.push(kw);
    }
  }
  return {
    matched,
    missing,
    coverage: requiredKeywords.length > 0 ? matched.length / requiredKeywords.length : 1,
  };
}

export function checkDictationAnswer(userInput: string, target: string): boolean {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  return clean(userInput) === clean(target);
}
