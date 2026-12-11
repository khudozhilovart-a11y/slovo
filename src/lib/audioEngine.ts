import type { VoiceSettings } from '../types/slovo';
import { getCachedAudioBlob, putCachedAudioBlob } from './db';
import { DEFAULT_VOICE_SETTINGS } from './materials';

type TapticKind = 'wordTap' | 'switch' | 'success' | 'collapse' | 'bloom';

export type VoicePlaybackPhase =
  | 'idle'
  | 'connecting'
  | 'downloading'
  | 'decoding'
  | 'playing'
  | 'error';

export interface PackDownloadProgress {
  active: boolean;
  label: string;
  done: number;
  total: number;
  percent: number;
  bytesDownloaded: number;
  currentItem: string;
}

export interface VoicePlaybackState {
  status: 'idle' | 'loading' | 'playing';
  phase: VoicePlaybackPhase;
  source: 'neural' | 'cached-neural' | 'browser' | 'offline-uncached';
  activeText: string;
  activeModel: string;
  downloadProgress: number; // 0..100
  downloadedBytes: number;
  totalBytes: number;
  playbackProgress: number; // 0..1
  currentSec: number;
  durationSec: number;
  isPreloading: boolean;
  preloadedCount: number;
  preloadTotal: number;
  packDownload: PackDownloadProgress;
  lastError?: string;
}

export interface ParsedWavPcm {
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
  samples: Float32Array;
  durationSec: number;
}

/**
 * Pure-JS RIFF WAV 16-bit PCM parser (unit-tested via node:test).
 * Guarantees Web Audio playback even if a browser's native decodeAudioData rejects a WAV variant.
 */
export function parseWavPcm(arrayBuffer: ArrayBuffer): ParsedWavPcm | null {
  if (!arrayBuffer || arrayBuffer.byteLength < 44) return null;
  const view = new DataView(arrayBuffer);

  const readAscii = (offset: number, len: number) => {
    let out = '';
    for (let i = 0; i < len && offset + i < view.byteLength; i += 1) {
      out += String.fromCharCode(view.getUint8(offset + i));
    }
    return out;
  };

  if (readAscii(0, 4) !== 'RIFF' || readAscii(8, 4) !== 'WAVE') {
    return null;
  }

  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;

  let offset = 12;
  while (offset + 8 <= view.byteLength) {
    const chunkId = readAscii(offset, 4);
    const chunkSize = view.getUint32(offset + 4, true);
    const bodyStart = offset + 8;

    if (chunkId === 'fmt ' && bodyStart + 16 <= view.byteLength) {
      numChannels = view.getUint16(bodyStart + 2, true) || 1;
      sampleRate = view.getUint32(bodyStart + 4, true) || 24000;
      bitsPerSample = view.getUint16(bodyStart + 14, true) || 16;
    } else if (chunkId === 'data') {
      dataOffset = bodyStart;
      dataSize = Math.min(chunkSize, view.byteLength - bodyStart);
      break;
    }

    // Chunks are word-aligned (even byte boundary)
    offset = bodyStart + chunkSize + (chunkSize % 2);
  }

  if (dataOffset < 0 || dataSize <= 0 || bitsPerSample !== 16) {
    return null;
  }

  const totalSampleCount = Math.floor(dataSize / 2);
  const samples = new Float32Array(totalSampleCount);
  for (let i = 0; i < totalSampleCount; i += 1) {
    const int16 = view.getInt16(dataOffset + i * 2, true);
    samples[i] = int16 / 32768;
  }

  const frames = Math.floor(totalSampleCount / Math.max(1, numChannels));
  const durationSec = frames / Math.max(1, sampleRate);

  return {
    sampleRate,
    numChannels,
    bitsPerSample,
    samples,
    durationSec,
  };
}

/**
 * Pure download scale percentage calculator (unit-tested via node:test).
 */
export function computeDownloadPercent(
  downloadedBytes: number,
  totalBytes: number,
  phase: VoicePlaybackPhase
): number {
  if (phase === 'idle') return 0;
  if (phase === 'playing') return 100;
  if (phase === 'decoding') return 94;
  if (phase === 'connecting') return 14;
  if (totalBytes > 0) {
    const raw = 18 + Math.round((Math.min(downloadedBytes, totalBytes) / totalBytes) * 72);
    return Math.max(18, Math.min(92, raw));
  }
  // Streaming unknown Content-Length: asymptotic smooth progression 20..88%
  if (downloadedBytes > 0) {
    const est = 20 + Math.round(68 * (1 - Math.exp(-downloadedBytes / 45000)));
    return Math.min(88, est);
  }
  return 22;
}

const HIGH_QUALITY_US_HINTS = [
  'Microsoft Aria Online',
  'Microsoft Jenny Online',
  'Microsoft Guy Online',
  'Google US English',
  'Samantha',
  'Ava',
  'Allison',
  'Alex',
  'Natural',
];

const HIGH_QUALITY_UK_HINTS = [
  'Microsoft Sonia Online',
  'Microsoft Libby Online',
  'Microsoft Ryan Online',
  'Google UK English Female',
  'Google UK English Male',
  'Serena',
  'Daniel',
  'Kate',
  'Martha',
  'Natural',
];

const ROBOTIC_VOICE_BLOCKLIST = /espeak|festival|mbrola|flite|compact|eloquence|reed|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|hysterical|junior|kathy|organ|princess|ralph|trinoids|whisper|zarvox/i;

export function buildAudioCacheKey(
  text: string,
  voice: Pick<VoiceSettings, 'persona' | 'accent'>,
  style: 'word' | 'passage'
): string {
  const norm = text.trim().replace(/\s+/g, ' ').toLowerCase();
  return `v2:${voice.persona}:${voice.accent}:${style}:${norm}`;
}

export function formatBytesCompact(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const EMPTY_PACK_PROGRESS: PackDownloadProgress = {
  active: false,
  label: '',
  done: 0,
  total: 0,
  percent: 0,
  bytesDownloaded: 0,
  currentItem: '',
};

class SlovoAudioEngine {
  private ctx: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeAudioEl: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private voice: VoiceSettings = { ...DEFAULT_VOICE_SETTINGS };
  private memoryBlobCache = new Map<string, Blob>();
  private inFlightRequests = new Map<string, Promise<{ blob: Blob; modelUsed: string; cached: boolean } | null>>();
  private playbackToken = 0;
  private progressTimer: number | null = null;
  private playbackStartedAt = 0;
  private playbackRateActive = 1.0;
  private playbackDurationActive = 0;
  private lastSpokenRequest: {
    text: string;
    style: 'word' | 'passage';
    rate?: number;
    audioPath?: string;
  } | null = null;
  private listeners = new Set<(state: VoicePlaybackState) => void>();
  private state: VoicePlaybackState = {
    status: 'idle',
    phase: 'idle',
    source: 'neural',
    activeText: '',
    activeModel: '',
    downloadProgress: 0,
    downloadedBytes: 0,
    totalBytes: 0,
    playbackProgress: 0,
    currentSec: 0,
    durationSec: 0,
    isPreloading: false,
    preloadedCount: 0,
    preloadTotal: 0,
    packDownload: { ...EMPTY_PACK_PROGRESS },
  };
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private voicesInitialized = false;
  private quotaExhaustedUntil = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        try {
          this.cachedVoices = window.speechSynthesis.getVoices() || [];
        } catch {
          this.cachedVoices = [];
        }
      };
      loadVoices();
      try {
        window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
      } catch {
        // Older Safari fallback
      }
      this.voicesInitialized = true;
    }
  }

  configureVoice(voice: VoiceSettings) {
    this.voice = { ...DEFAULT_VOICE_SETTINGS, ...voice };
  }

  getVoiceSettings(): VoiceSettings {
    return { ...this.voice };
  }

  getState(): VoicePlaybackState {
    return {
      ...this.state,
      packDownload: { ...this.state.packDownload },
    };
  }

  subscribe(listener: (state: VoicePlaybackState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<VoicePlaybackState>) {
    this.state = {
      ...this.state,
      ...patch,
      packDownload: patch.packDownload
        ? { ...patch.packDownload }
        : { ...this.state.packDownload },
    };
    const snapshot = this.getState();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    return this.ctx;
  }

  /**
   * Synchronously unlocks Web Audio inside the user's click gesture.
   * Playing a 1-sample silent buffer keeps AudioContext in 'running' state
   * even after a 2-5 second async network fetch inside an iframe!
   */
  unlockAudioFromGesture() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Safe no-op if audio hardware is unavailable
    }
  }

  prewarm() {
    this.unlockAudioFromGesture();
  }

  playTaptic(kind: TapticKind) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    if (kind === 'wordTap') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.04);
      return;
    }

    if (kind === 'switch') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(610, now + 0.045);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.055);
      return;
    }

    if (kind === 'collapse') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.16);
      return;
    }

    if (kind === 'success') {
      [523.25, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const t0 = now + idx * 0.065;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.048, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.19);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.21);
      });
      return;
    }

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.042, t0 + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.42);
    });
  }

  private clearProgressTimer() {
    if (this.progressTimer !== null) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
  }

  stopSpeech(preserveError = false) {
    this.playbackToken += 1;
    this.clearProgressTimer();
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
      } catch {
        // Ignore already stopped source
      }
      this.activeSource = null;
    }
    if (this.activeAudioEl) {
      try {
        this.activeAudioEl.pause();
        this.activeAudioEl.currentTime = 0;
        this.activeAudioEl.src = '';
      } catch {
        // Ignore cleanup failure
      }
      this.activeAudioEl = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel error
      }
    }
    this.emit({
      status: 'idle',
      phase: preserveError ? 'error' : 'idle',
      activeText: preserveError ? this.state.activeText : '',
      downloadProgress: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      playbackProgress: 0,
      currentSec: 0,
      durationSec: 0,
      lastError: preserveError ? this.state.lastError : undefined,
    });
  }

  dismissError() {
    this.emit({ phase: 'idle', lastError: undefined, activeText: '' });
  }

  async replayLast() {
    if (!this.lastSpokenRequest) return;
    const { text, style, rate, audioPath } = this.lastSpokenRequest;
    await this.speakInternal(text, style, rate, audioPath);
  }

  speakLastWithNaturalBackup() {
    if (!this.lastSpokenRequest) return;
    const { text, rate } = this.lastSpokenRequest;
    const token = ++this.playbackToken;
    this.speakBrowserFallback(text, rate ?? this.voice.rate, token);
  }

  async speakWord(
    word: string,
    options?: { audioPath?: string; rate?: number; onEnd?: () => void }
  ) {
    // CRITICAL: unlock AudioContext synchronously during user click before any await!
    this.unlockAudioFromGesture();
    return this.speakInternal(word, 'word', options?.rate, options?.audioPath, options?.onEnd);
  }

  async speakPassage(text: string, rateOverride?: number, onEnd?: () => void) {
    // CRITICAL: unlock AudioContext synchronously during user click before any await!
    this.unlockAudioFromGesture();
    return this.speakInternal(text, 'passage', rateOverride, undefined, onEnd);
  }

  private async speakInternal(
    rawText: string,
    style: 'word' | 'passage',
    rateOverride?: number,
    audioPath?: string,
    onEnd?: () => void
  ) {
    const clean = rawText.trim();
    if (!clean) return;

    this.lastSpokenRequest = { text: clean, style, rate: rateOverride, audioPath };
    this.stopSpeech(false);
    const token = ++this.playbackToken;
    const rate = rateOverride ?? this.voice.rate ?? 1.0;

    // 1. Optional bundled local clip if provided
    if (audioPath) {
      const playedLocal = await this.tryPlayStaticAsset(audioPath, rate, token, clean, onEnd);
      if (playedLocal || token !== this.playbackToken) return;
    }

    // 2. Primary Path: Gemini Studio Neural 24kHz WAV (with IndexedDB offline cache + live download scale)
    if (this.voice.engine === 'neural') {
      const cacheKey = buildAudioCacheKey(clean, this.voice, style);
      this.emit({
        status: 'loading',
        phase: 'connecting',
        source: 'neural',
        activeText: clean,
        activeModel: '',
        downloadProgress: 12,
        downloadedBytes: 0,
        totalBytes: 0,
        playbackProgress: 0,
        currentSec: 0,
        durationSec: 0,
        lastError: undefined,
      });

      const fetched = await this.resolveNeuralAudioBlob(
        clean,
        style,
        cacheKey,
        true,
        (downloadedBytes, totalBytes) => {
          if (token !== this.playbackToken) return;
          this.emit({
            status: 'loading',
            phase: 'downloading',
            downloadedBytes,
            totalBytes,
            downloadProgress: computeDownloadPercent(downloadedBytes, totalBytes, 'downloading'),
          });
        }
      );

      if (token !== this.playbackToken) return;

      if (fetched?.blob) {
        this.emit({
          status: 'loading',
          phase: 'decoding',
          source: fetched.cached ? 'cached-neural' : 'neural',
          activeModel: fetched.modelUsed,
          downloadProgress: 94,
          downloadedBytes: fetched.blob.size,
          totalBytes: fetched.blob.size,
        });

        const played = await this.playWavBlob(
          fetched.blob,
          rate,
          token,
          clean,
          fetched.cached ? 'cached-neural' : 'neural',
          fetched.modelUsed,
          onEnd
        );
        if (played || token !== this.playbackToken) return;
      }

      // If Gemini Studio TTS is offline or all 3 models are quota-exhausted:
      // Respect strictStudioVoice only when explicitly enabled AND browser fallback is off;
      // otherwise NEVER leave the user in silence!
      if (this.voice.strictStudioVoice === false) {
        this.speakBrowserFallback(clean, rate, token, onEnd);
        return;
      }

      // Try high-clarity natural non-robotic OS voice if available, else show clear actionable Studio Dock error
      const bestNaturalVoice = this.selectBestBrowserVoice(true);
      if (bestNaturalVoice) {
        this.speakBrowserFallback(clean, rate, token, onEnd, bestNaturalVoice);
        return;
      }

      const offlineNow = typeof navigator !== 'undefined' && navigator.onLine === false;
      this.emit({
        status: 'idle',
        phase: 'error',
        source: 'offline-uncached',
        activeText: clean,
        downloadProgress: 0,
        lastError: offlineNow
          ? 'Offline and this clip is not cached yet. Download an offline voice pack in Studio.'
          : 'Studio voice server is momentarily busy. Tap Retry or switch to Backup Voice.',
      });
      onEnd?.();
      return;
    }

    // 3. Explicit Browser Speech Mode
    this.speakBrowserFallback(clean, rate, token, onEnd);
  }

  private async tryPlayStaticAsset(
    audioPath: string,
    rate: number,
    token: number,
    cleanText: string,
    onEnd?: () => void
  ): Promise<boolean> {
    try {
      const res = await fetch(audioPath);
      if (!res.ok) return false;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('audio')) return false;
      const blob = await res.blob();
      if (token !== this.playbackToken) return true;
      return await this.playWavBlob(blob, rate, token, cleanText, 'cached-neural', 'bundled-studio', onEnd);
    } catch {
      return false;
    }
  }

  private async resolveNeuralAudioBlob(
    text: string,
    style: 'word' | 'passage',
    cacheKey: string,
    allowNetwork: boolean,
    onProgress?: (downloadedBytes: number, totalBytes: number) => void
  ): Promise<{ blob: Blob; modelUsed: string; cached: boolean } | null> {
    // Tier 1: RAM cache (instant)
    const mem = this.memoryBlobCache.get(cacheKey);
    if (mem) {
      onProgress?.(mem.size, mem.size);
      return { blob: mem, modelUsed: 'studio-memory-cache', cached: true };
    }

    // Tier 2: IndexedDB persistent offline cache (instant)
    try {
      const dbBlob = await getCachedAudioBlob(cacheKey);
      if (dbBlob) {
        this.rememberBlob(cacheKey, dbBlob);
        onProgress?.(dbBlob.size, dbBlob.size);
        return { blob: dbBlob, modelUsed: 'studio-offline-cache', cached: true };
      }
    } catch {
      // Proceed to network fetch
    }

    if (!allowNetwork) return null;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    if (Date.now() < this.quotaExhaustedUntil) return null;

    // Deduplicate concurrent fetches for the same clip
    const existing = this.inFlightRequests.get(cacheKey);
    if (existing) {
      return existing;
    }

    const promise = (async (): Promise<{ blob: Blob; modelUsed: string; cached: boolean } | null> => {
      try {
        const res = await fetch('/api/tts/wav', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voiceName: this.voice.persona,
            accent: this.voice.accent,
            style,
          }),
        });

        const contentType = res.headers.get('content-type') || '';

        // Check for JSON quota/error notice
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as {
            unavailable?: boolean;
            quotaLimited?: boolean;
            audioBase64?: string;
            mimeType?: string;
            modelUsed?: string;
          };
          if (data.unavailable || data.quotaLimited) {
            this.quotaExhaustedUntil = Date.now() + 90_000;
            return null;
          }
          if (data.audioBase64) {
            const binStr = atob(data.audioBase64);
            const bytes = new Uint8Array(binStr.length);
            for (let i = 0; i < binStr.length; i += 1) bytes[i] = binStr.charCodeAt(i);
            const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
            this.rememberBlob(cacheKey, blob);
            const now = Date.now();
            putCachedAudioBlob({
              cacheKey,
              blob,
              voiceName: this.voice.persona,
              accent: this.voice.accent,
              createdAt: now,
              lastAccessedAt: now,
              sizeBytes: blob.size,
            }).catch(() => {});
            onProgress?.(blob.size, blob.size);
            return { blob, modelUsed: data.modelUsed || 'gemini-studio', cached: false };
          }
          return null;
        }

        if (!res.ok) return null;

        const totalBytes = Number(res.headers.get('content-length') || '0');
        const modelUsed = res.headers.get('x-slovo-voice-model') || 'gemini-3.8-studio';
        const serverHit = res.headers.get('x-slovo-cache-hit') === '1';

        let arrayBuf: ArrayBuffer;
        if (res.body && typeof res.body.getReader === 'function') {
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let received = 0;

          // eslint-disable-next-line no-constant-condition
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              chunks.push(value);
              received += value.byteLength;
              onProgress?.(received, totalBytes);
            }
          }

          const merged = new Uint8Array(received);
          let offset = 0;
          for (const ch of chunks) {
            merged.set(ch, offset);
            offset += ch.byteLength;
          }
          arrayBuf = merged.buffer;
        } else {
          arrayBuf = await res.arrayBuffer();
          onProgress?.(arrayBuf.byteLength, totalBytes || arrayBuf.byteLength);
        }

        if (arrayBuf.byteLength < 64) return null;

        const blob = new Blob([arrayBuf], { type: 'audio/wav' });
        this.rememberBlob(cacheKey, blob);
        const now = Date.now();
        putCachedAudioBlob({
          cacheKey,
          blob,
          voiceName: this.voice.persona,
          accent: this.voice.accent,
          createdAt: now,
          lastAccessedAt: now,
          sizeBytes: blob.size,
        }).catch(() => {});

        return { blob, modelUsed, cached: serverHit };
      } catch {
        return null;
      } finally {
        this.inFlightRequests.delete(cacheKey);
      }
    })();

    this.inFlightRequests.set(cacheKey, promise);
    return promise;
  }

  private rememberBlob(key: string, blob: Blob) {
    if (this.memoryBlobCache.has(key)) {
      this.memoryBlobCache.delete(key);
    }
    this.memoryBlobCache.set(key, blob);
    if (this.memoryBlobCache.size > 90) {
      const oldest = this.memoryBlobCache.keys().next().value;
      if (oldest) this.memoryBlobCache.delete(oldest);
    }
  }

  /**
   * Plays a WAV Blob reliably via unlocked Web Audio API (native decodeAudioData -> pure-JS RIFF PCM fallback -> HTMLAudioElement).
   * Tracks real-time playback progress (currentSec / durationSec) for the Studio Audio Dock.
   */
  private async playWavBlob(
    blob: Blob,
    rate: number,
    token: number,
    cleanText: string,
    source: 'neural' | 'cached-neural',
    modelUsed: string,
    onEnd?: () => void
  ): Promise<boolean> {
    const arrayBuf = await blob.arrayBuffer();
    if (token !== this.playbackToken) return true;

    const ctx = this.ensureContext();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        if (token !== this.playbackToken) return true;

        let audioBuffer: AudioBuffer | null = null;
        try {
          audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
        } catch {
          // Pure-JS RIFF WAV PCM decoder fallback — never fails on 24kHz 16-bit WAV
          const parsed = parseWavPcm(arrayBuf);
          if (parsed && parsed.samples.length > 0) {
            const frames = Math.floor(parsed.samples.length / parsed.numChannels);
            audioBuffer = ctx.createBuffer(parsed.numChannels, frames, parsed.sampleRate);
            for (let ch = 0; ch < parsed.numChannels; ch += 1) {
              const chData = audioBuffer.getChannelData(ch);
              for (let i = 0; i < frames; i += 1) {
                chData[i] = parsed.samples[i * parsed.numChannels + ch];
              }
            }
          }
        }

        if (audioBuffer && token === this.playbackToken) {
          const src = ctx.createBufferSource();
          src.buffer = audioBuffer;
          src.playbackRate.value = Math.max(0.7, Math.min(1.4, rate));
          src.connect(ctx.destination);
          this.activeSource = src;

          const effectiveDuration = audioBuffer.duration / src.playbackRate.value;
          this.playbackStartedAt = performance.now();
          this.playbackRateActive = src.playbackRate.value;
          this.playbackDurationActive = effectiveDuration;

          this.emit({
            status: 'playing',
            phase: 'playing',
            source,
            activeText: cleanText,
            activeModel: modelUsed,
            downloadProgress: 100,
            downloadedBytes: blob.size,
            totalBytes: blob.size,
            playbackProgress: 0,
            currentSec: 0,
            durationSec: effectiveDuration,
            lastError: undefined,
          });

          this.clearProgressTimer();
          this.progressTimer = window.setInterval(() => {
            if (token !== this.playbackToken || this.state.phase !== 'playing') {
              this.clearProgressTimer();
              return;
            }
            const elapsed = (performance.now() - this.playbackStartedAt) / 1000;
            const dur = Math.max(0.1, this.playbackDurationActive);
            const ratio = Math.min(1, elapsed / dur);
            this.emit({
              currentSec: Math.min(dur, elapsed),
              durationSec: dur,
              playbackProgress: ratio,
            });
          }, 80);

          src.onended = () => {
            if (this.activeSource === src) {
              this.activeSource = null;
            }
            if (token === this.playbackToken) {
              this.clearProgressTimer();
              this.emit({
                status: 'idle',
                phase: 'idle',
                activeText: '',
                playbackProgress: 0,
                currentSec: 0,
                durationSec: 0,
              });
              onEnd?.();
            }
          };

          src.start(0);
          return true;
        }
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    // Secondary fallback: HTMLAudioElement
    return await this.playViaHtmlAudio(blob, rate, token, cleanText, source, modelUsed, onEnd);
  }

  private playViaHtmlAudio(
    blob: Blob,
    rate: number,
    token: number,
    cleanText: string,
    source: 'neural' | 'cached-neural',
    modelUsed: string,
    onEnd?: () => void
  ): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        const url = URL.createObjectURL(blob);
        this.activeObjectUrl = url;
        const el = new Audio(url);
        el.preload = 'auto';
        el.playbackRate = Math.max(0.7, Math.min(1.4, rate));
        this.activeAudioEl = el;

        let settled = false;
        const finish = (ok: boolean) => {
          if (!settled) {
            settled = true;
            resolve(ok);
          }
        };

        el.onplaying = () => {
          if (token !== this.playbackToken) return;
          const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration / el.playbackRate : 2;
          this.emit({
            status: 'playing',
            phase: 'playing',
            source,
            activeText: cleanText,
            activeModel: modelUsed,
            downloadProgress: 100,
            downloadedBytes: blob.size,
            totalBytes: blob.size,
            durationSec: dur,
            currentSec: 0,
            playbackProgress: 0,
          });
          finish(true);
        };

        el.ontimeupdate = () => {
          if (token !== this.playbackToken) return;
          const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 1;
          this.emit({
            currentSec: el.currentTime / el.playbackRate,
            durationSec: dur / el.playbackRate,
            playbackProgress: Math.min(1, el.currentTime / dur),
          });
        };

        el.onended = () => {
          if (token === this.playbackToken) {
            this.activeAudioEl = null;
            if (this.activeObjectUrl === url) {
              URL.revokeObjectURL(url);
              this.activeObjectUrl = null;
            }
            this.emit({
              status: 'idle',
              phase: 'idle',
              activeText: '',
              playbackProgress: 0,
              currentSec: 0,
              durationSec: 0,
            });
            onEnd?.();
          }
        };

        el.onerror = () => {
          finish(false);
        };

        const playPromise = el.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => finish(false));
        }
      } catch {
        resolve(false);
      }
    });
  }

  /**
   * Warm studio neural audio cache sequentially with live preload counters.
   */
  async warmQueue(
    items: Array<{ text: string; style: 'word' | 'passage' }>,
    concurrency = 1
  ): Promise<{ cached: number; skipped: number; failed: number }> {
    const dedup = new Map<string, { text: string; style: 'word' | 'passage'; key: string }>();
    for (const item of items) {
      const clean = item.text.trim();
      if (!clean) continue;
      const key = buildAudioCacheKey(clean, this.voice, item.style);
      if (!dedup.has(key)) dedup.set(key, { text: clean, style: item.style, key });
    }
    const uniqueItems = Array.from(dedup.values());
    if (uniqueItems.length === 0) return { cached: 0, skipped: 0, failed: 0 };

    let cached = 0;
    let skipped = 0;
    let failed = 0;
    let done = 0;

    this.emit({
      isPreloading: true,
      preloadedCount: 0,
      preloadTotal: uniqueItems.length,
    });

    const queue = [...uniqueItems];
    const workers = Array.from({ length: Math.max(1, concurrency) }, async () => {
      while (queue.length > 0) {
        const next = queue.shift();
        if (!next) break;
        const already =
          this.memoryBlobCache.has(next.key) || Boolean(await getCachedAudioBlob(next.key));
        if (already) {
          skipped += 1;
        } else if (Date.now() < this.quotaExhaustedUntil) {
          failed += 1;
        } else {
          const fetched = await this.resolveNeuralAudioBlob(next.text, next.style, next.key, true);
          if (fetched?.blob) cached += 1;
          else failed += 1;
        }
        done += 1;
        this.emit({
          isPreloading: done < uniqueItems.length,
          preloadedCount: done,
          preloadTotal: uniqueItems.length,
        });
      }
    });

    await Promise.all(workers);
    this.emit({
      isPreloading: false,
      preloadedCount: cached + skipped,
      preloadTotal: uniqueItems.length,
    });
    return { cached, skipped, failed };
  }

  /**
   * Batch precache with rich pack downloading scale (progress %, KB downloaded, current clip label).
   */
  async precacheBatch(
    items: Array<{ text: string; style: 'word' | 'passage'; label?: string }>,
    onProgress?: (done: number, total: number, bytesDownloaded: number, currentLabel: string) => void,
    packLabel = 'Offline Studio Voice Pack'
  ): Promise<{ cached: number; skipped: number; failed: number; bytesDownloaded: number }> {
    let cached = 0;
    let skipped = 0;
    let failed = 0;
    let bytesDownloaded = 0;
    const total = items.length;

    this.emit({
      packDownload: {
        active: true,
        label: packLabel,
        done: 0,
        total,
        percent: 0,
        bytesDownloaded: 0,
        currentItem: items[0]?.label || items[0]?.text.slice(0, 32) || '',
      },
    });

    for (let i = 0; i < total; i += 1) {
      const item = items[i];
      const clean = item.text.trim();
      const itemLabel = item.label || clean.slice(0, 36);
      if (!clean) {
        skipped += 1;
        continue;
      }

      this.emit({
        packDownload: {
          active: true,
          label: packLabel,
          done: i,
          total,
          percent: Math.round((i / Math.max(1, total)) * 100),
          bytesDownloaded,
          currentItem: itemLabel,
        },
      });

      const cacheKey = buildAudioCacheKey(clean, this.voice, item.style);
      const existing = this.memoryBlobCache.get(cacheKey) ?? (await getCachedAudioBlob(cacheKey));
      if (existing) {
        skipped += 1;
        bytesDownloaded += existing.size;
      } else {
        const fetched = await this.resolveNeuralAudioBlob(clean, item.style, cacheKey, true);
        if (fetched?.blob) {
          cached += 1;
          bytesDownloaded += fetched.blob.size;
        } else {
          failed += 1;
        }
      }

      const done = i + 1;
      onProgress?.(done, total, bytesDownloaded, itemLabel);
      this.emit({
        packDownload: {
          active: done < total,
          label: packLabel,
          done,
          total,
          percent: Math.round((done / Math.max(1, total)) * 100),
          bytesDownloaded,
          currentItem: itemLabel,
        },
      });
    }

    window.setTimeout(() => {
      if (!this.state.packDownload.active) {
        this.emit({ packDownload: { ...EMPTY_PACK_PROGRESS } });
      }
    }, 3200);

    return { cached, skipped, failed, bytesDownloaded };
  }

  private selectBestBrowserVoice(naturalOnly = false): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    if (!this.voicesInitialized || this.cachedVoices.length === 0) {
      this.cachedVoices = window.speechSynthesis.getVoices() || [];
    }
    const langPrefix = this.voice.accent === 'uk' ? 'en-gb' : 'en-us';
    const hints = this.voice.accent === 'uk' ? HIGH_QUALITY_UK_HINTS : HIGH_QUALITY_US_HINTS;

    const cleanVoices = this.cachedVoices.filter((v) => !ROBOTIC_VOICE_BLOCKLIST.test(v.name));

    for (const hint of hints) {
      const match = cleanVoices.find((v) => v.name.toLowerCase().includes(hint.toLowerCase()));
      if (match) return match;
    }
    if (naturalOnly) {
      return cleanVoices.find((v) => /natural|online|google|samantha|daniel|serena|siri/i.test(v.name)) ?? null;
    }
    return (
      cleanVoices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
      cleanVoices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      this.cachedVoices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      null
    );
  }

  private speakBrowserFallback(
    text: string,
    rate: number,
    token: number,
    onEnd?: () => void,
    forcedVoice?: SpeechSynthesisVoice | null
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.emit({
        status: 'idle',
        phase: 'error',
        lastError: 'Speech synthesis is unavailable in this browser.',
      });
      onEnd?.();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = this.voice.accent === 'uk' ? 'en-GB' : 'en-US';
      utter.rate = Math.max(0.75, Math.min(1.3, rate));
      utter.pitch = 1.0;

      const bestVoice = forcedVoice ?? this.selectBestBrowserVoice(false);
      if (bestVoice) utter.voice = bestVoice;

      const estDuration = Math.max(1, (text.split(/\s+/).length / 2.5) / utter.rate);
      this.playbackStartedAt = performance.now();
      this.playbackDurationActive = estDuration;

      this.emit({
        status: 'playing',
        phase: 'playing',
        source: 'browser',
        activeText: text,
        activeModel: bestVoice ? bestVoice.name : 'Natural System Voice',
        downloadProgress: 100,
        durationSec: estDuration,
        currentSec: 0,
        playbackProgress: 0,
        lastError: undefined,
      });

      this.clearProgressTimer();
      this.progressTimer = window.setInterval(() => {
        if (token !== this.playbackToken || this.state.phase !== 'playing') {
          this.clearProgressTimer();
          return;
        }
        const elapsed = (performance.now() - this.playbackStartedAt) / 1000;
        this.emit({
          currentSec: Math.min(estDuration, elapsed),
          durationSec: estDuration,
          playbackProgress: Math.min(0.98, elapsed / estDuration),
        });
      }, 120);

      utter.onend = () => {
        if (token === this.playbackToken) {
          this.clearProgressTimer();
          this.emit({
            status: 'idle',
            phase: 'idle',
            activeText: '',
            playbackProgress: 0,
            currentSec: 0,
            durationSec: 0,
          });
          onEnd?.();
        }
      };
      utter.onerror = () => {
        if (token === this.playbackToken) {
          this.clearProgressTimer();
          this.emit({
            status: 'idle',
            phase: 'idle',
            activeText: '',
          });
          onEnd?.();
        }
      };
      window.speechSynthesis.speak(utter);
    } catch {
      this.emit({ status: 'idle', phase: 'idle', activeText: '' });
      onEnd?.();
    }
  }
}

export const audioEngine = new SlovoAudioEngine();
