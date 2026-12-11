import Dexie, { type Table } from 'dexie';
import type {
  AtomicCard,
  AudioCacheEntry,
  CardProgress,
  Cet6DrillCategory,
  Cet6ExamAttempt,
  CustomWordList,
  DeepResearchRecord,
  DrillProgressRecord,
  MistakeItem,
  Set6SessionRecord,
  StudyActivityDay,
  UserSettings,
} from '../types/slovo';
import {
  DEFAULT_VOICE_SETTINGS,
  normalizeMaterialMode,
  normalizeVoiceSettings,
} from './materials';

const MAX_AUDIO_CACHE_ENTRIES = 320;

export class SlovoDatabase extends Dexie {
  progress!: Table<CardProgress, string>;
  customCards!: Table<AtomicCard, string>;
  mistakes!: Table<MistakeItem, string>;
  customLists!: Table<CustomWordList, string>;
  cet6Attempts!: Table<Cet6ExamAttempt, string>;
  set6Sessions!: Table<Set6SessionRecord, string>;
  studyDays!: Table<StudyActivityDay, string>;
  settings!: Table<UserSettings, string>;
  researchRecords!: Table<DeepResearchRecord, string>;
  audioCache!: Table<AudioCacheEntry, string>;
  drillProgress!: Table<DrillProgressRecord, string>;

  constructor() {
    super('SlovoAcademicDB_v2');
    this.version(1).stores({
      progress: 'cardId, due, challengeStage, mastered, savedToDeck',
      customCards: 'id, headword, domain, level',
      mistakes: 'id, source, refId, nextReviewAt, createdAt',
      customLists: 'id, name, domain, createdAt',
      cet6Attempts: 'id, paperId, completedAt, scaledScore',
      set6Sessions: 'id, topicId, completedAt, grade',
      studyDays: 'dateKey',
      settings: 'id',
      researchRecords: 'id, interactionId, status, updatedAt',
    });

    this.version(2).stores({
      progress: 'cardId, due, challengeStage, mastered, savedToDeck',
      customCards: 'id, headword, domain, level',
      mistakes: 'id, source, refId, nextReviewAt, createdAt',
      customLists: 'id, name, domain, createdAt',
      cet6Attempts: 'id, paperId, completedAt, scaledScore',
      set6Sessions: 'id, topicId, completedAt, grade',
      studyDays: 'dateKey',
      settings: 'id',
      researchRecords: 'id, interactionId, status, updatedAt',
      audioCache: 'cacheKey, lastAccessedAt, voiceName, accent',
      drillProgress: 'drillId, category, lastCompletedAt',
    });
  }
}

export const db = new SlovoDatabase();

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'singleton',
  locale: 'zh-CN',
  theme: 'day',
  material: 'crystal',
  autoPronounce: true,
  voice: DEFAULT_VOICE_SETTINGS,
  idunUnlockedCount: 0,
};

export function hydrateSettings(raw: Partial<UserSettings> | undefined): UserSettings {
  if (!raw) return DEFAULT_SETTINGS;
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    id: 'singleton',
    material: normalizeMaterialMode(raw.material),
    voice: normalizeVoiceSettings(raw.voice),
  };
}

export function todayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function recordStudyActivity(
  reviewsDelta: number,
  lapsesDelta = 0,
  minutesDelta = 1
): Promise<void> {
  const key = todayDateKey();
  const existing = await db.studyDays.get(key);
  if (existing) {
    await db.studyDays.put({
      dateKey: key,
      reviews: existing.reviews + reviewsDelta,
      lapses: existing.lapses + lapsesDelta,
      minutes: existing.minutes + minutesDelta,
    });
  } else {
    await db.studyDays.put({
      dateKey: key,
      reviews: reviewsDelta,
      lapses: lapsesDelta,
      minutes: minutesDelta,
    });
  }
}

export async function logMistakeItem(
  item: Omit<MistakeItem, 'id' | 'createdAt' | 'resolvedCount' | 'nextReviewAt'>
): Promise<void> {
  const now = Date.now();
  const id = `${item.source}__${item.refId}`;
  const existing = await db.mistakes.get(id);
  await db.mistakes.put({
    ...item,
    id,
    createdAt: existing?.createdAt ?? now,
    resolvedCount: existing?.resolvedCount ?? 0,
    nextReviewAt: now + 1000 * 60 * 15,
  });
}

export async function saveDrillProgress(
  drillId: string,
  category: Cet6DrillCategory,
  accuracy: number
): Promise<DrillProgressRecord> {
  const existing = await db.drillProgress.get(drillId);
  const clamped = Math.max(0, Math.min(1, accuracy));
  const record: DrillProgressRecord = {
    drillId,
    category,
    attempts: (existing?.attempts ?? 0) + 1,
    bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, clamped),
    lastCompletedAt: Date.now(),
  };
  await db.drillProgress.put(record);
  return record;
}

export async function getCachedAudioBlob(cacheKey: string): Promise<Blob | null> {
  try {
    const entry = await db.audioCache.get(cacheKey);
    if (!entry) return null;
    db.audioCache.update(cacheKey, { lastAccessedAt: Date.now() }).catch(() => {});
    return entry.blob;
  } catch {
    return null;
  }
}

export async function putCachedAudioBlob(entry: AudioCacheEntry): Promise<void> {
  try {
    await db.audioCache.put(entry);
    const total = await db.audioCache.count();
    if (total > MAX_AUDIO_CACHE_ENTRIES) {
      const overflow = total - MAX_AUDIO_CACHE_ENTRIES;
      const oldest = await db.audioCache.orderBy('lastAccessedAt').limit(overflow).primaryKeys();
      if (oldest.length > 0) {
        await db.audioCache.bulkDelete(oldest);
      }
    }
  } catch {
    // Ignore storage quota exceptions gracefully
  }
}

export async function getAudioCacheStats(): Promise<{ count: number; totalBytes: number }> {
  try {
    const rows = await db.audioCache.toArray();
    let totalBytes = 0;
    for (const r of rows) totalBytes += r.sizeBytes || r.blob?.size || 0;
    return { count: rows.length, totalBytes };
  } catch {
    return { count: 0, totalBytes: 0 };
  }
}

export async function clearAudioCache(): Promise<void> {
  try {
    await db.audioCache.clear();
  } catch {
    // Ignore
  }
}

export interface SlovoBackupV2 {
  schemaVersion: 2;
  exportedAt: string;
  data: {
    progress: CardProgress[];
    customCards: AtomicCard[];
    mistakes: MistakeItem[];
    customLists: CustomWordList[];
    cet6Attempts: Cet6ExamAttempt[];
    drillProgress?: DrillProgressRecord[];
    set6Sessions?: Set6SessionRecord[];
    studyDays: StudyActivityDay[];
    settings: UserSettings[];
    researchRecords: DeepResearchRecord[];
  };
}

export async function exportBackupV2(): Promise<SlovoBackupV2> {
  const [
    progress,
    customCards,
    mistakes,
    customLists,
    cet6Attempts,
    drillProgress,
    studyDays,
    settings,
    researchRecords,
  ] = await Promise.all([
    db.progress.toArray(),
    db.customCards.toArray(),
    db.mistakes.toArray(),
    db.customLists.toArray(),
    db.cet6Attempts.toArray(),
    db.drillProgress.toArray(),
    db.studyDays.toArray(),
    db.settings.toArray(),
    db.researchRecords.toArray(),
  ]);

  const currentSettings = hydrateSettings(settings[0]);
  await db.settings.put({ ...currentSettings, lastBackupAt: Date.now() });

  return {
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    data: {
      progress,
      customCards,
      mistakes,
      customLists,
      cet6Attempts,
      drillProgress,
      studyDays,
      settings: [currentSettings],
      researchRecords,
    },
  };
}

export async function restoreBackupV2(payload: unknown): Promise<{ restoredCount: number }> {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid backup JSON');
  }
  const obj = payload as Partial<SlovoBackupV2>;
  if (obj.schemaVersion !== 2 || !obj.data) {
    throw new Error('Unsupported backup schema version');
  }

  let restoredCount = 0;
  await db.transaction(
    'rw',
    [
      db.progress,
      db.customCards,
      db.mistakes,
      db.customLists,
      db.cet6Attempts,
      db.drillProgress,
      db.studyDays,
      db.settings,
      db.researchRecords,
    ],
    async () => {
      if (Array.isArray(obj.data?.progress)) {
        await db.progress.bulkPut(obj.data.progress);
        restoredCount += obj.data.progress.length;
      }
      if (Array.isArray(obj.data?.customCards)) {
        await db.customCards.bulkPut(obj.data.customCards);
        restoredCount += obj.data.customCards.length;
      }
      if (Array.isArray(obj.data?.mistakes)) {
        await db.mistakes.bulkPut(obj.data.mistakes);
        restoredCount += obj.data.mistakes.length;
      }
      if (Array.isArray(obj.data?.customLists)) {
        await db.customLists.bulkPut(obj.data.customLists);
        restoredCount += obj.data.customLists.length;
      }
      if (Array.isArray(obj.data?.cet6Attempts)) {
        await db.cet6Attempts.bulkPut(obj.data.cet6Attempts);
        restoredCount += obj.data.cet6Attempts.length;
      }
      if (Array.isArray(obj.data?.drillProgress)) {
        await db.drillProgress.bulkPut(obj.data.drillProgress);
        restoredCount += obj.data.drillProgress.length;
      }
      if (Array.isArray(obj.data?.studyDays)) {
        await db.studyDays.bulkPut(obj.data.studyDays);
        restoredCount += obj.data.studyDays.length;
      }
      if (Array.isArray(obj.data?.settings) && obj.data.settings.length > 0) {
        await db.settings.put(hydrateSettings(obj.data.settings[0]));
      }
      if (Array.isArray(obj.data?.researchRecords)) {
        await db.researchRecords.bulkPut(obj.data.researchRecords);
        restoredCount += obj.data.researchRecords.length;
      }
    }
  );

  return { restoredCount };
}

export function needsWeeklyBackupReminder(lastBackupAt?: number): boolean {
  if (!lastBackupAt) return false;
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - lastBackupAt > sevenDays;
}
