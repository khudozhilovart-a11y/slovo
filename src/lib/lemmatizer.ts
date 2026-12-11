/**
 * Academic English Lemmatizer for Universal Click-Any-Word Resolution.
 * Handles Latin/Greek academic plurals, irregular verbs, and standard English inflections.
 */

const IRREGULAR_MAP: Record<string, string> = {
  // Academic Latin / Greek plurals
  phenomena: 'phenomenon',
  criteria: 'criterion',
  indices: 'index',
  appendices: 'appendix',
  matrices: 'matrix',
  vertices: 'vertex',
  analyses: 'analysis',
  hypotheses: 'hypothesis',
  theses: 'thesis',
  syntheses: 'synthesis',
  crises: 'crisis',
  diagnoses: 'diagnosis',
  neuroses: 'neurosis',
  psychoses: 'psychosis',
  stimuli: 'stimulus',
  nuclei: 'nucleus',
  foci: 'focus',
  radii: 'radius',
  alumni: 'alumnus',
  data: 'datum',
  strata: 'stratum',
  curricula: 'curriculum',
  media: 'medium',
  bacteria: 'bacterium',
  formulae: 'formula',
  vertebrae: 'vertebra',
  quanta: 'quantum',
  spectra: 'spectrum',
  equilibria: 'equilibrium',
  symposia: 'symposium',
  errata: 'erratum',
  addenda: 'addendum',
  memoranda: 'memorandum',
  // Common irregular verbs & forms
  arose: 'arise',
  arisen: 'arise',
  attributed: 'attribute',
  attributing: 'attribute',
  began: 'begin',
  begun: 'begin',
  bound: 'bind',
  broke: 'break',
  broken: 'break',
  brought: 'bring',
  built: 'build',
  caught: 'catch',
  chose: 'choose',
  chosen: 'choose',
  clung: 'cling',
  dealt: 'deal',
  drew: 'draw',
  drawn: 'draw',
  driven: 'drive',
  drove: 'drive',
  fell: 'fall',
  fallen: 'fall',
  felt: 'feel',
  fled: 'flee',
  forbade: 'forbid',
  forbidden: 'forbid',
  foresaw: 'foresee',
  foreseen: 'foresee',
  forwent: 'forgo',
  forgone: 'forgo',
  fought: 'fight',
  found: 'find',
  grew: 'grow',
  grown: 'grow',
  held: 'hold',
  kept: 'keep',
  knew: 'know',
  known: 'know',
  laid: 'lay',
  led: 'lead',
  lent: 'lend',
  lit: 'light',
  lost: 'lose',
  meant: 'mean',
  met: 'meet',
  overcame: 'overcome',
  overtook: 'overtake',
  overtaken: 'overtake',
  paid: 'pay',
  proven: 'prove',
  ran: 'run',
  rose: 'rise',
  risen: 'rise',
  said: 'say',
  saw: 'see',
  seen: 'see',
  sought: 'seek',
  sent: 'send',
  shook: 'shake',
  shaken: 'shake',
  shown: 'show',
  shrank: 'shrink',
  shrunk: 'shrink',
  sank: 'sink',
  sunk: 'sink',
  slept: 'sleep',
  slid: 'slide',
  spoke: 'speak',
  spoken: 'speak',
  spent: 'spend',
  sprang: 'spring',
  sprung: 'spring',
  stood: 'stand',
  stole: 'steal',
  stolen: 'steal',
  struck: 'strike',
  striven: 'strive',
  strove: 'strive',
  swept: 'sweep',
  taught: 'teach',
  thought: 'think',
  threw: 'throw',
  thrown: 'throw',
  told: 'tell',
  took: 'take',
  taken: 'take',
  underwent: 'undergo',
  undergone: 'undergo',
  understood: 'understand',
  undertook: 'undertake',
  undertaken: 'undertake',
  upheld: 'uphold',
  went: 'go',
  gone: 'go',
  withdrew: 'withdraw',
  withdrawn: 'withdraw',
  withstood: 'withstand',
  wrote: 'write',
  written: 'write',
  // Irregular comparatives
  better: 'good',
  best: 'good',
  worse: 'bad',
  worst: 'bad',
  further: 'far',
  furthest: 'far',
};

const KEEP_AS_IS = new Set([
  'stress', 'process', 'access', 'bias', 'focus', 'status', 'series', 'species',
  'analysis', 'thesis', 'basis', 'crisis', 'emphasis', 'hypothesis', 'synthesis',
  'diagnosis', 'prognosis', 'ethics', 'physics', 'economics', 'statistics',
  'linguistics', 'psychometrics', 'mathematics', 'dynamics', 'thermodynamics',
  'politics', 'aesthetics', 'dialectics', 'heuristics', 'news', 'means',
  'always', 'whereas', 'nevertheless', 'nonetheless', 'moreover', 'furthermore',
  'cognitive', 'affective', 'adaptive', 'empirical', 'working', 'offloading',
  'flattening', 'confounding', 'diminishing', 'underlying', 'compelling',
]);

export function normalizeWordToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z'-]+$/gi, '')
    .replace(/['’]s$/i, '');
}

/**
 * Returns an ordered list of candidate lemmas for dictionary lookup,
 * with the primary best lemma first.
 */
export function lemmatizeCandidates(raw: string): string[] {
  const clean = normalizeWordToken(raw);
  if (!clean) return [];

  const candidates: string[] = [];
  const push = (w: string) => {
    if (w && w.length >= 2 && !candidates.includes(w)) {
      candidates.push(w);
    }
  };

  if (IRREGULAR_MAP[clean]) {
    push(IRREGULAR_MAP[clean]);
  }
  if (KEEP_AS_IS.has(clean)) {
    push(clean);
    return candidates;
  }

  // Exact form as fallback candidate (placed after irregular if mapped)
  push(clean);

  // -ies -> -y (strategies -> strategy, studies -> study, implies -> imply)
  if (clean.endsWith('ies') && clean.length > 4) {
    push(clean.slice(0, -3) + 'y');
  }
  // -ied -> -y (applied -> apply, amplified -> amplify)
  if (clean.endsWith('ied') && clean.length > 4) {
    push(clean.slice(0, -3) + 'y');
  }
  // -ves -> -f / -fe (selves -> self, lives -> life)
  if (clean.endsWith('ves') && clean.length > 4) {
    push(clean.slice(0, -3) + 'f');
    push(clean.slice(0, -3) + 'fe');
  }
  // -ing
  if (clean.endsWith('ing') && clean.length > 5) {
    const stem = clean.slice(0, -3);
    // doubled consonant: stemming -> stem, mapping -> map
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
    push(stem + 'e'); // attributing -> attribute, perceiving -> perceive
    push(stem); // confirming -> confirm
  }
  // -ed
  if (clean.endsWith('ed') && clean.length > 4) {
    const stem = clean.slice(0, -2);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
    push(stem + 'e'); // attributed -> attribute, operationalized -> operationalize
    push(stem); // confirmed -> confirm
  }
  // -es
  if (clean.endsWith('es') && clean.length > 4) {
    if (/(ches|shes|xes|zes|sses)$/.test(clean)) {
      push(clean.slice(0, -2));
    } else {
      push(clean.slice(0, -1)); // attributes -> attribute
      push(clean.slice(0, -2));
    }
  }
  // -s
  if (clean.endsWith('s') && !clean.endsWith('ss') && clean.length > 3) {
    push(clean.slice(0, -1));
  }
  // -er / -est
  if (clean.endsWith('ier') && clean.length > 4) {
    push(clean.slice(0, -3) + 'y');
  } else if (clean.endsWith('er') && clean.length > 4) {
    push(clean.slice(0, -2));
    push(clean.slice(0, -1));
  }
  if (clean.endsWith('iest') && clean.length > 5) {
    push(clean.slice(0, -4) + 'y');
  } else if (clean.endsWith('est') && clean.length > 5) {
    push(clean.slice(0, -3));
    push(clean.slice(0, -2));
  }
  // -ly adverbs -> adjective
  if (clean.endsWith('ily') && clean.length > 5) {
    push(clean.slice(0, -3) + 'y');
  } else if (clean.endsWith('ally') && clean.length > 6) {
    push(clean.slice(0, -2));
    push(clean.slice(0, -4) + 'ic');
  } else if (clean.endsWith('ly') && clean.length > 4) {
    push(clean.slice(0, -2));
  }

  return candidates;
}

/**
 * Returns the primary canonical lemma for a single English word.
 */
export function lemmatizeWord(raw: string, knownHeadwords?: Set<string>): string {
  const candidates = lemmatizeCandidates(raw);
  if (candidates.length === 0) return '';
  if (knownHeadwords) {
    for (const cand of candidates) {
      if (knownHeadwords.has(cand)) return cand;
    }
  }
  // If irregular matched, it is already at index 0
  const clean = normalizeWordToken(raw);
  if (IRREGULAR_MAP[clean]) return IRREGULAR_MAP[clean];
  if (KEEP_AS_IS.has(clean)) return clean;

  // Prefer de-inflected stem over raw inflected form when clearly inflected
  if (candidates.length > 1 && /(ied|ies|ing|ed)$/.test(clean)) {
    return candidates[1];
  }
  if (candidates.length > 1 && clean.endsWith('s') && !clean.endsWith('ss') && !clean.endsWith('us') && !clean.endsWith('is')) {
    return candidates[1];
  }
  return candidates[0];
}
