'use strict';

const { BaseGame } = require('./base');
const { GameError, shuffle } = require('../util');

const TIMES = {
  roles: 10_000,
  night: 45_000,
  discussion: 90_000,
  voting: 45_000,
  result: 8_000,
};

const WIN_POINTS = 3;
const SURVIVOR_BONUS = 1;

function mafiaCountFor(players) {
  if (players <= 6) return 1;
  if (players <= 11) return 2;
  return 3;
}

/**
 * Klassens mafia – sosialt deduksjonsspill for 5–15 spillere.
 * Faser: roller → natt → diskusjon → avstemning → resultat → natt … → slutt
 */
class MafiaGame extends BaseGame {
  static id = 'mafia';
  static title = 'Klassens mafia';
  static emoji = '🕵️';
  static minPlayers = 5;
  static maxPlayers = 15;
  static description =
    'Noen i klassen er mafia. Om natten slår de til i hemmelighet, om dagen stemmer alle over hvem som skal ut.';

  start(ids) {
    this.setParticipants(ids);
    const shuffled = shuffle([...ids]);
    const mafiaCount = mafiaCountFor(ids.length);
    this.roles = new Map(shuffled.map((id, i) => [id, i < mafiaCount ? 'mafia' : 'innbygger']));
    this.mafiaTotal = mafiaCount;
    this.alive = new Set(ids);
    this.left = new Set();
    this.votes = new Map();
    this.day = 0;
    this.lastNight = null;
    this.lastDay = null;
    this.winner = null;
    this.log = [];
    this.addLog(`Spillet starter med ${ids.length} spillere og ${mafiaCount} mafia.`);
    this.setPhase('roller', TIMES.roles, () => this.startNight());
  }

  isMafia(id) {
    return this.roles.get(id) === 'mafia';
  }

  aliveMafia() {
    return [...this.alive].filter((id) => this.isMafia(id));
  }

  aliveCitizens() {
    return [...this.alive].filter((id) => !this.isMafia(id));
  }

  addLog(text) {
    this.log.push({ at: Date.now(), text });
    if (this.log.length > 40) this.log.shift();
  }

  startNight() {
    this.day += 1;
    this.votes = new Map();
    this.addLog(`Natt ${this.day}: mafiaen velger et offer.`);
    this.setPhase('natt', TIMES.night, () => this.resolveNight());
  }

  resolveNight() {
    const { winner } = this.tally(this.votes);
    this.lastNight = { day: this.day, victimId: winner };
    if (winner) {
      this.alive.delete(winner);
      this.addLog(`${this.name(winner)} ble eliminert i natt.`);
    } else {
      this.addLog('Ingen ble eliminert i natt.');
    }
    this.votes = new Map();
    if (this.checkWin()) return;
    this.setPhase('diskusjon', TIMES.discussion, () => this.startVoting());
  }

  startVoting() {
    this.votes = new Map();
    this.setPhase('avstemning', TIMES.voting, () => this.resolveDay());
  }

  resolveDay() {
    const { winner, counts, tie } = this.tally(this.votes);
    this.lastDay = {
      day: this.day,
      eliminatedId: winner,
      tie,
      skipped: !winner && !tie && (counts.skip || 0) > 0,
      noVotes: this.votes.size === 0,
      counts,
      votes: Object.fromEntries(this.votes),
    };
    if (winner) {
      this.alive.delete(winner);
      this.addLog(`Dag ${this.day}: ${this.name(winner)} ble stemt ut.`);
    } else if (tie) {
      this.addLog(`Dag ${this.day}: stemmelikhet – ingen ble eliminert.`);
    } else {
      this.addLog(`Dag ${this.day}: ingen ble eliminert.`);
    }
    this.votes = new Map();
    if (this.checkWin()) return;
    this.setPhase('resultat', TIMES.result, () => this.startNight());
  }

  /** Teller stemmer. Bare én klar vinner gir eliminering; «skip» eller likhet gir ingen. */
  tally(votes) {
    const counts = {};
    for (const target of votes.values()) counts[target] = (counts[target] || 0) + 1;
    let max = 0;
    let top = [];
    for (const [target, count] of Object.entries(counts)) {
      if (count > max) {
        max = count;
        top = [target];
      } else if (count === max) {
        top.push(target);
      }
    }
    const tie = top.length > 1;
    const winner = !tie && top.length === 1 && top[0] !== 'skip' && this.alive.has(top[0]) ? top[0] : null;
    return { winner, counts, tie };
  }

  checkWin() {
    if (this.finished) return true;
    const mafia = this.aliveMafia().length;
    const citizens = this.aliveCitizens().length;
    if (mafia === 0) {
      this.end('innbyggere');
      return true;
    }
    if (mafia >= citizens) {
      this.end('mafia');
      return true;
    }
    return false;
  }

  end(team) {
    this.winner = team;
    for (const id of this.participants) {
      const won = (team === 'mafia') === this.isMafia(id);
      if (!won) continue;
      this.scores[id] += WIN_POINTS;
      if (this.alive.has(id)) this.scores[id] += SURVIVOR_BONUS;
    }
    this.addLog(team === 'mafia' ? 'Mafiaen har tatt over klassen!' : 'Innbyggerne har avslørt all mafia!');
    this.finish();
  }

  handleAction(playerId, type, data) {
    if (this.finished) throw new GameError('Spillet er over.');

    switch (type) {
      case 'nightVote': {
        if (this.phase !== 'natt') throw new GameError('Du kan bare velge offer om natten.');
        if (!this.isMafia(playerId) || !this.alive.has(playerId)) {
          throw new GameError('Bare levende mafiaspillere kan stemme om natten.');
        }
        const target = data.targetId;
        if (typeof target !== 'string' || !this.alive.has(target) || this.isMafia(target)) {
          throw new GameError('Du må velge en levende innbygger.');
        }
        this.votes.set(playerId, target);
        // Ferdig før tiden hvis hele mafiaen er enig.
        if (this.aliveMafia().every((id) => this.votes.get(id) === target)) this.resolveNight();
        return;
      }

      case 'dayVote': {
        if (this.phase !== 'avstemning') throw new GameError('Det er ikke tid for avstemning nå.');
        if (!this.alive.has(playerId)) throw new GameError('Eliminerte spillere kan ikke stemme.');
        const target = data.targetId;
        const valid = target === 'skip' || (typeof target === 'string' && this.alive.has(target) && target !== playerId);
        if (!valid) throw new GameError('Ugyldig stemme.');
        this.votes.set(playerId, target);
        if ([...this.alive].every((id) => this.votes.has(id))) this.resolveDay();
        return;
      }

      case 'skipDiscussion': {
        if (this.phase !== 'diskusjon') throw new GameError('Diskusjonen er ikke i gang.');
        if (!this.ctx.isHost(playerId)) throw new GameError('Bare verten kan avslutte diskusjonen.');
        this.startVoting();
        return;
      }

      default:
        throw new GameError('Ukjent handling.');
    }
  }

  onPlayerLeft(id) {
    if (!this.isParticipant(id) || this.finished) return;
    this.left.add(id);
    if (this.alive.has(id)) {
      this.alive.delete(id);
      this.addLog(`${this.name(id)} forlot spillet.`);
    }
    this.votes.delete(id);
    for (const [voter, target] of this.votes) if (target === id) this.votes.delete(voter);
    if (this.checkWin()) return;

    if (this.phase === 'natt') {
      const mafia = this.aliveMafia();
      const first = this.votes.get(mafia[0]);
      if (first && mafia.every((m) => this.votes.get(m) === first)) this.resolveNight();
    } else if (this.phase === 'avstemning') {
      if ([...this.alive].every((p) => this.votes.has(p))) this.resolveDay();
    }
  }

  viewFor(viewerId) {
    const participant = this.isParticipant(viewerId);
    const myRole = participant ? this.roles.get(viewerId) : null;
    const viewerIsMafia = myRole === 'mafia';
    const reveal = this.finished;

    const players = this.participants.map((id) => {
      // Roller sendes bare til spilleren selv, til medmafia, eller til alle når spillet er over.
      const showRole = reveal || id === viewerId || (viewerIsMafia && this.isMafia(id));
      let hasVoted;
      if (this.phase === 'avstemning') hasVoted = this.votes.has(id);
      else if (this.phase === 'natt' && viewerIsMafia) hasVoted = this.votes.has(id);
      return {
        id,
        name: this.name(id),
        alive: this.alive.has(id),
        left: this.left.has(id),
        role: showRole ? this.roles.get(id) : null,
        hasVoted,
        score: this.scores[id] || 0,
      };
    });

    return {
      mode: MafiaGame.id,
      phase: this.phase,
      endsAt: this.endsAt,
      day: this.day,
      mafiaTotal: this.mafiaTotal,
      aliveCount: this.alive.size,
      players,
      you: {
        participant,
        role: myRole,
        alive: this.alive.has(viewerId),
        vote: this.votes.get(viewerId) || null,
      },
      // Mafiaens nattstemmer vises bare for mafiaen.
      nightVotes: this.phase === 'natt' && viewerIsMafia ? Object.fromEntries(this.votes) : null,
      voteProgress: this.phase === 'avstemning' ? { voted: this.votes.size, total: this.alive.size } : null,
      lastNight: this.lastNight,
      lastDay: this.lastDay,
      winner: this.winner,
      log: this.log.slice(-12),
      scores: this.scoreList(),
    };
  }
}

module.exports = { MafiaGame, mafiaCountFor };
