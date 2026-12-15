'use strict';

const { BaseGame } = require('./base');
const { GameError, pick, randomBetween } = require('../util');

const TIMES = {
  ready: 3_000, // pause før poteten begynner å brenne
  fuseMin: 10_000, // den hemmelige nedtellingen (sendes aldri til klientene)
  fuseMax: 25_000,
  roundEnd: 5_000,
};
const SURVIVE_POINTS = 1; // til alle som fortsatt er med når noen elimineres
const WIN_BONUS = 3;

/**
 * Varm potet – raskt eliminasjonsspill for 2–15 spillere.
 * Én spiller holder poteten og sender den videre. Serveren velger en hemmelig nedtelling på 10–25 sekunder.
 * Den som holder poteten når den eksploderer, er ute. Sistemann vinner.
 */
class HotPotatoGame extends BaseGame {
  static id = 'varm-potet';
  static title = 'Varm potet';
  static emoji = '🥔';
  static minPlayers = 2;
  static maxPlayers = 15;
  static description =
    'Send poteten videre før den eksploderer! Ingen vet når det smeller. Den som holder den, er ute – sistemann vinner.';

  start(ids) {
    this.setParticipants(ids);
    this.alive = new Set(ids);
    this.eliminated = []; // i rekkefølgen de røk ut
    this.round = 0;
    this.holder = null;
    this.passes = [];
    this.explosion = null;
    this.winner = null;
    this.fuseTimer = null;
    this.nextRound();
  }

  /** Spillere som fortsatt er med og er tilkoblet. */
  activeAlive() {
    return [...this.alive].filter((id) => this.ctx.isConnected(id));
  }

  nextRound() {
    if (this.alive.size <= 1) return this.end();
    this.round += 1;
    const candidates = this.activeAlive();
    this.holder = pick(candidates.length ? candidates : [...this.alive]);
    this.passes = [];
    this.explosion = null;
    this.setPhase('klar', TIMES.ready, () => this.beginPlay());
  }

  beginPlay() {
    // Ingen endsAt i denne fasen: klientene skal ikke vite når poteten eksploderer.
    this.setPhase('spill');
    this.cancel(this.fuseTimer);
    this.fuseTimer = this.later(randomBetween(TIMES.fuseMin, TIMES.fuseMax), () => this.explode());
  }

  passTargets() {
    return this.activeAlive().filter((id) => id !== this.holder);
  }

  explode() {
    if (this.phase !== 'spill') return;
    this.cancel(this.fuseTimer);
    this.fuseTimer = null;
    const loser = this.holder;
    this.alive.delete(loser);
    this.eliminated.push(loser);
    for (const id of this.alive) this.scores[id] += SURVIVE_POINTS;
    this.explosion = { holderId: loser, passes: this.passes.length };
    this.holder = null;
    if (this.alive.size <= 1) return this.end();
    this.setPhase('rundeslutt', TIMES.roundEnd, () => this.nextRound());
  }

  end() {
    this.cancel(this.fuseTimer);
    this.fuseTimer = null;
    this.holder = null;
    this.winner = this.alive.size === 1 ? [...this.alive][0] : null;
    if (this.winner) this.scores[this.winner] += WIN_BONUS;
    this.finish();
  }

  handleAction(playerId, type, data) {
    if (this.finished) throw new GameError('Spillet er over.');
    if (type !== 'pass') throw new GameError('Ukjent handling.');
    if (this.phase !== 'spill') throw new GameError('Poteten er ikke i spill akkurat nå.');
    if (playerId !== this.holder) throw new GameError('Du har ikke poteten.');

    const target = data.targetId;
    if (target === playerId) throw new GameError('Du kan ikke sende poteten til deg selv.');
    const targets = this.passTargets();
    if (typeof target !== 'string' || !targets.includes(target)) {
      throw new GameError('Du kan bare sende poteten til en annen spiller som fortsatt er med.');
    }
    this.passes.push({ from: playerId, to: target });
    this.holder = target;
  }

  onPlayerLeft(id) {
    if (!this.isParticipant(id) || this.finished || !this.alive.has(id)) return;
    this.alive.delete(id);
    this.eliminated.push(id);
    if (this.alive.size <= 1) return this.end();
    if (this.holder === id) {
      const candidates = this.activeAlive();
      this.holder = pick(candidates.length ? candidates : [...this.alive]);
    }
  }

  viewFor(viewerId) {
    const isHolder = this.phase === 'spill' && viewerId === this.holder;
    return {
      mode: HotPotatoGame.id,
      phase: this.phase,
      endsAt: this.endsAt, // null mens poteten brenner
      round: this.round,
      holderId: this.holder,
      aliveCount: this.alive.size,
      passes: this.passes.slice(-10).map((p) => ({ fromName: this.name(p.from), toName: this.name(p.to) })),
      passCount: this.passes.length,
      explosion: this.explosion ? { ...this.explosion, holderName: this.name(this.explosion.holderId) } : null,
      winnerId: this.winner,
      winnerName: this.winner ? this.name(this.winner) : null,
      players: this.participants.map((id) => ({
        id,
        name: this.name(id),
        present: this.ctx.hasPlayer(id),
        alive: this.alive.has(id),
        place: this.alive.has(id) ? null : this.participants.length - this.eliminated.indexOf(id),
        score: this.scores[id] || 0,
      })),
      you: {
        participant: this.isParticipant(viewerId),
        alive: this.alive.has(viewerId),
        isHolder,
        targets: isHolder ? this.passTargets() : [],
      },
      rules: { survivePoints: SURVIVE_POINTS, winBonus: WIN_BONUS },
      scores: this.scoreList(),
      leaders: this.finished && this.winner ? [this.winner] : [],
    };
  }
}

module.exports = { HotPotatoGame };
