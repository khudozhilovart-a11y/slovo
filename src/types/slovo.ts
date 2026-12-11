export type Locale = 'zh-CN' | 'ru-RU';
export type ThemeMode = 'day' | 'night';
export type MaterialMode = 'crystal' | 'prismatic' | 'smoked' | 'paper';
export type TopWorkspace = 'learn' | 'grammar' | 'drills' | 'cet6';

export type VoiceAccent = 'us' | 'uk';
export type VoicePersona = 'Kore' | 'Puck' | 'Zephyr' | 'Charon';

export interface VoiceSettings {
  engine: 'neural' | 'browser';
  accent: VoiceAccent;
  persona: VoicePersona;
  rate: number; // 0.85 | 1.0 | 1.15 | 1.25
  strictStudioVoice?: boolean; // default true: never silently fall back to robotic browser voice
}

export type StudyQueueFilter = 'due' | 'new' | 'mistakes' | 'all';

export type Cet6DrillCategory =
  | 'listening'
  | 'cloze'
  | 'reading'
  | 'translation'
  | 'writing'
  | 'precision';

export type MajorDomain =
  | 'psychology'
  | 'cet6'
  | 'economics'
  | 'philosophy'
  | 'physics';

export type CefrLevel = 'B1' | 'B2' | 'C1' | 'C2';

export interface BilingualText {
  'zh-CN': string;
  'ru-RU': string;
}

export interface CardExample {
  en: string;
  zh: string;
  ru: string;
  contextTag: string;
}

export interface CardCollocation {
  phrase: string;
  zh: string;
  ru: string;
}

export interface L1Trap {
  language: 'chinglish' | 'ruslish';
  wrongForm: string;
  correctForm: string;
  explanationZh: string;
  explanationRu: string;
}

export interface WordFamily {
  noun?: string;
  verb?: string;
  adj?: string;
  adv?: string;
}

export interface SynonymContrast {
  term: string;
  nuanceZh: string;
  nuanceRu: string;
}

export interface AtomicCard {
  id: string;
  headword: string;
  ipa: string;
  pos: string;
  level: CefrLevel;
  domain: MajorDomain;
  subdomain: string;
  meaningZh: string;
  meaningRu: string;
  registerVariants: {
    B1: string;
    B2: string;
    C1: string;
    C2: string;
  };
  examples: CardExample[];
  collocations: CardCollocation[];
  l1Trap?: L1Trap[];
  zeroPrepFlag?: boolean;
  fixedPrepRule?: string;
  wordFamily?: WordFamily;
  etymologyZh?: string;
  etymologyRu?: string;
  synonymContrast?: SynonymContrast[];
  examUsageZh?: string;
  examUsageRu?: string;
  audioPath?: string;
  isCustom?: boolean;
}

export type FsrsRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface CardProgress {
  cardId: string;
  stability: number; // days
  difficulty: number; // 1..10
  reps: number;
  lapses: number;
  due: number; // epoch ms
  lastReview: number;
  challengeStage: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  gateLapses: number;
  mastered: boolean;
  savedToDeck: boolean;
  customListIds: string[];
}

export interface MistakeItem {
  id: string;
  source: 'vocab' | 'grammar' | 'listening' | 'reading' | 'translation' | 'writing';
  refId: string;
  title: string;
  promptEn: string;
  userAnswer?: string;
  correctAnswer: string;
  explanationZh: string;
  explanationRu: string;
  createdAt: number;
  resolvedCount: number;
  nextReviewAt: number;
}

export interface CustomWordList {
  id: string;
  name: string;
  domain: MajorDomain | 'mixed';
  cardIds: string[];
  createdAt: number;
}

export interface Cet6PartScores {
  writingPct: number; // 0..1
  listeningPct: number; // 0..1
  readingPct: number; // 0..1
  translationPct: number; // 0..1
}

export interface Cet6ExamAttempt {
  id: string;
  paperId: string;
  paperTitle: string;
  mode: 'exam' | 'practice';
  completedAt: number;
  durationSec: number;
  rawScores: Cet6PartScores;
  scaledScore: number; // 220..710
  partScaled: {
    writing: number;
    listening: number;
    reading: number;
    translation: number;
  };
  writingEssay?: string;
  translationText?: string;
}

export interface DrillProgressRecord {
  drillId: string;
  category: Cet6DrillCategory;
  attempts: number;
  bestAccuracy: number; // 0..1
  lastCompletedAt: number;
}

export interface AudioCacheEntry {
  cacheKey: string;
  blob: Blob;
  voiceName: VoicePersona;
  accent: VoiceAccent;
  createdAt: number;
  lastAccessedAt: number;
  sizeBytes: number;
}

export interface Set6RubricScores {
  accuracyRange: number; // 0..5
  sizeCoherence: number; // 0..5
  flexibilityAppropriateness: number; // 0..5
  pronunciationIntonation: number; // 0..5
}

export type Set6Grade = 'A' | 'B' | 'C' | 'D';

export interface Set6SessionRecord {
  id: string;
  topicId: string;
  topicTitle: string;
  completedAt: number;
  partnerStyle: 'silent' | 'talkative';
  rubric: Set6RubricScores;
  totalScore: number; // 0..20
  grade: Set6Grade;
  notes?: string;
}

export interface StudyActivityDay {
  dateKey: string; // YYYY-MM-DD
  reviews: number;
  lapses: number;
  minutes: number;
}

export interface UserSettings {
  id: 'singleton';
  locale: Locale;
  theme: ThemeMode;
  material: MaterialMode;
  autoPronounce: boolean;
  voice: VoiceSettings;
  lastBackupAt?: number;
  idunUnlockedCount: number;
}

export interface DeepResearchStepView {
  type: string;
  summary?: string;
  query?: string;
  url?: string;
}

export interface DeepResearchRecord {
  id: string;
  interactionId: string;
  prompt: string;
  status: 'planning' | 'in_progress' | 'completed' | 'failed';
  createdAt: number;
  updatedAt: number;
  planText?: string;
  reportText?: string;
  steps: DeepResearchStepView[];
  error?: string;
}
