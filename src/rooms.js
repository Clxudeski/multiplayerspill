'use strict';

const { MODES, DEFAULT_MODE, MODE_LIST } = require('./games');
const {
  GameError,
  NAME_MIN,
  NAME_MAX,
  CODE_LENGTH,
  cleanName,
  normalizeCode,
  isValidCode,
  generateCode,
  newId,
  newToken,
} = require('./util');

const MAX_PLAYERS = 15;
const DISCONNECT_GRACE_MS = 60_000; // tid før en frakoblet spiller fjernes fra rommet
const HOST_HANDOFF_MS = 10_000; // tid før vertsrollen går videre hvis verten er frakoblet

function requireName(raw) {
  const name = cleanName(raw);
  if (!name) {
    throw new GameError(
      `Navnet må være ${NAME_MIN}–${NAME_MAX} tegn og kan bare inneholde bokstaver, tall, mellomrom og - . _ '`
    );
  }
  return name;
}

/** Holder alle rom i minnet og håndhever reglene for rom, verter og spillere. */
class RoomManager {
  constructor(io) {
    this.io = io;
    this.rooms = new Map();
  }

  get(code) {
    return this.rooms.get(code);
  }

  createRoom(rawName) {
    const name = requireName(rawName);
    const code = generateCode((c) => this.rooms.has(c));
    const room = {
      code,
      players: new Map(),
      hostId: null,
      mode: DEFAULT_MODE,
      game: null,
      createdAt: Date.now(),
    };
    this.rooms.set(code, room);
    const player = this.addPlayer(room, name);
    console.log(`[rom] ${code} opprettet`);
    return { room, player };
  }

  joinRoom(rawCode, rawName) {
    const code = normalizeCode(rawCode);
    if (!isValidCode(code)) throw new GameError(`Romkoden må være ${CODE_LENGTH} bokstaver.`);
    const room = this.rooms.get(code);
    if (!room) throw new GameError('Fant ikke rommet. Sjekk romkoden.');
    const player = this.addPlayer(room, requireName(rawName));
    return { room, player };
  }

  addPlayer(room, name) {
    if (room.players.size >= MAX_PLAYERS) throw new GameError(`Rommet er fullt (maks ${MAX_PLAYERS} spillere).`);
    const lower = name.toLocaleLowerCase('nb');
    for (const p of room.players.values()) {
      if (p.name.toLocaleLowerCase('nb') === lower) throw new GameError('Navnet er allerede i bruk i dette rommet.');
    }
    const player = {
      id: newId(),
      token: newToken(),
      name,
      socketId: null,
      connected: false,
      totalScore: 0,
      joinedAt: Date.now(),
      removeTimer: null,
      hostTimer: null,
    };
    room.players.set(player.id, player);
    if (!room.hostId) room.hostId = player.id;
    return player;
  }

  findByToken(rawCode, token) {
    const room = this.rooms.get(normalizeCode(rawCode));
    if (!room || typeof token !== 'string') return null;
    for (const player of room.players.values()) {
      if (player.token === token) return { room, player };
    }
    return null;
  }

  /** Kobler en socket til en spiller. Erstatter en eventuell eldre fane. */
  attach(room, player, socket) {
    if (player.socketId && player.socketId !== socket.id) {
      const old = this.io.sockets.sockets.get(player.socketId);
      if (old) {
        old.data.binding = null;
        old.leave(room.code);
        old.emit('room:kicked', { reason: 'Du åpnet rommet i en annen fane eller enhet.' });
      }
    }
    clearTimeout(player.removeTimer);
    clearTimeout(player.hostTimer);
    player.removeTimer = null;
    player.hostTimer = null;
    player.socketId = socket.id;
    player.connected = true;
    socket.data.binding = { code: room.code, playerId: player.id };
    socket.join(room.code);
    this.broadcast(room);
  }

  /** Kalles når en socket kobles fra. Spilleren får en frist på å komme tilbake. */
  detach(socket) {
    const binding = socket.data.binding;
    if (!binding) return;
    socket.data.binding = null;
    const room = this.rooms.get(binding.code);
    const player = room && room.players.get(binding.playerId);
    if (!player || player.socketId !== socket.id) return;

    player.socketId = null;
    player.connected = false;
    player.removeTimer = setTimeout(() => this.removePlayer(room, player.id, 'frakoblet'), DISCONNECT_GRACE_MS);
    if (room.hostId === player.id) {
      player.hostTimer = setTimeout(() => {
        if (room.hostId === player.id && !player.connected) this.pickNewHost(room, player.id);
        this.broadcast(room);
      }, HOST_HANDOFF_MS);
    }
    this.broadcast(room);
  }

  removePlayer(room, playerId, reason = 'forlot') {
    const player = room.players.get(playerId);
    if (!player) return;
    clearTimeout(player.removeTimer);
    clearTimeout(player.hostTimer);
    room.players.delete(playerId);
    console.log(`[rom] ${room.code}: ${player.name} fjernet (${reason})`);

    if (room.players.size === 0) {
      if (room.game) room.game.destroy();
      this.rooms.delete(room.code);
      console.log(`[rom] ${room.code} slettet (tomt)`);
      return;
    }
    if (room.hostId === playerId) this.pickNewHost(room, playerId);
    if (room.game) room.game.onPlayerLeft(playerId);
    this.broadcast(room);
  }

  /** Gir vertsrollen til den som har vært lengst i rommet, helst en som er tilkoblet. */
  pickNewHost(room, excludeId) {
    const candidates = [...room.players.values()]
      .filter((p) => p.id !== excludeId)
      .sort((a, b) => Number(b.connected) - Number(a.connected) || a.joinedAt - b.joinedAt);
    if (!candidates.length) return;
    room.hostId = candidates[0].id;
    console.log(`[rom] ${room.code}: ${candidates[0].name} er ny vert`);
  }

  requireHost(room, playerId) {
    if (room.hostId !== playerId) throw new GameError('Bare verten kan gjøre dette.');
  }

  setMode(room, playerId, mode) {
    this.requireHost(room, playerId);
    if (room.game && !room.game.finished) throw new GameError('Du kan ikke bytte spill mens et spill pågår.');
    if (typeof mode !== 'string' || !Object.hasOwn(MODES, mode)) throw new GameError('Ukjent spillmodus.');
    room.mode = mode;
    if (room.game) {
      room.game.destroy();
      room.game = null;
    }
  }

  startGame(room, playerId) {
    this.requireHost(room, playerId);
    if (room.game && !room.game.finished) throw new GameError('Et spill pågår allerede.');
    const Mode = MODES[room.mode];
    const ids = [...room.players.values()]
      .filter((p) => p.connected)
      .sort((a, b) => a.joinedAt - b.joinedAt)
      .map((p) => p.id);
    if (ids.length < Mode.minPlayers) {
      throw new GameError(`${Mode.title} krever minst ${Mode.minPlayers} tilkoblede spillere (nå: ${ids.length}).`);
    }
    if (ids.length > Mode.maxPlayers) {
      throw new GameError(`${Mode.title} tillater maks ${Mode.maxPlayers} spillere.`);
    }
    if (room.game) room.game.destroy();
    const game = new Mode(this.context(room));
    room.game = game;
    game.start(ids);
    console.log(`[rom] ${room.code}: ${Mode.title} startet med ${ids.length} spillere`);
  }

  endGame(room, playerId) {
    this.requireHost(room, playerId);
    if (!room.game) throw new GameError('Ingen spill pågår.');
    room.game.destroy();
    room.game = null;
  }

  kick(room, playerId, targetId) {
    this.requireHost(room, playerId);
    if (targetId === playerId) throw new GameError('Du kan ikke fjerne deg selv. Trykk «Forlat rom» i stedet.');
    const target = room.players.get(targetId);
    if (!target) throw new GameError('Fant ikke spilleren.');
    if (target.socketId) {
      const s = this.io.sockets.sockets.get(target.socketId);
      if (s) {
        s.data.binding = null;
        s.leave(room.code);
        s.emit('room:kicked', { reason: 'Verten fjernet deg fra rommet.' });
      }
    }
    this.removePlayer(room, targetId, 'fjernet av vert');
  }

  gameAction(room, playerId, type, data) {
    if (!room.game) throw new GameError('Ingen spill pågår.');
    if (typeof type !== 'string' || type.length > 32) throw new GameError('Ugyldig handling.');
    const payload = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    room.game.handleAction(playerId, type, payload);
  }

  context(room) {
    return {
      nameOf: (id) => room.players.get(id)?.name,
      hasPlayer: (id) => room.players.has(id),
      isConnected: (id) => !!room.players.get(id)?.connected,
      isHost: (id) => room.hostId === id,
      update: () => this.broadcast(room),
      onFinished: (scores) => {
        for (const [id, score] of Object.entries(scores)) {
          const p = room.players.get(id);
          if (p) p.totalScore += score;
        }
      },
    };
  }

  /** Bygger en egen visning for hver spiller, slik at hemmelig informasjon aldri sendes til feil person. */
  viewFor(room, viewerId) {
    const game = room.game;
    const participants = new Set(game ? game.participants : []);
    return {
      code: room.code,
      you: viewerId,
      hostId: room.hostId,
      mode: room.mode,
      modes: MODE_LIST,
      maxPlayers: MAX_PLAYERS,
      players: [...room.players.values()]
        .sort((a, b) => a.joinedAt - b.joinedAt)
        .map((p) => ({
          id: p.id,
          name: p.name,
          connected: p.connected,
          isHost: p.id === room.hostId,
          totalScore: p.totalScore,
          inGame: participants.has(p.id),
        })),
      game: game ? game.viewFor(viewerId) : null,
      serverNow: Date.now(),
    };
  }

  broadcast(room) {
    if (!this.rooms.has(room.code)) return;
    for (const player of room.players.values()) {
      if (player.socketId) this.io.to(player.socketId).emit('room:state', this.viewFor(room, player.id));
    }
  }

  stats() {
    let players = 0;
    for (const room of this.rooms.values()) players += room.players.size;
    return { rooms: this.rooms.size, players };
  }
}

module.exports = { RoomManager, MAX_PLAYERS };
