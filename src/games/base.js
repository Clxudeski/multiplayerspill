'use strict';

const { scaled } = require('../util');

/**
 * Felles grunnlag for spillmodusene. Serveren eier all tilstand og alle tidtakere.
 *
 * ctx (fra RoomManager):
 *   nameOf(id), hasPlayer(id), isConnected(id), isHost(id),
 *   update()           – sender ny tilstand til alle i rommet
 *   onFinished(scores) – legger poengene til i rommets totalsum
 */
class BaseGame {
  constructor(ctx) {
    this.ctx = ctx;
    this.timers = new Set();
    this.phaseTimer = null;
    this.phase = 'start';
    this.endsAt = null;
    this.finished = false;
    this.destroyed = false;
    this.participants = [];
    this.names = {};
    this.scores = {};
  }

  /** Lagrer deltakerne ved oppstart, slik at navn huskes selv om noen forlater rommet. */
  setParticipants(ids) {
    this.participants = [...ids];
    this.names = Object.fromEntries(ids.map((id) => [id, this.ctx.nameOf(id)]));
    this.scores = Object.fromEntries(ids.map((id) => [id, 0]));
  }

  isParticipant(id) {
    return this.participants.includes(id);
  }

  name(id) {
    return this.ctx.nameOf(id) || this.names[id] || 'Ukjent';
  }

  /** Deltakere som fortsatt er i rommet. */
  present() {
    return this.participants.filter((id) => this.ctx.hasPlayer(id));
  }

  /** Deltakere som er i rommet og tilkoblet akkurat nå. */
  connected() {
    return this.participants.filter((id) => this.ctx.hasPlayer(id) && this.ctx.isConnected(id));
  }

  later(ms, fn) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (this.destroyed) return;
      try {
        fn();
      } catch (err) {
        console.error('[spill] feil i tidtaker:', err);
      }
      if (!this.destroyed) this.ctx.update();
    }, scaled(ms));
    this.timers.add(timer);
    return timer;
  }

  cancel(timer) {
    if (!timer) return;
    clearTimeout(timer);
    this.timers.delete(timer);
  }

  /** Bytter fase. Hvis ms er satt, kjøres onTimeout når tiden er ute. */
  setPhase(phase, ms, onTimeout) {
    this.cancel(this.phaseTimer);
    this.phaseTimer = null;
    this.phase = phase;
    this.endsAt = ms ? Date.now() + scaled(ms) : null;
    if (ms && onTimeout) this.phaseTimer = this.later(ms, onTimeout);
  }

  clearTimers() {
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
    this.phaseTimer = null;
  }

  finish() {
    if (this.finished) return;
    this.clearTimers();
    this.phase = 'slutt';
    this.endsAt = null;
    this.finished = true;
    this.ctx.onFinished({ ...this.scores });
  }

  destroy() {
    this.destroyed = true;
    this.clearTimers();
  }

  scoreList() {
    return this.participants
      .map((id) => ({ id, name: this.name(id), score: this.scores[id] || 0, present: this.ctx.hasPlayer(id) }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'nb'));
  }

  /** Spillere med høyest poengsum (kan være flere ved likt). */
  leaders() {
    const list = this.scoreList();
    if (!list.length) return [];
    const top = list[0].score;
    return list.filter((p) => p.score === top).map((p) => p.id);
  }

  // Implementeres av hver spillmodus:
  start() {}
  handleAction() {}
  onPlayerLeft() {}
  viewFor() { return {}; }
}

module.exports = { BaseGame };
