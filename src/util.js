'use strict';

const crypto = require('crypto');

/** Feil som skyldes ugyldig handling fra spilleren. Meldingen vises til brukeren. */
class GameError extends Error {}

// Uten I og O for å unngå forveksling med 1 og 0.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const CODE_LENGTH = 4;
const CODE_RE = new RegExp(`^[${CODE_ALPHABET}]{${CODE_LENGTH}}$`);

function generateCode(isTaken) {
  for (let attempt = 0; attempt < 5000; attempt++) {
    let code = '';
    for (let i = 0; i < CODE_LENGTH; i++) {
      code += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
    }
    if (!isTaken(code)) return code;
  }
  throw new GameError('Fant ingen ledig romkode. Prøv igjen.');
}

function normalizeCode(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : '';
}

function isValidCode(code) {
  return CODE_RE.test(code);
}

const NAME_MIN = 2;
const NAME_MAX = 16;
const NAME_RE = /^[\p{L}\p{N}][\p{L}\p{N} ._'-]*$/u;

/** Returnerer et rensket navn, eller null hvis navnet er ugyldig. */
function cleanName(value) {
  if (typeof value !== 'string') return null;
  const name = value.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (name.length < NAME_MIN || name.length > NAME_MAX) return null;
  if (!NAME_RE.test(name)) return null;
  return name;
}

const ANSWER_MAX = 30;

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function randomBetween(min, max) {
  return crypto.randomInt(min, max + 1);
}

function pick(list) {
  return list[crypto.randomInt(list.length)];
}

function newId() {
  return crypto.randomBytes(6).toString('hex');
}

function newToken() {
  return crypto.randomBytes(18).toString('base64url');
}

/** Gjør det mulig å kjøre spillene raskere under testing (KS_TIME_SCALE=0.05). */
const TIME_SCALE = (() => {
  const v = Number(process.env.KS_TIME_SCALE);
  return Number.isFinite(v) && v > 0 ? v : 1;
})();

function scaled(ms) {
  return Math.max(50, Math.round(ms * TIME_SCALE));
}

module.exports = {
  GameError,
  CODE_LENGTH,
  NAME_MIN,
  NAME_MAX,
  ANSWER_MAX,
  generateCode,
  normalizeCode,
  isValidCode,
  cleanName,
  shuffle,
  randomBetween,
  pick,
  newId,
  newToken,
  scaled,
};
