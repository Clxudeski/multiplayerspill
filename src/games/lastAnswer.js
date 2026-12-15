'use strict';

const { BaseGame } = require('./base');
const { pickCategory } = require('./categories');
const { GameError, ANSWER_MAX } = require('../util');

const ROUNDS = 5;
const TIMES = {
  ready: 3_000,
  answer: 20_000, // tid til å sende inn ett svar
  review: 25_000, // deltakerne vurderer om svarene passer
  result: 8_000,
};
const ANSWER_POINTS = 2;
const LAST_BONUS = 2;

/** Svar er like hvis de er identiske etter at mellomrom er fjernet og store/små bokstaver ignoreres. */
function answerKey(text) {
  return text.replace(/\s+/g, '').toLocaleLowerCase('nb');
}

/**
 * Siste svar vinner – poengspill med kategorier.
 * Faser per runde: klar → svar (20 s) → vurdering → resultat. Fem runder, så samlet poengtavle.
 */
class LastAnswerGame extends BaseGame {
  static id = 'siste-svar';
  static title = 'Siste svar vinner';
  static emoji = '🏁';
  static minPlayers = 2;
  static maxPlayers = 15;
  static description =
    'Send inn ett unikt svar i kategorien på 20 sekunder. Unike svar gir 2 poeng – det siste unike svaret gir 2 ekstra!';

  start(ids) {
    this.setParticipants(ids);
    this.round = 0;
    this.usedCategories = new Set();
    this.history = [];
    this.answerSeq = 0;
    this.nextRound();
  }

  nextRound() {
    if (this.round >= ROUNDS || this.present().length < 1) return this.finish();
    this.round += 1;
    this.category = pickCategory(this.usedCategories);
    this.answers = []; // i innsendingsrekkefølge
    this.byKey = new Map();
    this.reviewDone = new Set();
    this.bonusAnswerId = null;
    this.setPhase('klar', TIMES.ready, () => this.setPhase('svar', TIMES.answer, () => this.startReview()));
  }

  /** Deltakere som er i rommet og kan sende inn svar. */
  answerers() {
    return this.present();
  }

  startReview() {
    if (!this.answers.length) return this.resolveRound();
    this.setPhase('vurdering', TIMES.review, () => this.resolveRound());
  }

  rejectionNeed(answer) {
    const voters = this.present().filter((id) => id !== answer.playerId).length;
    return Math.floor(voters / 2) + 1;
  }

  isRejected(answer) {
    return answer.rejectedBy.size >= this.rejectionNeed(answer);
  }

  resolveRound() {
    let bonus = null;
    for (const a of this.answers) {
      a.status = this.isRejected(a) ? 'underkjent' : 'godkjent';
      a.points = 0;
      if (a.status === 'godkjent') {
        a.points = ANSWER_POINTS;
        bonus = a; // siste godkjente svar i innsendingsrekkefølge
      }
    }
    if (bonus) {
      bonus.points += LAST_BONUS;
      bonus.bonus = true;
      this.bonusAnswerId = bonus.id;
    }
    for (const a of this.answers) this.scores[a.playerId] += a.points;
    this.history.push({
      round: this.round,
      category: this.category,
      bonusPlayerId: bonus ? bonus.playerId : null,
      answers: this.answers.map((a) => this.publicAnswer(a)),
    });
    this.setPhase('resultat', TIMES.result, () => this.nextRound());
  }

  publicAnswer(a, viewerId) {
    return {
      id: a.id,
      playerId: a.playerId,
      name: this.name(a.playerId),
      text: a.text,
      order: this.answers.indexOf(a) + 1,
      rejections: a.rejectedBy.size,
      need: this.rejectionNeed(a),
      youRejected: viewerId ? a.rejectedBy.has(viewerId) : false,
      status: a.status || null,
      points: a.points ?? null,
      bonus: !!a.bonus,
    };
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
        const answer = { id: ++this.answerSeq, playerId, text, key, rejectedBy: new Set(), at: Date.now() };
        this.answers.push(answer);
        this.byKey.set(key, answer);
        // Alle har svart: ingen kan bli sist lenger, så vi går rett til vurdering.
        if (this.answerers().every((id) => this.answers.some((a) => a.playerId === id))) this.startReview();
        return;
      }

      case 'reject': {
        if (this.phase !== 'vurdering') throw new GameError('Svarene kan bare vurderes etter runden.');
        const answer = this.answers.find((a) => a.id === data.answerId);
        if (!answer) throw new GameError('Fant ikke svaret.');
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
    for (const a of this.answers || []) a.rejectedBy.delete(id);
    if (this.phase === 'svar' && this.answerers().every((p) => this.answers.some((a) => a.playerId === p))) {
      this.startReview();
    } else if (this.phase === 'vurdering' && this.present().every((p) => this.reviewDone.has(p))) {
      this.resolveRound();
    }
  }

  viewFor(viewerId) {
    const participant = this.isParticipant(viewerId);
    const mine = (this.answers || []).find((a) => a.playerId === viewerId);
    // Svarene vises først når innsendingen er over.
    const showAnswers = this.phase === 'vurdering' || this.phase === 'resultat';
    return {
      mode: LastAnswerGame.id,
      phase: this.phase,
      endsAt: this.endsAt,
      round: this.round,
      rounds: ROUNDS,
      category: this.category,
      answeredIds: (this.answers || []).map((a) => a.playerId),
      answerCount: (this.answers || []).length,
      playerCount: this.present().length,
      answers: showAnswers ? this.answers.map((a) => this.publicAnswer(a, viewerId)) : [],
      reviewDoneIds: [...(this.reviewDone || [])],
      bonusAnswerId: this.phase === 'resultat' ? this.bonusAnswerId : null,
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
      rules: { answerPoints: ANSWER_POINTS, lastBonus: LAST_BONUS, answerSeconds: TIMES.answer / 1000 },
      scores: this.scoreList(),
      leaders: this.finished ? this.leaders() : [],
    };
  }
}

module.exports = { LastAnswerGame, answerKey };
