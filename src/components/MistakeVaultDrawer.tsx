import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Download, FileCode2, Smartphone, Upload, X } from 'lucide-react';
import type { Locale, MaterialMode, MistakeItem } from '../types/slovo';
import { exportBackupV2, restoreBackupV2, todayDateKey } from '../lib/db';
import { audioEngine } from '../lib/audioEngine';
import { tCopy } from '../lib/i18n';
import { getSurfaceClass } from '../lib/materials';
import { usePWAInstall } from '../hooks/usePWA';
import { InteractiveText } from './InteractiveText';

interface MistakeVaultDrawerProps {
  open: boolean;
  locale: Locale;
  material: MaterialMode;
  mistakes: MistakeItem[];
  onClose: () => void;
  onResolveMistake: (id: string) => void;
  onDataRestored: () => void;
  onOpenPromptBuilder?: () => void;
}

export const MistakeVaultDrawer: React.FC<MistakeVaultDrawerProps> = ({
  open,
  locale,
  material,
  mistakes,
  onClose,
  onResolveMistake,
  onDataRestored,
  onOpenPromptBuilder,
}) => {
  const copy = tCopy(locale);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const handleExport = async () => {
    audioEngine.playTaptic('success');
    const payload = await exportBackupV2();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slovo-${todayDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(`slovo-${todayDateKey()}.json`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await restoreBackupV2(parsed);
      audioEngine.playTaptic('success');
      setStatusMsg(`${copy.drawer.restoreSuccess} (${res.restoredCount})`);
      onDataRestored();
    } catch {
      setStatusMsg(copy.drawer.restoreError);
    } finally {
      e.target.value = '';
    }
  };

  const panelSurface = getSurfaceClass(material);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={copy.controls.vaultAndBackup}
        >
          <motion.button
            type="button"
            aria-label={copy.controls.close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 border-0 cursor-default"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.9 }}
            className={`relative z-10 w-full max-h-[88dvh] md:max-h-full md:w-[480px] md:m-3 flex flex-col overflow-hidden rounded-t-[28px] md:rounded-[28px] ${panelSurface}`}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--slovo-border)]">
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--slovo-ink)]">
                  {copy.controls.vaultAndBackup}
                </h2>
                <p className="text-xs text-[var(--slovo-ink-muted)] mt-0.5">
                  {copy.drawer.keyboardShortcuts}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.controls.close}
                className="h-10 w-10 flex items-center justify-center rounded-[12px] border border-[var(--slovo-border)] text-[var(--slovo-ink-muted)] hover:text-[var(--slovo-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Mistake Vault Queue */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[var(--slovo-ink)]">
                    {copy.drawer.mistakeVault}
                  </h3>
                  <span className="font-mono-tabular text-xs text-[var(--slovo-ink-muted)]">
                    {mistakes.length}
                  </span>
                </div>

                {mistakes.length === 0 ? (
                  <p className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 text-xs text-[var(--slovo-ink-muted)]">
                    {copy.drawer.vaultEmpty}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {mistakes.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-[16px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-4 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs text-[var(--slovo-ink-muted)]">
                              {m.source} · {m.title}
                            </div>
                            <p className="text-sm font-medium text-[var(--slovo-ink)] mt-0.5">
                              <InteractiveText text={m.promptEn} />
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              audioEngine.playTaptic('success');
                              onResolveMistake(m.id);
                            }}
                            className="shrink-0 h-8 px-2.5 flex items-center gap-1 rounded-[10px] bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)] text-xs font-medium whitespace-nowrap"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{copy.drawer.markResolved}</span>
                          </button>
                        </div>
                        <div className="text-xs text-[var(--slovo-emerald)] font-medium">
                          → <InteractiveText text={m.correctAnswer} />
                        </div>
                        <p className="text-xs text-[var(--slovo-ink-muted)]">
                          {locale === 'zh-CN' ? m.explanationZh : m.explanationRu}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Zero-Data-Loss Local Backup */}
              <section className="space-y-3 pt-4 border-t border-[var(--slovo-border)]">
                <h3 className="text-sm font-semibold text-[var(--slovo-ink)]">
                  {copy.drawer.backupTitle}
                </h3>
                <p className="text-xs text-[var(--slovo-ink-muted)] leading-relaxed">
                  {copy.drawer.backupDesc}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="h-10 px-4 flex items-center gap-2 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium hover:bg-[var(--slovo-emerald-hover)] active:scale-[0.972] transition whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{copy.controls.exportBackup}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="h-10 px-4 flex items-center gap-2 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] active:scale-[0.972] transition whitespace-nowrap"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{copy.controls.importBackup}</span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>
                {statusMsg && (
                  <p className="text-xs text-[var(--slovo-emerald)] font-mono-tabular">
                    {statusMsg}
                  </p>
                )}
              </section>

              {/* Master Prompt Builder Shortcut */}
              {onOpenPromptBuilder && (
                <section className="space-y-2.5 pt-4 border-t border-[var(--slovo-border)]">
                  <h3 className="text-sm font-semibold text-[var(--slovo-ink)]">
                    {copy.promptBuilder.title}
                  </h3>
                  <p className="text-xs text-[var(--slovo-ink-muted)] leading-relaxed">
                    {copy.promptBuilder.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTaptic('switch');
                      onOpenPromptBuilder();
                    }}
                    className="h-10 px-4 flex items-center gap-2 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] hover:bg-[var(--slovo-bg-subtle)] active:scale-[0.972] transition whitespace-nowrap"
                  >
                    <FileCode2 className="h-3.5 w-3.5 text-[var(--slovo-emerald)]" />
                    <span>{copy.promptBuilder.openFromVault}</span>
                  </button>
                </section>
              )}

              {/* PWA In-App Install Prompt */}
              {!isInstalled && (isInstallable || isIOS) && (
                <section className="space-y-2.5 pt-4 border-t border-[var(--slovo-border)]">
                  {isInstallable ? (
                    <button
                      type="button"
                      onClick={() => install()}
                      className="h-10 px-4 flex items-center gap-2 rounded-[12px] border border-[var(--slovo-emerald)] text-[var(--slovo-emerald)] text-xs font-medium hover:bg-[var(--slovo-emerald-soft)] transition whitespace-nowrap"
                    >
                      <Smartphone className="h-4 w-4" />
                      <span>{copy.controls.installApp}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowIOSGuide((s) => !s)}
                        className="h-10 px-4 flex items-center gap-2 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)]"
                      >
                        <Smartphone className="h-4 w-4" />
                        <span>{copy.controls.installIOS}</span>
                      </button>
                      {showIOSGuide && (
                        <p className="text-xs text-[var(--slovo-ink-muted)] rounded-[12px] bg-[var(--slovo-bg-subtle)] p-3">
                          {locale === 'zh-CN'
                            ? '在 Safari 底部点击「分享」按钮，然后选择「添加到主屏幕」即可离线全屏使用 Slovo。'
                            : 'Нажмите «Поделиться» в панели Safari и выберите «На экран „Домой“» для офлайн-режима.'}
                        </p>
                      )}
                    </>
                  )}
                </section>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
