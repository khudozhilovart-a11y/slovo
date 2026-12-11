import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  DownloadCloud,
  Headphones,
  Moon,
  Play,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AtomicCard,
  Locale,
  MaterialMode,
  ThemeMode,
  UserSettings,
  VoiceSettings,
} from '../types/slovo';
import { LISTENING_DRILLS } from '../data/cet6DrillBank';
import {
  audioEngine,
  formatBytesCompact,
  type VoicePlaybackState,
} from '../lib/audioEngine';
import { clearAudioCache, getAudioCacheStats } from '../lib/db';
import { tCopy } from '../lib/i18n';
import {
  MATERIAL_ORDER,
  VOICE_PERSONAS,
  getSurfaceClass,
  normalizeMaterialMode,
} from '../lib/materials';

interface StudioAppearanceVoiceDrawerProps {
  open: boolean;
  locale: Locale;
  settings: UserSettings;
  domainCards: AtomicCard[];
  onClose: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
}

const SPEED_OPTIONS = [0.85, 1.0, 1.15, 1.25];
const SCALE_MARKS = [0, 25, 50, 75, 100];

const MATERIAL_SWATCH: Record<MaterialMode, string> = {
  crystal:
    'linear-gradient(135deg, rgba(255,253,249,0.95) 0%, rgba(125,141,255,0.22) 55%, rgba(212,134,37,0.22) 100%)',
  prismatic:
    'linear-gradient(130deg, rgba(110,130,255,0.34) 0%, rgba(255,255,255,0.88) 45%, rgba(240,171,72,0.36) 80%, rgba(164,120,240,0.30) 100%)',
  smoked:
    'linear-gradient(135deg, rgba(34,40,58,0.88) 0%, rgba(58,64,84,0.80) 65%, rgba(212,134,37,0.38) 100%)',
  paper:
    'linear-gradient(135deg, #FAF7F2 0%, #F2ECE1 100%)',
};

export const StudioAppearanceVoiceDrawer: React.FC<StudioAppearanceVoiceDrawerProps> = ({
  open,
  locale,
  settings,
  domainCards,
  onClose,
  onUpdateSettings,
}) => {
  const copy = tCopy(locale);
  const st = copy.studio;

  const [cacheStats, setCacheStats] = useState<{ count: number; totalBytes: number }>({
    count: 0,
    totalBytes: 0,
  });
  const [voiceState, setVoiceState] = useState<VoicePlaybackState>(audioEngine.getState());
  const [cacheNotice, setCacheNotice] = useState<string>('');

  const refreshCacheStats = async () => {
    const stats = await getAudioCacheStats();
    setCacheStats(stats);
  };

  useEffect(() => {
    if (!open) return;
    refreshCacheStats();
    const unsub = audioEngine.subscribe(setVoiceState);
    return unsub;
  }, [open]);

  const updateVoice = (patch: Partial<VoiceSettings>) => {
    const nextVoice: VoiceSettings = { ...settings.voice, ...patch };
    audioEngine.configureVoice(nextVoice);
    onUpdateSettings({ voice: nextVoice });
  };

  const handleTestVoice = (personaOverride?: VoiceSettings['persona']) => {
    const activePersona = personaOverride ?? settings.voice.persona;
    const spec = VOICE_PERSONAS.find((v) => v.persona === activePersona) ?? VOICE_PERSONAS[0];
    const nextVoice: VoiceSettings = {
      ...settings.voice,
      persona: spec.persona,
      accent: spec.accent,
    };
    audioEngine.configureVoice(nextVoice);
    onUpdateSettings({ voice: nextVoice });
    void audioEngine.speakPassage(spec.sampleLine, nextVoice.rate, () => {
      refreshCacheStats();
    });
  };

  const handlePrecachePack = async (packType: 'domain' | 'listening') => {
    if (voiceState.packDownload.active) return;
    audioEngine.playTaptic('switch');
    setCacheNotice('');

    const batch =
      packType === 'listening'
        ? LISTENING_DRILLS.slice(0, 5).map((d, idx) => ({
            text: d.scriptEn,
            style: 'passage' as const,
            label: `CET-6 Listening #${idx + 1} · ${d.topicTag}`,
          }))
        : domainCards.slice(0, 12).map((c) => ({
            text: c.headword,
            style: 'word' as const,
            label: c.headword,
          }));

    const packLabel =
      packType === 'listening'
        ? locale === 'zh-CN'
          ? 'CET-6 听力演播室语音包'
          : 'Пакет аудирования CET-6'
        : locale === 'zh-CN'
          ? '当前学科核心词演播包'
          : 'Студийный пакет текущей дисциплины';

    const res = await audioEngine.precacheBatch(batch, undefined, packLabel);
    await refreshCacheStats();
    if (res.failed > 0 && res.cached === 0 && res.skipped === 0) {
      setCacheNotice(st.cacheUnavailableNotice);
    } else {
      setCacheNotice(
        `${st.cacheDonePrefix} ${res.cached + res.skipped}/${batch.length} (${formatBytesCompact(res.bytesDownloaded)})`
      );
    }
  };

  const handleClearCache = async () => {
    audioEngine.playTaptic('collapse');
    await clearAudioCache();
    await refreshCacheStats();
    setCacheNotice('');
  };

  const panelSurface = getSurfaceClass(settings.material);
  const activeMat = normalizeMaterialMode(settings.material);
  const sizeMb = (cacheStats.totalBytes / (1024 * 1024)).toFixed(2);
  const packDl = voiceState.packDownload;
  const activeClipDl =
    voiceState.phase === 'connecting' ||
    voiceState.phase === 'downloading' ||
    voiceState.phase === 'decoding';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={st.title}
        >
          <motion.button
            type="button"
            aria-label={copy.controls.close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 border-0 cursor-default"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32, mass: 0.9 }}
            className={`relative z-10 w-full max-h-[90dvh] md:max-h-full md:w-[490px] md:m-3 flex flex-col overflow-hidden rounded-t-[28px] md:rounded-[28px] ${panelSurface}`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[var(--slovo-border)]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-[var(--slovo-primary)] shrink-0" />
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-[var(--slovo-ink)]">
                    {st.title}
                  </h2>
                </div>
                <p className="text-xs text-[var(--slovo-ink-muted)] mt-0.5 leading-relaxed">
                  {st.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.controls.close}
                className="h-10 w-10 shrink-0 flex items-center justify-center rounded-[12px] border border-[var(--slovo-border)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Controls */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
              {/* 1. Theme Polarity */}
              <section className="space-y-2.5">
                <h3 className="text-xs font-semibold text-[var(--slovo-ink)]">
                  {st.themeHeading}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: 'day', label: st.dayPaper, icon: Sun },
                      { key: 'night', label: st.nightIndigo, icon: Moon },
                    ] as Array<{ key: ThemeMode; label: string; icon: React.FC<{ className?: string }> }>
                  ).map(({ key, label, icon: Icon }) => {
                    const active = settings.theme === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          audioEngine.playTaptic('switch');
                          onUpdateSettings({ theme: key });
                        }}
                        className={`h-11 px-3.5 rounded-[12px] border text-xs font-medium flex items-center justify-center gap-2 transition ${
                          active
                            ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)]'
                            : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. WebGL Liquid Glass Shaders & Materials */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[var(--slovo-ink)]">
                    {st.materialsHeading}
                  </h3>
                  <span className="text-[11px] text-[var(--slovo-ink-muted)]">
                    {st.shaderBadge}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {MATERIAL_ORDER.map((mat) => {
                    const active = activeMat === mat;
                    const label = st.materials[mat].label;
                    const desc = st.materials[mat].desc;
                    return (
                      <button
                        key={mat}
                        type="button"
                        data-testid={`material-opt-${mat}`}
                        onClick={() => {
                          audioEngine.playTaptic('switch');
                          onUpdateSettings({ material: mat });
                        }}
                        className={`text-left p-3 rounded-[14px] border transition space-y-2 ${
                          active
                            ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)]'
                            : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] hover:border-[var(--slovo-primary)]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            aria-hidden="true"
                            className="h-6 w-11 rounded-[8px] border border-black/10 shrink-0"
                            style={{ background: MATERIAL_SWATCH[mat] }}
                          />
                          {active && <Check className="h-4 w-4 text-[var(--slovo-primary)]" />}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[var(--slovo-ink)]">
                            {label}
                          </div>
                          <div className="text-[11px] text-[var(--slovo-ink-muted)] leading-snug mt-0.5">
                            {desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. Studio Neural Voice & US/UK Picker */}
              <section className="space-y-3 pt-4 border-t border-[var(--slovo-border)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--slovo-amber)]" />
                    <h3 className="text-xs font-semibold text-[var(--slovo-ink)]">
                      {st.voiceHeading}
                    </h3>
                  </div>
                  <div className="inline-flex p-0.5 rounded-[9px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]">
                    {(
                      [
                        { key: 'neural', label: st.engineNeural },
                        { key: 'browser', label: st.engineBrowser },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          audioEngine.playTaptic('switch');
                          updateVoice({ engine: opt.key });
                        }}
                        className={`h-7 px-2.5 rounded-[7px] text-[11px] font-medium whitespace-nowrap transition ${
                          settings.voice.engine === opt.key
                            ? 'bg-[var(--slovo-primary)] text-[#FAF7F2]'
                            : 'text-[var(--slovo-ink-muted)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4 US/UK Studio Personas */}
                <div className="space-y-2">
                  {VOICE_PERSONAS.map((v) => {
                    const active = settings.voice.persona === v.persona;
                    return (
                      <div
                        key={v.persona}
                        className={`rounded-[13px] border p-3 flex items-center justify-between gap-3 transition ${
                          active
                            ? 'border-[var(--slovo-primary)] bg-[var(--slovo-primary-soft)]'
                            : 'border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playTaptic('switch');
                            updateVoice({ persona: v.persona, accent: v.accent });
                          }}
                          className="text-left flex-1 min-w-0"
                        >
                          <div className="text-xs font-semibold text-[var(--slovo-ink)]">
                            {locale === 'zh-CN' ? v.labelZh : v.labelRu}
                          </div>
                          <div className="text-[11px] text-[var(--slovo-ink-muted)] mt-0.5 leading-snug">
                            {locale === 'zh-CN' ? v.descZh : v.descRu}
                          </div>
                        </button>
                        <button
                          type="button"
                          data-testid={`preview-voice-${v.persona}`}
                          onClick={() => handleTestVoice(v.persona)}
                          aria-label={`${st.previewVoice} ${v.persona}`}
                          className="h-9 px-3 rounded-[10px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-surface-solid)] text-xs font-medium text-[var(--slovo-primary)] flex items-center gap-1.5 shrink-0 hover:bg-[var(--slovo-primary)] hover:text-[#FAF7F2] transition whitespace-nowrap"
                        >
                          <Play className="h-3 w-3" />
                          <span>{st.previewVoice}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Playback Speed & Auto-Pronounce */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--slovo-ink-muted)]">{st.speedLabel}</span>
                    <div className="inline-flex p-0.5 rounded-[9px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]">
                      {SPEED_OPTIONS.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => updateVoice({ rate })}
                          className={`h-7 px-2 rounded-[7px] font-mono-tabular text-[11px] transition ${
                            settings.voice.rate === rate
                              ? 'bg-[var(--slovo-surface-solid)] text-[var(--slovo-primary)] font-semibold'
                              : 'text-[var(--slovo-ink-muted)]'
                          }`}
                        >
                          {rate}×
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTaptic('switch');
                      onUpdateSettings({ autoPronounce: !settings.autoPronounce });
                    }}
                    className="h-9 px-3 rounded-[10px] border border-[var(--slovo-border)] text-xs font-medium text-[var(--slovo-ink)] flex items-center gap-1.5 hover:bg-[var(--slovo-bg-subtle)] whitespace-nowrap"
                  >
                    {settings.autoPronounce ? (
                      <Volume2 className="h-3.5 w-3.5 text-[var(--slovo-primary)]" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5 text-[var(--slovo-ink-muted)]" />
                    )}
                    <span>
                      {settings.autoPronounce
                        ? copy.controls.autoAudioOn
                        : copy.controls.autoAudioOff}
                    </span>
                  </button>
                </div>

                {/* Live Clip Download Progress Bar inside Studio Drawer */}
                {(activeClipDl || voiceState.phase === 'playing') && (
                  <div className="rounded-[12px] bg-[var(--slovo-primary-soft)] border border-[var(--slovo-primary)]/25 p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[var(--slovo-primary)]">
                      <span>
                        {activeClipDl
                          ? `${st.voiceGenerating} (${Math.round(voiceState.downloadProgress)}%)`
                          : `${st.voicePlaying} · ${voiceState.activeModel || 'Gemini 3.8 Studio'}`}
                      </span>
                      <span className="font-mono-tabular">
                        {formatBytesCompact(voiceState.downloadedBytes)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--slovo-surface-solid)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--slovo-primary)] transition-[width] duration-150"
                        style={{
                          width: `${
                            activeClipDl
                              ? Math.max(8, Math.round(voiceState.downloadProgress))
                              : Math.max(5, Math.round(voiceState.playbackProgress * 100))
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Offline Voice Pack Downloader with Calibrated Downloading Scale */}
                <div className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--slovo-ink)]">
                      {st.offlineCacheHeading}
                    </span>
                    <span className="font-mono-tabular text-[var(--slovo-primary)] font-semibold">
                      {cacheStats.count} {st.clipsUnit} · {sizeMb} MB
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--slovo-ink-muted)] leading-relaxed">
                    {locale === 'zh-CN'
                      ? '采用 Gemini 3.8 演播室 24kHz WAV 语音级联引擎，播放过或预下载的词条与听力自动存入本地离线库，随时秒开零卡顿。'
                      : 'Студийный движок Gemini 3.8 (24kHz WAV) кэширует все прослушанные и загруженные клипы локально для мгновенного офлайн-доступа.'}
                  </p>

                  {/* Visual Calibrated Downloading Scale (0% — 25% — 50% — 75% — 100%) */}
                  <div
                    data-testid="drawer-download-scale"
                    className="rounded-[12px] bg-[var(--slovo-bg-elevated)] border border-[var(--slovo-border)] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-[var(--slovo-ink)] truncate">
                        {packDl.active
                          ? `${packDl.label} · ${packDl.currentItem}`
                          : voiceState.isPreloading
                            ? locale === 'zh-CN'
                              ? '后台自动预载当前词卡…'
                              : 'Фоновая предзагрузка карточек…'
                            : locale === 'zh-CN'
                              ? '离线语音下载进度标尺'
                              : 'Шкала загрузки офлайн-пакета'}
                      </span>
                      <span className="font-mono-tabular font-semibold text-[var(--slovo-primary)] shrink-0">
                        {packDl.total > 0
                          ? `${packDl.percent}% (${packDl.done}/${packDl.total})`
                          : voiceState.preloadTotal > 0
                            ? `${Math.round((voiceState.preloadedCount / Math.max(1, voiceState.preloadTotal)) * 100)}% (${voiceState.preloadedCount}/${voiceState.preloadTotal})`
                            : `${Math.min(100, Math.round((cacheStats.count / 24) * 100))}%`}
                      </span>
                    </div>

                    <div className="h-2.5 rounded-full bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--slovo-primary)] via-[#6374E3] to-[var(--slovo-amber)] transition-[width] duration-200"
                        style={{
                          width: `${
                            packDl.total > 0
                              ? Math.max(4, packDl.percent)
                              : voiceState.preloadTotal > 0
                                ? Math.max(
                                    6,
                                    Math.round(
                                      (voiceState.preloadedCount / Math.max(1, voiceState.preloadTotal)) *
                                        100
                                    )
                                  )
                                : Math.min(100, Math.max(4, Math.round((cacheStats.count / 24) * 100)))
                          }%`,
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[var(--slovo-ink-faint)]">
                      {SCALE_MARKS.map((mark) => (
                        <span key={mark}>{mark}%</span>
                      ))}
                    </div>
                  </div>

                  {/* Pack Download Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="download-domain-pack-btn"
                      disabled={packDl.active}
                      onClick={() => handlePrecachePack('domain')}
                      className="h-9 px-3.5 rounded-[10px] bg-[var(--slovo-primary)] hover:bg-[var(--slovo-primary-hover)] text-[#FAF7F2] text-xs font-medium flex items-center gap-1.5 disabled:opacity-60 whitespace-nowrap"
                    >
                      <DownloadCloud className="h-3.5 w-3.5" />
                      <span>
                        {packDl.active
                          ? `${packDl.percent}% (${packDl.done}/${packDl.total})`
                          : locale === 'zh-CN'
                            ? '下载本学科词包 (12词)'
                            : 'Скачать пакет слов (12)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="download-listening-pack-btn"
                      disabled={packDl.active}
                      onClick={() => handlePrecachePack('listening')}
                      className="h-9 px-3 rounded-[10px] border border-[var(--slovo-primary)]/40 bg-[var(--slovo-primary-soft)] text-[var(--slovo-primary)] hover:bg-[var(--slovo-primary)] hover:text-[#FAF7F2] text-xs font-medium flex items-center gap-1.5 disabled:opacity-60 transition whitespace-nowrap"
                    >
                      <Headphones className="h-3.5 w-3.5" />
                      <span>
                        {locale === 'zh-CN' ? '下载六级听力包 (5篇)' : 'Пакет аудирования (5)'}
                      </span>
                    </button>

                    {cacheStats.count > 0 && (
                      <button
                        type="button"
                        onClick={handleClearCache}
                        className="h-9 px-3 rounded-[10px] border border-[var(--slovo-border)] text-xs text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-danger)] flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{st.clearCache}</span>
                      </button>
                    )}
                  </div>

                  {cacheNotice && (
                    <div className="text-[11px] text-[var(--slovo-amber)] font-medium">
                      {cacheNotice}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
