'use strict';

const { GameError } = require('./util');

const RATE_WINDOW_MS = 3_000;
const RATE_MAX = 30;

/** Kobler Socket.IO-hendelser til RoomManager. All validering skjer på serveren. */
function registerSocketHandlers(io, rooms) {
  io.on('connection', (socket) => {
    socket.data.binding = null;
    let windowStart = Date.now();
    let count = 0;

    function allowed() {
      const now = Date.now();
      if (now - windowStart > RATE_WINDOW_MS) {
        windowStart = now;
        count = 0;
      }
      count += 1;
      return count <= RATE_MAX;
    }

    function on(event, handler) {
      socket.on(event, (payload, ack) => {
        const reply = typeof ack === 'function' ? ack : () => {};
        if (!allowed()) return reply({ ok: false, error: 'For mange forespørsler. Vent litt.' });
        try {
          const data = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
          const result = handler(data) || {};
          reply({ ok: true, ...result });
        } catch (err) {
          if (err instanceof GameError) {
            reply({ ok: false, error: err.message });
          } else {
            console.error(`[socket] feil i ${event}:`, err);
            reply({ ok: false, error: 'Noe gikk galt på serveren.' });
          }
        }
      });
    }

    /** Finner rommet og spilleren som denne socketen er koblet til. */
    function current() {
      const b = socket.data.binding;
      const room = b && rooms.get(b.code);
      const player = room && room.players.get(b.playerId);
      if (!room || !player || player.socketId !== socket.id) throw new GameError('Du er ikke i et rom.');
      return { room, player };
    }

    function leaveCurrent() {
      const b = socket.data.binding;
      if (!b) return;
      const room = rooms.get(b.code);
      socket.data.binding = null;
      socket.leave(b.code);
      if (room) rooms.removePlayer(room, b.playerId, 'forlot');
    }

    on('room:create', ({ name }) => {
      leaveCurrent();
      const { room, player } = rooms.createRoom(name);
      rooms.attach(room, player, socket);
      return { code: room.code, token: player.token, playerId: player.id };
    });

    on('room:join', ({ code, name }) => {
      leaveCurrent();
      const { room, player } = rooms.joinRoom(code, name);
      rooms.attach(room, player, socket);
      return { code: room.code, token: player.token, playerId: player.id };
    });

    on('room:resume', ({ code, token }) => {
      const found = rooms.findByToken(code, token);
      if (!found) throw new GameError('Økten din er utløpt. Bli med på nytt.');
      const b = socket.data.binding;
      if (b && b.playerId !== found.player.id) leaveCurrent();
      rooms.attach(found.room, found.player, socket);
      return { code: found.room.code, playerId: found.player.id };
    });

    on('room:leave', () => {
      leaveCurrent();
    });

    on('room:setMode', ({ mode }) => {
      const { room, player } = current();
      rooms.setMode(room, player.id, mode);
      rooms.broadcast(room);
    });

    on('room:start', () => {
      const { room, player } = current();
      rooms.startGame(room, player.id);
      rooms.broadcast(room);
    });

    on('room:endGame', () => {
      const { room, player } = current();
      rooms.endGame(room, player.id);
      rooms.broadcast(room);
    });

    on('room:kick', ({ playerId }) => {
      const { room, player } = current();
      rooms.kick(room, player.id, playerId);
    });

    on('game:action', ({ type, data }) => {
      const { room, player } = current();
      rooms.gameAction(room, player.id, type, data);
      rooms.broadcast(room);
    });

    socket.on('disconnect', () => rooms.detach(socket));
  });
}

module.exports = { registerSocketHandlers };
