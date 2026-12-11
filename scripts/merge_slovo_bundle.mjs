import fs from 'node:fs';
import path from 'node:path';

const DOMAINS = ['psychology', 'cet6', 'economics', 'philosophy', 'physics'];
const PACKS_DIR = path.resolve('public/data/packs');
const VOCAB_DIR = path.resolve('public/data/vocab');

function normalizePos(pos = 'noun') {
  const p = String(pos).toLowerCase().trim();
  if (p.startsWith('v')) return 'v.';
  if (p.startsWith('adj')) return 'adj.';
  if (p.startsWith('adv')) return 'adv.';
  if (p.startsWith('n')) return 'n.';
  return p || 'n.';
}

function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function buildFallbackExample(card) {
  const hw = card.headword;
  const hwLower = hw.toLowerCase();
  const candidates = [
    card.registerVariants?.C1,
    card.registerVariants?.B2,
    card.registerVariants?.C2,
  ].filter(Boolean);

  for (const cand of candidates) {
    if (cand.toLowerCase().includes(hwLower)) {
      const cleaned = cand.trim().replace(/[.!?]+$/, '');
      const hasSubject = /^(the |a |an |this |these |in |when |while |scholars |researchers |clinicians |economists |physicists |philosophers |policymakers |students )/i.test(cleaned);
      const en = hasSubject
        ? `${capitalize(cleaned)}.`
        : `Empirical researchers frequently ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}.`;
      return {
        en,
        zh: `${hw}（${card.meaningZh}）的学术语境示例。`,
        ru: `Академический контекст употребления «${hw}» (${card.meaningRu}).`,
        contextTag: `${card.domain.toUpperCase()} · ${card.level}`,
      };
    }
  }

  const pos = normalizePos(card.pos);
  let en = '';
  if (pos === 'v.') {
    en = `In longitudinal studies, researchers routinely ${hw} key variables to strengthen validity.`;
  } else if (pos === 'adj.') {
    en = `Recent peer-reviewed findings emphasize the ${hw} dimension of contemporary academic inquiry.`;
  } else if (pos === 'adv.') {
    en = `Participants responded ${hw} during controlled laboratory trials under strict timing.`;
  } else {
    en = `Contemporary scholarship examines ${hw} as a central construct across empirical investigations.`;
  }

  return {
    en,
    zh: `核心语境：${card.meaningZh}`,
    ru: `Контекст: ${card.meaningRu}`,
    contextTag: `${card.domain.toUpperCase()} · ${card.level}`,
  };
}

function normalizeCard(raw, sourceTag) {
  const domain = DOMAINS.includes(raw.domain) ? raw.domain : 'cet6';
  const pos = normalizePos(raw.pos || 'noun');
  const slug = raw.headword
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const collocations = Array.isArray(raw.collocations)
    ? raw.collocations
        .map((c) => {
          if (typeof c === 'string') return { phrase: c, zh: '', ru: '' };
          return {
            phrase: c.phrase || '',
            zh: c.zh || '',
            ru: c.ru || '',
          };
        })
        .filter((c) => c.phrase)
    : [];

  const l1Trap = Array.isArray(raw.l1Trap)
    ? raw.l1Trap
        .map((t) => {
          const lang = t.language || t.type;
          if (lang !== 'chinglish' && lang !== 'ruslish') return null;
          const wrongForm = t.wrongForm || t.wrong || '';
          const correctForm = t.correctForm || t.right || '';
          const explanation = t.explanation || t.note || '';
          return {
            language: lang,
            wrongForm,
            correctForm,
            explanationZh: t.explanationZh || explanation,
            explanationRu: t.explanationRu || explanation,
          };
        })
        .filter(Boolean)
    : [];

  const examples =
    Array.isArray(raw.examples) && raw.examples.length > 0
      ? raw.examples
      : [buildFallbackExample({ ...raw, domain, pos })];

  const isVerb = pos === 'v.';
  const zeroPrepFlag = Boolean(raw.zeroPrepFlag) && isVerb;

  return {
    id: raw.id && raw.id.includes('::') ? raw.id : `${domain}::${slug}`,
    headword: raw.headword.trim(),
    ipa: raw.ipa || `/${slug}/`,
    pos,
    level: ['B1', 'B2', 'C1', 'C2'].includes(raw.level) ? raw.level : 'B2',
    domain,
    subdomain: raw.subdomain || sourceTag,
    meaningZh: raw.meaningZh || '',
    meaningRu: raw.meaningRu || '',
    registerVariants: {
      B1: raw.registerVariants?.B1 || raw.headword,
      B2: raw.registerVariants?.B2 || raw.headword,
      C1: raw.registerVariants?.C1 || raw.headword,
      C2: raw.registerVariants?.C2 || raw.headword,
    },
    examples,
    collocations,
    l1Trap,
    zeroPrepFlag,
    fixedPrepRule: raw.fixedPrepRule,
    audioPath: raw.audioPath || `/audio/${domain}__${slug}.mp3`,
  };
}

// 1. Load existing rich flagship cards first
const byDomain = {};
const seenByDomain = {};
for (const d of DOMAINS) {
  const existing = JSON.parse(fs.readFileSync(path.join(PACKS_DIR, `${d}.json`), 'utf8'));
  byDomain[d] = [];
  seenByDomain[d] = new Set();
  for (const card of existing) {
    const key = card.headword.trim().toLowerCase();
    if (!seenByDomain[d].has(key)) {
      seenByDomain[d].add(key);
      byDomain[d].push(card);
    }
  }
}

function addCards(cards, sourceTag) {
  let added = 0;
  for (const raw of cards) {
    if (!raw || !raw.headword) continue;
    const norm = normalizeCard(raw, sourceTag);
    const key = norm.headword.toLowerCase();
    if (!seenByDomain[norm.domain].has(key)) {
      seenByDomain[norm.domain].add(key);
      byDomain[norm.domain].push(norm);
      added++;
    }
  }
  return added;
}

// 2. Merge 100 newly generated Psychology Batch 1 JSONL cards first (flagship priority)
const jsonlRaw = fs.readFileSync(path.resolve('public/data/psychology_batch1_100.jsonl'), 'utf8').trim();
const psychBatch1 = jsonlRaw.split(/\r?\n/).map((line) => JSON.parse(line));
const addedBatch1 = addCards(psychBatch1, 'Psychology Major · Batch 1');

// 3. Merge 287 verified starter cards from attached 01_VOCAB_ALL_288
const bundle01 = JSON.parse(
  fs.readFileSync(path.resolve('public/assets/aistudio/01_VOCAB_ALL_288_87a9e2cd.json'), 'utf8')
);
const addedBundle01 = addCards(bundle01.cards || [], 'Academic Core Bank');

// 4. Merge 16 studio atomic cards from attached 03_CET6_MOCK_PAPERS_AND_STUDIOS
const bundle03 = JSON.parse(
  fs.readFileSync(path.resolve('public/assets/aistudio/03_CET6_MOCK_PAPERS_AND_STUDIOS_3d97013c.json'), 'utf8')
);
const addedBundle03 = addCards(bundle03.studios?.atomicCards || [], 'CET-6 Studio Trap Bank');

// 5. Ensure unique IDs within each domain and across the entire bank
const globalIds = new Set();
const byLevel = { B1: [], B2: [], C1: [], C2: [] };
let grandTotal = 0;

for (const d of DOMAINS) {
  const fixed = byDomain[d].map((card) => {
    let id = card.id;
    let suffix = 2;
    while (globalIds.has(id)) {
      id = `${card.domain}::${card.headword.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${suffix++}`;
    }
    globalIds.add(id);
    const updated = { ...card, id };
    byLevel[updated.level].push(updated);
    grandTotal++;
    return updated;
  });
  fs.writeFileSync(path.join(PACKS_DIR, `${d}.json`), JSON.stringify(fixed, null, 2));
  console.log(`Pack ${d}: ${fixed.length} unique cards`);
}

fs.mkdirSync(VOCAB_DIR, { recursive: true });
for (const lvl of ['B1', 'B2', 'C1', 'C2']) {
  fs.writeFileSync(path.join(VOCAB_DIR, `${lvl.toLowerCase()}.json`), JSON.stringify(byLevel[lvl], null, 2));
  console.log(`Vocab ${lvl}: ${byLevel[lvl].length} cards`);
}

console.log(
  `Merge complete! Added Batch1=${addedBatch1}, Bundle01=${addedBundle01}, Bundle03=${addedBundle03}. Grand Total=${grandTotal} unique cards.`
);
