import type { Locale, MajorDomain, TopWorkspace } from '../types/slovo';

export interface UiCopy {
  brandSubtitle: string;
  nav: Record<TopWorkspace, string>;
  domains: Record<MajorDomain, { label: string; short: string; desc: string }>;
  controls: {
    langSwitch: string;
    dayMode: string;
    nightMode: string;
    liquidMode: string;
    basicMode: string;
    autoAudioOn: string;
    autoAudioOff: string;
    vaultAndBackup: string;
    promptBuilder: string;
    studio: string;
    installApp: string;
    installIOS: string;
    offlineBanner: string;
    close: string;
    save: string;
    reset: string;
    next: string;
    prev: string;
    submit: string;
    start: string;
    pause: string;
    resume: string;
    playAudio: string;
    stopAudio: string;
    exportBackup: string;
    importBackup: string;
    backupReminder: string;
  };
  learn: {
    heading: string;
    deckMode: string;
    stageGateMode: string;
    dashboardMode: string;
    customListsMode: string;
    dueCount: string;
    masteredCount: string;
    streakDays: string;
    estimatedScore: string;
    bankSizeLabel: string;
    searchPlaceholder: string;
    flipCard: string;
    flipHint: string;
    registerLadder: string;
    examples: string;
    collocations: string;
    l1Traps: string;
    wordFamily: string;
    syntaxXray: string;
    fsrsAgain: string;
    fsrsHard: string;
    fsrsGood: string;
    fsrsEasy: string;
    stageNames: [string, string, string, string, string, string];
    stageDescriptions: [string, string, string, string, string, string];
    honestGateNote: string;
    idunBloomNote: string;
    stagePassed: string;
    stageFailed: string;
    checkAnswer: string;
    typeHeadwordPlaceholder: string;
    playBlindAudio: string;
    speedLabel: string;
    createList: string;
    listNamePlaceholder: string;
    emptyList: string;
    addCurrentWord: string;
    allLevels: string;
  };
  grammar: {
    heading: string;
    curriculumTab: string;
    labsTab: string;
    modules: {
      tenses: string;
      conditionals: string;
      passive: string;
      subjunctive: string;
      guardrails: string;
    };
    labs: {
      surgery: string;
      register: string;
      paraphrase: string;
      scanner: string;
      xray: string;
    };
    academicUse: string;
    l1Interference: string;
    zeroPrepHeading: string;
    fixedPrepHeading: string;
    antiL1Heading: string;
    intransitiveHeading: string;
    scanPlaceholder: string;
    scanButton: string;
    noTrapsFound: string;
    trapsDetected: string;
    upgradeSuggestions: string;
    precisionScore: string;
    diagnoseBtn: string;
    showAnswer: string;
    nextCase: string;
  };
  cet6: {
    heading: string;
    overviewTab: string;
    examTab: string;
    predictionsTab: string;
    researchTab: string;
    realExamMode: string;
    practiceMode: string;
    selectPaper: string;
    proceduralMix: string;
    startSimulator: string;
    partI: string;
    partII: string;
    partIII: string;
    partIV: string;
    wordCount: string;
    timeRemaining: string;
    omrNavigator: string;
    flagQuestion: string;
    flagged: string;
    submitExam: string;
    onePlayLocked: string;
    replayRemaining: string;
    transcriptLocked: string;
    paraphraseRadar: string;
    attitudeShift: string;
    numbersDrill: string;
    posSprint: string;
    extremeWordDetector: string;
    authorAttitude: string;
    modelKey: string;
    neeaBandRubric: string;
    gradeAChecklist: string;
    scoreReport: string;
    weakestPrescription: string;
    launchPrescription: string;
    topicPredictionsHeading: string;
    deepResearchHeading: string;
    researchPromptPlaceholder: string;
    startPlanBtn: string;
    runDirectBtn: string;
    approvePlanBtn: string;
    refinePlaceholder: string;
    refinePlanBtn: string;
    researchTimeline: string;
    researchSources: string;
    researchEmpty: string;
    keyRequiredNotice: string;
  };
  set6: {
    heading: string;
    stage1: string;
    stage2: string;
    stage3: string;
    stage4: string;
    penFramework: string;
    scalpelOutline: string;
    partnerStyle: string;
    silentPartner: string;
    talkativePartner: string;
    tacticalPhrases: string;
    startRecording: string;
    stopRecording: string;
    playRecording: string;
    noRecordingYet: string;
    autoTimer: string;
    rubricHeading: string;
    axisAccuracy: string;
    axisCoherence: string;
    axisFlexibility: string;
    axisPronunciation: string;
    saveSession: string;
    savedSessions: string;
    gradeLabel: string;
  };
  drawer: {
    wordLookup: string;
    lemmaResolved: string;
    saveToDeck: string;
    savedInDeck: string;
    addToList: string;
    mistakeVault: string;
    vaultEmpty: string;
    markResolved: string;
    settingsTitle: string;
    backupTitle: string;
    backupDesc: string;
    restoreSuccess: string;
    restoreError: string;
    keyboardShortcuts: string;
  };
  promptBuilder: {
    title: string;
    subtitle: string;
    presetFull: string;
    presetVocab: string;
    presetCore: string;
    outputLangLabel: string;
    sectionsHeading: string;
    selectAll: string;
    clearAll: string;
    sectionLabels: {
      architecture: string;
      vocabMastery: string;
      grammarLabs: string;
      cet6Simulator: string;
      set6Speaking: string;
      designSystem: string;
      dataContracts: string;
      runtimeInvariants: string;
    };
    vocabDomainLabel: string;
    batchNumberLabel: string;
    excludeExistingLabel: string;
    customNotesLabel: string;
    customNotesPlaceholder: string;
    previewHeading: string;
    emptySelectionNotice: string;
    copyPrompt: string;
    copiedPrompt: string;
    downloadMd: string;
    sectionsUnit: string;
    cardsUnit: string;
    wordsUnit: string;
    tokensUnit: string;
    openFromVault: string;
  };
  studio: {
    title: string;
    subtitle: string;
    themeHeading: string;
    dayPaper: string;
    nightIndigo: string;
    materialsHeading: string;
    shaderBadge: string;
    materials: Record<'crystal' | 'prismatic' | 'smoked' | 'paper', { label: string; desc: string }>;
    voiceHeading: string;
    engineNeural: string;
    engineBrowser: string;
    previewVoice: string;
    speedLabel: string;
    voiceGenerating: string;
    voicePlaying: string;
    offlineCacheHeading: string;
    offlineCacheDesc: string;
    clipsUnit: string;
    precacheButton: string;
    clearCache: string;
    cacheDonePrefix: string;
    cacheUnavailableNotice: string;
  };
  drills: {
    heading: string;
    subtitle: string;
    offlineReadyLabel: string;
    completedLabel: string;
    setsUnit: string;
    catListening: string;
    catCloze: string;
    catReading: string;
    catTranslation: string;
    catWriting: string;
    playStudioAudio: string;
    transcriptHeading: string;
    showScript: string;
    hideScript: string;
    blindListeningTip: string;
    dictationHeading: string;
    dictationPlaceholder: string;
    keyPhraseLabel: string;
    checkAnswers: string;
    nextDrill: string;
    paraphraseInsight: string;
    attitudeSignal: string;
    paraphraseLockedTip: string;
    chooseExercise: string;
    showPosHints: string;
    hidePosHints: string;
    activeBlankPrompt: string;
    scoreLabel: string;
    listenPassage: string;
    trapRadarOn: string;
    trapRadarOff: string;
    yourTranslation: string;
    keywordCoverage: string;
    translationPlaceholder: string;
    compareModelC1: string;
    listenModel: string;
    clauseScaffolds: string;
    weakB1Draft: string;
    yourBand14Upgrade: string;
    writingPlaceholder: string;
    skeletonFramesHeading: string;
  };
}

export const UI_COPY: Record<Locale, UiCopy> = {
  'zh-CN': {
    brandSubtitle: '学术英语与 CET-6 笔试精研',
    nav: {
      learn: '词汇精学',
      grammar: '语法工坊',
      drills: '六级专项',
      cet6: '六级全真',
    },
    domains: {
      psychology: {
        label: '心理学',
        short: '心理学',
        desc: '认知、临床、社会、神经心理与心理测量（核心旗舰）',
      },
      cet6: {
        label: 'CET-6 核心',
        short: '六级核心',
        desc: '高频动词、逻辑连接、抽象名词与作者态度词',
      },
      economics: {
        label: '经济与管理',
        short: '经管',
        desc: '微宏观、行为金融、博弈论、战略与公共政策',
      },
      philosophy: {
        label: '哲学',
        short: '哲学',
        desc: '认识论、伦理学、逻辑、心灵与科学哲学',
      },
      physics: {
        label: '数学与物理',
        short: '数理',
        desc: '微积分线代、随机统计、经典与量子热力学',
      },
    },
    controls: {
      langSwitch: '俄语',
      dayMode: '昼间',
      nightMode: '夜间',
      liquidMode: '液态玻璃',
      basicMode: '素雅纸面',
      autoAudioOn: '自动朗读：开',
      autoAudioOff: '自动朗读：关',
      vaultAndBackup: '错题库与备份',
      promptBuilder: '主提示词工坊',
      studio: '外观与语音',
      installApp: '安装离线应用',
      installIOS: '添加到主屏幕',
      offlineBanner: '离线模式运行中 — 本地词库与真题已缓存',
      close: '关闭',
      save: '保存',
      reset: '重置',
      next: '下一题',
      prev: '上一题',
      submit: '提交',
      start: '开始',
      pause: '暂停',
      resume: '继续',
      playAudio: '朗读发音',
      stopAudio: '停止朗读',
      exportBackup: '导出 JSON 备份',
      importBackup: '导入恢复备份',
      backupReminder: '距上次本地数据备份已超过 7 天，建议导出存档。',
    },
    learn: {
      heading: '六阶主动掌握与学科词库',
      deckMode: '词卡精研',
      stageGateMode: '六阶通关',
      dashboardMode: '学情总览',
      customListsMode: '自定义词单',
      dueCount: '今日待复习',
      masteredCount: '已诚实掌握',
      streakDays: '连续精学天数',
      estimatedScore: '预测六级总分',
      bankSizeLabel: '全库覆盖词量',
      searchPlaceholder: '搜索英文词元、中文或俄语释义…',
      flipCard: '翻转词卡（空格）',
      flipHint: '点击句子中任意英文词即可即时查词与发音',
      registerLadder: '语域阶梯（B1 → C2）',
      examples: '学术与真题语境例句',
      collocations: '高频学术搭配',
      l1Traps: '中式 / 俄式母语干扰纠偏',
      wordFamily: '同根词族派生',
      syntaxXray: '句法透视',
      fsrsAgain: '重来',
      fsrsHard: '困难',
      fsrsGood: '良好',
      fsrsEasy: '轻松',
      stageNames: [
        '一阶 · 主动回忆',
        '二阶 · 语义辨析',
        '三阶 · 极速配对',
        '四阶 · 学术组句',
        '五阶 · 盲听辨音',
        '六阶 · 陷阱与语域',
      ],
      stageDescriptions: [
        '看释义与语境挖空，拼写并读出目标学术词元',
        '在近义学术干扰项中锁定精确义项',
        '限时 5×5 英文词元与双语释义配对',
        '重组学术语块，构造符合 C1 规范的完整句',
        '无文本纯听觉识别，支持 1.0x–1.2x 语速切换',
        '修正中式/俄式语病，或将 B1 表达升级为 C1/C2',
      ],
      honestGateNote: '诚实掌握机制：须零失误通过第六阶方可点亮掌握印记；任何失误自动收入错题库。',
      idunBloomNote: '常青更新印记已解锁 · 致敬持久精进的守护者',
      stagePassed: '本阶通过',
      stageFailed: '本阶失误，已记录至错题库',
      checkAnswer: '核验答案',
      typeHeadwordPlaceholder: '输入目标英文词汇…',
      playBlindAudio: '播放盲听音频',
      speedLabel: '语速',
      createList: '新建词单',
      listNamePlaceholder: '例如：认知心理学论文核心词',
      emptyList: '该词单暂无词条，可在任意词卡或查词抽屉一键加入。',
      addCurrentWord: '加入当前词卡',
      allLevels: '全部等级',
    },
    grammar: {
      heading: '完整英语语法体系与创意工坊',
      curriculumTab: '语法图谱',
      labsTab: '创意实训',
      modules: {
        tenses: '十二时态矩阵',
        conditionals: '条件句与倒装',
        passive: '学术被动语态',
        subjunctive: '虚拟与高阶让步',
        guardrails: '六级零介词与固定搭配',
      },
      labs: {
        surgery: '病句外科手术',
        register: 'B1→C2 语域升格',
        paraphrase: '同义替换熔炉',
        scanner: '实时陷阱扫描器',
        xray: '长难句透视仪',
      },
      academicUse: '学术与 CET-6 核心功能',
      l1Interference: '中俄母语负迁移陷阱',
      zeroPrepHeading: '7 大零介词动词及六级高频错配',
      fixedPrepHeading: '9 大 C1 固定介词谓语',
      antiL1Heading: '十大中式 / 俄式英语高频纠偏',
      intransitiveHeading: '不及物动词禁被动清单',
      scanPlaceholder: '粘贴任意英文作文或译文段落，即时检测零介词、不及物误被动、中式/俄式陷阱及 C1 升级空间…',
      scanButton: '开始诊断',
      noTrapsFound: '未检出明显语法陷阱，语言表达稳健。',
      trapsDetected: '检出语法与母语陷阱',
      upgradeSuggestions: 'C1/C2 语域升级建议',
      precisionScore: '学术精准度评分',
      diagnoseBtn: '提交修订',
      showAnswer: '查看标准修订',
      nextCase: '下一例题',
    },
    cet6: {
      heading: 'CET-6 全真四部分模考、预测与深度研究',
      overviewTab: '考情与分数预测',
      examTab: '四部分全真考场',
      predictionsTab: '2025–2026 命题预测',
      researchTab: '自主深度研究',
      realExamMode: '全真考场模式（130 分钟严格计时）',
      practiceMode: '精练解析模式（无限时·同义雷达）',
      selectPaper: '选择试卷变体',
      proceduralMix: '随机生成未见变体卷',
      startSimulator: '进入考场',
      partI: '第一部分 · 写作（30 分钟 · 15%）',
      partII: '第二部分 · 听力（30 分钟 · 35%）',
      partIII: '第三部分 · 阅读（40 分钟 · 35%）',
      partIV: '第四部分 · 翻译（30 分钟 · 15%）',
      wordCount: '当前词数',
      timeRemaining: '剩余时间',
      omrNavigator: '答题卡导航',
      flagQuestion: '标记存疑',
      flagged: '已标记',
      submitExam: '交卷并生成 710 分报告',
      onePlayLocked: '全真模式单次播放已锁定',
      replayRemaining: '剩余播放次数',
      transcriptLocked: '全真考场中听力原文于交卷后解锁',
      paraphraseRadar: '同义替换雷达',
      attitudeShift: '转折态度信号词',
      numbersDrill: '数字 / 日期 / 百分比速听冲刺',
      posSprint: '10 秒词性与正负极性预判',
      extremeWordDetector: '绝对化干扰词检测',
      authorAttitude: '作者态度标注',
      modelKey: 'C1 范文解析',
      neeaBandRubric: 'NEEA 五档评分量表（14 / 11 / 8 / 5 / 2）',
      gradeAChecklist: 'Grade A 高分自查清单',
      scoreReport: 'NEEA 710 分制成绩诊断报告',
      weakestPrescription: '冲刺 600+ 靶向处方',
      launchPrescription: '一键启动薄弱项特训',
      topicPredictionsHeading: '2025–2026 六级高频预测专题库',
      deepResearchHeading: '六级考情与学科前沿自主深度研究',
      researchPromptPlaceholder: '输入研究课题，例如：深度分析 2025-2026 CET-6 写作与翻译高频议题（AI 认知卸载、银发经济、绿色供应链）及对应高分语料…',
      startPlanBtn: '生成协同研究计划',
      runDirectBtn: '直接运行深度研究',
      approvePlanBtn: '确认计划并开始检索',
      refinePlaceholder: '补充修订意见以调整研究范围…',
      refinePlanBtn: '修订计划',
      researchTimeline: '实时检索与推理轨迹',
      researchSources: '引用来源与检索词',
      researchEmpty: '可选择下方六级预测研究模板或输入自定义课题启动自主网络深研；所有结果均支持点击任意英文词即时入库。',
      keyRequiredNotice: '实时网络深研需在 AI Studio「设置 → 密钥」中配置计费版 Gemini API 密钥；离线预测专题库与六套变体全真卷随时可用。',
    },
    set6: {
      heading: 'CET-SET6 四阶段口语全真工作室',
      stage1: '阶段一 · 自我介绍与考官问答（20s + 30s）',
      stage2: '阶段二 · 个人陈述（60s 准备 + 90s 陈述）',
      stage3: '阶段三 · 双人互动讨论（180s）',
      stage4: '阶段四 · 宏观政策追问（45s）',
      penFramework: 'P-E-N 结构（观点 → 实例 → 辩证留白）',
      scalpelOutline: '三步手术刀提纲（破题立论 → 双维论证 → 辩证收束）',
      partnerStyle: '搭档风格应对策略',
      silentPartner: '沉默型搭档（礼貌引导）',
      talkativePartner: '健谈型搭档（礼貌切入）',
      tacticalPhrases: '点击即听实战话术（点击任意词可查词）',
      startRecording: '开始录音',
      stopRecording: '停止录音',
      playRecording: '回放我的录音',
      noRecordingYet: '尚未录制语音，点击上方麦克风即可实时采集并回放',
      autoTimer: '自动阶段计时器',
      rubricHeading: 'NEEA 四维口语评分量表（满分 20 → A/B/C/D）',
      axisAccuracy: '准确性与词汇广度',
      axisCoherence: '话语长度与连贯性',
      axisFlexibility: '灵活性与得体性',
      axisPronunciation: '语音与语调',
      saveSession: '保存本次口语评估',
      savedSessions: '历史口语评估记录',
      gradeLabel: '综合等级',
    },
    drawer: {
      wordLookup: '全域即时词典',
      lemmaResolved: '词元还原',
      saveToDeck: '收入词库',
      savedInDeck: '已在词库中',
      addToList: '加入词单',
      mistakeVault: '自动错题恢复库',
      vaultEmpty: '当前错题库已清空，保持零失误节奏。',
      markResolved: '已攻克',
      settingsTitle: '偏好与数据守护',
      backupTitle: '本地零丢失备份（v2 JSON）',
      backupDesc: '所有学习进度、错题库、模考成绩与口语记录保存在本地 IndexedDB，可随时导出或跨设备恢复。',
      restoreSuccess: '备份恢复成功',
      restoreError: '备份文件格式无效，请检查后重试',
      keyboardShortcuts: '桌面快捷键：空格翻卡 · 1-4 评分 · A 朗读 · R 语域 · Esc 关闭',
    },
    promptBuilder: {
      title: 'Slovo 主提示词工坊',
      subtitle: '实时同步当前词库与系统规范，一键编译可复现的生产级蓝图提示词',
      presetFull: '完整蓝图',
      presetVocab: '词卡 JSONL',
      presetCore: '核心架构',
      outputLangLabel: '提示词输出语言',
      sectionsHeading: '包含模块（8 项核心规范）',
      selectAll: '全选',
      clearAll: '清空',
      sectionLabels: {
        architecture: '01. 四工作台与双语切换架构',
        vocabMastery: '02. 五大学科词库与六阶 FSRS-5',
        grammarLabs: '03. 完整语法体系与五大创意工坊',
        cet6Simulator: '04. 四部分 CET-6 考场与 710 预测',
        set6Speaking: '05. 离线六级专项题库与神经网络语音',
        designSystem: '06. 暖昼纸面与 WebGL 液态玻璃材质',
        dataContracts: '07. 数据契约、JSONL 与离线音频缓存',
        runtimeInvariants: '08. PWA 与开发服务零报错约束',
      },
      vocabDomainLabel: '目标学科',
      batchNumberLabel: '批次编号',
      excludeExistingLabel: '自动附带去重名单（排除本学科已收录词元）',
      customNotesLabel: '附加定制要求（可选）',
      customNotesPlaceholder: '例如：新增生物医学词库、扩展 2026 翻译真题变体或指定部署约束…',
      previewHeading: '实时编译预览',
      emptySelectionNotice: '请至少勾选 1 个蓝图模块以生成主提示词。',
      copyPrompt: '复制提示词',
      copiedPrompt: '已复制到剪贴板',
      downloadMd: '下载 .md',
      sectionsUnit: '个模块',
      cardsUnit: '实装词卡',
      wordsUnit: '词',
      tokensUnit: 'tokens',
      openFromVault: '打开主提示词工坊',
    },
    studio: {
      title: '外观材质与演播级语音',
      subtitle: '自定义暖昼护眼色系、实时 WebGL 液态玻璃着色器与美英音神经网络发音',
      themeHeading: '阅读光感主题',
      dayPaper: '暖昼纸面（推荐）',
      nightIndigo: '深靛夜读',
      materialsHeading: '光学玻璃着色器与材质',
      shaderBadge: 'WebGL 实时渲染',
      materials: {
        crystal: { label: '水晶玻璃', desc: '清透柔和焦散光波，温和护眼' },
        prismatic: { label: '棱镜折射', desc: '边缘微色散光泽，正文零畸变' },
        smoked: { label: '烟熏磨砂', desc: '低眩光柔雾质感，适合长文精读' },
        paper: { label: '素雅纸面', desc: '零模糊纯纸面，极致省电清晰' },
      },
      voiceHeading: '发音引擎与美英音主播',
      engineNeural: 'Gemini 演播音',
      engineBrowser: '系统本地',
      previewVoice: '试听',
      speedLabel: '语速',
      voiceGenerating: '正在合成演播级 WAV 音频并缓存至本地…',
      voicePlaying: '正在播放演播级人声…',
      offlineCacheHeading: '离线语音缓存库（IndexedDB）',
      offlineCacheDesc: '首次播放自动保存 24kHz WAV 音频，之后离线也可瞬时回放；也可一键预缓存当前学科词卡与听力。',
      clipsUnit: '条音频',
      precacheButton: '预缓存本组离线音频',
      clearCache: '清空缓存',
      cacheDonePrefix: '已离线就绪',
      cacheUnavailableNotice: '当前未配置 Gemini 密钥或处于离线状态，已自动切换本地语音播放。',
    },
    drills: {
      heading: 'CET-6 离线专项特训工坊',
      subtitle: '聚焦六级笔试四大板块：精听听写、选词填空、仔细阅读陷阱、段落翻译与 14 分写作升格',
      offlineReadyLabel: '内置离线题库',
      completedLabel: '已攻克',
      setsUnit: '套精选精练',
      catListening: '听力精听',
      catCloze: '选词填空',
      catReading: '阅读排雷',
      catTranslation: '段落翻译',
      catWriting: '高分写作',
      playStudioAudio: '演播音精听',
      transcriptHeading: '听力原文（点击任意单词即时查词）',
      showScript: '显示原文',
      hideScript: '隐藏原文',
      blindListeningTip: '建议先盲听两遍并完成下方关键词听写，再核对原文与同义替换。',
      dictationHeading: '核心学术短语听写',
      dictationPlaceholder: '输入听到的英文核心短语…',
      keyPhraseLabel: '标准听写短语',
      checkAnswers: '核验并解析',
      nextDrill: '下一题组',
      paraphraseInsight: '六级同义替换雷达',
      attitudeSignal: '转折态度信号词',
      paraphraseLockedTip: '提交核验后解锁原文与选项之间的同义替换对照。',
      chooseExercise: '切换离线题组',
      showPosHints: '显示词性与极性',
      hidePosHints: '隐藏词性提示',
      activeBlankPrompt: '当前待填空格：',
      scoreLabel: '本篇得分',
      listenPassage: '听文章朗读',
      trapRadarOn: '极端词雷达：开',
      trapRadarOff: '极端词雷达：关',
      yourTranslation: '你的英文译文',
      keywordCoverage: '核心得分词覆盖率',
      translationPlaceholder: '对照右侧分句支架输入地道英文译文，支持实时语法陷阱扫描…',
      compareModelC1: '核对 14 分 C1 范文',
      listenModel: '演播音听范文',
      clauseScaffolds: '分句拆解与 C1 支架',
      weakB1Draft: '常见 B1 流水表达（待升格）',
      yourBand14Upgrade: '改写为六级 Band-14 学术高分句',
      writingPlaceholder: '尝试融入让步从句、精确动词或学术名物化结构…',
      skeletonFramesHeading: '六级 14 分万能骨架模板',
    },
  },
  'ru-RU': {
    brandSubtitle: 'Академический английский и письменный CET-6',
    nav: {
      learn: 'Лексика',
      grammar: 'Грамматика',
      drills: 'Тренировки CET-6',
      cet6: 'Экзамен CET-6',
    },
    domains: {
      psychology: {
        label: 'Психология',
        short: 'Психология',
        desc: 'Когнитивная, клиническая, социальная, нейропсихология и психометрика (флагман)',
      },
      cet6: {
        label: 'База CET-6',
        short: 'База CET-6',
        desc: 'Частотные глаголы, связки, абстрактные понятия и маркеры позиции автора',
      },
      economics: {
        label: 'Экономика и менеджмент',
        short: 'Экономика',
        desc: 'Микро/макро, поведенческие финансы, теория игр, стратегия и политика',
      },
      philosophy: {
        label: 'Философия',
        short: 'Философия',
        desc: 'Эпистемология, этика, логика, философия сознания и науки',
      },
      physics: {
        label: 'Математика и физика',
        short: 'Мат/Физ',
        desc: 'Анализ, линейная алгебра, статистика, классическая и квантовая физика',
      },
    },
    controls: {
      langSwitch: '中文',
      dayMode: 'День',
      nightMode: 'Ночь',
      liquidMode: 'Стекло',
      basicMode: 'Бумага',
      autoAudioOn: 'Автоозвучка: вкл',
      autoAudioOff: 'Автоозвучка: выкл',
      vaultAndBackup: 'Ошибки и бэкап',
      promptBuilder: 'Конструктор промпта',
      studio: 'Студия',
      installApp: 'Установить приложение',
      installIOS: 'На экран «Домой»',
      offlineBanner: 'Офлайн-режим — словари и тесты доступны из локального кэша',
      close: 'Закрыть',
      save: 'Сохранить',
      reset: 'Сброс',
      next: 'Далее',
      prev: 'Назад',
      submit: 'Отправить',
      start: 'Старт',
      pause: 'Пауза',
      resume: 'Продолжить',
      playAudio: 'Озвучить',
      stopAudio: 'Остановить',
      exportBackup: 'Экспорт JSON',
      importBackup: 'Импорт бэкапа',
      backupReminder: 'Последний локальный бэкап был более 7 дней назад — рекомендуем сохранить архив.',
    },
    learn: {
      heading: '6-ступенчатое освоение и профильные словари',
      deckMode: 'Карточки',
      stageGateMode: '6 ступеней',
      dashboardMode: 'Аналитика',
      customListsMode: 'Мои списки',
      dueCount: 'К повторению',
      masteredCount: 'Честно освоено',
      streakDays: 'Серия дней',
      estimatedScore: 'Прогноз CET-6',
      bankSizeLabel: 'Объём банка слов',
      searchPlaceholder: 'Поиск английского термина, перевода (RU / ZH)…',
      flipCard: 'Перевернуть (Пробел)',
      flipHint: 'Нажмите на любое английское слово в тексте для мгновенного перевода и озвучки',
      registerLadder: 'Лестница регистров (B1 → C2)',
      examples: 'Академические примеры и контекст CET-6',
      collocations: 'Устойчивые коллокации',
      l1Traps: 'Ловушки интерференции (Chinglish / Ruslish)',
      wordFamily: 'Словообразовательное гнездо',
      syntaxXray: 'Рентген синтаксиса',
      fsrsAgain: 'Снова',
      fsrsHard: 'Трудно',
      fsrsGood: 'Хорошо',
      fsrsEasy: 'Легко',
      stageNames: [
        '1 · Активный вызов',
        '2 · Смысловой выбор',
        '3 · Быстрые пары',
        '4 · Конструктор фразы',
        '5 · Слепое аудирование',
        '6 · Ловушки и регистр',
      ],
      stageDescriptions: [
        'Вспомните и введите термин по переводу и контекстному пропуску',
        'Выберите точное значение среди близких академических дистракторов',
        'Сопоставьте 5×5 пар терминов и переводов на время',
        'Соберите академическое предложение уровня C1 из фрагментов',
        'Распознавание исключительно на слух на скорости 1.0x–1.2x',
        'Исправьте ошибку Chinglish/Ruslish или повысьте регистр B1 до C1/C2',
      ],
      honestGateNote: 'Честный допуск: статус «Освоено» выдаётся только после безошибочного прохождения 6-й ступени; любая ошибка попадает в архив ошибок.',
      idunBloomNote: 'Знак вечного обновления открыт · за подтверждённое мастерство',
      stagePassed: 'Ступень пройдена',
      stageFailed: 'Ошибка зафиксирована и отправлена в архив ошибок',
      checkAnswer: 'Проверить',
      typeHeadwordPlaceholder: 'Введите английский термин…',
      playBlindAudio: 'Включить аудио без текста',
      speedLabel: 'Темп',
      createList: 'Создать список',
      listNamePlaceholder: 'Например: Термины когнитивной психологии',
      emptyList: 'Список пока пуст — добавьте слова из карточки или словарной шторки.',
      addCurrentWord: 'Добавить текущее слово',
      allLevels: 'Все уровни',
    },
    grammar: {
      heading: 'Полная система грамматики и творческие лаборатории',
      curriculumTab: 'Справочник',
      labsTab: 'Практикумы',
      modules: {
        tenses: '12 времён',
        conditionals: 'Условные и инверсия',
        passive: 'Пассивный залог',
        subjunctive: 'Сослагательное и уступка',
        guardrails: 'Предлоги и ловушки L1',
      },
      labs: {
        surgery: 'Хирургия фраз',
        register: 'Апгрейд B1→C2',
        paraphrase: 'Кузница парафраз',
        scanner: 'Сканер ловушек',
        xray: 'Рентген фраз',
      },
      academicUse: 'Академическая роль и CET-6',
      l1Interference: 'Интерференция родного языка (RU / ZH)',
      zeroPrepHeading: '7 беспредложных глаголов и ловушки CET-6',
      fixedPrepHeading: '9 предикатов C1 с жёстким предлогом',
      antiL1Heading: 'Топ-10 ловушек Ruslish и Chinglish',
      intransitiveHeading: 'Непереходные глаголы (пассив запрещён)',
      scanPlaceholder: 'Вставьте абзац эссе или перевода для мгновенного поиска калек, ошибок пассива, беспредложных глаголов и апгрейдов C1…',
      scanButton: 'Проверить текст',
      noTrapsFound: 'Явных ловушек не обнаружено — текст грамматически чист.',
      trapsDetected: 'Обнаружены грамматические и L1-ловушки',
      upgradeSuggestions: 'Точки апгрейда до C1/C2',
      precisionScore: 'Индекс академической точности',
      diagnoseBtn: 'Проверить правку',
      showAnswer: 'Показать эталон',
      nextCase: 'Следующий кейс',
    },
    cet6: {
      heading: 'Симулятор CET-6 (4 части), прогнозы и глубокий поиск',
      overviewTab: 'Прогноз 710',
      examTab: 'Симулятор экзамена',
      predictionsTab: 'Прогнозы 2025–2026',
      researchTab: 'Глубокий поиск',
      realExamMode: 'Реальный экзамен (130 мин, строгий таймер)',
      practiceMode: 'Режим практики (подсказки и радар парафраз)',
      selectPaper: 'Выбор варианта',
      proceduralMix: 'Сгенерировать новый микс-вариант',
      startSimulator: 'Начать экзамен',
      partI: 'Часть I · Письмо (30 мин · 15%)',
      partII: 'Часть II · Аудирование (30 мин · 35%)',
      partIII: 'Часть III · Чтение (40 мин · 35%)',
      partIV: 'Часть IV · Перевод (30 мин · 15%)',
      wordCount: 'Слов',
      timeRemaining: 'Осталось',
      omrNavigator: 'Бланк ответов OMR',
      flagQuestion: 'Отметить вопрос',
      flagged: 'Отмечено',
      submitExam: 'Сдать работу и рассчитать /710',
      onePlayLocked: 'Однократное воспроизведение в режиме экзамена завершено',
      replayRemaining: 'Осталось прослушиваний',
      transcriptLocked: 'Скрипт аудирования откроется после сдачи работы',
      paraphraseRadar: 'Радар синонимичных замен',
      attitudeShift: 'Маркеры смены позиции',
      numbersDrill: 'Тренажёр чисел, дат и процентов',
      posSprint: '10-секундная разметка частей речи и полярности',
      extremeWordDetector: 'Детектор крайних обобщений',
      authorAttitude: 'Тон и позиция автора',
      modelKey: 'Эталонный ключ C1',
      neeaBandRubric: '5-уровневая шкала NEEA (14 / 11 / 8 / 5 / 2)',
      gradeAChecklist: 'Чек-лист эссе Grade A',
      scoreReport: 'Отчёт по шкале NEEA 710',
      weakestPrescription: 'План выхода на 600+',
      launchPrescription: 'Открыть тренажёр слабого блока',
      topicPredictionsHeading: 'Прогнозные темы CET-6 на 2025–2026 гг.',
      deepResearchHeading: 'Автономное веб-исследование трендов CET-6',
      researchPromptPlaceholder: 'Введите тему исследования, например: анализ частотных тем письма и перевода CET-6 2025–2026 (когнитивная разгрузка ИИ, серебряная экономика)…',
      startPlanBtn: 'Составить план исследования',
      runDirectBtn: 'Запустить исследование сразу',
      approvePlanBtn: 'Утвердить план и запустить',
      refinePlaceholder: 'Уточните фокус или разделы отчёта…',
      refinePlanBtn: 'Уточнить план',
      researchTimeline: 'Ход поиска и рассуждений агента',
      researchSources: 'Источники и поисковые запросы',
      researchEmpty: 'Выберите готовый шаблон или задайте свой запрос для глубокого веб-анализа; каждое английское слово в отчёте кликабельно.',
      keyRequiredNotice: 'Для живого веб-исследования нужен платный ключ Gemini API в «Настройки → Секреты»; встроенные досье прогнозов и 6 вариантов экзамена работают полностью офлайн.',
    },
    set6: {
      heading: 'Устная студия CET-SET6 (4 этапа)',
      stage1: 'Этап 1 · Самопрезентация и вопросы (20с + 30с)',
      stage2: 'Этап 2 · Индивидуальный монолог (60с + 90с)',
      stage3: 'Этап 3 · Парная дискуссия (180с)',
      stage4: 'Этап 4 · Макро-вопрос экзаменатора (45с)',
      penFramework: 'Схема P-E-N (Тезис → Пример → Нюанс)',
      scalpelOutline: 'План «Скальпель» (Зацепка → 2 опоры → Синтез)',
      partnerStyle: 'Тактика с собеседником',
      silentPartner: 'Молчаливый партнёр',
      talkativePartner: 'Слишком активный партнёр',
      tacticalPhrases: 'Клише с озвучкой (нажмите любое слово для перевода)',
      startRecording: 'Запись голоса',
      stopRecording: 'Остановить запись',
      playRecording: 'Прослушать запись',
      noRecordingYet: 'Запись ещё не сделана — нажмите кнопку микрофона выше',
      autoTimer: 'Автотаймер этапов',
      rubricHeading: '4 оси оценки NEEA (макс. 20 → Grade A/B/C/D)',
      axisAccuracy: 'Точность и словарный запас',
      axisCoherence: 'Объём и связность',
      axisFlexibility: 'Гибкость и уместность',
      axisPronunciation: 'Произношение и интонация',
      saveSession: 'Сохранить результат сессии',
      savedSessions: 'История устных сессий',
      gradeLabel: 'Итоговый грейд',
    },
    drawer: {
      wordLookup: 'Мгновенный словарь',
      lemmaResolved: 'Начальная форма',
      saveToDeck: 'В колоду',
      savedInDeck: 'Уже в колоде',
      addToList: 'В список',
      mistakeVault: 'Архив ошибок',
      vaultEmpty: 'Архив ошибок пуст — отличный темп без срывов.',
      markResolved: 'Отработано',
      settingsTitle: 'Настройки и сохранность данных',
      backupTitle: 'Локальный бэкап без потерь (JSON v2)',
      backupDesc: 'Весь прогресс FSRS-5, ошибки, результаты CET-6 и SET-6 хранятся локально в IndexedDB с экспортом в один клик.',
      restoreSuccess: 'Архив успешно восстановлен',
      restoreError: 'Неверный формат файла резервной копии',
      keyboardShortcuts: 'Клавиши: Пробел — поворот · 1–4 — оценка · A — звук · R — регистр · Esc — закрыть',
    },
    promptBuilder: {
      title: 'Конструктор мастер-промпта Slovo',
      subtitle: 'Собирает актуальную продакшн-спецификацию из живых словарей и правил платформы',
      presetFull: 'Полный',
      presetVocab: 'JSONL',
      presetCore: 'Ядро',
      outputLangLabel: 'Язык промпта',
      sectionsHeading: 'Разделы спецификации (8 модулей)',
      selectAll: 'Выбрать все',
      clearAll: 'Сбросить',
      sectionLabels: {
        architecture: '01. 4 режима и двуязычная архитектура',
        vocabMastery: '02. 5 профильных словарей и FSRS-5',
        grammarLabs: '03. Система грамматики и 5 практикумов',
        cet6Simulator: '04. Симулятор CET-6 и шкала 710',
        set6Speaking: '05. Офлайн-тренажёр CET-6 и нейроозвучка',
        designSystem: '06. Тёплая палитра и WebGL-шейдеры стекла',
        dataContracts: '07. Контракты данных, JSONL и аудиокэш',
        runtimeInvariants: '08. PWA и инварианты dev-сервера',
      },
      vocabDomainLabel: 'Целевой домен',
      batchNumberLabel: 'Номер батча',
      excludeExistingLabel: 'Добавить список исключений (без дубликатов)',
      customNotesLabel: 'Дополнительные директивы (необязательно)',
      customNotesPlaceholder: 'Например: добавить домен биомедицины или требования к новым вариантам экзамена…',
      previewHeading: 'Предпросмотр промпта',
      emptySelectionNotice: 'Выберите хотя бы один раздел, чтобы скомпилировать промпт.',
      copyPrompt: 'Копировать промпт',
      copiedPrompt: 'Скопировано',
      downloadMd: 'Скачать .md',
      sectionsUnit: 'разд.',
      cardsUnit: 'карточек',
      wordsUnit: 'слов',
      tokensUnit: 'токенов',
      openFromVault: 'Открыть конструктор промпта',
    },
    studio: {
      title: 'Оформление, шейдеры и голос',
      subtitle: 'Тёплая дневная палитра, WebGL-материалы жидкого стекла и студийные голоса US/UK',
      themeHeading: 'Освещение и тема',
      dayPaper: 'Тёплая бумага',
      nightIndigo: 'Ночной индиго',
      materialsHeading: 'Шейдеры жидкого стекла и материалы',
      shaderBadge: 'WebGL в реальном времени',
      materials: {
        crystal: { label: 'Кристалл', desc: 'Прозрачное стекло с мягкой каустикой' },
        prismatic: { label: 'Призма', desc: 'Спектральное преломление по кромке' },
        smoked: { label: 'Дымчатое', desc: 'Бархатное стекло без бликов для чтения' },
        paper: { label: 'Тёплая бумага', desc: 'Чистый матовый режим без нагрузки GPU' },
      },
      voiceHeading: 'Голосовой движок и дикторы US/UK',
      engineNeural: 'Gemini Студия',
      engineBrowser: 'Системный',
      previewVoice: 'Тест',
      speedLabel: 'Темп',
      voiceGenerating: 'Синтез студийного WAV и сохранение в кэш…',
      voicePlaying: 'Воспроизведение студийного голоса…',
      offlineCacheHeading: 'Офлайн-аудиокэш (IndexedDB)',
      offlineCacheDesc: 'После первого воспроизведения WAV 24 кГц сохраняется локально для мгновенной работы без интернета.',
      clipsUnit: 'записей',
      precacheButton: 'Кэшировать набор офлайн',
      clearCache: 'Очистить',
      cacheDonePrefix: 'Готово офлайн:',
      cacheUnavailableNotice: 'Нет ключа Gemini или сети — используется системный голос.',
    },
    drills: {
      heading: 'Офлайн-студия тренировок CET-6',
      subtitle: 'Полный фокус на письменном CET-6: аудирование и диктант, банк слов, чтение, перевод и эссе Band-14',
      offlineReadyLabel: 'Офлайн-база',
      completedLabel: 'Пройдено',
      setsUnit: 'наборов',
      catListening: 'Аудирование',
      catCloze: 'Банк слов',
      catReading: 'Чтение',
      catTranslation: 'Перевод',
      catWriting: 'Письмо',
      playStudioAudio: 'Студийное аудио',
      transcriptHeading: 'Скрипт (нажмите любое слово для перевода)',
      showScript: 'Показать скрипт',
      hideScript: 'Скрыть скрипт',
      blindListeningTip: 'Сначала прослушайте 2 раза и заполните диктант, затем откройте скрипт и парафразы.',
      dictationHeading: 'Диктант ключевого термина',
      dictationPlaceholder: 'Введите услышанный академический термин…',
      keyPhraseLabel: 'Эталонная фраза',
      checkAnswers: 'Проверить и разобрать',
      nextDrill: 'Следующий набор',
      paraphraseInsight: 'Радар синонимичных замен',
      attitudeSignal: 'Сигналы смены позиции',
      paraphraseLockedTip: 'После проверки откроется точная пара замен между аудио и вариантом.',
      chooseExercise: 'Выбор офлайн-набора',
      showPosHints: 'Показать части речи',
      hidePosHints: 'Скрыть подсказки',
      activeBlankPrompt: 'Активный пропуск:',
      scoreLabel: 'Результат',
      listenPassage: 'Озвучить текст',
      trapRadarOn: 'Радар ловушек: вкл',
      trapRadarOff: 'Радар ловушек: выкл',
      yourTranslation: 'Ваш перевод на английский',
      keywordCoverage: 'Охват ключевых слов',
      translationPlaceholder: 'Опирайтесь на подсказки справа; встроенный сканер сразу проверит ловушки…',
      compareModelC1: 'Сравнить с эталоном C1',
      listenModel: 'Озвучить эталон',
      clauseScaffolds: 'Разбор фраз и опоры C1',
      weakB1Draft: 'Базовый черновик B1 (улучшите до C1)',
      yourBand14Upgrade: 'Ваша версия уровня Band-14',
      writingPlaceholder: 'Используйте уступительное While, точные глаголы и академический регистр…',
      skeletonFramesHeading: 'Каркасы эссе CET-6 Band-14',
    },
  },
};

export function tCopy(locale: Locale): UiCopy {
  return UI_COPY[locale];
}
