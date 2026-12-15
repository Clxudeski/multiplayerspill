'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Kategorier og ordlister for Siste svar vinner. Hver kategori ligger i src/games/pools/<id>.js.
 *
 * En kategori har:
 *   tiers:   { 10: [...], 50: [...], 75: [...] }  vanlig / midt på treet / ganske nisje
 *   jackpot: [...]  kjempe nisje. Én av disse trekkes i hemmelighet hver runde og gir 100 poeng;
 *                   de andre jackpot-kandidatene teller som 75 den runden.
 *   extra:   valgfri tekstfil i pools/ (ett svar per linje) med flere godkjente svar. De får samme
 *            nivå som serien/merket de hører til (f.eks. «FIFA 14» → samme som «FIFA»), ellers 75.
 *   strip:   valgfrie ord som kan utelates (f.eks. «FC» i klubbnavn).
 *
 * Skriv alternative stavemåter med | : 'Navn som vises|alias|alias'.
 * Står et svar flere steder, gjelder første forekomst (jackpot, så 10, 50, 75, så ekstra).
 * Svar som ikke står i noen liste, vurderes av spillerne og gir 10 poeng hvis de godkjennes.
 */
const ORDER = [
  'skomerker',
  'klesmerker',
  'pc-merker',
  'fotballklubber',
  'bilmerker',
  'land',
  'dyr',
  'mat',
  'artister',
  'videospill',
];
const CATEGORIES = ORDER.map((id) => require(`./pools/${id}`));

const TIER_POINTS = { normal: 10, mid: 50, niche: 75, jackpot: 100 };
const TIER_OF = { 10: 'normal', 50: 'mid', 75: 'niche' };
const UNKNOWN_POINTS = 10;

/** Nøkkel for oppslag: små bokstaver, uten aksenter, mellomrom og tegn. */
function lookupKey(text) {
  return String(text)
    .toLocaleLowerCase('nb')
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/ß/g, 'ss')
    .replace(/&/g, 'og')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function tokens(text) {
  return String(text)
    .toLocaleLowerCase('nb')
    .split(/[^\p{L}\p{N}]+/u)
    .map(lookupKey)
    .filter(Boolean);
}

function stripKey(text, words) {
  return tokens(text)
    .filter((t) => !words.includes(t))
    .join('');
}

function levenshtein(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function readExtra(file) {
  return fs
    .readFileSync(path.join(__dirname, 'pools', file), 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

/** Nivået til serien en tittel starter med (eller inneholder, for serienavn på flere ord). */
function franchiseTier(title, franchises) {
  const t = tokens(title);
  let best = null;
  for (const f of franchises) {
    const n = f.tokens.length;
    if (n > t.length) continue;
    let hit = f.tokens.every((tok, i) => t[i] === tok);
    if (!hit && n >= 2) {
      for (let s = 1; s + n <= t.length && !hit; s++) hit = f.tokens.every((tok, i) => t[s + i] === tok);
    }
    // Lengste treff vinner («Super Mario Party» foran «Super Mario»).
    if (hit && (!best || n > best.tokens.length)) best = f;
  }
  return best ? best.tier : null;
}

const indexCache = new Map();
function indexFor(category) {
  if (indexCache.has(category.id)) return indexCache.get(category.id);
  const keys = new Map(); // nøkkel → oppføring
  const entries = [];
  const franchises = [];
  const add = (raw, tier) => {
    const names = raw.split('|').map((n) => n.trim()).filter(Boolean);
    const id = lookupKey(names[0]);
    if (!id || keys.has(id)) return; // allerede med
    const entry = { id, display: names[0], tier };
    entries.push(entry);
    for (const name of names) {
      const k = lookupKey(name);
      if (k && !keys.has(k)) keys.set(k, entry);
      if (category.strip) {
        const s = stripKey(name, category.strip);
        if (s.length >= 3 && !keys.has(s)) keys.set(s, entry);
      }
      if (tier === 'normal' || tier === 'mid') {
        const tk = tokens(name);
        if (tk.length >= 2 || (tk[0] && tk[0].length >= 3)) franchises.push({ tokens: tk, tier });
      }
    }
  };
  for (const raw of category.jackpot) add(raw, 'jackpot');
  for (const points of [10, 50, 75]) for (const raw of category.tiers[points] || []) add(raw, TIER_OF[points]);
  if (category.extra) {
    for (const title of readExtra(category.extra)) add(title, franchiseTier(title, franchises) || 'niche');
  }
  const index = { keys, entries };
  indexCache.set(category.id, index);
  return index;
}

/** Finner hvilken oppføring et svar tilsvarer (tåler små skrivefeil), eller null. */
function matchAnswer(category, text) {
  const { keys } = indexFor(category);
  const k = lookupKey(text);
  if (!k) return null;
  if (keys.has(k)) return keys.get(k);
  if (category.strip) {
    const s = stripKey(text, category.strip);
    if (s.length >= 3 && keys.has(s)) return keys.get(s);
  }
  // Skrivefeil: 1 tegn feil fra 5 tegn, 2 tegn feil fra 10 tegn.
  if (k.length < 5) return null;
  const max = k.length >= 10 ? 2 : 1;
  let best = null;
  let bestDist = max + 1;
  for (const [key, entry] of keys) {
    if (key.length < 5) continue;
    const d = levenshtein(k, key, max);
    if (d < bestDist) {
      best = entry;
      bestDist = d;
      if (d === 1) break;
    }
  }
  return best;
}

// Bygg alle registre ved oppstart, så første runde ikke venter.
for (const c of CATEGORIES) indexFor(c);

module.exports = { CATEGORIES, TIER_POINTS, UNKNOWN_POINTS, matchAnswer, lookupKey, indexFor };
