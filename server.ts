import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const DEEP_RESEARCH_AGENT = 'deep-research-preview-04-2026';

interface StepSummaryPart {
  type?: string;
  text?: string;
}

interface RawInteractionStep {
  type?: string;
  content?: Array<{ type?: string; text?: string }>;
  summary?: StepSummaryPart[];
  arguments?: Record<string, unknown>;
  queries?: string[];
  query?: string;
  urls?: string[];
  url?: string;
}

interface RawInteractionResponse {
  id: string;
  status?: string;
  steps?: RawInteractionStep[];
  error?: unknown;
}

const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Zephyr', 'Charon']);
const TTS_MODEL_CASCADE = [
  { model: 'gemini-3.8-flash-lite-tts', supportsMetadata: true },
  { model: 'gemini-3.8-flash-tts', supportsMetadata: true },
  { model: 'gemini-2.5-flash-preview-tts', supportsMetadata: false },
] as const;
const TTS_MODEL = TTS_MODEL_CASCADE[0].model;
const DISK_TTS_CACHE_DIR = path.join(os.tmpdir(), 'slovo-tts-wav-cache');
const modelCooldownUntil = new Map<string, number>();
const MODEL_429_COOLDOWN_MS = 5 * 60 * 1000;

function ensureWavBuffer(rawBuf: Buffer, mimeType?: string): Buffer {
  // Already a valid RIFF WAV container (e.g., gemini-3.8-flash-tts / lite-tts native 24kHz WAV)
  if (rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString('ascii') === 'RIFF') {
    return rawBuf;
  }
  if (mimeType && /audio\/wav/i.test(mimeType) && rawBuf.length >= 44) {
    return rawBuf;
  }
  // Wrap 24kHz mono 16-bit signed linear PCM in a standard 44-byte RIFF WAV header
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + rawBuf.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(rawBuf.length, 40);
  return Buffer.concat([header, rawBuf]);
}

function isQuotaOrRateError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { statusCode?: number; status?: number; message?: string };
  if (e.statusCode === 429 || e.status === 429) return true;
  const msg = String(e.message || '');
  return /429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(msg);
}

let cachedAiClient: GoogleGenAI | null = null;
let cachedTtsClient: GoogleGenAI | null = null;
let cachedKeySignature = '';

function resolveGeminiApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    ) as Error & { statusCode?: number };
    err.statusCode = 401;
    throw err;
  }
  return apiKey;
}

function getAiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!cachedAiClient || cachedKeySignature !== apiKey) {
    cachedKeySignature = apiKey;
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAiClient;
}

function getTtsAiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!cachedTtsClient || cachedKeySignature !== apiKey) {
    cachedKeySignature = apiKey;
    // speechMetadata and speechConfig require v1beta on @google/genai >= 3.0
    cachedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

function buildTtsStylePrompt(voiceName: string, accent: string, style: string): string {
  const accentDesc =
    accent === 'uk'
      ? 'refined British Received Pronunciation (UK English)'
      : 'clear General American academic English (US English)';
  const cadenceDesc =
    style === 'passage'
      ? 'natural CET-6 university listening exam narrator cadence with crisp phrasing and warm studio clarity'
      : 'slow-to-natural dictionary headword articulation with crisp syllables and studio warmth';
  const personaHint =
    voiceName === 'Charon'
      ? 'calm, measured broadcaster tone'
      : voiceName === 'Zephyr'
        ? 'graceful, articulate educator tone'
        : voiceName === 'Puck'
          ? 'friendly, engaging lecturer tone'
          : 'warm, reassuring academic mentor tone';
  return `${accentDesc}, ${personaHint}, ${cadenceDesc}`;
}

function extractFullOutputText(interaction: RawInteractionResponse): string {
  const steps = Array.isArray(interaction.steps) ? interaction.steps : [];
  let fullOutput = '';
  for (const step of steps) {
    if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const item of step.content) {
        if (item.type === 'text' && typeof item.text === 'string') {
          fullOutput += item.text;
        }
      }
    }
  }
  return fullOutput;
}

function extractProgressSteps(interaction: RawInteractionResponse): Array<{
  type: string;
  summary?: string;
  query?: string;
  url?: string;
}> {
  const steps = Array.isArray(interaction.steps) ? interaction.steps : [];
  const out: Array<{ type: string; summary?: string; query?: string; url?: string }> = [];

  for (const step of steps) {
    if (step.type === 'thought') {
      const summaryText = Array.isArray(step.summary)
        ? step.summary
            .filter((part) => typeof part?.text === 'string')
            .map((part) => part.text)
            .join('')
            .trim()
        : '';
      if (summaryText) {
        out.push({ type: 'thought', summary: summaryText });
      }
    } else if (step.type === 'google_search_call') {
      const queries = Array.isArray(step.queries)
        ? step.queries.join(' · ')
        : typeof step.query === 'string'
          ? step.query
          : typeof step.arguments?.queries === 'string'
            ? step.arguments.queries
            : Array.isArray(step.arguments?.queries)
              ? (step.arguments.queries as string[]).join(' · ')
              : 'Web Search';
      out.push({ type: 'google_search_call', query: queries });
    } else if (step.type === 'url_context_call') {
      const urlVal = Array.isArray(step.urls)
        ? step.urls[0]
        : typeof step.url === 'string'
          ? step.url
          : typeof step.arguments?.url === 'string'
            ? step.arguments.url
            : undefined;
      out.push({ type: 'url_context_call', url: urlVal });
    }
  }

  return out;
}

function formatApiError(err: unknown): { status: number; message: string } {
  if (err && typeof err === 'object') {
    const e = err as { statusCode?: number; status?: number; message?: string };
    const status = e.statusCode || e.status || 500;
    const msg = e.message || 'Service request failed.';
    return { status: status >= 400 && status < 600 ? status : 500, message: msg };
  }
  return { status: 500, message: 'Service request failed.' };
}

interface SynthesizedWavResult {
  wavBuffer: Buffer;
  modelUsed: string;
  cached: boolean;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      ttsModel: TTS_MODEL,
      ttsCascade: TTS_MODEL_CASCADE.map((m) => m.model),
    });
  });

  // Bounded server-side LRU + persistent tmp disk cache for studio 24kHz WAV clips
  try {
    fs.mkdirSync(DISK_TTS_CACHE_DIR, { recursive: true });
  } catch {
    // Non-fatal if tmpdir is read-only
  }

  const TTS_CACHE_LIMIT = 300;
  const ttsWavCache = new Map<string, { buf: Buffer; modelUsed: string }>();
  const ttsInFlight = new Map<string, Promise<{ buf: Buffer; modelUsed: string }>>();

  const diskPathForKey = (key: string): string => {
    const hash = crypto.createHash('sha256').update(key).digest('hex').slice(0, 32);
    return path.join(DISK_TTS_CACHE_DIR, `${hash}.wav`);
  };

  const getCachedServerWav = (key: string): { buf: Buffer; modelUsed: string } | undefined => {
    const val = ttsWavCache.get(key);
    if (val) {
      ttsWavCache.delete(key);
      ttsWavCache.set(key, val);
      return val;
    }
    try {
      const fp = diskPathForKey(key);
      if (fs.existsSync(fp)) {
        const diskBuf = fs.readFileSync(fp);
        if (diskBuf.length > 64) {
          const entry = { buf: diskBuf, modelUsed: 'disk-studio-cache' };
          ttsWavCache.set(key, entry);
          return entry;
        }
      }
      // Backward-compat check for old .wav.b64 files
      const legacyFp = `${fp}.b64`;
      if (fs.existsSync(legacyFp)) {
        const diskB64 = fs.readFileSync(legacyFp, 'utf8');
        if (diskB64.length > 64) {
          const buf = Buffer.from(diskB64, 'base64');
          const entry = { buf, modelUsed: 'disk-studio-cache' };
          ttsWavCache.set(key, entry);
          return entry;
        }
      }
    } catch {
      // Ignore disk read miss
    }
    return undefined;
  };

  const setCachedServerWav = (key: string, buf: Buffer, modelUsed: string) => {
    if (ttsWavCache.has(key)) ttsWavCache.delete(key);
    ttsWavCache.set(key, { buf, modelUsed });
    if (ttsWavCache.size > TTS_CACHE_LIMIT) {
      const oldestKey = ttsWavCache.keys().next().value;
      if (oldestKey) ttsWavCache.delete(oldestKey);
    }
    try {
      fs.writeFileSync(diskPathForKey(key), buf);
    } catch {
      // Non-fatal disk cache write failure
    }
  };

  async function synthesizeStudioWav(
    rawText: string,
    voiceName: string,
    accent: 'us' | 'uk',
    style: 'word' | 'passage'
  ): Promise<SynthesizedWavResult> {
    const normalizedKey = `${voiceName}::${accent}::${style}::${rawText.replace(/\s+/g, ' ').toLowerCase()}`;
    const hit = getCachedServerWav(normalizedKey);
    if (hit) {
      return { wavBuffer: hit.buf, modelUsed: hit.modelUsed, cached: true };
    }

    let pending = ttsInFlight.get(normalizedKey);
    if (!pending) {
      const ttsAi = getTtsAiClient();
      const stylePrompt = buildTtsStylePrompt(voiceName, accent, style);

      pending = (async () => {
        try {
          const now = Date.now();
          // Order candidates: non-cooled-down models first, cooled-down models last as a final check
          const ordered = [...TTS_MODEL_CASCADE].sort((a, b) => {
            const aCooling = (modelCooldownUntil.get(a.model) ?? 0) > now ? 1 : 0;
            const bCooling = (modelCooldownUntil.get(b.model) ?? 0) > now ? 1 : 0;
            return aCooling - bCooling;
          });

          let lastErr: unknown = null;

          for (const candidate of ordered) {
            try {
              const parts = candidate.supportsMetadata
                ? [
                    {
                      text: rawText,
                      speechMetadata: { style: stylePrompt },
                    } as never,
                  ]
                : [
                    {
                      text: `Speak the following English text aloud in ${stylePrompt}. Output only the spoken audio:\n\n${rawText}`,
                    },
                  ];

              const response = await ttsAi.models.generateContent({
                model: candidate.model,
                contents: [{ role: 'user', parts }],
                config: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName },
                    },
                  },
                },
              });

              const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
              if (inlineData?.data) {
                const rawBuf = Buffer.from(inlineData.data, 'base64');
                const wavBuf = ensureWavBuffer(rawBuf, inlineData.mimeType);
                modelCooldownUntil.delete(candidate.model);
                setCachedServerWav(normalizedKey, wavBuf, candidate.model);
                return { buf: wavBuf, modelUsed: candidate.model };
              }
            } catch (err) {
              lastErr = err;
              if (isQuotaOrRateError(err)) {
                modelCooldownUntil.set(candidate.model, Date.now() + MODEL_429_COOLDOWN_MS);
                continue;
              }
              // If speechMetadata caused a 400 on a model, retry same model with plain prompt once
              if (candidate.supportsMetadata) {
                try {
                  const fallbackRes = await ttsAi.models.generateContent({
                    model: candidate.model,
                    contents: [{ role: 'user', parts: [{ text: rawText }] }],
                    config: {
                      responseModalities: ['AUDIO'],
                      speechConfig: {
                        voiceConfig: {
                          prebuiltVoiceConfig: { voiceName },
                        },
                      },
                    },
                  });
                  const fbData = fallbackRes.candidates?.[0]?.content?.parts?.[0]?.inlineData;
                  if (fbData?.data) {
                    const wavBuf = ensureWavBuffer(Buffer.from(fbData.data, 'base64'), fbData.mimeType);
                    setCachedServerWav(normalizedKey, wavBuf, candidate.model);
                    return { buf: wavBuf, modelUsed: candidate.model };
                  }
                } catch (plainErr) {
                  lastErr = plainErr;
                  if (isQuotaOrRateError(plainErr)) {
                    modelCooldownUntil.set(candidate.model, Date.now() + MODEL_429_COOLDOWN_MS);
                  }
                }
              }
            }
          }

          throw lastErr ?? Object.assign(new Error('No audio payload returned by TTS cascade.'), { statusCode: 502 });
        } finally {
          ttsInFlight.delete(normalizedKey);
        }
      })();

      ttsInFlight.set(normalizedKey, pending);
    }

    const result = await pending;
    return { wavBuffer: result.buf, modelUsed: result.modelUsed, cached: false };
  }

  // Binary 24kHz WAV streaming endpoint with exact Content-Length for live downloading progress scale
  app.post('/api/tts/wav', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const voiceName =
        typeof req.body?.voiceName === 'string' && ALLOWED_VOICES.has(req.body.voiceName)
          ? req.body.voiceName
          : 'Kore';
      const accent = req.body?.accent === 'uk' ? 'uk' : 'us';
      const style = req.body?.style === 'passage' ? 'passage' : 'word';

      if (!rawText || rawText.length > 1800) {
        return res.status(400).json({ error: 'Text must be between 1 and 1800 characters.' });
      }

      const { wavBuffer, modelUsed, cached } = await synthesizeStudioWav(rawText, voiceName, accent, style);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('X-Slovo-Voice-Model', modelUsed);
      res.setHeader('X-Slovo-Cache-Hit', cached ? '1' : '0');
      res.setHeader('Cache-Control', 'private, max-age=86400');
      return res.status(200).send(wavBuffer);
    } catch (err) {
      if (isQuotaOrRateError(err)) {
        return res.status(200).json({
          unavailable: true,
          quotaLimited: true,
          error: 'Daily Gemini Studio TTS quota reached on all studio models.',
        });
      }
      const formatted = formatApiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Backward-compatible JSON Studio Neural TTS endpoint (returns base64 24kHz WAV)
  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const voiceName =
        typeof req.body?.voiceName === 'string' && ALLOWED_VOICES.has(req.body.voiceName)
          ? req.body.voiceName
          : 'Kore';
      const accent = req.body?.accent === 'uk' ? 'uk' : 'us';
      const style = req.body?.style === 'passage' ? 'passage' : 'word';

      if (!rawText || rawText.length > 1800) {
        return res.status(400).json({ error: 'Text must be between 1 and 1800 characters.' });
      }

      const { wavBuffer, modelUsed, cached } = await synthesizeStudioWav(rawText, voiceName, accent, style);

      return res.json({
        audioBase64: wavBuffer.toString('base64'),
        mimeType: 'audio/wav',
        voiceName,
        accent,
        modelUsed,
        cached,
      });
    } catch (err) {
      if (isQuotaOrRateError(err)) {
        return res.status(200).json({
          unavailable: true,
          quotaLimited: true,
          error: 'Daily Gemini Studio TTS quota reached on all studio models.',
        });
      }
      const formatted = formatApiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Start a new Deep Research interaction (collaborative planning or direct execution)
  app.post('/api/research/start', async (req, res) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      const collaborativePlanning = Boolean(req.body?.collaborativePlanning);

      if (!prompt || prompt.length < 4 || prompt.length > 4000) {
        return res.status(400).json({ error: 'Prompt must be between 4 and 4000 characters.' });
      }

      const ai = getAiClient();
      const interaction = (await ai.interactions.create({
        agent: DEEP_RESEARCH_AGENT,
        input: prompt,
        background: true,
        agent_config: {
          type: 'deep-research',
          thinking_summaries: 'auto',
          collaborative_planning: collaborativePlanning,
        },
      } as never)) as unknown as RawInteractionResponse;

      return res.json({
        interactionId: interaction.id,
        status: interaction.status ?? 'in_progress',
        collaborativePlanning,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Refine or approve a collaborative research plan (returns a NEW child interactionId)
  app.post('/api/research/continue', async (req, res) => {
    try {
      const previousInteractionId =
        typeof req.body?.previousInteractionId === 'string' ? req.body.previousInteractionId.trim() : '';
      const feedback = typeof req.body?.feedback === 'string' ? req.body.feedback.trim() : '';
      const approve = Boolean(req.body?.approve);

      if (!previousInteractionId || !/^[a-zA-Z0-9_.:/-]{4,180}$/.test(previousInteractionId)) {
        return res.status(400).json({ error: 'Invalid previousInteractionId.' });
      }
      if (!approve && (!feedback || feedback.length > 2000)) {
        return res.status(400).json({ error: 'Feedback must be 1–2000 characters when refining a plan.' });
      }

      const ai = getAiClient();
      const interaction = (await ai.interactions.create({
        agent: DEEP_RESEARCH_AGENT,
        input: approve ? feedback || 'Plan looks great. Execute the full research report with citations.' : feedback,
        previous_interaction_id: previousInteractionId,
        background: true,
        agent_config: {
          type: 'deep-research',
          thinking_summaries: 'auto',
          collaborative_planning: !approve,
        },
      } as never)) as unknown as RawInteractionResponse;

      return res.json({
        interactionId: interaction.id,
        status: interaction.status ?? 'in_progress',
        collaborativePlanning: !approve,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Poll a Deep Research interaction for live progress, thoughts, searches, and final cited report
  app.get('/api/research/:id', async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id || !/^[a-zA-Z0-9_.:/-]{4,180}$/.test(id)) {
        return res.status(400).json({ error: 'Invalid interaction ID.' });
      }

      const ai = getAiClient();
      const result = (await ai.interactions.get(id)) as unknown as RawInteractionResponse;
      const fullText = extractFullOutputText(result);
      const progressSteps = extractProgressSteps(result);

      return res.json({
        interactionId: result.id,
        status: result.status ?? 'in_progress',
        outputText: fullText,
        steps: progressSteps,
        error: result.error ? String(result.error) : undefined,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });

    // When HMR/WebSocket is disabled in middlewareMode, Vite 8 still injects /@vite/client
    // which attempts to open a WebSocket to port 24678 and fails behind HTTPS proxies.
    // Serve a minimal WebSocket-free client shim preserving CSS & module helpers.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript; charset=utf-8').send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== 'undefined') {
  document.querySelectorAll('style[data-vite-dev-id]').forEach((el) => {
    sheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
}
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]').forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Slovo server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Slovo server:', err);
  process.exit(1);
});
