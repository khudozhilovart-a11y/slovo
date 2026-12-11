import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  DownloadCloud,
  RefreshCw,
  RotateCcw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type { Locale, MaterialMode, VoiceSettings } from '../types/slovo';
import {
  audioEngine,
  formatAudioTime,
  formatBytesCompact,
  type VoicePlaybackState,
} from '../lib/audioEngine';

interface StudioAudioDockProps {
  locale: Locale;
  material: MaterialMode;
  voice: VoiceSettings;
  onUpdateRate: (rate: number) => void;
}

const RATES = [0.85, 1.0, 1.15];
const SCALE_TICKS = [0, 25, 50, 75, 100];

export const StudioAudioDock: React.FC<StudioAudioDockProps> = ({
  locale,
  material,
  voice,
  onUpdateRate,
}) => {
  const [state, setState] = useState<VoicePlaybackState>(() => audioEngine.getState());

  useEffect(() => {
    return audioEngine.subscribe(setState);
  }, []);

  const showPackBar = state.packDownload.active || (state.packDownload.total > 0 && state.packDownload.done === state.packDownload.total);
  const showClipBar = state.phase !== 'idle';
  const visible = showClipBar || showPackBar;

  const isDownloading =
    state.phase === 'connecting' || state.phase === 'downloading' || state.phase === 'decoding';
  const isPlaying = state.phase === 'playing';
  const isError = state.phase === 'error';

  const clipProgressPct = isPlaying
    ? Math.round(state.playbackProgress * 100)
    : isDownloading
      ? Math.round(state.downloadProgress)
      : 0;

  const phaseLabel = (() => {
    if (state.phase === 'connecting') {
      return locale === 'zh-CN' ? '连接演播室神经语音…' : 'Подключение к студийному голосу…';
    }
    if (state.phase === 'downloading') {
      return locale === 'zh-CN'
        ? `下载 24kHz WAV · ${clipProgressPct}%`
        : `Загрузка 24kHz WAV · ${clipProgressPct}%`;
    }
    if (state.phase === 'decoding') {
      return locale === 'zh-CN' ? '解码高保真声波…' : 'Декодирование WAV…';
    }
    if (state.phase === 'playing') {
      return state.source === 'cached-neural'
        ? locale === 'zh-CN'
          ? '本地离线演播室 WAV'
          : 'Офлайн студийный кэш'
        : state.source === 'browser'
          ? locale === 'zh-CN'
            ? '系统自然语音备用'
            : 'Естественный голос ОС'
          : locale === 'zh-CN'
            ? 'Gemini 3.8 演播室原声'
            : 'Студийный голос Gemini 3.8';
    }
    return locale === 'zh-CN' ? '语音暂不可用' : 'Голос временно недоступен';
  })();

  const snippet =
    state.activeText.length > 56 ? `${state.activeText.slice(0, 56)}…` : state.activeText;

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          data-testid="studio-audio-dock"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.85 }}
          className="fixed z-40 right-3 left-3 md:left-auto md:right-6 bottom-[84px] md:bottom-6 md:w-[392px] pointer-events-none"
        >
          <div
            className={`pointer-events-auto rounded-[20px] p-3.5 space-y-3 slovo-floating-dock ${
              material === 'prismatic' ? 'slovo-glass-prismatic' : ''
            }`}
          >
            {/* Active Clip Download & Playback Scale */}
            {showClipBar && (
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                      {isError ? (
                        <AlertCircle className="h-3.5 w-3.5 text-[var(--slovo-danger)] shrink-0" />
                      ) : isDownloading ? (
                        <DownloadCloud className="h-3.5 w-3.5 text-[var(--slovo-primary)] shrink-0" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5 text-[var(--slovo-primary)] shrink-0" />
                      )}
                      <span
                        className={
                          isError ? 'text-[var(--slovo-danger)]' : 'text-[var(--slovo-primary)]'
                        }
                      >
                        {phaseLabel}
                      </span>
                      {state.downloadedBytes > 0 && !isError && (
                        <span className="font-mono-tabular text-[10px] text-[var(--slovo-ink-faint)]">
                          · {formatBytesCompact(state.downloadedBytes)}
                        </span>
                      )}
                    </div>
                    {snippet && (
                      <div className="mt-0.5 text-xs font-medium text-[var(--slovo-ink)] truncate">
                        {snippet}
                      </div>
                    )}
                  </div>

                  {/* Quick Playback Controls */}
                  <div className="flex items-center gap-1 shrink-0">
                    {!isError && (
                      <>
                        <button
                          type="button"
                          onClick={() => audioEngine.replayLast()}
                          aria-label={locale === 'zh-CN' ? '重播' : 'Повторить'}
                          className="h-7 w-7 rounded-[8px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center justify-center transition"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => audioEngine.stopSpeech()}
                          aria-label={locale === 'zh-CN' ? '停止' : 'Стоп'}
                          className="h-7 w-7 rounded-[8px] bg-[var(--slovo-primary)] text-[#FAF7F2] flex items-center justify-center transition hover:bg-[var(--slovo-primary-hover)]"
                        >
                          <Square className="h-3 w-3" />
                        </button>
                      </>
                    )}
                    {isError && (
                      <button
                        type="button"
                        onClick={() => audioEngine.dismissError()}
                        aria-label={locale === 'zh-CN' ? '关闭提示' : 'Закрыть'}
                        className="h-7 w-7 rounded-[8px] border border-[var(--slovo-border)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)] flex items-center justify-center"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Calibrated Downloading / Playback Scale Bar with Tick Marks */}
                {!isError && (
                  <div className="space-y-1">
                    <div
                      role="progressbar"
                      aria-valuenow={clipProgressPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      data-testid="audio-download-scale"
                      className="relative h-2 rounded-full bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] overflow-hidden"
                    >
                      <div
                        className={`h-full rounded-full transition-[width] duration-150 ${
                          isDownloading
                            ? 'bg-gradient-to-r from-[var(--slovo-primary)] via-[#6374E3] to-[var(--slovo-amber)]'
                            : 'bg-[var(--slovo-primary)]'
                        }`}
                        style={{ width: `${Math.max(4, clipProgressPct)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[var(--slovo-ink-faint)]">
                      {isDownloading ? (
                        <>
                          <div className="flex items-center gap-2.5">
                            {SCALE_TICKS.map((t) => (
                              <span
                                key={t}
                                className={
                                  clipProgressPct >= t
                                    ? 'text-[var(--slovo-primary)] font-semibold'
                                    : ''
                                }
                              >
                                {t}%
                              </span>
                            ))}
                          </div>
                          <span>
                            {state.totalBytes > 0
                              ? `${formatBytesCompact(state.downloadedBytes)} / ${formatBytesCompact(state.totalBytes)}`
                              : `${clipProgressPct}%`}
                          </span>
                        </>
                      ) : (
                        <>
                          <span>
                            {formatAudioTime(state.currentSec)} / {formatAudioTime(state.durationSec)}
                          </span>
                          <div className="flex items-center gap-1">
                            {RATES.map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => onUpdateRate(r)}
                                className={`px-1.5 py-0.5 rounded-[5px] text-[10px] transition ${
                                  voice.rate === r
                                    ? 'bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)] font-semibold'
                                    : 'hover:text-[var(--slovo-ink)]'
                                }`}
                              >
                                {r}×
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Zero-Silence Actionable Recovery Bar */}
                {isError && (
                  <div className="space-y-2">
                    <p className="text-[11px] text-[var(--slovo-ink-muted)] leading-relaxed">
                      {state.lastError}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => audioEngine.replayLast()}
                        className="h-8 px-3 rounded-[9px] bg-[var(--slovo-primary)] text-[#FAF7F2] text-[11px] font-medium flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>{locale === 'zh-CN' ? '重试演播音' : 'Повторить'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => audioEngine.speakLastWithNaturalBackup()}
                        className="h-8 px-3 rounded-[9px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink)] text-[11px] font-medium whitespace-nowrap"
                      >
                        {locale === 'zh-CN' ? '使用自然备用语音' : 'Запасной голос ОС'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Offline Voice Pack Downloading Scale */}
            {showPackBar && (
              <div
                data-testid="pack-download-scale"
                className={`space-y-1.5 ${showClipBar ? 'pt-2.5 border-t border-[var(--slovo-border)]' : ''}`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[var(--slovo-ink)] flex items-center gap-1.5 truncate">
                    <DownloadCloud className="h-3.5 w-3.5 text-[var(--slovo-amber)] shrink-0" />
                    <span className="truncate">{state.packDownload.label}</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-[var(--slovo-primary)] shrink-0">
                    {state.packDownload.percent}% · {state.packDownload.done}/{state.packDownload.total}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--slovo-primary)] to-[var(--slovo-amber)] transition-[width] duration-200"
                    style={{ width: `${Math.max(4, state.packDownload.percent)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--slovo-ink-muted)] font-mono-tabular">
                  <span className="truncate">{state.packDownload.currentItem}</span>
                  <span className="shrink-0">
                    {formatBytesCompact(state.packDownload.bytesDownloaded)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
