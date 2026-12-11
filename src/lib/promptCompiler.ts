import type { AtomicCard, CefrLevel, CustomWordList, MajorDomain } from '../types/slovo';

export type PromptPreset = 'full' | 'vocab-batch' | 'core';
export type PromptOutputLang = 'en' | 'zh-CN' | 'ru-RU';

export type PromptSectionId =
  | 'architecture'
  | 'vocabMastery'
  | 'grammarLabs'
  | 'cet6Simulator'
  | 'set6Speaking'
  | 'designSystem'
  | 'dataContracts'
  | 'runtimeInvariants';

export const ALL_PROMPT_SECTIONS: PromptSectionId[] = [
  'architecture',
  'vocabMastery',
  'grammarLabs',
  'cet6Simulator',
  'set6Speaking',
  'designSystem',
  'dataContracts',
  'runtimeInvariants',
];

export interface PromptBuilderConfig {
  preset: PromptPreset;
  outputLang: PromptOutputLang;
  selectedSections: Record<PromptSectionId, boolean>;
  vocabBatchDomain: MajorDomain;
  batchNumber: number;
  includeExcludeList: boolean;
  customNotes: string;
}

export interface LiveCorpusSnapshot {
  totalCards: number;
  domainCounts: Record<MajorDomain, number>;
  levelCounts: Record<CefrLevel, number>;
  customListCount: number;
  set6TopicCount: number;
  cet6PaperCount: number;
  headwordsByDomain: Record<MajorDomain, string[]>;
}

export interface CompiledPromptResult {
  markdown: string;
  sectionCount: number;
  wordCount: number;
  charCount: number;
  estimatedTokens: number;
  filename: string;
  isEmpty: boolean;
}

export function createDefaultPromptConfig(activeDomain: MajorDomain = 'psychology'): PromptBuilderConfig {
  return {
    preset: 'full',
    outputLang: 'en',
    selectedSections: {
      architecture: true,
      vocabMastery: true,
      grammarLabs: true,
      cet6Simulator: true,
      set6Speaking: true,
      designSystem: true,
      dataContracts: true,
      runtimeInvariants: true,
    },
    vocabBatchDomain: activeDomain,
    batchNumber: 2,
    includeExcludeList: true,
    customNotes: '',
  };
}

export function applyPresetToSections(preset: PromptPreset): Record<PromptSectionId, boolean> {
  if (preset === 'core') {
    return {
      architecture: true,
      vocabMastery: true,
      grammarLabs: true,
      cet6Simulator: true,
      set6Speaking: true,
      designSystem: true,
      dataContracts: false,
      runtimeInvariants: false,
    };
  }
  return {
    architecture: true,
    vocabMastery: true,
    grammarLabs: true,
    cet6Simulator: true,
    set6Speaking: true,
    designSystem: true,
    dataContracts: true,
    runtimeInvariants: true,
  };
}

export function buildLiveCorpusSnapshot(
  allCards: AtomicCard[],
  customLists: CustomWordList[],
  set6TopicCount = 6,
  cet6PaperCount = 6
): LiveCorpusSnapshot {
  const domainCounts: Record<MajorDomain, number> = {
    psychology: 0,
    cet6: 0,
    economics: 0,
    philosophy: 0,
    physics: 0,
  };
  const levelCounts: Record<CefrLevel, number> = { B1: 0, B2: 0, C1: 0, C2: 0 };
  const headwordsByDomain: Record<MajorDomain, string[]> = {
    psychology: [],
    cet6: [],
    economics: [],
    philosophy: [],
    physics: [],
  };

  for (const card of allCards) {
    if (card.domain in domainCounts) {
      domainCounts[card.domain]++;
      headwordsByDomain[card.domain].push(card.headword);
    }
    if (card.level in levelCounts) {
      levelCounts[card.level]++;
    }
  }

  for (const key of Object.keys(headwordsByDomain) as MajorDomain[]) {
    headwordsByDomain[key].sort((a, b) => a.localeCompare(b));
  }

  return {
    totalCards: allCards.length,
    domainCounts,
    levelCounts,
    customListCount: customLists.length,
    set6TopicCount,
    cet6PaperCount,
    headwordsByDomain,
  };
}

function estimateTokensAndWords(text: string): { wordCount: number; charCount: number; estimatedTokens: number } {
  const trimmed = text.trim();
  if (!trimmed) return { wordCount: 0, charCount: 0, estimatedTokens: 0 };
  const charCount = trimmed.length;
  const cjkChars = (trimmed.match(/[\u4e00-\u9fff]/g) || []).length;
  const nonCjkText = trimmed.replace(/[\u4e00-\u9fff]/g, ' ');
  const latinWords = nonCjkText.split(/\s+/).filter(Boolean).length;
  const wordCount = latinWords + cjkChars;
  const estimatedTokens = Math.max(1, Math.round(latinWords * 1.32 + cjkChars * 1.45));
  return { wordCount, charCount, estimatedTokens };
}

function compileVocabBatchPrompt(
  config: PromptBuilderConfig,
  snapshot: LiveCorpusSnapshot,
  dateKey: string
): CompiledPromptResult {
  const domain = config.vocabBatchDomain;
  const batch = Math.max(1, Math.floor(config.batchNumber || 1));
  const existing = snapshot.headwordsByDomain[domain] || [];
  const notes = config.customNotes.trim();

  const domainDesc: Record<MajorDomain, Record<PromptOutputLang, string>> = {
    psychology: {
      en: 'Psychology (Cognitive, Clinical, Social, Neuropsychology, Psychometrics, Research Methods)',
      'zh-CN': '心理学（认知、临床、社会、神经心理、心理测量与实证研究方法）',
      'ru-RU': 'Психология (когнитивная, клиническая, социальная, нейропсихология, психометрика, методы исследования)',
    },
    cet6: {
      en: 'CET-6 Core (High-frequency exam verbs, academic connectors, abstract nouns, author attitude markers)',
      'zh-CN': 'CET-6 核心（高频动词、逻辑连接、抽象名词与作者态度词）',
      'ru-RU': 'База CET-6 (частотные глаголы, академические связки, абстрактные понятия и маркеры позиции)',
    },
    economics: {
      en: 'Economics & Management (Micro/Macro, Behavioral Finance, Game Theory, Strategy, Operations, Policy)',
      'zh-CN': '经济与管理（微宏观、行为金融、博弈论、企业战略、运营与公共政策）',
      'ru-RU': 'Экономика и менеджмент (микро/макро, поведенческие финансы, теория игр, стратегия и политика)',
    },
    philosophy: {
      en: 'Philosophy (Epistemology, Ethics, Formal Logic, Philosophy of Mind & Science, Aesthetics)',
      'zh-CN': '哲学（认识论、伦理学、逻辑学、心灵哲学、科学哲学与美学）',
      'ru-RU': 'Философия (эпистемология, этика, логика, философия сознания и науки, эстетика)',
    },
    physics: {
      en: 'Mathematics & Physics (Calculus, Linear Algebra, Probability/Statistics, Classical, Quantum & Thermodynamics)',
      'zh-CN': '数学与物理（微积分、线性代数、概率统计、经典与量子力学、热力学）',
      'ru-RU': 'Математика и физика (анализ, линейная алгебра, статистика, классическая, квантовая и термодинамика)',
    },
  };

  const schemaLine = `{"id":"${domain}::<slug>","headword":"...","ipa":"/.../","pos":"noun|verb|adj|adv","level":"B1|B2|C1|C2","domain":"${domain}","meaningZh":"准确中文释义及考法提示","meaningRu":"Точный перевод и нюанс употребления","registerVariants":{"B1":"...","B2":"...","C1":"...","C2":"..."},"collocations":[{"phrase":"..."},{"phrase":"..."}],"l1Trap":[{"language":"chinglish","wrongForm":"...","correctForm":"...","explanation":"..."},{"language":"ruslish","wrongForm":"...","correctForm":"...","explanation":"..."}],"zeroPrepFlag":false,"audioPath":"/audio/${domain}__<slug>.mp3"}`;

  let lines: string[] = [];

  if (config.outputLang === 'zh-CN') {
    lines = [
      `请严格以 JSONL 格式生成 100 条不重复的学术英语 / CET-6 词汇卡片（每行 1 个合法 JSON 对象，严禁输出 Markdown 代码块围栏或任何额外解释文字）。`,
      ``,
      `DOMAIN: ${domain} — ${domainDesc[domain]['zh-CN']}`,
      `BATCH: ${batch}（CEFR 配比必须严格为：15% B1 = 15 条，35% B2 = 35 条，35% C1 = 35 条，15% C2 = 15 条）`,
      ``,
      `质量与校验硬规则：`,
      `1. 严禁出现 happy / good / make 等基础入门词，聚焦大学专业课核心术语与 CET-6 真题高频词。`,
      `2. zeroPrepFlag 仅在 pos === "verb" 且该动词确实为零介词及物动词（如 emphasize / discuss / motivate / debrief）时设为 true，其余一律为 false。`,
      `3. 每条卡片必须同时提供高质量中文考法释义（meaningZh）、地道俄语释义及用法 нюанс（meaningRu）、B1→C2 四级语域阶梯、至少 2 条高频学术搭配，以及 chinglish 与 ruslish 双语 L1 干扰纠偏各 1 条。`,
      ``,
      `每行必须严格遵守以下 JSON Schema：`,
      schemaLine,
    ];
  } else if (config.outputLang === 'ru-RU') {
    lines = [
      `Сгенерируйте 100 уникальных карточек академического английского / CET-6 строго в формате JSONL (1 валидный JSON-объект на строку, без markdown-блоков и без комментариев).`,
      ``,
      `DOMAIN: ${domain} — ${domainDesc[domain]['ru-RU']}`,
      `BATCH: ${batch} (точное распределение CEFR: 15% B1 = 15, 35% B2 = 35, 35% C1 = 35, 15% C2 = 15)`,
      ``,
      `Жёсткие правила валидации:`,
      `1. Исключите базовую лексику уровня A1–A2 (happy/good/make); фокус на университетской терминологии и частотной лексике CET-6.`,
      `2. Устанавливайте zeroPrepFlag: true ТОЛЬКО для беспредложных переходных глаголов (pos === "verb", например emphasize/discuss/motivate/debrief); для всех остальных частей речи строго false.`,
      `3. Каждая карточка обязана содержать meaningZh (с подсказкой для экзамена), meaningRu (точный перевод и нюанс), 4 регистра B1→C2, минимум 2 коллокации и обе ловушки L1 (chinglish + ruslish).`,
      ``,
      `Обязательная JSON-схема каждой строки:`,
      schemaLine,
    ];
  } else {
    lines = [
      `Generate 100 unique Academic English / CET-6 vocabulary cards in strict JSONL format (1 valid JSON object per line, no markdown fences, no commentary).`,
      ``,
      `DOMAIN: ${domain} — ${domainDesc[domain].en}`,
      `BATCH: ${batch} (Exact CEFR mix: 15% B1 = 15 cards, 35% B2 = 35 cards, 35% C1 = 35 cards, 15% C2 = 15 cards)`,
      ``,
      `Strict Validation Rules:`,
      `1. Do NOT repeat elementary words (happy/good/make). Focus exclusively on university major terminology and high-frequency CET-6 exam vocabulary.`,
      `2. Set zeroPrepFlag: true ONLY when pos === "verb" AND the verb is genuinely a transitive zero-preposition verb (e.g., emphasize, discuss, address, motivate, debrief); set false for all nouns, adjectives, adverbs, and prepositional verbs.`,
      `3. Every card MUST include accurate meaningZh (with exam usage cue), idiomatic meaningRu (with usage nuance), distinct B1/B2/C1/C2 registerVariants, >=2 academic collocations, and BOTH a chinglish and a ruslish l1Trap entry.`,
      ``,
      `Every line MUST match this exact JSON schema:`,
      schemaLine,
    ];
  }

  if (config.includeExcludeList && existing.length > 0) {
    lines.push(``);
    const excludeHeader =
      config.outputLang === 'zh-CN'
        ? `严禁重复当前词库中已收录的 ${existing.length} 个 ${domain} 词元：`
        : config.outputLang === 'ru-RU'
          ? `НЕ дублируйте ни один из ${existing.length} существующих терминов домена ${domain}:`
          : `Do NOT duplicate ANY of the ${existing.length} existing ${domain} headwords already loaded in Slovo:`;
    lines.push(excludeHeader);
    lines.push(existing.join(', '));
  }

  if (notes) {
    lines.push(``);
    const noteLabel =
      config.outputLang === 'zh-CN'
        ? `补充专项要求：`
        : config.outputLang === 'ru-RU'
          ? `Дополнительные требования:`
          : `Additional Custom Directives:`;
    lines.push(`${noteLabel}\n${notes}`);
  }

  const markdown = lines.join('\n');
  const metrics = estimateTokensAndWords(markdown);
  return {
    markdown,
    sectionCount: 1,
    ...metrics,
    filename: `slovo-vocab-prompt-${domain}-batch${batch}-${dateKey}.md`,
    isEmpty: false,
  };
}

function renderSectionEn(id: PromptSectionId, s: LiveCorpusSnapshot): string {
  switch (id) {
    case 'architecture':
      return [
        `## 1. Information Architecture, Bilingual Parity & Fluent Mode Switching`,
        `- Build **Slovo**, an offline-first, Apple HIG–crafted bilingual (**zh-CN default / ru-RU**) Academic English (B1–C2), Psychology & 5-Major Mastery, and **CET-6 (710) / CET-SET6 (Grade A)** exam platform.`,
        `- **100% Live Bilingual UI Chrome**: Switching zh-CN <-> ru-RU instantaneously translates every label, rubric, feedback message, drawer, and gloss with zero English chrome leaks.`,
        `- **4-Mode Top-Level Navigation Dock** (floating top capsule on 1440px desktop, safe-area bottom dock <=15% viewport height on 390px mobile, spring \`layoutId\` pill transitions, zero page reloads):`,
        `  1. **Learn** — GoChinese.ru-inspired 6-Stage Active Mastery + FSRS-5 spaced repetition + 5-Major switcher + Custom Word Lists.`,
        `  2. **Grammar & Labs** — Full English Grammar System + 5 interactive creative/micro-skill diagnostic labs.`,
        `  3. **CET-6 Exam** — Authentic 4-Part 130-min Written Exam Simulator + 2025–2026 Predictions + Autonomous Deep Research.`,
        `  4. **SET-6 Speaking** — 4-Stage Oral Exam Studio with microphone recording, partner tactics, and 4-axis NEEA rubric.`,
        `- **Universal Click-Any-Word Lookup**: Wrap academic English text in interactive word tokens; clicking any inflected/irregular Latin-Greek word lemmatizes it, opens a slide-over **GlobalWordDrawer** with pronunciation, bilingual gloss, B1->C2 register ladder, L1 traps, and 1-tap Save to Deck / Custom List.`,
        `- **Desktop Keyboard Shortcuts** (guarded against input/textarea/select focus): \`Space\` flip card, \`1-4\` FSRS rating, \`A\` pronounce, \`R\` cycle register, \`Cmd/Ctrl+1..4\` switch workspace, \`Esc\` close active drawers.`,
      ].join('\n');

    case 'vocabMastery':
      return [
        `## 2. 5-Major Vocabulary Corpus (${s.totalCards} Live Cards) & 6-Stage Honest Mastery`,
        `- **5-Major Domain Packs** (lazy-loaded chunked JSON packs under \`/data/packs/<domain>.json\` + CEFR shards \`/data/vocab/{b1,b2,c1,c2}.json\`, live distribution: B1=${s.levelCounts.B1}, B2=${s.levelCounts.B2}, C1=${s.levelCounts.C1}, C2=${s.levelCounts.C2}):`,
        `  1. **Psychology (Flagship Priority — ${s.domainCounts.psychology} cards)**: Cognitive, Clinical, Social, Neuropsychology, Psychometrics, Research Methods.`,
        `  2. **CET-6 Core (${s.domainCounts.cet6} cards)**: High-frequency exam verbs, connectors, abstract nouns, author attitude markers.`,
        `  3. **Economics & Management (${s.domainCounts.economics} cards)**: Micro/Macro, Behavioral Finance, Game Theory, Strategy, Operations, Policy.`,
        `  4. **Philosophy (${s.domainCounts.philosophy} cards)**: Epistemology, Ethics, Logic, Philosophy of Mind & Science, Aesthetics.`,
        `  5. **Mathematics & Physics (${s.domainCounts.physics} cards)**: Calculus/Linear Algebra, Probability/Statistics, Classical/Quantum Physics, Thermodynamics.`,
        `- **FSRS-5 Spaced Repetition Engine**: Track stability, difficulty, due timestamps, reps, lapses, and honest mastery state per card; rating \`Again (1)\` decays stability and automatically logs the item into the **Mistake Vault**.`,
        `- **Honest 6-Stage Mastery Gate** (GoChinese-inspired rigor):`,
        `  - Stage 1 Active Recall (meaning + cloze typing) -> Stage 2 Semantic Discrimination -> Stage 3 Timed 5×5 Pair Sprint -> Stage 4 Academic Sentence Construction -> Stage 5 Blind Audio Recognition (1.0x–1.2x Web Speech / MP3 audio engine) -> Stage 6 L1 Trap Correction & B1->C2 Register Upgrade.`,
        `  - Honest Gate rule: A word earns Mastered status (unlocking the subtle evergreen bloom mark) ONLY upon passing Stage 6 cleanly; any stage failure logs to the Mistake Vault.`,
        `- **Custom Word Lists** (${s.customListCount} active list(s)): Create domain or mixed study decks and add cards from either card view or GlobalWordDrawer.`,
      ].join('\n');

    case 'grammarLabs':
      return [
        `## 3. Complete English Grammar System & 5 Creative Diagnostic Labs`,
        `- **Interactive Grammar Curriculum**:`,
        `  - **12-Tense Academic Matrix** (Present/Past/Future × Simple/Continuous/Perfect/Perfect Continuous) with formulas, CET-6 usage roles, and Chinglish/Ruslish interference notes.`,
        `  - **Conditionals & C1 Inversion** (Zero, 1st + Should-inversion, 2nd + Were-inversion, 3rd + Had-inversion, Mixed conditionals).`,
        `  - **Academic Passive Voice & Intransitive Guardrails** (explicit ban on passive forms of \`occur / happen / arise / emerge / consist of / belong to\`).`,
        `  - **Mandative Subjunctive & C1 Concession** (\`imperative that S + V-bare\`, \`Adj + as/though + S + V\`, \`albeit / notwithstanding / much as\`).`,
        `  - **CET-6 Zero-Prep & Fixed-Prep Guardrails**: 7 zero-prep transitive verbs (\`emphasize, discuss, address, lack, approach, advocate, affect\`) + 9 C1 fixed-prep predicates (\`attribute A to B, stem from, cater to, resort to, refrain from, grapple with, conform to, deprive A of B, culminate in\`).`,
        `- **5 Interactive Creative & Micro-Skill Labs**:`,
        `  1. **Sentence Surgery** — Repair multi-trap Chinglish/Ruslish academic sentences with diagnostic hints.`,
        `  2. **B1 -> C2 Register Upgrade** — Transform low-register essays into C1/C2 academic prose.`,
        `  3. **Paraphrase Forge** — NEEA synonym-substitution & extreme-word distractor elimination drills.`,
        `  4. **Live Trap Scanner** — Client-side rule engine scanning pasted essays/translations for zero-prep errors, intransitive passives, Chinglish/Ruslish calques, and C1 upgrade opportunities with a precision score.`,
        `  5. **Syntax X-Ray** — Color-coded interactive clause dissection (main, participial, relative, prepositional, inversion) with full bilingual translations.`,
      ].join('\n');

    case 'cet6Simulator':
      return [
        `## 4. Authentic 4-Part CET-6 Written Simulator (${s.cet6PaperCount} Papers) & NEEA 710 Engine`,
        `- **Dual Exam Modes**:`,
        `  - **Strict Real-Exam Mode (130 min)**: Part I Writing (30m, 15%), Part II Listening (30m, 35% — one-play locked audio, transcript locked until submission), Part III Reading (40m, 35% — Banked Cloze, Long Matching, Careful Reading), Part IV Translation (30m, 15% — 180–200 char Chinese paragraph).`,
        `  - **Practice Mode**: Untimed with Paraphrase Radar, Attitude Shift markers, Numbers/Dates drill, 10s POS/Polarity sprint, Extreme-Word detector, and C1 Model Keys.`,
        `- **Multi-Paper Variations & Procedural Paper Mixer**: Include curated mock papers plus a deterministic procedural generator assembling unseen 4-part combinations.`,
        `- **OMR Bubble Sheet Navigator**: Interactive answer-sheet grid showing answered, unanswered, and flagged questions with 1-click jump.`,
        `- **NEEA 710-Point Norm Curve & Gap-to-600+ Prescriptions**: Convert weighted raw scores onto the 220–710 scale (mean 500, SD 70; Listening /249, Reading /249, Writing+Translation /212), show NEEA 5-band rubric (14/11/8/5/2), and deep-link weakest section directly into the matching practice lab.`,
        `- **2025–2026 Topic Predictions & Autonomous Deep Research**: Offline curated prediction dossiers (AI cognitive offloading, silver economy, green supply chains, intangible heritage, urban solitude) plus optional server-side Express proxy routes (\`/api/research/start\`, \`/api/research/continue\`, \`/api/research/:id\`) powered by Gemini Deep Research with graceful offline fallback when no paid key is configured.`,
      ].join('\n');

    case 'set6Speaking':
      return [
        `## 5. Complete 4-Stage CET-SET6 Oral Exam Studio (${s.set6TopicCount} NEEA Topics)`,
        `- **4 Authentic Timed Oral Stages**:`,
        `  - Stage 1 Self-Intro & Examiner Q&A (20s + 30s) with **P-E-N Framework** (Point -> Example -> Nuance).`,
        `  - Stage 2 Individual Presentation (60s prep + 90s speak) with **Scalpel 4-Step Outline** (Hook/Thesis -> Pillar 1 -> Pillar 2 -> Synthesis).`,
        `  - Stage 3 Pair Interactive Discussion (180s) with clickable **Silent Partner** (gentle prompts) and **Talkative Partner** (polite interruption & synthesis) spoken tactical phrases.`,
        `  - Stage 4 Macro Policy Zoom-Out Follow-Up (45s).`,
        `- **Real Microphone Capture & Local Playback**: Browser \`MediaRecorder\` capture with live elapsed timer, stop, and instant audio playback.`,
        `- **4-Axis NEEA Oral Rubric (Max 20 -> Grade A / B / C / D)**: Accuracy & Range, Discourse Length & Coherence, Flexibility & Appropriateness, Pronunciation & Intonation; persist sessions locally in IndexedDB.`,
      ].join('\n');

    case 'designSystem':
      return [
        `## 6. Optical Design System (2×2 Material Matrix & Apple HIG Craft)`,
        `- **2×2 Theme × Material Matrix** (synced to \`<html class="dark">\`, \`body[data-material]\`, and \`<meta name="theme-color">\`):`,
        `  - **Day Ivory**: Canvas \`#F7F5F0\`, Botanical Emerald primary accent (\`var(--slovo-emerald)\`), crisp dark ink with >=4.5:1 WCAG AA contrast.`,
        `  - **Night Obsidian**: Canvas \`#0A0C10\` (strictly zero generic neon \`#00d2ff\` or cyberpunk glow), optically compensated light ink.`,
        `  - **Liquid Glass vs. Basic Paper**: Tactile frosted translucency in Liquid mode with **strictly zero nested \`backdrop-filter\`**; clean opaque matte surfaces in Basic Paper mode.`,
        `- **Typography & Zero-Pill Discipline**: Expressive display serif + clean academic sans + \`font-mono-tabular\` for all scores/timers/counts; static metadata uses clean unboxed inline text with \`·\` middots (no pill-badge sandwiches); single-line controls (\`whitespace-nowrap\`); \`prefers-reduced-motion\` compliance; mobile fixed dock capped at <=15% viewport height.`,
        `- **Interactive Master Prompt Builder Drawer**: Slide-over drawer inside Slovo compiling this live blueprint dynamically from app state with section toggles, EN/ZH/RU output switch, Vocab Batch mode with headword deduplication, clipboard copy with iframe fallback, and \`.md\` download.`,
      ].join('\n');

    case 'dataContracts':
      return [
        `## 7. Data Contracts, 100-Card JSONL Schema & Offline Persistence`,
        `- **IndexedDB Offline Persistence (Dexie)**: Persist \`settings\`, \`customCards\`, \`progress\` (FSRS-5 + 6-Stage state), \`mistakes\`, \`customLists\`, \`cet6Attempts\`, \`set6Sessions\`, \`studyDays\`, and \`researchRecords\`.`,
        `- **Zero-Data-Loss Local Backup (JSON v2)**: One-click export (\`slovo-YYYY-MM-DD.json\`), schema-validated restore, and gentle 7-day backup reminder banner.`,
        `- **AtomicCard & JSONL Batch Generation Schema** (15% B1, 35% B2, 35% C1, 15% C2; \`zeroPrepFlag: true\` strictly only on transitive zero-prep verbs):`,
        '```json',
        `{"id":"<domain>::<slug>","headword":"...","ipa":"/.../","pos":"noun|verb|adj|adv","level":"B1|B2|C1|C2","domain":"<domain>","meaningZh":"准确中文释义及考法提示","meaningRu":"Точный перевод и нюанс употребления","registerVariants":{"B1":"...","B2":"...","C1":"...","C2":"..."},"collocations":[{"phrase":"..."},{"phrase":"..."}],"l1Trap":[{"language":"chinglish","wrongForm":"...","correctForm":"...","explanation":"..."},{"language":"ruslish","wrongForm":"...","correctForm":"...","explanation":"..."}],"zeroPrepFlag":false,"audioPath":"/audio/<domain>__<slug>.mp3"}`,
        '```',
      ].join('\n');

    case 'runtimeInvariants':
      return [
        `## 8. Runtime, PWA & Dev-Server Engineering Invariants`,
        `- **Offline-First PWA**: Configure \`vite-plugin-pwa\` Workbox runtime caching (\`CacheFirst\`) for \`/data/*.json\`, \`/audio/*.mp3\`, and font assets, plus an in-app install prompt / iOS Safari Add-to-Home-Screen guide inside the Vault drawer.`,
        `- **Full-Stack Express + Vite Middleware Stability**: Run Express on port \`3000\` (\`"dev": "tsx server.ts"\`, \`"start": "tsx server.ts"\`). In development \`middlewareMode\`, set \`hmr: false, ws: false, watch: null\` and serve a lightweight WebSocket-free \`/@vite/client\` shim (exporting \`updateStyle\`, \`removeStyle\`, \`createHotContext\`, \`injectQuery\`, \`ErrorOverlay\`) before \`vite.middlewares\` so HTTPS reverse proxies never emit \`WebSocket closed without opened\` console errors.`,
        `- **Security & Verification**: Zero hardcoded API keys (server-side \`process.env.GEMINI_API_KEY\` only), zero \`dangerouslySetInnerHTML\`, zero \`window.alert/open\`, decoupled pure logic modules verified with \`node:test\` (\`npx --yes tsx --test src/lib/*.test.ts\`), clean \`tsc --noEmit\` and \`vite build\`, and headless Chromium verification on 1440×900 desktop & 390×844 mobile with 0 console errors.`,
      ].join('\n');
  }
}

function renderSectionZh(id: PromptSectionId, s: LiveCorpusSnapshot): string {
  switch (id) {
    case 'architecture':
      return [
        `## 1. 信息架构、100% 双语切换与流畅模式切换`,
        `- 构建离线优先、Apple HIG 级工艺的双语（默认 \`zh-CN\` / 支持 \`ru-RU\`）学术英语（B1–C2）、心理学与五大学科及 **CET-6（710 分制）/ CET-SET6（Grade A）** 全真备考平台 **Slovo**。`,
        `- **100% 双语界面零泄漏**：一键切换 \`zh-CN ↔ ru-RU\`，即时刷新所有导航、量表、抽屉与释义，绝不残留英文界面文字。`,
        `- **四大顶级工作台导航**（桌面端 1440px 悬浮胶囊顶栏，移动端 390px 安全区底栏且固定高度 <=15% 视口，弹簧 \`layoutId\` 丝滑过渡、零刷新切换）：`,
        `  1. **词汇精学**：GoChinese 风格六阶主动掌握 + FSRS-5 间隔复习 + 五大学科切换 + 自定义词单。`,
        `  2. **语法工坊**：完整英语语法图谱 + 5 大交互式创意诊治实验室。`,
        `  3. **六级全真**：130 分钟严格计时 / 精练双模式四部分全真考场 + 2025–2026 命题预测 + 自主深度研究。`,
        `  4. **口语工作室**：CET-SET6 四阶段录音回放工作室 + 沉默/健谈搭档战术 + NEEA 四维评分。`,
        `- **全域点击任意英文词即时查词**：所有英文例句、文章与报告均支持点击任意屈折/拉丁希腊不规则词形，自动词元还原并滑出全局查词抽屉（朗读、双语释义、B1→C2 语域阶梯、L1 陷阱、一键入库/加词单）。`,
        `- **桌面端快捷键**（输入焦点安全防护）：\`Space\` 翻卡、\`1-4\` FSRS 评分、\`A\` 朗读、\`R\` 切换语域、\`Cmd/Ctrl+1..4\` 切换工作台、\`Esc\` 关闭抽屉。`,
      ].join('\n');

    case 'vocabMastery':
      return [
        `## 2. 五大学科词库（当前实装 ${s.totalCards} 词）与六阶诚实掌握引擎`,
        `- **分块懒加载词库**（\`/data/packs/<domain>.json\` 与 \`/data/vocab/{b1,b2,c1,c2}.json\`，当前分级分布：B1=${s.levelCounts.B1}，B2=${s.levelCounts.B2}，C1=${s.levelCounts.C1}，C2=${s.levelCounts.C2}）：`,
        `  1. **心理学（旗舰核心 · ${s.domainCounts.psychology} 词）**：认知、临床、社会、神经心理、心理测量与研究方法。`,
        `  2. **CET-6 核心（${s.domainCounts.cet6} 词）**：真题高频动词、逻辑连接、抽象名词与态度词。`,
        `  3. **经济与管理（${s.domainCounts.economics} 词）**：微宏观、行为金融、博弈论、战略与公共政策。`,
        `  4. **哲学（${s.domainCounts.philosophy} 词）**：认识论、伦理学、逻辑、心灵与科学哲学。`,
        `  5. **数学与物理（${s.domainCounts.physics} 词）**：微积分线代、概率统计、经典与量子热力学。`,
        `- **FSRS-5 算法**：按词追踪稳定性、难度、到期时间、遗忘次数；评 \`重来(1)\` 自动衰减稳定性并收入**错题恢复库**。`,
        `- **六阶诚实掌握通关**：一阶主动回忆 → 二阶语义辨析 → 三阶限时 5×5 配对 → 四阶学术组句 → 五阶 1.0x–1.2x 盲听辨音 → 六阶中俄母语纠偏与语域升格；仅当零失误通过第六阶方可点亮掌握印记。`,
        `- **自定义词单**（当前 ${s.customListCount} 个词单）：支持创建分学科或混合词单，随时一键收录词卡。`,
      ].join('\n');

    case 'grammarLabs':
      return [
        `## 3. 完整英语语法图谱与 5 大创意实训工坊`,
        `- **系统语法图谱**：十二时态学术矩阵（含中俄负迁移警示）、条件句与 C1 倒装（Should / Were / Had）、学术被动与不及物禁被动清单（\`occur / arise / consist of\`）、命令虚拟语气与高阶让步、7 大零介词动词与 9 大 C1 固定介词谓语。`,
        `- **5 大创意诊断工坊**：`,
        `  1. **病句外科手术**：诊治复合中式/俄式语病句。`,
        `  2. **B1→C2 语域升格**：将口语低分句重构为 C1/C2 学术范句。`,
        `  3. **同义替换熔炉**：NEEA 高频同义替换与绝对化干扰词剔除训练。`,
        `  4. **实时陷阱扫描器**：本地规则引擎即时检测作文/译文中的零介词、误被动、Chinglish/Ruslish 与 C1 升级建议。`,
        `  5. **长难句透视仪**：按主干、分词、定语从句、介词链与倒装分层着色解析，附完整双语译文。`,
      ].join('\n');

    case 'cet6Simulator':
      return [
        `## 4. 四部分 CET-6 全真考场（${s.cet6PaperCount} 套变体）与 NEEA 710 分引擎`,
        `- **双模式考场**：130 分钟全真严格计时模式（写作 30m 15%、听力 30m 35% 单次播放锁定且交卷前隐藏原文、阅读 40m 35% 含选词/长篇匹配/精读、翻译 30m 15%）与无限时精练模式（同义替换雷达、转折信号、词性极性冲刺、绝对词检测、C1 范文）。`,
        `- **随机变体组卷器 + OMR 答题卡导航**：支持一键混合生成未见试卷，实时标红存疑题并快速跳转。`,
        `- **NEEA 710 正态常模曲线与冲刺 600+ 靶向处方**：精确折算听力 /249、阅读 /249、写译 /212，按五档标准（14/11/8/5/2）诊断薄弱环节并一键跳转对应特训工坊。`,
        `- **2025–2026 命题预测与自主深度研究**：内置离线高频专题库，并支持通过服务端 \`/api/research/*\` 代理调用 Gemini Deep Research（无密钥时优雅降级全离线使用）。`,
      ].join('\n');

    case 'set6Speaking':
      return [
        `## 5. CET-SET6 四阶段口语全真工作室（${s.set6TopicCount} 套 NEEA 专题）`,
        `- **四阶段全真流程**：阶段一自介与问答（20s+30s，P-E-N 结构）→ 阶段二个人陈述（60s+90s，三步手术刀提纲）→ 阶段三双人讨论（180s，含沉默/健谈搭档可听战术话术）→ 阶段四宏观政策追问（45s）。`,
        `- **真实麦克风录音回放**：基于浏览器 \`MediaRecorder\` 实时录音计时并立即回放自查。`,
        `- **NEEA 四维评分量表**（满分 20 → Grade A/B/C/D）：准确性与广度、连贯性、灵活性、语音语调，历史评估自动存入本地 IndexedDB。`,
      ].join('\n');

    case 'designSystem':
      return [
        `## 6. 光学设计系统（2×2 材质矩阵与 Apple HIG 规范）`,
        `- **2×2 昼夜 × 材质矩阵**：昼间象牙纸面 \`#F7F5F0\` / 夜间曜石黑 \`#0A0C10\`（严禁刺眼霓虹 \`#00d2ff\`），搭配植物祖母绿主强调色；液态玻璃模式严禁嵌套 \`backdrop-filter\`，素雅纸面模式呈现高对比雾面层次。`,
        `- **排版与零药丸原则**：展示衬线标题 + 清晰无衬线正文 + \`font-mono-tabular\` 等宽数字；静态元数据采用纯文本中点 \`·\` 分隔，拒绝药丸标签堆砌；所有交互按钮单行不换行（\`whitespace-nowrap\`），遵循 \`prefers-reduced-motion\`。`,
        `- **内置主提示词工坊抽屉**：一键从当前真实词库与功能状态动态编译完整生产蓝图或 JSONL 词卡生成提示词，支持分块勾选、中/英/俄输出切换、一键复制与 \`.md\` 下载。`,
      ].join('\n');

    case 'dataContracts':
      return [
        `## 7. 数据契约、100 词 JSONL Schema 与零丢失本地备份`,
        `- **Dexie IndexedDB 离线存储**：持久化设置、自定义词卡、FSRS-5 与六阶进度、错题库、自定义词单、六级模考与口语记录及深度研究存档。`,
        `- **JSON v2 一键备份与恢复**：导出 \`slovo-YYYY-MM-DD.json\`，恢复前严格校验结构，超 7 天未备份自动显示温和提醒条。`,
        `- **100 词 JSONL 扩展 Schema**（B1 15% / B2 35% / C1 35% / C2 15%；仅零介词及物动词标 \`zeroPrepFlag: true\`）：`,
        '```json',
        `{"id":"<domain>::<slug>","headword":"...","ipa":"/.../","pos":"noun|verb|adj|adv","level":"B1|B2|C1|C2","domain":"<domain>","meaningZh":"准确中文释义及考法提示","meaningRu":"Точный перевод и нюанс употребления","registerVariants":{"B1":"...","B2":"...","C1":"...","C2":"..."},"collocations":[{"phrase":"..."},{"phrase":"..."}],"l1Trap":[{"language":"chinglish","wrongForm":"...","correctForm":"...","explanation":"..."},{"language":"ruslish","wrongForm":"...","correctForm":"...","explanation":"..."}],"zeroPrepFlag":false,"audioPath":"/audio/<domain>__<slug>.mp3"}`,
        '```',
      ].join('\n');

    case 'runtimeInvariants':
      return [
        `## 8. 运行时、PWA 与开发服务工程硬约束`,
        `- **离线优先 PWA**：配置 \`vite-plugin-pwa\` Workbox 缓存策略（\`CacheFirst\` 缓存 \`/data/*.json\`、\`/audio/*.mp3\` 与字体），在错题与备份抽屉提供桌面安装按钮与 iOS Safari 引导。`,
        `- **Express + Vite 中间件零 WebSocket 报错**：Express 监听端口 \`3000\`（\`"dev": "tsx server.ts"\`）。开发模式配置 \`hmr: false, ws: false, watch: null\`，并在 \`vite.middlewares\` 之前挂载无 WebSocket 的轻量 \`/@vite/client\` 垫片（保留 \`updateStyle / removeStyle / createHotContext / injectQuery / ErrorOverlay\`），彻底消除反向代理环境下的 WebSocket 控制台报错。`,
        `- **安全与自动化验证**：严禁前端硬编码密钥与 \`dangerouslySetInnerHTML\`，核心算法解耦并以 \`node:test\` 单元测试验证，交付前必须通过 \`tsc --noEmit\`、\`vite build\` 及桌面 1440px / 移动 390px 无报错实测。`,
      ].join('\n');
  }
}

function renderSectionRu(id: PromptSectionId, s: LiveCorpusSnapshot): string {
  switch (id) {
    case 'architecture':
      return [
        `## 1. Информационная архитектура, двуязычие и плавное переключение режимов`,
        `- Создайте **Slovo** — офлайн-ориентированную платформу уровня Apple HIG на двух языках (**zh-CN по умолчанию / ru-RU**) для академического английского (B1–C2), психологии, 5 профильных направлений и полной подготовки к **CET-6 (710)** и **CET-SET6 (Grade A)**. `,
        `- **100% живой двуязычный интерфейс**: переключение \`zh-CN ↔ ru-RU\` мгновенно обновляет весь UI, рубрики, подсказки и глоссы без утечек английского интерфейса.`,
        `- **4-режимная навигация** (плавающая верхняя капсула на десктопе 1440px, нижняя панель <=15% высоты экрана на мобильном 390px, пружинный \`layoutId\` без перезагрузки):`,
        `  1. **Лексика** — 6-ступенчатое активное освоение в стиле GoChinese + FSRS-5 + 5 профильных словарей + пользовательские списки.`,
        `  2. **Грамматика** — полная грамматическая система + 5 интерактивных диагностических практикумов.`,
        `  3. **Экзамен CET-6** — 4-частный симулятор (130 мин строгий / практика) + прогнозы 2025–2026 + автономный Deep Research.`,
        `  4. **Устный SET-6** — 4-этапная студия с записью микрофона, тактиками собеседника и 4-осевой шкалой NEEA.`,
        `- **Клик по любому английскому слову**: интерактивная лемматизация (включая неправильные и латино-греческие формы), мгновенная словарная шторка с озвучкой, лестницей B1→C2, ловушками L1 и добавлением в колоду.`,
        `- **Горячие клавиши десктопа** (с защитой при вводе в поля): \`Space\` поворот, \`1–4\` оценка FSRS, \`A\` озвучка, \`R\` регистр, \`Cmd/Ctrl+1..4\` вкладки, \`Esc\` закрытие шторок.`,
      ].join('\n');

    case 'vocabMastery':
      return [
        `## 2. 5 профильных банков лексики (${s.totalCards} живых карточек) и 6 ступеней`,
        `- **Чанкованные словари** (\`/data/packs/<domain>.json\` и \`/data/vocab/{b1,b2,c1,c2}.json\`, распределение: B1=${s.levelCounts.B1}, B2=${s.levelCounts.B2}, C1=${s.levelCounts.C1}, C2=${s.levelCounts.C2}):`,
        `  1. **Психология (флагман — ${s.domainCounts.psychology})**: когнитивная, клиническая, социальная, нейропсихология, психометрика.`,
        `  2. **База CET-6 (${s.domainCounts.cet6})**: частотные глаголы, связки, абстрактные термины, маркеры позиции автора.`,
        `  3. **Экономика и менеджмент (${s.domainCounts.economics})**: микро/макро, поведенческие финансы, теория игр, стратегия.`,
        `  4. **Философия (${s.domainCounts.philosophy})**: эпистемология, этика, логика, философия сознания и науки.`,
        `  5. **Математика и физика (${s.domainCounts.physics})**: анализ, линейная алгебра, статистика, классическая и квантовая физика.`,
        `- **Алгоритм FSRS-5**: расчёт стабильности, сложности и интервалов; оценка \`Снова (1)\` автоматически отправляет термин в **Архив ошибок**.`,
        `- **Честный 6-ступенчатый допуск**: 1. Активный вызов → 2. Смысловой выбор → 3. Быстрые пары 5×5 → 4. Конструктор фразы → 5. Слепое аудирование (1.0x–1.2x) → 6. Исправление ловушек L1 и апгрейд регистра B1→C2.`,
        `- **Пользовательские списки** (активно: ${s.customListCount}): тематические и смешанные колоды с добавлением из любой карточки.`,
      ].join('\n');

    case 'grammarLabs':
      return [
        `## 3. Полная система грамматики и 5 творческих практикумов`,
        `- **Справочник**: матрица 12 времён с интерференцией RU/ZH, условные предложения с инверсией C1 (Should / Were / Had), академический пассив и запрет пассива для непереходных (\`occur / arise / consist of\`), сослагательное наклонение, 7 беспредложных глаголов и 9 предикатов C1 с жёстким предлогом.`,
        `- **5 интерактивных практикумов**: Хирургия фраз, Апгрейд регистра B1→C2, Кузница парафраз NEEA, Локальный сканер ловушек Chinglish/Ruslish с индексом точности и Рентген синтаксиса с разметкой клауз.`,
      ].join('\n');

    case 'cet6Simulator':
      return [
        `## 4. Симулятор CET-6 (4 части, ${s.cet6PaperCount} вариантов) и шкала NEEA 710`,
        `- **Два режима**: строгий экзамен 130 мин (Письмо 30м 15%, Аудирование 30м 35% с однократным проигрыванием и скрытым скриптом, Чтение 40м 35%, Перевод 30м 15%) и практика с радаром парафраз, детектором крайних слов и эталонными ключами C1.`,
        `- **Генератор микс-вариантов + бланк OMR**: навигация по всем вопросам с отметкой сомнительных пунктов.`,
        `- **Нормативная кривая NEEA 710 и план выхода на 600+**: пересчёт в 220–710 (Аудирование /249, Чтение /249, Письмо+Перевод /212) с переходом к тренировке самого слабого блока.`,
        `- **Прогнозы 2025–2026 и автономный Deep Research**: офлайн-досье трендов плюс опциональный серверный прокси \`/api/research/*\` на базе Gemini Deep Research.`,
      ].join('\n');

    case 'set6Speaking':
      return [
        `## 5. Устная студия CET-SET6 (4 этапа, ${s.set6TopicCount} тем NEEA)`,
        `- **4 этапа с таймерами**: 1. Самопрезентация и P-E-N (20с+30с) → 2. Монолог «Скальпель» (60с+90с) → 3. Парная дискуссия (180с, клише для молчаливого и активного партнёра) → 4. Макро-вопрос (45с).`,
        `- **Запись микрофона и воспроизведение** через \`MediaRecorder\`, сохранение оценок по 4 осям NEEA (макс. 20 → Grade A/B/C/D) в IndexedDB.`,
      ].join('\n');

    case 'designSystem':
      return [
        `## 6. Оптическая дизайн-система (матрица 2×2 и стандарты Apple HIG)`,
        `- **Матрица День/Ночь × Стекло/Бумага**: тёплая слоновая кость \`#F7F5F0\` днём и обсидиан \`#0A0C10\` ночью (без неона \`#00d2ff\`), ботанический изумруд как единственный акцент; запрет вложенного \`backdrop-filter\`.`,
        `- **Типографика и чистота метаданных**: акцидентная антиква + чистый гротеск + \`font-mono-tabular\`; метаданные без пилюль через разделитель \`·\`; однострочные кнопки (\`whitespace-nowrap\`), соблюдение \`prefers-reduced-motion\`.`,
        `- **Встроенный конструктор мастер-промпта**: выдвижная шторка с переключением разделов, режимом JSONL-батчей с дедупликацией, выбором языка EN/ZH/RU, копированием и скачиванием \`.md\`.`,
      ].join('\n');

    case 'dataContracts':
      return [
        `## 7. Контракты данных, JSONL-схема и локальный бэкап v2`,
        `- **Dexie IndexedDB**: хранение настроек, пользовательских карточек, прогресса FSRS-5, архива ошибок, списков, попыток CET-6/SET-6 и отчётов исследований.`,
        `- **Экспорт/импорт JSON v2**: мгновенный архив \`slovo-YYYY-MM-DD.json\` и напоминание о бэкапе раз в 7 дней.`,
        `- **Схема JSONL-батчей по 100 слов** (15% B1, 35% B2, 35% C1, 15% C2; \`zeroPrepFlag: true\` строго только для беспредложных переходных глаголов):`,
        '```json',
        `{"id":"<domain>::<slug>","headword":"...","ipa":"/.../","pos":"noun|verb|adj|adv","level":"B1|B2|C1|C2","domain":"<domain>","meaningZh":"准确中文释义及考法提示","meaningRu":"Точный перевод и нюанс употребления","registerVariants":{"B1":"...","B2":"...","C1":"...","C2":"..."},"collocations":[{"phrase":"..."},{"phrase":"..."}],"l1Trap":[{"language":"chinglish","wrongForm":"...","correctForm":"...","explanation":"..."},{"language":"ruslish","wrongForm":"...","correctForm":"...","explanation":"..."}],"zeroPrepFlag":false,"audioPath":"/audio/<domain>__<slug>.mp3"}`,
        '```',
      ].join('\n');

    case 'runtimeInvariants':
      return [
        `## 8. Инженерные инварианты PWA и сервера разработки`,
        `- **Офлайн-PWA**: Workbox \`CacheFirst\` для \`/data/*.json\`, \`/audio/*.mp3\` и шрифтов, плюс кнопка установки и инструкция для iOS Safari.`,
        `- **Express + Vite middleware без ошибок WebSocket**: порт \`3000\` (\`"dev": "tsx server.ts"\`), в dev-режиме \`hmr: false, ws: false, watch: null\` и минимальный shim \`/@vite/client\` без WebSocket до \`vite.middlewares\`, исключающий ошибки \`WebSocket closed without opened\` за HTTPS-прокси.`,
        `- **Безопасность и верификация**: никаких ключей в клиенте и \`dangerouslySetInnerHTML\`, модульные тесты \`node:test\`, чистые \`tsc --noEmit\`, \`vite build\` и проверка в headless Chromium на 1440×900 и 390×844.`,
      ].join('\n');
  }
}

export function compileMasterPrompt(
  config: PromptBuilderConfig,
  snapshot: LiveCorpusSnapshot,
  dateKey = '2026-12-09'
): CompiledPromptResult {
  if (config.preset === 'vocab-batch') {
    return compileVocabBatchPrompt(config, snapshot, dateKey);
  }

  const activeSections = ALL_PROMPT_SECTIONS.filter((id) => config.selectedSections[id]);
  if (activeSections.length === 0) {
    return {
      markdown: '',
      sectionCount: 0,
      wordCount: 0,
      charCount: 0,
      estimatedTokens: 0,
      filename: `slovo-master-prompt-${dateKey}.md`,
      isEmpty: true,
    };
  }

  const headerBlock =
    config.outputLang === 'zh-CN'
      ? [
          `# SLOVO — 完整生产级架构与全栈构建主提示词`,
          `## 学术英语（B1–C2）· 心理学与五大学科（${snapshot.totalCards} 词实装）· CET-6（710）与 CET-SET6（Grade A）平台`,
          ``,
          `请从零构建或完整升级 **Slovo**，严格遵循下方已勾选的 ${activeSections.length} 项核心生产规范、数据契约与零报错验证准则。`,
        ].join('\n')
      : config.outputLang === 'ru-RU'
        ? [
            `# SLOVO — ПОЛНЫЙ ПРОДАКШН-ПРОМПТ АРХИТЕКТУРЫ И СБОРКИ`,
            `## Академический английский (B1–C2) · Психология и 5 направлений (${snapshot.totalCards} карточек) · CET-6 (710) и CET-SET6 (Grade A)`,
            ``,
            `Спроектируйте и соберите полнофункциональную платформу **Slovo**, строго соблюдая все ${activeSections.length} выбранных производственных спецификаций и инженерных инвариантов ниже.`,
          ].join('\n')
        : [
            `# SLOVO — COMPLETE PRODUCTION MASTER BUILD PROMPT`,
            `## Academic English (B1–C2) · Psychology & 5-Major Mastery (${snapshot.totalCards} Live Cards) · CET-6 (710) & CET-SET6 (Grade A) Platform`,
            ``,
            `Build and verify **Slovo** as a complete, production-grade offline-first web application adhering strictly to all ${activeSections.length} selected specification pillars, data contracts, optical rules, and runtime invariants below.`,
          ].join('\n');

  const bodyBlocks = activeSections.map((id) => {
    if (config.outputLang === 'zh-CN') return renderSectionZh(id, snapshot);
    if (config.outputLang === 'ru-RU') return renderSectionRu(id, snapshot);
    return renderSectionEn(id, snapshot);
  });

  const parts = [headerBlock, ...bodyBlocks];
  const notes = config.customNotes.trim();
  if (notes) {
    const customTitle =
      config.outputLang === 'zh-CN'
        ? `## 补充定制需求`
        : config.outputLang === 'ru-RU'
          ? `## Дополнительные требования`
          : `## Additional Custom Requirements`;
    parts.push(`${customTitle}\n${notes}`);
  }

  const markdown = parts.join('\n\n---\n\n');
  const metrics = estimateTokensAndWords(markdown);
  const presetTag = config.preset === 'core' ? 'core' : 'master';

  return {
    markdown,
    sectionCount: activeSections.length,
    ...metrics,
    filename: `slovo-${presetTag}-prompt-${dateKey}.md`,
    isEmpty: false,
  };
}
