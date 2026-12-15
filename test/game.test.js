'use strict';

// Integrasjonstester: starter serveren og spiller gjennom alle tre modusene med ekte Socket.IO-klienter.
process.env.KS_TIME_SCALE = '0.1';

const test = require('node:test');
const assert = require('node:assert/strict');
const { io: connect } = require('socket.io-client');
const { server, rooms } = require('../server');

let url;
const clients = [];

test.before(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  url = `http://localhost:${server.address().port}`;
});

test.after(async () => {
  for (const c of clients) c.disconnect();
  await new Promise((resolve) => setTimeout(resolve, 50));
  rooms.rooms.clear();
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  process.exit(0); // avslutt ventende tidtakere for frakoblede spillere
});

function client() {
  const socket = connect(url, { transports: ['websocket'], forceNew: true });
  socket.state = null;
  socket.on('room:state', (s) => (socket.state = s));
  clients.push(socket);
  return new Promise((resolve) => socket.on('connect', () => resolve(socket)));
}

function emit(socket, event, payload) {
  return new Promise((resolve) => socket.emit(event, payload || {}, resolve));
}

function waitFor(socket, predicate, ms = 4000) {
  return new Promise((resolve, reject) => {
    if (socket.state && predicate(socket.state)) return resolve(socket.state);
    const timer = setTimeout(() => {
      socket.off('room:state', check);
      reject(new Error('Tidsavbrudd i waitFor. Siste tilstand: ' + JSON.stringify(socket.state && socket.state.game && socket.state.game.phase)));
    }, ms);
    function check(s) {
      if (predicate(s)) {
        clearTimeout(timer);
        socket.off('room:state', check);
        resolve(s);
      }
    }
    socket.on('room:state', check);
  });
}

async function makeRoom(count) {
  const host = await client();
  const created = await emit(host, 'room:create', { name: 'Vert' });
  assert.equal(created.ok, true, created.error);
  const players = [host];
  for (let i = 1; i < count; i++) {
    const c = await client();
    const res = await emit(c, 'room:join', { code: created.code, name: `Spiller ${i}` });
    assert.equal(res.ok, true, res.error);
    players.push(c);
  }
  await waitFor(host, (s) => s.players.length === count);
  return { code: created.code, host, players };
}

test('validering av romkode, navn og kapasitet', async () => {
  const a = await client();
  assert.equal((await emit(a, 'room:create', { name: 'x' })).ok, false, 'for kort navn');
  assert.equal((await emit(a, 'room:create', { name: '<script>' })).ok, false, 'ugyldige tegn');
  assert.equal((await emit(a, 'room:join', { code: 'ZZ', name: 'Ola' })).ok, false, 'ugyldig kode');

  const { code, host } = await makeRoom(15);
  const extra = await client();
  const full = await emit(extra, 'room:join', { code, name: 'Nummer16' });
  assert.equal(full.ok, false);
  assert.match(full.error, /fullt/);

  const dupe = await emit(extra, 'room:join', { code: code.toLowerCase(), name: 'vert' });
  assert.equal(dupe.ok, false);

  const notHost = clients[clients.length - 2];
  assert.equal((await emit(notHost, 'room:start')).ok, false, 'bare verten kan starte');
  assert.equal((await emit(host, 'room:setMode', { mode: 'finnes-ikke' })).ok, false);
});

test('Klassens mafia: hemmelige roller, natt, dag og vinner', async () => {
  const { host, players } = await makeRoom(5);
  assert.equal((await emit(host, 'room:setMode', { mode: 'mafia' })).ok, true);
  const started = await emit(host, 'room:start');
  assert.equal(started.ok, true, started.error);

  const states = await Promise.all(players.map((p) => waitFor(p, (s) => s.game && s.game.phase === 'roller')));
  const mafiaIdx = states.findIndex((s) => s.game.you.role === 'mafia');
  assert.ok(mafiaIdx >= 0);
  assert.equal(states.filter((s) => s.game.you.role === 'mafia').length, 1, '1 mafia ved 5 spillere');
  // Innbyggere skal ikke kjenne andres roller.
  for (const s of states) {
    if (s.game.you.role === 'mafia') continue;
    const known = s.game.players.filter((p) => p.role && p.id !== s.you);
    assert.equal(known.length, 0, 'innbygger fikk vite andres rolle');
  }

  const mafia = players[mafiaIdx];
  const citizens = players.filter((_, i) => i !== mafiaIdx);

  // En innbygger kan ikke stemme om natten.
  await waitFor(mafia, (s) => s.game.phase === 'natt');
  assert.equal((await emit(citizens[0], 'game:action', { type: 'nightVote', data: { targetId: mafia.state.you } })).ok, false);

  // Mafiaen eliminerer innbygger 0.
  const victimId = citizens[0].state.you;
  assert.equal((await emit(mafia, 'game:action', { type: 'nightVote', data: { targetId: victimId } })).ok, true);
  const day = await waitFor(host, (s) => s.game.phase === 'diskusjon');
  assert.equal(day.game.lastNight.victimId, victimId);

  // Verten hopper over diskusjonen. Eliminert spiller kan ikke stemme.
  assert.equal((await emit(host, 'game:action', { type: 'skipDiscussion' })).ok, true);
  await waitFor(host, (s) => s.game.phase === 'avstemning');
  assert.equal((await emit(citizens[0], 'game:action', { type: 'dayVote', data: { targetId: mafia.state.you } })).ok, false);

  // Alle levende stemmer ut mafiaen → innbyggerne vinner.
  const mafiaId = mafia.state.you;
  for (const c of citizens.slice(1)) {
    const r = await emit(c, 'game:action', { type: 'dayVote', data: { targetId: mafiaId } });
    assert.equal(r.ok, true, r.error);
  }
  await emit(mafia, 'game:action', { type: 'dayVote', data: { targetId: 'skip' } });
  const end = await waitFor(host, (s) => s.game.phase === 'slutt');
  assert.equal(end.game.winner, 'innbyggere');
  assert.ok(end.game.players.every((p) => p.role), 'alle roller vises på slutten');
});

test('Klassens mafia: stemmelikhet gir ingen eliminering', async () => {
  const { host, players } = await makeRoom(6);
  await emit(host, 'room:setMode', { mode: 'mafia' });
  await emit(host, 'room:start');
  await Promise.all(players.map((p) => waitFor(p, (s) => s.game && s.game.phase === 'natt')));
  // Ingen stemmer om natten → ingen eliminert.
  const s1 = await waitFor(host, (s) => s.game.phase === 'diskusjon', 10000);
  assert.equal(s1.game.lastNight.victimId, null);
  await emit(host, 'game:action', { type: 'skipDiscussion' });
  await waitFor(host, (s) => s.game.phase === 'avstemning');
  const [a, b, c, d, e, f] = players.map((p) => p.state.you);
  // 3 stemmer på a, 3 på b → likhet
  const votes = [[players[0], b], [players[1], a], [players[2], a], [players[3], a], [players[4], b], [players[5], b]];
  for (const [p, t] of votes) assert.equal((await emit(p, 'game:action', { type: 'dayVote', data: { targetId: t } })).ok, true);
  const res = await waitFor(host, (s) => s.game.phase === 'resultat');
  assert.equal(res.game.lastDay.tie, true);
  assert.equal(res.game.lastDay.eliminatedId, null);
  assert.equal(res.game.aliveCount, 6);
  void c; void d; void e; void f;
});

test('Varm potet: send videre, hemmelig nedtelling, eliminering og vinner', async () => {
  const { host, players } = await makeRoom(3);
  await emit(host, 'room:setMode', { mode: 'varm-potet' });
  assert.equal((await emit(host, 'room:start')).ok, true);

  const s = await waitFor(host, (st) => st.game && st.game.phase === 'spill');
  assert.equal(s.game.endsAt, null, 'eksplosjonstiden skal ikke sendes til klientene');
  assert.ok(!/fuse|lunte/i.test(JSON.stringify(s)), 'ingen info om lunten i tilstanden');

  const holder = players.find((p) => p.state.you === s.game.holderId);
  const other = players.find((p) => p !== holder);
  await waitFor(holder, (st) => st.game.you.isHolder);

  const notHolder = await emit(other, 'game:action', { type: 'pass', data: { targetId: holder.state.you } });
  assert.equal(notHolder.ok, false, 'bare den som holder poteten kan sende');
  const self = await emit(holder, 'game:action', { type: 'pass', data: { targetId: holder.state.you } });
  assert.equal(self.ok, false, 'kan ikke sende til seg selv');
  const ok = await emit(holder, 'game:action', { type: 'pass', data: { targetId: other.state.you } });
  assert.equal(ok.ok, true, ok.error);
  await waitFor(host, (st) => st.game.holderId === other.state.you);

  // Nedtellingen går ut → den som holder poteten er ute.
  const boom = await waitFor(host, (st) => st.game.phase === 'rundeslutt', 30000);
  const outId = boom.game.explosion.holderId;
  assert.equal(boom.game.aliveCount, 2);
  assert.equal(boom.game.players.find((p) => p.id === outId).alive, false);

  // Neste runde: starter med en gjenværende spiller, og den eliminerte kan ikke få poteten.
  const r2 = await waitFor(host, (st) => st.game.round === 2 && st.game.phase === 'spill', 30000);
  assert.notEqual(r2.game.holderId, outId);
  const holder2 = players.find((p) => p.state.you === r2.game.holderId);
  const toOut = await emit(holder2, 'game:action', { type: 'pass', data: { targetId: outId } });
  assert.equal(toOut.ok, false, 'kan ikke sende til en eliminert spiller');

  const end = await waitFor(host, (st) => st.game.phase === 'slutt', 30000);
  assert.ok(end.game.winnerId, 'en vinner');
  assert.notEqual(end.game.winnerId, outId);
  assert.equal(end.game.players.filter((p) => p.alive).length, 1);
});

test('Varm potet: fungerer med 2 spillere', async () => {
  const { host } = await makeRoom(2);
  await emit(host, 'room:setMode', { mode: 'varm-potet' });
  assert.equal((await emit(host, 'room:start')).ok, true);
  const end = await waitFor(host, (st) => st.game && st.game.phase === 'slutt', 30000);
  assert.ok(end.game.winnerName);
});

test('Siste svar vinner: regler, nisjepoeng, vurdering, siste svar +20 og fem runder', async () => {
  const { CATEGORIES } = require('../src/games/wordpools');
  const { host, players } = await makeRoom(3);
  const [p1, p2, p3] = players;
  await emit(host, 'room:setMode', { mode: 'siste-svar' });
  assert.equal((await emit(host, 'room:start')).ok, true);

  // Reglene vises først, med nedtelling.
  const rules = await waitFor(host, (st) => st.game && st.game.phase === 'regler');
  assert.ok(rules.game.endsAt, 'reglene har nedtelling');
  assert.deepEqual(rules.game.rules.tiers, { normal: 10, mid: 50, niche: 75, jackpot: 100 });
  assert.equal(rules.game.rules.lastBonus, 20);

  const s = await waitFor(host, (st) => st.game.phase === 'svar');
  const category = CATEGORIES.find((c) => c.name === s.game.category);
  assert.ok(category, 'kategorien finnes i ordlistene');
  const normal = category.tiers[10][0].split('|')[0];
  const mid = category.tiers[50][0].split('|')[0];
  const answer = (p, text) => emit(p, 'game:action', { type: 'answer', data: { text } });

  assert.equal((await answer(p1, '   ')).ok, false, 'tomt svar avvises');
  assert.equal((await answer(p1, normal)).ok, true);
  const dupe = await answer(p2, ` ${normal.toUpperCase()} `);
  assert.equal(dupe.ok, false, 'likt svar avvises');
  assert.equal((await answer(p2, mid)).ok, true);

  // Svarene skjules mens runden pågår.
  const mid1 = await waitFor(p3, (st) => st.game.answerCount === 2);
  assert.equal(mid1.game.answers.length, 0);
  assert.equal(mid1.game.jackpot, null, 'jackpoten er hemmelig');

  assert.equal((await answer(p3, 'Zzqx Blorpington')).ok, true);

  // Ukjent svar → vurdering. Svar fra ordlisten kan ikke underkjennes.
  const review = await waitFor(host, (st) => st.game.phase === 'vurdering');
  const known = review.game.answers.find((a) => a.known);
  const unknown = review.game.answers.find((a) => !a.known);
  assert.equal(unknown.text, 'Zzqx Blorpington');
  assert.equal(review.game.answers[0].points, null, 'poeng vises først i resultatet');
  assert.equal((await emit(p3, 'game:action', { type: 'reject', data: { answerId: known.id } })).ok, false);
  for (const p of [p1, p2]) assert.equal((await emit(p, 'game:action', { type: 'reject', data: { answerId: unknown.id } })).ok, true);
  for (const p of players) await emit(p, 'game:action', { type: 'reviewDone' });

  const result = await waitFor(host, (st) => st.game.phase === 'resultat');
  const by = Object.fromEntries(result.game.answers.map((a) => [a.text, a]));
  assert.equal(by[normal].points, 10);
  assert.equal(by[normal].tier, 'normal');
  assert.equal(by[mid].points, 50 + 20, 'siste godkjente svar får +20');
  assert.equal(by[mid].bonus, true);
  assert.equal(by['Zzqx Blorpington'].points, 0);
  assert.ok(result.game.jackpot, 'jackpoten avsløres etter runden');

  const end = await waitFor(host, (st) => st.game.phase === 'slutt', 90000);
  assert.equal(end.game.history.length, 5, 'fem runder');
  assert.equal(new Set(end.game.history.map((r) => r.category)).size, 5, 'ulike kategorier');
});

test('Siste svar vinner: bare ett jackpot-svar gir 100, de andre kandidatene 75', () => {
  const { LastAnswerGame } = require('../src/games/lastAnswer');
  const ctx = {
    nameOf: (id) => id,
    hasPlayer: () => true,
    isConnected: () => true,
    isHost: () => false,
    update: () => {},
    onFinished: () => {},
  };
  const game = new LastAnswerGame(ctx);
  game.start(['a', 'b']);
  game.destroy(); // ingen tidtakere i denne testen
  game.nextRound();
  game.phase = 'svar';
  const other = game.category.jackpot
    .map((raw) => raw.split('|')[0])
    .find((name) => name !== game.jackpot.display);
  game.handleAction('a', 'answer', { text: game.jackpot.display });
  game.handleAction('b', 'answer', { text: other });
  const [a, b] = game.answers;
  assert.equal(a.tier, 'jackpot');
  assert.equal(a.points, 100);
  assert.equal(b.tier, 'niche');
  assert.equal(b.points, 75 + 20, 'annen kandidat teller som ganske nisje, og var siste svar');
});

test('vertsbytte og sletting av tomme rom', async () => {
  const { code, host, players } = await makeRoom(2);
  const second = players[1];
  await emit(host, 'room:leave');
  const s = await waitFor(second, (st) => st.players.length === 1);
  assert.equal(s.hostId, second.state.you, 'ny vert');
  await emit(second, 'room:leave');
  assert.equal(rooms.get(code), undefined, 'tomt rom slettes');
});
