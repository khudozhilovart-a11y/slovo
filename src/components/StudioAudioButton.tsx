import React, { useEffect, useState } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import type { Locale } from '../types/slovo';
import { audioEngine, type VoicePlaybackState } from '../lib/audioEngine';

interface StudioAudioButtonProps {
  text: string;
  mode?: 'word' | 'passage';
  audioPath?: string;
  rate?: number;
  label?: string;
  locale?: Locale;
  size?: 'xs' | 'sm' | 'md';
  variant?: 'soft' | 'solid' | 'ghost';
  className?: string;
}

export const StudioAudioButton: React.FC<StudioAudioButtonProps> = ({
  text,
  mode = 'word',
  audioPath,
  rate,
  label,
  locale = 'zh-CN',
  size = 'md',
  variant = 'soft',
  className = '',
}) => {
  const [audioState, setAudioState] = useState<VoicePlaybackState>(() => audioEngine.getState());

  useEffect(() => {
    return audioEngine.subscribe(setAudioState);
  }, []);

  const clean = text.trim();
  const isMine = audioState.activeText === clean;
  const isLoading = isMine && audioState.status === 'loading';
  const isPlaying = isMine && audioState.status === 'playing';
  const pct = isLoading ? Math.round(audioState.downloadProgress) : 0;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying || isLoading) {
      audioEngine.stopSpeech();
      return;
    }
    if (mode === 'passage') {
      void audioEngine.speakPassage(clean, rate);
    } else {
      void audioEngine.speakWord(clean, { audioPath, rate });
    }
  };

  const sizeClass = label
    ? size === 'xs'
      ? 'h-8 px-2.5 text-[11px] rounded-[9px]'
      : size === 'sm'
        ? 'h-9 px-3 text-xs rounded-[10px]'
        : 'h-10 px-4 text-xs rounded-[12px]'
    : size === 'xs'
      ? 'h-8 w-8 rounded-[9px]'
      : size === 'sm'
        ? 'h-9 w-9 rounded-[11px]'
        : 'h-11 w-11 rounded-[14px]';

  const variantClass =
    variant === 'solid'
      ? 'bg-[var(--slovo-primary)] text-[#FAF7F2] hover:bg-[var(--slovo-primary-hover)]'
      : variant === 'ghost'
        ? 'border border-[var(--slovo-border)] bg-transparent text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-primary)] hover:bg-[var(--slovo-bg-subtle)]'
        : isPlaying
          ? 'bg-[var(--slovo-primary)] text-[#FAF7F2] shadow-sm'
          : 'bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)] hover:bg-[var(--slovo-primary)] hover:text-[#FAF7F2]';

  const ariaLabel = isPlaying
    ? locale === 'zh-CN'
      ? '停止演播室发音'
      : 'Остановить озвучку'
    : isLoading
      ? locale === 'zh-CN'
        ? `正在下载演播室原声 ${pct}%`
        : `Загрузка студийного голоса ${pct}%`
      : label || (locale === 'zh-CN' ? '播放演播室原声' : 'Слушать студийный голос');

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      title={ariaLabel}
      data-testid="studio-audio-btn"
      data-audio-status={isPlaying ? 'playing' : isLoading ? 'loading' : 'idle'}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-1.5 font-medium transition active:scale-[0.96] shrink-0 whitespace-nowrap ${sizeClass} ${variantClass} ${className}`}
    >
      {/* Inline bottom downloading progress hairline */}
      {isLoading && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-[3px] bg-[var(--slovo-amber)] transition-[width] duration-150"
          style={{ width: `${Math.max(10, pct)}%` }}
        />
      )}

      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isPlaying ? (
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          <span className="slovo-eq-bar" />
          <span className="slovo-eq-bar" />
          <span className="slovo-eq-bar" />
        </span>
      ) : (
        <Volume2 className="h-4 w-4" />
      )}

      {label && (
        <span className="inline-flex items-center gap-1">
          {isPlaying && <Square className="h-2.5 w-2.5 fill-current" />}
          <span>
            {isLoading
              ? locale === 'zh-CN'
                ? `下载中 ${pct}%`
                : `Загрузка ${pct}%`
              : isPlaying
                ? locale === 'zh-CN'
                  ? '停止播放'
                  : 'Стоп'
                : label}
          </span>
        </span>
      )}
    </button>
  );
};
