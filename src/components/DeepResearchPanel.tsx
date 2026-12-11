import React, { useEffect, useRef, useState } from 'react';
import { Globe, Loader2, Play, RefreshCw, Search, Sparkles } from 'lucide-react';
import type { DeepResearchRecord, DeepResearchStepView, Locale, MaterialMode } from '../types/slovo';
import { PREDICTED_2025_2026_TOPICS } from '../data/cet6Data';
import { audioEngine } from '../lib/audioEngine';
import { tCopy } from '../lib/i18n';
import { LiquidGlassSurface } from './LiquidGlassSurface';
import { SafeInteractiveMarkdown } from './InteractiveText';

interface DeepResearchPanelProps {
  locale: Locale;
  material: MaterialMode;
  records: DeepResearchRecord[];
  initialPrompt?: string;
  onSaveRecord: (rec: DeepResearchRecord) => void;
}

export const DeepResearchPanel: React.FC<DeepResearchPanelProps> = ({
  locale,
  material,
  records,
  initialPrompt,
  onSaveRecord,
}) => {
  const copy = tCopy(locale);
  const [prompt, setPrompt] = useState(
    initialPrompt || PREDICTED_2025_2026_TOPICS[0].researchQuery
  );
  const [refineFeedback, setRefineFeedback] = useState('');
  const [activeRecordId, setActiveRecordId] = useState<string | null>(records[0]?.id ?? null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) window.clearTimeout(pollTimerRef.current);
    };
  }, []);

  const activeRecord =
    records.find((r) => r.id === activeRecordId) ?? records[0] ?? null;

  const schedulePoll = (
    localId: string,
    interactionId: string,
    isPlanningPhase: boolean,
    baseRecord: DeepResearchRecord
  ) => {
    if (pollTimerRef.current) window.clearTimeout(pollTimerRef.current);

    const pollOnce = async () => {
      try {
        const res = await fetch(`/api/research/${encodeURIComponent(interactionId)}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }

        const steps: DeepResearchStepView[] = Array.isArray(data.steps) ? data.steps : [];
        const statusRaw = String(data.status || 'in_progress');

        if (statusRaw === 'completed') {
          const updated: DeepResearchRecord = {
            ...baseRecord,
            interactionId,
            status: isPlanningPhase ? 'planning' : 'completed',
            updatedAt: Date.now(),
            steps,
            planText: isPlanningPhase ? data.outputText : baseRecord.planText,
            reportText: isPlanningPhase ? baseRecord.reportText : data.outputText,
          };
          onSaveRecord(updated);
          setLoading(false);
          audioEngine.playTaptic('success');
          return;
        }

        if (statusRaw === 'failed') {
          const failedRec: DeepResearchRecord = {
            ...baseRecord,
            interactionId,
            status: 'failed',
            updatedAt: Date.now(),
            steps,
            error: data.error || 'Research task failed.',
          };
          onSaveRecord(failedRec);
          setLoading(false);
          setErrorMsg(failedRec.error ?? 'Failed');
          return;
        }

        // Still running: persist live thoughts & searches
        const runningRec: DeepResearchRecord = {
          ...baseRecord,
          interactionId,
          status: 'in_progress',
          updatedAt: Date.now(),
          steps,
        };
        onSaveRecord(runningRec);
        pollTimerRef.current = window.setTimeout(pollOnce, 4500);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Polling failed.';
        setErrorMsg(msg);
        setLoading(false);
      }
    };

    pollTimerRef.current = window.setTimeout(pollOnce, 2500);
  };

  const startResearch = async (collaborativePlanning: boolean) => {
    const clean = prompt.trim();
    if (!clean) return;
    setErrorMsg(null);
    setLoading(true);
    audioEngine.playTaptic('switch');

    try {
      const res = await fetch('/api/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: clean, collaborativePlanning }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      const localId = `dr-${Date.now()}`;
      const newRec: DeepResearchRecord = {
        id: localId,
        interactionId: data.interactionId,
        prompt: clean,
        status: 'in_progress',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        steps: [],
      };
      onSaveRecord(newRec);
      setActiveRecordId(localId);
      schedulePoll(localId, data.interactionId, collaborativePlanning, newRec);
    } catch (err) {
      setLoading(false);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to start Deep Research.');
    }
  };

  const continuePlan = async (approve: boolean) => {
    if (!activeRecord) return;
    setErrorMsg(null);
    setLoading(true);
    audioEngine.playTaptic('switch');

    try {
      const res = await fetch('/api/research/continue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousInteractionId: activeRecord.interactionId,
          feedback: refineFeedback.trim(),
          approve,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      // Dynamic thread continuation: switch active interactionId to the newly returned child ID
      const updated: DeepResearchRecord = {
        ...activeRecord,
        interactionId: data.interactionId,
        status: 'in_progress',
        updatedAt: Date.now(),
      };
      setRefineFeedback('');
      onSaveRecord(updated);
      schedulePoll(activeRecord.id, data.interactionId, !approve, updated);
    } catch (err) {
      setLoading(false);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to continue research thread.');
    }
  };

  return (
    <div className="space-y-5">
      <LiquidGlassSurface material={material} radius="card" className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--slovo-ink)]">
              {copy.cet6.deepResearchHeading}
            </h2>
            <p className="text-xs text-[var(--slovo-ink-muted)] mt-1">
              {copy.cet6.keyRequiredNotice}
            </p>
          </div>
        </div>

        {/* Preset 2025-2026 CET-6 Research Templates */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {PREDICTED_2025_2026_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                audioEngine.playTaptic('wordTap');
                setPrompt(t.researchQuery);
              }}
              className="h-8 px-3 rounded-[10px] border border-[var(--slovo-border)] bg-[var(--slovo-bg-subtle)] text-xs text-[var(--slovo-ink)] hover:border-[var(--slovo-emerald)] whitespace-nowrap shrink-0 transition"
            >
              {locale === 'zh-CN' ? t.titleZh.slice(0, 14) : t.titleRu.slice(0, 20)}…
            </button>
          ))}
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          placeholder={copy.cet6.researchPromptPlaceholder}
          className="w-full rounded-[14px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-subtle)] p-4 text-sm text-[var(--slovo-ink)] focus:outline-none focus:border-[var(--slovo-emerald)]"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={loading || !prompt.trim()}
            onClick={() => startResearch(true)}
            className="h-10 px-4 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>{copy.cet6.startPlanBtn}</span>
          </button>
          <button
            type="button"
            disabled={loading || !prompt.trim()}
            onClick={() => startResearch(false)}
            className="h-10 px-4 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium text-[var(--slovo-ink)] flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{copy.cet6.runDirectBtn}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-[12px] bg-[var(--slovo-danger-soft)] border border-[var(--slovo-danger)]/25 p-3.5 text-xs text-[var(--slovo-danger)]">
            {errorMsg}
          </div>
        )}
      </LiquidGlassSurface>

      {/* Live Progress & Report Area */}
      {activeRecord ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Proof-of-work Live Steps Timeline */}
          <LiquidGlassSurface material={material} radius="card" className="lg:col-span-4 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[var(--slovo-ink)]">
                {copy.cet6.researchTimeline}
              </h3>
              <span className="font-mono-tabular text-[11px] text-[var(--slovo-emerald)]">
                {activeRecord.status}
              </span>
            </div>

            {activeRecord.steps.length === 0 ? (
              <p className="text-xs text-[var(--slovo-ink-muted)]">
                {loading
                  ? locale === 'zh-CN'
                    ? '正在规划多步检索路径…'
                    : 'Формирование плана поиска…'
                  : copy.cet6.researchEmpty}
              </p>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto">
                {activeRecord.steps.map((st, idx) => (
                  <div
                    key={idx}
                    className="rounded-[12px] bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-1.5 font-mono-tabular text-[11px] text-[var(--slovo-emerald)]">
                      {st.type === 'google_search_call' ? (
                        <Search className="h-3 w-3" />
                      ) : (
                        <Globe className="h-3 w-3" />
                      )}
                      <span>{st.type}</span>
                    </div>
                    {st.summary && <p className="text-[var(--slovo-ink)]">{st.summary}</p>}
                    {st.query && <p className="text-[var(--slovo-ink-muted)]">{st.query}</p>}
                    {st.url && <p className="text-[var(--slovo-emerald)] break-all">{st.url}</p>}
                  </div>
                ))}
              </div>
            )}

            {/* Saved History Switcher */}
            {records.length > 1 && (
              <div className="pt-3 border-t border-[var(--slovo-border)] space-y-1.5">
                {records.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveRecordId(r.id)}
                    className={`w-full text-left px-3 py-2 rounded-[10px] text-xs truncate ${
                      r.id === activeRecord.id
                        ? 'bg-[var(--slovo-emerald-soft)] text-[var(--slovo-emerald)] font-medium'
                        : 'text-[var(--slovo-ink-muted)] hover:bg-[var(--slovo-bg-subtle)]'
                    }`}
                  >
                    {r.prompt}
                  </button>
                ))}
              </div>
            )}
          </LiquidGlassSurface>

          {/* Plan Review or Final Cited Report */}
          <LiquidGlassSurface material={material} radius="card" className="lg:col-span-8 p-6 space-y-4">
            {activeRecord.status === 'planning' && activeRecord.planText && (
              <div className="space-y-4">
                <SafeInteractiveMarkdown content={activeRecord.planText} />
                <div className="pt-4 border-t border-[var(--slovo-border)] space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={refineFeedback}
                      onChange={(e) => setRefineFeedback(e.target.value)}
                      placeholder={copy.cet6.refinePlaceholder}
                      className="flex-1 h-10 px-3.5 rounded-[12px] border border-[var(--slovo-border-strong)] bg-[var(--slovo-bg-subtle)] text-xs text-[var(--slovo-ink)]"
                    />
                    <button
                      type="button"
                      disabled={loading || !refineFeedback.trim()}
                      onClick={() => continuePlan(false)}
                      className="h-10 px-4 rounded-[12px] border border-[var(--slovo-border-strong)] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>{copy.cet6.refinePlanBtn}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => continuePlan(true)}
                    className="h-10 px-5 rounded-[12px] bg-[var(--slovo-emerald)] text-[#F7F5F0] text-xs font-medium whitespace-nowrap"
                  >
                    {copy.cet6.approvePlanBtn}
                  </button>
                </div>
              </div>
            )}

            {activeRecord.reportText && (
              <SafeInteractiveMarkdown content={activeRecord.reportText} />
            )}

            {!activeRecord.planText && !activeRecord.reportText && (
              <p className="text-xs text-[var(--slovo-ink-muted)]">
                {loading
                  ? locale === 'zh-CN'
                    ? '深度研究代理正在检索学术文献与六级命题资料…'
                    : 'Агент глубокого поиска анализирует источники…'
                  : copy.cet6.researchEmpty}
              </p>
            )}
          </LiquidGlassSurface>
        </div>
      ) : (
        <LiquidGlassSurface material={material} radius="card" className="p-6">
          <p className="text-xs text-[var(--slovo-ink-muted)] leading-relaxed">
            {copy.cet6.researchEmpty}
          </p>
        </LiquidGlassSurface>
      )}
    </div>
  );
};
