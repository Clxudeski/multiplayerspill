'use strict';

const { BaseGame } = require('./base');
const { CATEGORIES, TIER_POINTS, UNKNOWN_POINTS, matchAnswer, indexFor } = require('./wordpools');
const { GameError, ANSWER_MAX, pick, shuffle } = require('../util');

const ROUNDS = 5;
const TIMES = {
  rules: 15_000, // reglene vises før første runde
  ready: 3_000,
  answer: 20_000,
  review: 25_000, // bare hvis noen svar ikke står i ordlisten
  result: 10_000,
};
const LAST_BONUS = 20;

const TIER_LABELS = {
  normal: 'Vanlig',
  mid: 'Midt på treet',
  niche: 'Ganske nisje',
  jackpot: 'Jackpot',
  unknown: 'Ikke i ordlisten',
};

/** Svar er like hvis de er identiske etter at mellomrom er fjernet og store/små bokstaver ignoreres. */
function answerKey(text) {
  return text.replace(/\s+/g, '').toLocaleLowerCase('nb');
}

/**
 * Siste svar vinner – poengspill med kategorier og nisjepoeng.
 * Faser: regler (15 s) → [klar → svar (20 s) → vurdering? → resultat] × 5 → slutt.
 */
class LastAnswerGame extends BaseGame {
  static id = 'siste-svar';
  static title = 'Siste svar vinner';
  static emoji = '🏁';
  static minPlayers = 2;
  static maxPlayers = 15;
  static description =
    'Ett svar per runde i kategorien. Jo mer nisje, jo flere poeng (10–100). Siste unike svar gir 20 ekstra!';

  start(ids) {
    this.setParticipants(ids);
    this.round = 0;
    this.history = [];
    this.answerSeq = 0;
    this.answers = [];
    // Fem ulike tilfeldige kategorier.
    this.categoryOrder = shuffle([...CATEGORIES]).slice(0, ROUNDS);
    this.setPhase('regler', TIMES.rules, () => this.nextRound());
  }

  nextRound() {
    if (this.round >= ROUNDS || this.present().length < 1) return this.finish();
    this.category = this.categoryOrder[this.round];
    this.round += 1;
    // Én hemmelig jackpot (100 poeng) per runde. De andre jackpot-kandidatene teller som 75.
    const candidates = indexFor(this.category).entries.filter((e) => e.tier === 'jackpot');
    this.jackpot = pick(candidates);
    this.answers = [];
    this.byKey = new Map();
    this.byEntry = new Map();
    this.reviewDone = new Set();
    this.bonusAnswerId = null;
    this.setPhase('klar', TIMES.ready, () => this.setPhase('svar', TIMES.answer, () => this.endAnswering()));
  }

  pointsFor(answer) {
    if (!answer.match) return UNKNOWN_POINTS;
    if (answer.match.tier === 'jackpot') return answer.match === this.jackpot ? TIER_POINTS.jackpot : TIER_POINTS.niche;
    return TIER_POINTS[answer.match.tier];
  }

  tierFor(answer) {
    if (!answer.match) return 'unknown';
    if (answer.match.tier === 'jackpot') return answer.match === this.jackpot ? 'jackpot' : 'niche';
    return answer.match.tier;
  }

  /** Når svartiden er over: vurdering hvis noen svar ikke står i ordlisten, ellers rett til resultat. */
  endAnswering() {
    if (this.answers.some((a) => !a.match)) this.setPhase('vurdering', TIMES.review, () => this.resolveRound());
    else this.resolveRound();
  }

  rejectionNeed(answer) {
    const voters = this.present().filter((id) => id !== answer.playerId).length;
    return Math.max(1, Math.floor(voters / 2) + 1);
  }

  resolveRound() {
    let last = null;
    for (const a of this.answers) {
      a.rejected = !a.match && a.rejectedBy.size >= this.rejectionNeed(a);
      a.tier = a.rejected ? 'rejected' : this.tierFor(a);
      a.points = a.rejected ? 0 : this.pointsFor(a);
      a.bonus = false;
      if (!a.rejected) last = a; // siste godkjente svar i innsendingsrekkefølge
    }
    if (last) {
      last.bonus = true;
      last.points += LAST_BONUS;
      this.bonusAnswerId = last.id;
    }
    for (const a of this.answers) this.scores[a.playerId] += a.points;
    this.history.push({
      round: this.round,
      category: this.category.name,
      jackpot: this.jackpot.display,
      jackpotFoundBy: this.answers.filter((a) => a.tier === 'jackpot').map((a) => this.name(a.playerId)),
      bonusPlayerId: last ? last.playerId : null,
      answers: this.answers.length,
    });
    this.setPhase('resultat', TIMES.result, () => this.nextRound());
  }

  handleAction(playerId, type, data) {
    if (this.finished) throw new GameError('Spillet er over.');
    if (!this.isParticipant(playerId)) throw new GameError('Du er tilskuer i dette spillet.');

    switch (type) {
      case 'answer': {
        if (this.phase !== 'svar') throw new GameError('Det er ikke tid for å svare nå.');
        if (this.answers.some((a) => a.playerId === playerId)) throw new GameError('Du har allerede sendt inn svaret ditt.');
        if (typeof data.text !== 'string') throw new GameError('Ugyldig svar.');
        const text = data.text.normalize('NFC').replace(/\s+/g, ' ').trim();
        if (!text) throw new GameError('Svaret kan ikke være tomt.');
        if (text.length > ANSWER_MAX) throw new GameError(`Svaret kan være maks ${ANSWER_MAX} tegn.`);
        const key = answerKey(text);
        if (this.byKey.has(key)) throw new GameError('Noen har allerede sendt inn det svaret. Prøv noe annet!');
        const match = matchAnswer(this.category, text);
        if (match && this.byEntry.has(match.id)) {
          throw new GameError(`«${match.display}» er allerede tatt. Prøv noe annet!`);
        }
        const answer = { id: ++this.answerSeq, playerId, text, match, rejectedBy: new Set() };
        this.answers.push(answer);
        this.byKey.set(key, answer);
        if (match) this.byEntry.set(match.id, answer);
        // Alle har svart: ingen kan bli sist lenger.
        if (this.present().every((id) => this.answers.some((a) => a.playerId === id))) this.endAnswering();
        return;
      }

      case 'reject': {
        if (this.phase !== 'vurdering') throw new GameError('Svarene kan bare vurderes etter runden.');
        const answer = this.answers.find((a) => a.id === data.answerId);
        if (!answer) throw new GameError('Fant ikke svaret.');
        if (answer.match) throw new GameError('Dette svaret står i ordlisten og er allerede godkjent.');
        if (answer.playerId === playerId) throw new GameError('Du kan ikke vurdere ditt eget svar.');
        if (answer.rejectedBy.has(playerId)) answer.rejectedBy.delete(playerId);
        else answer.rejectedBy.add(playerId);
        return;
      }

      case 'reviewDone': {
        if (this.phase !== 'vurdering') throw new GameError('Vurderingen er ikke i gang.');
        this.reviewDone.add(playerId);
        if (this.present().every((id) => this.reviewDone.has(id))) this.resolveRound();
        return;
      }

      default:
        throw new GameError('Ukjent handling.');
    }
  }

  onPlayerLeft(id) {
    if (!this.isParticipant(id) || this.finished) return;
    if (this.present().length < 1) return this.finish();
    for (const a of this.answers) a.rejectedBy.delete(id);
    if (this.phase === 'svar' && this.present().every((p) => this.answers.some((a) => a.playerId === p))) {
      this.endAnswering();
    } else if (this.phase === 'vurdering' && this.present().every((p) => this.reviewDone.has(p))) {
      this.resolveRound();
    }
  }

  publicAnswer(a, viewerId, reveal) {
    return {
      id: a.id,
      playerId: a.playerId,
      name: this.name(a.playerId),
      text: a.text,
      order: this.answers.indexOf(a) + 1,
      known: !!a.match,
      matched: a.match ? a.match.display : null,
      rejections: a.rejectedBy.size,
      need: this.rejectionNeed(a),
      youRejected: a.rejectedBy.has(viewerId),
      // Nivå og poeng avsløres først i resultatet.
      tier: reveal ? a.tier : null,
      points: reveal ? a.points : null,
      bonus: reveal ? a.bonus : false,
    };
  }

  viewFor(viewerId) {
    const participant = this.isParticipant(viewerId);
    const mine = this.answers.find((a) => a.playerId === viewerId);
    const reveal = this.phase === 'resultat';
    const showAnswers = this.phase === 'vurdering' || reveal;
    return {
      mode: LastAnswerGame.id,
      phase: this.phase,
      endsAt: this.endsAt,
      round: this.round,
      rounds: ROUNDS,
      category: this.category ? this.category.name : null,
      categoryEmoji: this.category ? this.category.emoji : null,
      answeredIds: this.answers.map((a) => a.playerId),
      answerCount: this.answers.length,
      playerCount: this.present().length,
      answers: showAnswers ? this.answers.map((a) => this.publicAnswer(a, viewerId, reveal)) : [],
      reviewDoneIds: [...(this.reviewDone || [])],
      jackpot: reveal ? this.jackpot.display : null,
      history: this.finished ? this.history : [],
      players: this.participants.map((id) => ({
        id,
        name: this.name(id),
        present: this.ctx.hasPlayer(id),
        score: this.scores[id] || 0,
      })),
      you: {
        participant,
        answer: mine ? mine.text : null,
        reviewDone: !!(this.reviewDone && this.reviewDone.has(viewerId)),
      },
      rules: {
        rounds: ROUNDS,
        answerSeconds: TIMES.answer / 1000,
        rulesSeconds: TIMES.rules / 1000,
        lastBonus: LAST_BONUS,
        unknownPoints: UNKNOWN_POINTS,
        tiers: TIER_POINTS,
        tierLabels: TIER_LABELS,
        categories: CATEGORIES.map((c) => `${c.emoji} ${c.name}`),
      },
      scores: this.scoreList(),
      leaders: this.finished ? this.leaders() : [],
    };
  }
}

module.exports = { LastAnswerGame, answerKey };
