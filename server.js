'use strict';

const os = require('os');
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const { RoomManager, MAX_PLAYERS } = require('./src/rooms');
const { registerSocketHandlers } = require('./src/sockets');
const { MODE_LIST } = require('./src/games');
const { normalizeCode, isValidCode, NAME_MAX, CODE_LENGTH } = require('./src/util');

const portArg = process.argv.indexOf('--port');
const PORT = Number(portArg > -1 ? process.argv[portArg + 1] : process.env.PORT) || 3000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 16 * 1024 });
const rooms = new RoomManager(io);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public')));

const common = { modes: MODE_LIST, maxPlayers: MAX_PLAYERS, nameMax: NAME_MAX, codeLength: CODE_LENGTH };

app.get('/', (req, res) => {
  res.render('index', { ...common, error: null, prefillCode: '' });
});

app.get('/rom/:code', (req, res) => {
  const code = normalizeCode(req.params.code);
  if (!isValidCode(code)) {
    return res.status(404).render('index', { ...common, error: 'Ugyldig romkode.', prefillCode: '' });
  }
  if (!rooms.get(code)) {
    return res
      .status(404)
      .render('index', { ...common, error: `Fant ikke rom ${code}. Det kan ha blitt stengt.`, prefillCode: '' });
  }
  if (req.params.code !== code) return res.redirect(`/rom/${code}`);
  res.render('room', { ...common, code });
});

app.get('/helse', (req, res) => res.json({ ok: true, ...rooms.stats() }));

app.use((req, res) => {
  res.status(404).render('index', { ...common, error: 'Siden finnes ikke.', prefillCode: '' });
});

registerSocketHandlers(io, rooms);

module.exports = { app, server, io, rooms };

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\nPort ${PORT} er allerede i bruk. Start på en annen port, f.eks.:  npm start -- --port 3100\n`);
    process.exit(1);
  }
  throw err;
});

if (require.main === module) server.listen(PORT, () => {
  console.log(`\nKlassespill kjører på http://localhost:${PORT}`);
  const addresses = Object.values(os.networkInterfaces())
    .flat()
    .filter((a) => a && a.family === 'IPv4' && !a.internal)
    .map((a) => `http://${a.address}:${PORT}`);
  if (addresses.length) console.log(`På samme nettverk (mobil): ${addresses.join('  ')}`);
  console.log('');
});
