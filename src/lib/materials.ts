import type { MaterialMode, VoiceAccent, VoicePersona, VoiceSettings } from '../types/slovo';

export const MATERIAL_ORDER: MaterialMode[] = ['crystal', 'prismatic', 'smoked', 'paper'];

export interface MaterialSpec {
  id: MaterialMode;
  shaderMode: -1 | 0 | 1 | 2; // -1 = disabled (paper)
  usesGlass: boolean;
  refractionStrength: number;
  dispersionStrength: number;
  smokeDensity: number;
}

export const MATERIAL_SPECS: Record<MaterialMode, MaterialSpec> = {
  crystal: {
    id: 'crystal',
    shaderMode: 0,
    usesGlass: true,
    refractionStrength: 0.42,
    dispersionStrength: 0.08,
    smokeDensity: 0.0,
  },
  prismatic: {
    id: 'prismatic',
    shaderMode: 1,
    usesGlass: true,
    refractionStrength: 0.68,
    dispersionStrength: 0.56,
    smokeDensity: 0.04,
  },
  smoked: {
    id: 'smoked',
    shaderMode: 2,
    usesGlass: true,
    refractionStrength: 0.34,
    dispersionStrength: 0.14,
    smokeDensity: 0.62,
  },
  paper: {
    id: 'paper',
    shaderMode: -1,
    usesGlass: false,
    refractionStrength: 0,
    dispersionStrength: 0,
    smokeDensity: 0,
  },
};

/**
 * Safely migrates legacy v1 material values ('liquid' | 'basic') to v2 materials.
 */
export function normalizeMaterialMode(raw: unknown): MaterialMode {
  if (raw === 'crystal' || raw === 'prismatic' || raw === 'smoked' || raw === 'paper') {
    return raw;
  }
  if (raw === 'basic') return 'paper';
  return 'crystal';
}

export function isGlassMaterial(material: MaterialMode): boolean {
  return MATERIAL_SPECS[normalizeMaterialMode(material)].usesGlass;
}

export function getSurfaceClass(material: MaterialMode): string {
  const m = normalizeMaterialMode(material);
  if (m === 'paper') return 'slovo-basic-surface';
  return `slovo-liquid-surface slovo-glass-${m}`;
}

export interface VoicePersonaSpec {
  persona: VoicePersona;
  accent: VoiceAccent;
  accentLabel: 'US' | 'UK';
  labelZh: string;
  labelRu: string;
  descZh: string;
  descRu: string;
  stylePrompt: string;
  sampleLine: string;
}

export const VOICE_PERSONAS: VoicePersonaSpec[] = [
  {
    persona: 'Kore',
    accent: 'us',
    accentLabel: 'US',
    labelZh: 'Kore · 美音学者（女声）',
    labelRu: 'Kore · US Академический (жен.)',
    descZh: '温暖清晰、咬字饱满，适合词汇与六级听力',
    descRu: 'Тёплая, чёткая дикция для терминов и аудирования CET-6',
    stylePrompt: 'Warm, crystal-clear General American university educator voice, natural studio articulation',
    sampleLine: 'Empirical evidence suggests that spaced retrieval strengthens long-term retention.',
  },
  {
    persona: 'Puck',
    accent: 'us',
    accentLabel: 'US',
    labelZh: 'Puck · 美音讲师（男声）',
    labelRu: 'Puck · US Лектор (муж.)',
    descZh: '明快自然、语流流畅，贴近六级美式讲座',
    descRu: 'Живой и естественный голос американского лектора',
    stylePrompt: 'Articulate, friendly General American academic lecturer voice, balanced pacing',
    sampleLine: 'Researchers observed a significant shift in consumer behavior across urban markets.',
  },
  {
    persona: 'Zephyr',
    accent: 'uk',
    accentLabel: 'UK',
    labelZh: 'Zephyr · 英音典雅（女声）',
    labelRu: 'Zephyr · UK Британский (жен.)',
    descZh: '标准伦敦腔（RP），细腻悦耳，英音精听首选',
    descRu: 'Эталонное британское произношение (RP) с мягкой интонацией',
    stylePrompt: 'Refined British Received Pronunciation academic narrator, warm and crisp studio delivery',
    sampleLine: 'Consequently, institutional resilience depends on sustained public investment.',
  },
  {
    persona: 'Charon',
    accent: 'uk',
    accentLabel: 'UK',
    labelZh: 'Charon · 英音播音（男声）',
    labelRu: 'Charon · UK Диктор (муж.)',
    descZh: '沉稳醇厚英式播音腔，适合长对话与新闻精听',
    descRu: 'Глубокий, уверенный британский дикторский голос для новостей и лекций',
    stylePrompt: 'Measured, authoritative British BBC-style broadcaster voice, clear studio diction',
    sampleLine: 'According to the latest economic briefing, renewable grid capacity rose sharply.',
  },
];

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  engine: 'neural',
  accent: 'us',
  persona: 'Kore',
  rate: 1.0,
  strictStudioVoice: true,
};

export function normalizeVoiceSettings(raw: Partial<VoiceSettings> | undefined): VoiceSettings {
  const persona: VoicePersona =
    raw?.persona === 'Kore' ||
    raw?.persona === 'Puck' ||
    raw?.persona === 'Zephyr' ||
    raw?.persona === 'Charon'
      ? raw.persona
      : DEFAULT_VOICE_SETTINGS.persona;
  const spec = VOICE_PERSONAS.find((v) => v.persona === persona) ?? VOICE_PERSONAS[0];
  const rate =
    typeof raw?.rate === 'number' && Number.isFinite(raw.rate)
      ? Math.max(0.75, Math.min(1.35, Number(raw.rate.toFixed(2))))
      : DEFAULT_VOICE_SETTINGS.rate;
  return {
    engine: raw?.engine === 'browser' ? 'browser' : 'neural',
    accent: raw?.accent === 'uk' || raw?.accent === 'us' ? raw.accent : spec.accent,
    persona,
    rate,
    strictStudioVoice: raw?.strictStudioVoice === false ? false : true,
  };
}

export function buildAudioCacheKey(
  text: string,
  persona: VoicePersona,
  accent: VoiceAccent,
  style: 'word' | 'passage'
): string {
  const normalized = text.trim().replace(/\s+/g, ' ').toLowerCase();
  return `${persona}::${accent}::${style}::${normalized}`;
}
