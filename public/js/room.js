/* Klientlogikk for et rom. Klienten viser bare det serveren sender – all spillogikk ligger på serveren. */
(function () {
  'use strict';
  const { h, request, getSession, saveSession, clearSession, lastName, toast, colorFor } = window.KS;

  const code = document.body.dataset.code;
  const nameMax = document.body.dataset.nameMax || '16';
  const app = document.getElementById('app');
  const banner = document.getElementById('conn-banner');
  const socket = io();

  let state = null;
  let view = 'loading';
  let joinError = '';
  let clockOffset = 0;
  let showRole = false;
  let logOpen = false;
  let lastAlertKey = '';
  let lastScreenKey = '';
  const timerTotals = new Map();

  const PHASES = {
    mafia: {
      roller: 'Rollene deles ut',
      natt: '🌙 Natt',
      diskusjon: '☀️ Dag – diskusjon',
      avstemning: '🗳️ Dag – avstemning',
      resultat: '📣 Dag – resultat',
      slutt: '🏁 Spillet er over',
    },
    'varm-potet': { klar: 'Gjør deg klar', spill: '🔥 Poteten brenner!', rundeslutt: '💥 Noen er ute', slutt: '🏁 Spillet er over' },
    'siste-svar': { regler: '📜 Regler', klar: 'Gjør deg klar', svar: '✍️ Send inn svar', vurdering: '🧐 Vurdering', resultat: '⭐ Resultat', slutt: '🏁 Spillet er over' },
  };

  /* ---------- Tilkobling ---------- */

  socket.on('connect', async () => {
    banner.hidden = true;
    const session = getSession(code);
    if (!session || !session.token) {
      view = 'join';
      render();
      return;
    }
    const res = await request(socket, 'room:resume', { code, token: session.token });
    if (!res.ok) {
      clearSession(code);
      joinError = res.error;
      view = 'join';
      render();
    }
  });

  socket.on('disconnect', () => {
    banner.hidden = false;
  });

  socket.on('room:state', (next) => {
    state = next;
    clockOffset = next.serverNow - Date.now();
    view = 'room';
    if (!state.game) showRole = false;
    render();
    alertIfYourTurn();
  });

  socket.on('room:kicked', ({ reason }) => {
    clearSession(code);
    state = null;
    joinError = reason || 'Du er ikke lenger i rommet.';
    view = 'join';
    render();
  });

  /* ---------- Hjelpere ---------- */

  const cls = (...names) => names.filter(Boolean).join(' ');
  const now = () => Date.now() + clockOffset;
  const isHost = () => state && state.hostId === state.you;
  const roomLink = () => `${location.origin}/rom/${code}`;

  function nameOf(id) {
    const g = state.game;
    const fromGame = g && g.players && g.players.find((p) => p.id === id);
    const fromRoom = state.players.find((p) => p.id === id);
    return (fromRoom && fromRoom.name) || (fromGame && fromGame.name) || 'Ukjent';
  }

  function avatar(id, name) {
    return h('span', { class: 'avatar', style: `background:${colorFor(id)}`, 'aria-hidden': 'true' }, (name || '?').charAt(0).toUpperCase());
  }

  async function act(type, data) {
    const res = await request(socket, 'game:action', { type, data: data || {} });
    if (!res.ok) toast(res.error);
    return res;
  }

  async function roomCmd(event, payload) {
    const res = await request(socket, event, payload || {});
    if (!res.ok) toast(res.error);
    return res;
  }

  function card(title, ...children) {
    return h('div', { class: 'card' }, title && h('h2', null, title), children);
  }

  function timer(endsAt, label) {
    if (!endsAt) return null;
    if (!timerTotals.has(endsAt)) timerTotals.set(endsAt, Math.max(1000, endsAt - now()));
    return h(
      'div',
      { class: 'timer', dataset: { endsAt: String(endsAt) }, role: 'timer' },
      h('div', { class: 'timer-top' }, h('span', { class: 'timer-label' }, label || 'Tid igjen'), h('span', { class: 'timer-value' }, '')),
      h('div', { class: 'timer-bar' }, h('span'))
    );
  }

  /** Vises mens poteten brenner – serveren sender aldri når den eksploderer. */
  function secretTimer() {
    return h(
      'div',
      { class: 'timer secret' },
      h('div', { class: 'timer-top' }, h('span', { class: 'timer-label' }, 'Tid igjen'), h('span', { class: 'timer-value' }, '🔥 ???')),
      h('div', { class: 'timer-bar' }, h('span'))
    );
  }

  function tick() {
    document.querySelectorAll('[data-ends-at]').forEach((el) => {
      const end = Number(el.dataset.endsAt);
      const left = Math.max(0, end - now());
      const secs = Math.ceil(left / 1000);
      const value = el.querySelector('.timer-value');
      if (value) value.textContent = secs >= 60 ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` : `${secs} s`;
      const bar = el.querySelector('.timer-bar span');
      if (bar) bar.style.width = `${Math.min(100, (left / (timerTotals.get(end) || 1)) * 100)}%`;
      el.classList.toggle('urgent', left > 0 && left <= 5000);
    });
  }
  setInterval(tick, 200);

  function alertIfYourTurn() {
    const g = state && state.game;
    if (!g) return;
    let key = '';
    if (g.mode === 'varm-potet' && g.you.isHolder) key = `potet-${g.round}-${g.passCount}`;
    if (g.mode === 'siste-svar' && g.phase === 'svar' && !g.you.answer && g.you.participant) key = `svar-${g.round}`;
    if (key && key !== lastAlertKey) {
      lastAlertKey = key;
      if (navigator.vibrate) navigator.vibrate(150);
      const input = document.querySelector('.autofocus');
      if (input && window.matchMedia('(pointer: fine)').matches) input.focus();
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(roomLink());
      toast('Lenken er kopiert!', 'ok');
    } catch (e) {
      window.prompt('Kopier lenken:', roomLink());
    }
  }

  async function leaveRoom() {
    if (!window.confirm('Vil du forlate rommet?')) return;
    await request(socket, 'room:leave');
    clearSession(code);
    location.href = '/';
  }

  /* ---------- Tegning ---------- */

  function render() {
    // Ta vare på tekst i felter og fokus, slik at sanntidsoppdateringer ikke sletter det du skriver.
    const values = {};
    app.querySelectorAll('input[id]').forEach((input) => (values[input.id] = input.value));
    const active = document.activeElement;
    const focusId = active && app.contains(active) && active.id ? active.id : null;
    let selection = null;
    try {
      if (focusId && active.selectionStart != null) selection = [active.selectionStart, active.selectionEnd];
    } catch (e) { /* noen felttyper støtter ikke markering */ }
    const scrollY = window.scrollY;

    let content;
    if (view === 'join') content = renderJoin();
    else if (view === 'room' && state) content = renderRoom();
    else content = h('div', { class: 'loading' }, h('div', { class: 'spinner' }), h('p', null, 'Kobler til …'));
    app.replaceChildren(content);

    for (const [id, value] of Object.entries(values)) {
      const el = document.getElementById(id);
      if (el) el.value = value;
    }
    if (focusId) {
      const el = document.getElementById(focusId);
      if (el) {
        el.focus({ preventScroll: true });
        if (selection) try { el.setSelectionRange(selection[0], selection[1]); } catch (e) { /* ignorer */ }
      }
    }
    // Ny fase eller ny tur: vis toppen (status og tidtaker). Ellers: behold posisjonen.
    const g = state && state.game;
    const screenKey = [view, g && g.mode, g && g.phase, g && (g.round || g.day), g && g.you && (g.you.isHolder || g.you.isTurn)].join('|');
    window.scrollTo(0, screenKey !== lastScreenKey ? 0 : scrollY);
    lastScreenKey = screenKey;

    document.body.classList.toggle('night', !!(g && g.mode === 'mafia' && g.phase === 'natt'));
    tick();
  }

  function renderJoin() {
    const button = h('button', { class: 'btn btn-primary btn-block', type: 'submit' }, 'Bli med');
    const form = h(
      'form',
      {
        class: 'card form-card narrow',
        autocomplete: 'off',
        onsubmit: async (e) => {
          e.preventDefault();
          const name = document.getElementById('join-name').value;
          button.disabled = true;
          const res = await request(socket, 'room:join', { code, name });
          if (!res.ok) {
            button.disabled = false;
            joinError = res.error;
            render();
            return;
          }
          lastName(name.trim());
          saveSession(code, res.token);
          joinError = '';
        },
      },
      h('div', { class: 'hero-logo small' }, '🎲'),
      h('h2', null, `Bli med i rom ${code}`),
      joinError && h('div', { class: 'alert' }, joinError),
      h('label', { for: 'join-name' }, 'Ditt navn'),
      h('input', { id: 'join-name', maxlength: nameMax, required: true, value: lastName(), placeholder: 'F.eks. Ingrid' }),
      button,
      h('a', { href: '/', class: 'link-back' }, '← Til forsiden')
    );
    return h('div', { class: 'join-wrap' }, form);
  }

  function renderRoom() {
    return h(
      'div',
      { class: 'room-layout' },
      renderTopbar(),
      h(
        'div',
        { class: 'columns' },
        h('section', { class: 'main-col' }, state.game ? renderGame(state.game) : renderLobby()),
        h('aside', { class: 'side-col' }, renderPlayers(state.game))
      )
    );
  }

  function renderTopbar() {
    return h(
      'header',
      { class: 'topbar' },
      h('a', { class: 'brand', href: '/' }, '🎲 ', h('span', null, 'Klassespill')),
      h(
        'button',
        { class: 'code-chip', onclick: copyLink, title: 'Kopier lenke til rommet' },
        h('span', { class: 'muted' }, 'Rom'),
        h('strong', null, state.code),
        h('span', { 'aria-hidden': 'true' }, '📋')
      ),
      h('button', { class: 'btn btn-ghost btn-small', onclick: leaveRoom }, 'Forlat rom')
    );
  }

  /* ---------- Spillerliste ---------- */

  function gameInfo(g, id) {
    const tags = [];
    if (g.mode === 'mafia') {
      const p = g.players.find((x) => x.id === id);
      if (!p) return { tags: [{ text: 'Tilskuer' }], dim: true, score: '–' };
      if (!p.alive) tags.push({ text: '💀 Eliminert', cls: 'tag-dead' });
      if (p.role && (showRole || g.phase === 'slutt') && (id !== state.you || showRole || g.phase === 'slutt')) {
        tags.push(p.role === 'mafia' ? { text: '🕵️ Mafia', cls: 'tag-mafia' } : { text: '🙂 Innbygger', cls: 'tag-citizen' });
      }
      if (p.hasVoted) tags.push({ text: '✓ Har stemt', cls: 'tag-ok' });
      return { tags, dim: !p.alive, active: p.alive && g.phase !== 'slutt', score: p.score };
    }
    const p = g.players.find((x) => x.id === id);
    if (!p) return { tags: [{ text: 'Tilskuer' }], dim: true, score: '–' };
    if (g.mode === 'varm-potet') {
      const holding = g.holderId === id && (g.phase === 'spill' || g.phase === 'klar');
      if (holding) tags.push({ text: '🥔 Har poteten', cls: 'tag-hot' });
      if (!p.alive) tags.push({ text: p.place ? `💀 Ute (${p.place}. plass)` : '💀 Ute', cls: 'tag-dead' });
      if (g.phase === 'slutt' && g.winnerId === id) tags.push({ text: '🏆 Vinner', cls: 'tag-ok' });
      return { tags, active: holding, dim: !p.alive, score: p.score };
    }
    if (g.mode === 'siste-svar') {
      const answered = g.answeredIds.includes(id);
      if (g.phase === 'svar') tags.push(answered ? { text: '✓ Har svart', cls: 'tag-ok' } : { text: '✍️ Skriver …', cls: 'tag-hot' });
      if (g.phase === 'vurdering' && g.reviewDoneIds.includes(id)) tags.push({ text: '✓ Ferdig', cls: 'tag-ok' });
      const own = g.answers.find((a) => a.playerId === id);
      if (g.phase === 'resultat' && own && own.bonus) tags.push({ text: '⭐ Ekstrapoeng', cls: 'tag-hot' });
      return { tags, active: g.phase === 'svar' && !answered, score: p.score };
    }
    return { tags, score: p.score };
  }

  function renderPlayers(g) {
    const canKick = isHost() && (!g || g.phase === 'slutt');
    const items = state.players.map((p) => {
      const info = g ? gameInfo(g, p.id) : null;
      return h(
        'li',
        { class: cls('player', p.id === state.you && 'is-you', !p.connected && 'offline', info && info.dim && 'dim', info && info.active && 'active') },
        avatar(p.id, p.name),
        h(
          'div',
          { class: 'player-main' },
          h('div', { class: 'player-name' }, h('span', null, p.name), p.id === state.you && h('span', { class: 'tag tag-you' }, 'Deg')),
          h(
            'div',
            { class: 'player-tags' },
            p.isHost && h('span', { class: 'tag tag-host' }, '👑 Vert'),
            h('span', { class: cls('presence', p.connected ? 'on' : 'off') }, p.connected ? 'Tilkoblet' : 'Frakoblet'),
            info && info.tags.map((t) => h('span', { class: cls('tag', t.cls) }, t.text))
          )
        ),
        h('div', { class: 'player-score', title: 'Poeng' }, info ? info.score : p.totalScore, h('small', null, 'p')),
        canKick && p.id !== state.you && h('button', {
          class: 'icon-btn',
          title: `Fjern ${p.name}`,
          'aria-label': `Fjern ${p.name}`,
          onclick: () => {
            if (window.confirm(`Fjerne ${p.name} fra rommet?`)) roomCmd('room:kick', { playerId: p.id });
          },
        }, '✕')
      );
    });
    return h(
      'div',
      { class: 'card players-card' },
      h('div', { class: 'card-head' }, h('h3', null, 'Spillere'), h('span', { class: 'count' }, `${state.players.length}/${state.maxPlayers}`)),
      h('div', { class: 'muted small' }, g ? 'Poeng i dette spillet' : 'Totalpoeng i rommet'),
      h('ul', { class: 'player-list' }, items)
    );
  }

  /* ---------- Lobby ---------- */

  function renderLobby() {
    const host = isHost();
    const mode = state.modes.find((m) => m.id === state.mode) || state.modes[0];
    const connected = state.players.filter((p) => p.connected).length;
    const enough = connected >= mode.minPlayers;
    const hostPlayer = state.players.find((p) => p.isHost);

    return h(
      'div',
      { class: 'stack' },
      h(
        'div',
        { class: 'card share-card' },
        h('div', { class: 'muted small' }, 'Romkode'),
        h('div', { class: 'big-code' }, state.code),
        h('p', { class: 'muted' }, 'Andre kan skrive inn koden på forsiden, eller åpne lenken:'),
        h('div', { class: 'share-row' }, h('code', { class: 'share-link' }, roomLink()), h('button', { class: 'btn btn-small', onclick: copyLink }, 'Kopier'))
      ),
      h(
        'div',
        { class: 'card' },
        h('h2', null, host ? 'Velg spill' : 'Valgt spill'),
        !host && h('p', { class: 'muted small' }, 'Verten velger spillmodus.'),
        h(
          'div',
          { class: 'mode-picker' },
          state.modes.map((m) =>
            h(
              'button',
              {
                class: cls('mode-option', m.id === state.mode && 'selected'),
                disabled: !host,
                'aria-pressed': String(m.id === state.mode),
                onclick: () => roomCmd('room:setMode', { mode: m.id }),
              },
              h('span', { class: 'mode-emoji' }, m.emoji),
              h('span', { class: 'mode-text' }, h('span', { class: 'mode-title' }, m.title), h('span', { class: 'mode-desc' }, m.description)),
              h('span', { class: 'mode-meta' }, `${m.minPlayers}–${m.maxPlayers} spillere`)
            )
          )
        )
      ),
      h(
        'div',
        { class: 'card start-card' },
        host
          ? [
              h('button', { class: 'btn btn-primary btn-big btn-block', disabled: !enough, onclick: () => roomCmd('room:start') }, `Start ${mode.title}`),
              h('p', { class: 'muted small center' }, enough ? `${connected} tilkoblede spillere er med.` : `Trenger minst ${mode.minPlayers} spillere – ${connected} er tilkoblet nå.`),
            ]
          : h('p', { class: 'waiting' }, h('span', { class: 'pulse' }), `Venter på at ${hostPlayer ? hostPlayer.name : 'verten'} starter spillet …`)
      )
    );
  }

  /* ---------- Spill: felles ---------- */

  function renderGame(g) {
    const mode = state.modes.find((m) => m.id === g.mode);
    let round = null;
    if (g.mode === 'mafia' && g.day > 0) round = `Dag ${g.day}`;
    if (g.round && g.phase !== 'regler') round = g.rounds ? `Runde ${g.round} av ${g.rounds}` : `Runde ${g.round} · ${g.aliveCount} igjen`;

    const status = h(
      'div',
      { class: 'card status-bar' },
      h(
        'div',
        { class: 'status-left' },
        h('div', { class: 'mode-name' }, `${mode ? mode.emoji : ''} ${mode ? mode.title : ''}`),
        h('div', { class: 'status-row' }, h('span', { class: cls('phase-pill', `phase-${g.phase}`) }, (PHASES[g.mode] || {})[g.phase] || g.phase), round && h('span', { class: 'round-info' }, round))
      ),
      timer(g.endsAt) || (g.mode === 'varm-potet' && g.phase === 'spill' ? secretTimer() : null)
    );

    let body;
    if (g.mode === 'mafia') body = renderMafia(g);
    else if (g.mode === 'varm-potet') body = renderPotato(g);
    else if (g.mode === 'siste-svar') body = renderLastAnswer(g);

    return h('div', { class: 'stack' }, status, body, renderHostControls(g));
  }

  function renderHostControls(g) {
    if (g.phase === 'slutt') {
      if (!isHost()) return h('p', { class: 'waiting center' }, h('span', { class: 'pulse' }), 'Venter på at verten velger hva som skjer nå …');
      return h(
        'div',
        { class: 'button-row' },
        h('button', { class: 'btn btn-primary', onclick: () => roomCmd('room:start') }, '🔁 Spill igjen'),
        h('button', { class: 'btn btn-secondary', onclick: () => roomCmd('room:endGame') }, 'Tilbake til lobbyen')
      );
    }
    if (!isHost()) return null;
    return h(
      'div',
      { class: 'host-tools' },
      h('button', {
        class: 'btn btn-ghost btn-small',
        onclick: () => {
          if (window.confirm('Avslutte spillet for alle og gå tilbake til lobbyen?')) roomCmd('room:endGame');
        },
      }, 'Avslutt spillet')
    );
  }

  function scoreboard(g, title) {
    const leaders = g.leaders || [];
    return h(
      'div',
      { class: 'card' },
      h('h2', null, title || 'Poengtavle'),
      h(
        'ol',
        { class: 'scoreboard' },
        g.scores.map((s, i) =>
          h(
            'li',
            { class: cls(leaders.includes(s.id) && 'winner', s.id === state.you && 'is-you') },
            h('span', { class: 'rank' }, leaders.includes(s.id) ? '🏆' : i + 1),
            avatar(s.id, s.name),
            h('span', { class: 'sb-name' }, s.name, !s.present && h('span', { class: 'muted small' }, ' (forlot)')),
            h('span', { class: 'sb-score' }, `${s.score} p`)
          )
        )
      )
    );
  }

  function winnerBanner(g) {
    const names = (g.leaders || []).map((id) => nameOf(id));
    if (!names.length) return null;
    const text = names.length === 1 ? `${names[0]} vinner!` : `Delt seier: ${names.join(' og ')}!`;
    return h('div', { class: 'card banner banner-win' }, h('div', { class: 'banner-emoji' }, '🏆'), h('h2', null, text));
  }

  /* ---------- Klassens mafia ---------- */

  function renderMafia(g) {
    const parts = [];
    if (g.you.participant && g.phase !== 'slutt') parts.push(roleCard(g));
    if (!g.you.participant) parts.push(h('div', { class: 'card notice' }, '👀 Du kom inn etter at spillet startet og ser på som tilskuer.'));

    switch (g.phase) {
      case 'roller':
        parts.push(card('Natten nærmer seg', h('p', null, `Det er ${g.mafiaTotal} mafia blant dere. Trykk «Vis rolle» og se på rollen din i hemmelighet – ikke vis skjermen til noen!`)));
        break;
      case 'natt':
        parts.push(mafiaNight(g));
        break;
      case 'diskusjon':
        parts.push(morningNews(g), discussion(g));
        break;
      case 'avstemning':
        parts.push(dayVote(g));
        break;
      case 'resultat':
        parts.push(dayResult(g));
        break;
      case 'slutt':
        parts.push(mafiaEnd(g));
        break;
    }
    if (g.log && g.log.length) {
      parts.push(
        h('details', { class: 'card log', open: logOpen, ontoggle: (e) => (logOpen = e.target.open) }, h('summary', null, 'Hendelser'), h('ul', null, g.log.slice().reverse().map((e) => h('li', null, e.text))))
      );
    }
    return h('div', { class: 'stack' }, parts);
  }

  function roleCard(g) {
    const isMafia = g.you.role === 'mafia';
    const mates = g.players.filter((p) => p.role === 'mafia' && p.id !== state.you).map((p) => p.name);
    let text;
    if (isMafia) {
      text = mates.length
        ? `Du er mafia sammen med ${mates.join(' og ')}. Velg et offer om natten, og lat som du er uskyldig om dagen.`
        : 'Du er den eneste mafiaen. Velg et offer om natten, og lat som du er uskyldig om dagen.';
    } else {
      text = 'Du er en vanlig innbygger. Finn og stem ut mafiaen før de tar over klassen.';
    }
    return h(
      'div',
      { class: cls('card role-card', showRole && (isMafia ? 'role-mafia' : 'role-citizen')) },
      h(
        'div',
        { class: 'role-head' },
        h('div', null, h('div', { class: 'muted small' }, 'Din hemmelige rolle'), h('div', { class: 'role-name' }, showRole ? (isMafia ? '🕵️ Mafia' : '🙂 Innbygger') : '• • • • •')),
        h('button', { class: 'btn btn-small', onclick: () => { showRole = !showRole; render(); } }, showRole ? 'Skjul' : 'Vis rolle')
      ),
      showRole && h('p', { class: 'role-text' }, text),
      !g.you.alive && h('p', { class: 'eliminated-note' }, '💀 Du er eliminert. Du kan følge med, men ikke stemme.')
    );
  }

  function mafiaNight(g) {
    const youAreActiveMafia = g.you.role === 'mafia' && g.you.alive;
    if (!youAreActiveMafia) {
      return h(
        'div',
        { class: 'card night-card' },
        h('div', { class: 'big-emoji' }, '🌙'),
        h('h2', null, 'Natten har senket seg'),
        h('p', null, 'Alle lukker øynene … Mafiaen velger i hemmelighet hvem som skal elimineres.')
      );
    }
    const votes = g.nightVotes || {};
    const targets = g.players.filter((p) => p.alive && p.role !== 'mafia');
    return h(
      'div',
      { class: 'card night-card' },
      h('h2', null, '🕵️ Velg hvem som skal elimineres'),
      h('p', { class: 'muted' }, 'Bare mafiaen ser dette. Flest stemmer avgjør – ved likt blir ingen eliminert. Natten slutter tidlig når hele mafiaen er enig.'),
      h(
        'div',
        { class: 'vote-grid' },
        targets.map((p) => {
          const voters = Object.entries(votes).filter(([, t]) => t === p.id).map(([v]) => nameOf(v));
          return h(
            'button',
            { class: cls('vote-btn', g.you.vote === p.id && 'selected'), onclick: () => act('nightVote', { targetId: p.id }) },
            avatar(p.id, p.name),
            h('span', { class: 'vote-name' }, p.name),
            voters.length > 0 && h('span', { class: 'vote-voters' }, voters.join(', '))
          );
        })
      )
    );
  }

  function morningNews(g) {
    const victim = g.lastNight && g.lastNight.victimId;
    return h(
      'div',
      { class: cls('card banner', victim ? 'banner-bad' : 'banner-calm') },
      h('div', { class: 'banner-emoji' }, victim ? '☠️' : '☀️'),
      h('h2', null, victim ? `I natt ble ${nameOf(victim)} eliminert.` : 'Ingen ble eliminert i natt.'),
      h('p', null, `Det er ${g.aliveCount} spillere igjen.`)
    );
  }

  function discussion(g) {
    return card(
      'Diskuter!',
      h('p', null, 'Snakk sammen om hvem som kan være mafia. Avstemningen starter når tiden er ute.'),
      isHost() && h('button', { class: 'btn btn-secondary', onclick: () => act('skipDiscussion') }, 'Start avstemningen nå')
    );
  }

  function dayVote(g) {
    const progress = g.voteProgress ? `${g.voteProgress.voted} av ${g.voteProgress.total} har stemt` : '';
    if (!g.you.participant || !g.you.alive) {
      return card('Avstemning pågår', h('p', null, 'De levende spillerne stemmer over hvem som skal elimineres.'), h('p', { class: 'muted' }, progress));
    }
    const targets = g.players.filter((p) => p.alive && p.id !== state.you);
    return h(
      'div',
      { class: 'card' },
      h('h2', null, 'Hvem vil du stemme ut?'),
      h('p', { class: 'muted' }, `Du kan endre stemmen til tiden er ute. Ved stemmelikhet blir ingen eliminert. ${progress}.`),
      h(
        'div',
        { class: 'vote-grid' },
        targets.map((p) =>
          h(
            'button',
            { class: cls('vote-btn', g.you.vote === p.id && 'selected'), onclick: () => act('dayVote', { targetId: p.id }) },
            avatar(p.id, p.name),
            h('span', { class: 'vote-name' }, p.name),
            p.hasVoted && h('span', { class: 'vote-voters' }, '✓ har stemt')
          )
        ),
        h('button', { class: cls('vote-btn skip', g.you.vote === 'skip' && 'selected'), onclick: () => act('dayVote', { targetId: 'skip' }) }, h('span', { class: 'vote-name' }, '🤷 Stå over'))
      )
    );
  }

  function tallyList(lastDay) {
    const rows = Object.entries(lastDay.counts || {})
      .sort((a, b) => b[1] - a[1])
      .map(([target, count]) => {
        const voters = Object.entries(lastDay.votes || {}).filter(([, t]) => t === target).map(([v]) => nameOf(v));
        return h(
          'li',
          null,
          h('strong', null, target === 'skip' ? 'Stå over' : nameOf(target)),
          ` – ${count} ${count === 1 ? 'stemme' : 'stemmer'}`,
          h('span', { class: 'muted small' }, ` (${voters.join(', ')})`)
        );
      });
    return rows.length ? h('ul', { class: 'tally' }, rows) : h('p', { class: 'muted' }, 'Ingen stemte.');
  }

  function dayResult(g) {
    const d = g.lastDay;
    if (!d) return null;
    let title;
    if (d.eliminatedId) title = `${nameOf(d.eliminatedId)} ble stemt ut.`;
    else if (d.tie) title = 'Stemmelikhet – ingen ble eliminert.';
    else if (d.noVotes) title = 'Ingen stemte – ingen ble eliminert.';
    else title = 'Flertallet sto over – ingen ble eliminert.';
    return h(
      'div',
      { class: cls('card banner', d.eliminatedId ? 'banner-bad' : 'banner-calm') },
      h('div', { class: 'banner-emoji' }, d.eliminatedId ? '🗳️' : '🤝'),
      h('h2', null, title),
      tallyList(d),
      h('p', { class: 'muted' }, 'Natten kommer snart …')
    );
  }

  function mafiaEnd(g) {
    const mafiaWon = g.winner === 'mafia';
    const youWon = g.you.participant && (g.you.role === 'mafia') === mafiaWon;
    const rows = g.players
      .slice()
      .sort((a, b) => (a.role === b.role ? 0 : a.role === 'mafia' ? -1 : 1))
      .map((p) =>
        h(
          'li',
          { class: cls(p.role === 'mafia' ? 'role-row-mafia' : 'role-row-citizen', !p.alive && 'dead') },
          avatar(p.id, p.name),
          h('span', { class: 'sb-name' }, p.name, p.id === state.you && h('span', { class: 'tag tag-you' }, 'Deg')),
          h('span', { class: cls('tag', p.role === 'mafia' ? 'tag-mafia' : 'tag-citizen') }, p.role === 'mafia' ? '🕵️ Mafia' : '🙂 Innbygger'),
          h('span', { class: 'muted small' }, p.left ? 'forlot' : p.alive ? 'overlevde' : 'eliminert'),
          h('span', { class: 'sb-score' }, `${p.score} p`)
        )
      );
    return h(
      'div',
      { class: 'stack' },
      h(
        'div',
        { class: cls('card banner', mafiaWon ? 'banner-bad' : 'banner-win') },
        h('div', { class: 'banner-emoji' }, mafiaWon ? '🕵️' : '🎉'),
        h('h2', null, mafiaWon ? 'Mafiaen vant!' : 'Innbyggerne vant!'),
        g.you.participant && h('p', null, youWon ? 'Gratulerer – laget ditt vant!' : 'Laget ditt tapte denne gangen.')
      ),
      card('Rollene', h('ul', { class: 'role-list' }, rows), h('p', { class: 'muted small' }, 'Vinnerlaget får 3 poeng, og +1 hvis de overlevde.'))
    );
  }

  /* ---------- Varm potet ---------- */

  function categoryCard(g) {
    return h('div', { class: 'card category-card' }, h('div', { class: 'muted small' }, 'Kategori'), h('div', { class: 'category' }, g.category || ''));
  }

  function renderPotato(g) {
    const parts = [];
    const you = g.you;
    if (g.phase !== 'slutt') {
      if (!you.participant) parts.push(h('div', { class: 'card notice' }, '👀 Du ser på som tilskuer. Du blir med i neste spill.'));
      else if (!you.alive) parts.push(h('div', { class: 'card notice' }, '💀 Du er ute. Følg med på resten av spillet!'));
    }

    if (g.phase === 'klar') {
      parts.push(
        h(
          'div',
          { class: 'card center' },
          h('div', { class: 'potato' }, '🥔'),
          h('h2', null, g.holderId === state.you ? 'Du starter med poteten!' : `${nameOf(g.holderId)} starter med poteten!`),
          h('p', { class: 'muted' }, `${g.aliveCount} spillere er fortsatt med. Ingen vet når poteten eksploderer!`)
        )
      );
    } else if (g.phase === 'spill') {
      parts.push(you.isHolder ? holderPanel(g) : watcherPanel(g));
    } else if (g.phase === 'rundeslutt' && g.explosion) {
      const e = g.explosion;
      parts.push(
        h(
          'div',
          { class: 'card banner banner-bad boom' },
          h('div', { class: 'banner-emoji' }, '💥'),
          h('h2', null, e.holderId === state.you ? 'BOOM! Du er ute!' : `BOOM! ${e.holderName} er ute!`),
          h('p', null, `Poteten ble sendt ${e.passes} ${e.passes === 1 ? 'gang' : 'ganger'} denne runden. ${g.aliveCount} spillere er igjen.`),
          h('p', { class: 'muted' }, 'Neste runde starter med en tilfeldig spiller som fortsatt er med …')
        )
      );
    } else if (g.phase === 'slutt') {
      parts.push(
        g.winnerName
          ? h(
              'div',
              { class: 'card banner banner-win' },
              h('div', { class: 'banner-emoji' }, '🏆'),
              h('h2', null, g.winnerId === state.you ? 'Du vant Varm potet!' : `${g.winnerName} vant Varm potet!`),
              h('p', null, 'Siste spiller som står igjen.')
            )
          : card('Spillet er over', h('p', null, 'Ingen spillere står igjen.')),
        placements(g)
      );
    }

    if (g.phase === 'spill' && g.passes.length) {
      parts.push(
        card('Siste sendinger', h('ol', { class: 'chain' }, g.passes.slice().reverse().map((p) => h('li', null, `${p.fromName} → ${p.toName}`))))
      );
    }
    if (g.phase !== 'slutt') {
      parts.push(h('p', { class: 'muted small center' }, `Når noen er ute, får alle som fortsatt er med +${g.rules.survivePoints} poeng. Vinneren får +${g.rules.winBonus} ekstra.`));
    }
    return h('div', { class: 'stack' }, parts);
  }

  function placements(g) {
    const rows = g.players
      .slice()
      .sort((a, b) => (a.place || 1) - (b.place || 1))
      .map((p) =>
        h(
          'li',
          { class: cls(p.id === g.winnerId && 'winner', p.id === state.you && 'is-you') },
          h('span', { class: 'rank' }, p.id === g.winnerId ? '🏆' : `${p.place || 1}.`),
          avatar(p.id, p.name),
          h('span', { class: 'sb-name' }, p.name, !p.present && h('span', { class: 'muted small' }, ' (forlot)')),
          h('span', { class: 'sb-score' }, `${p.score} p`)
        )
      );
    return card('Plassering', h('ol', { class: 'scoreboard' }, rows));
  }

  let passing = false;

  function holderPanel(g) {
    const pass = async (targetId) => {
      if (passing) return;
      passing = true;
      await act('pass', { targetId });
      passing = false;
    };
    const targets = g.you.targets;
    return h(
      'div',
      { class: 'card holder-card' },
      h('div', { class: 'potato bounce' }, '🥔'),
      h('h2', null, 'Du har poteten! 🔥'),
      h('p', null, 'Send den videre – fort! Den kan eksplodere når som helst.'),
      targets.length
        ? h(
            'div',
            { class: 'target-grid' },
            targets.map((id) => h('button', { class: 'vote-btn', onclick: () => pass(id) }, avatar(id, nameOf(id)), h('span', { class: 'vote-name' }, nameOf(id)))),
            targets.length > 1 &&
              h('button', { class: 'vote-btn skip', onclick: () => pass(targets[Math.floor(Math.random() * targets.length)]) }, h('span', { class: 'vote-name' }, '🎲 Tilfeldig'))
          )
        : h('p', { class: 'muted' }, 'Ingen andre spillere er tilkoblet akkurat nå.')
    );
  }

  function watcherPanel(g) {
    return h(
      'div',
      { class: 'card center' },
      h('div', { class: 'potato bounce' }, '🥔'),
      h('h2', null, `${nameOf(g.holderId)} har poteten!`),
      h('p', { class: 'muted' }, g.you.alive ? 'Lunten brenner … 🔥 Vær klar hvis den kommer til deg!' : 'Lunten brenner … 🔥')
    );
  }

  /* ---------- Siste svar vinner ---------- */

  const TIER_CLASS = { normal: 'tier-normal', mid: 'tier-mid', niche: 'tier-niche', jackpot: 'tier-jackpot', unknown: 'tier-unknown', rejected: 'tier-rejected' };

  function lastCategoryCard(g) {
    return h(
      'div',
      { class: 'card category-card' },
      h('div', { class: 'muted small' }, `Runde ${g.round} av ${g.rounds} · Kategori`),
      h('div', { class: 'category' }, `${g.categoryEmoji || ''} ${g.category || ''}`)
    );
  }

  function renderLastAnswer(g) {
    const parts = [];
    if (g.phase === 'regler') return h('div', { class: 'stack' }, rulesCard(g));
    if (g.phase !== 'slutt') parts.push(lastCategoryCard(g));
    if (!g.you.participant && g.phase !== 'slutt') parts.push(h('div', { class: 'card notice' }, '👀 Du ser på som tilskuer. Du blir med i neste spill.'));

    switch (g.phase) {
      case 'klar':
        parts.push(card('Gjør deg klar!', h('p', null, `Tenk på noe nisje i kategorien – ${g.rules.answerSeconds} sekunder starter snart.`)));
        break;
      case 'svar':
        parts.push(answerPanel(g));
        break;
      case 'vurdering':
        parts.push(reviewPanel(g));
        break;
      case 'resultat':
        parts.push(resultPanel(g));
        break;
      case 'slutt':
        parts.push(winnerBanner(g), scoreboard(g, 'Samlet poengtavle'), historyCard(g));
        break;
    }
    if (g.phase !== 'slutt') parts.push(tierLegend(g));
    return h('div', { class: 'stack' }, parts);
  }

  function tierLegend(g) {
    const t = g.rules.tiers;
    return h(
      'div',
      { class: 'tier-legend' },
      h('span', { class: 'tier-badge tier-normal' }, `Vanlig ${t.normal}`),
      h('span', { class: 'tier-badge tier-mid' }, `Midt på treet ${t.mid}`),
      h('span', { class: 'tier-badge tier-niche' }, `Ganske nisje ${t.niche}`),
      h('span', { class: 'tier-badge tier-jackpot' }, `💎 Jackpot ${t.jackpot}`),
      h('span', { class: 'tier-badge tier-bonus' }, `⭐ Siste unike +${g.rules.lastBonus}`)
    );
  }

  function rulesCard(g) {
    const r = g.rules;
    return h(
      'div',
      { class: 'card rules-card' },
      h('div', { class: 'banner-emoji' }, '📜'),
      h('h2', null, 'Slik spiller du Siste svar vinner'),
      h(
        'ol',
        { class: 'rules-list' },
        h('li', null, `Det blir ${r.rounds} runder, hver med en tilfeldig kategori.`),
        h('li', null, `Du har ${r.answerSeconds} sekunder på å sende inn `, h('strong', null, 'ett'), ' svar.'),
        h('li', null, 'Tomme svar og svar som noen allerede har sendt inn, blir avvist – da må du finne på noe annet.'),
        h('li', null, 'Jo mer nisje svaret er, jo flere poeng:')
      ),
      h(
        'div',
        { class: 'rules-tiers' },
        h('div', { class: 'tier-badge tier-normal' }, h('strong', null, `${r.tiers.normal} p`), ' Vanlig – det de fleste kommer på'),
        h('div', { class: 'tier-badge tier-mid' }, h('strong', null, `${r.tiers.mid} p`), ' Midt på treet'),
        h('div', { class: 'tier-badge tier-niche' }, h('strong', null, `${r.tiers.niche} p`), ' Ganske nisje'),
        h('div', { class: 'tier-badge tier-jackpot' }, h('strong', null, `${r.tiers.jackpot} p`), ' 💎 Jackpot – ett hemmelig, kjempe nisje svar per runde')
      ),
      h(
        'ol',
        { class: 'rules-list', start: '5' },
        h('li', null, h('strong', null, `Siste unike svar før tiden går ut gir +${r.lastBonus} ekstra.`), ' Vent for lenge, så rekker du det ikke!'),
        h('li', null, `Svar som ikke står i ordlisten, vurderer dere selv. Godkjente svar gir ${r.unknownPoints} poeng, underkjente gir 0.`),
        h('li', null, 'Svarene og jackpoten avsløres etter hver runde. Flest poeng etter fem runder vinner!')
      ),
      h('p', { class: 'muted small' }, `Mulige kategorier: ${r.categories.join(' · ')}`)
    );
  }

  function answeredChips(g) {
    if (!g.answeredIds.length) return null;
    return h('div', { class: 'order compact' }, g.answeredIds.map((id, i) => h('span', { class: 'chip' }, `${i + 1}. ${nameOf(id)}`)));
  }

  let sending = false;

  function answerPanel(g) {
    const progress = h('p', { class: 'muted' }, `${g.answerCount} av ${g.playerCount} har svart`);
    if (!g.you.participant) return card('Svarene kommer inn …', progress, answeredChips(g));
    if (g.you.answer) {
      return h(
        'div',
        { class: 'card center' },
        h('h2', null, '✅ Svaret ditt er sendt'),
        h('div', { class: 'answer-sent' }, g.you.answer),
        progress,
        answeredChips(g),
        h('p', { class: 'muted small' }, 'Svarene og poengene vises når tiden er ute.')
      );
    }
    const inputId = `svar-${g.round}`;
    const send = async () => {
      const input = document.getElementById(inputId);
      if (!input || !input.value.trim()) {
        toast('Svaret kan ikke være tomt.');
        if (input) input.focus();
        return;
      }
      if (sending) return;
      sending = true;
      await act('answer', { text: input.value });
      sending = false;
    };
    return h(
      'div',
      { class: 'card holder-card' },
      h('h2', null, '✍️ Skriv svaret ditt'),
      h('p', { class: 'muted' }, `Ett svar. Jo mer nisje, jo flere poeng – og siste unike svar gir +${g.rules.lastBonus}!`),
      h(
        'form',
        { class: 'answer-form', onsubmit: (e) => { e.preventDefault(); send(); } },
        h('input', { id: inputId, class: 'big-input autofocus', maxlength: 30, placeholder: 'Skriv et svar …', autocomplete: 'off', enterkeyhint: 'send' }),
        h('button', { class: 'btn btn-primary', type: 'submit' }, 'Send')
      ),
      progress,
      answeredChips(g)
    );
  }

  function reviewPanel(g) {
    const unknown = g.answers.filter((a) => !a.known);
    const known = g.answers.filter((a) => a.known);
    const done = g.reviewDoneIds.length;
    return h(
      'div',
      { class: 'card' },
      h('h2', null, '🧐 Passer disse svarene?'),
      h('p', { class: 'muted' }, `Disse svarene står ikke i ordlisten. Trykk «Passer ikke» hvis svaret ikke hører hjemme i kategorien. Flertallet av de andre bestemmer. Godkjent gir ${g.rules.unknownPoints} poeng.`),
      h(
        'ul',
        { class: 'answers' },
        unknown.map((a) => {
          const own = a.playerId === state.you;
          const flagged = a.rejections >= a.need;
          return h(
            'li',
            { class: cls('answer', flagged && 'rejected') },
            h('span', { class: 'rank' }, `${a.order}.`),
            h('span', { class: 'answer-text' }, a.text),
            h('span', { class: 'muted small' }, own ? `${a.name} (deg)` : a.name),
            flagged && h('span', { class: 'tag tag-dead' }, 'Underkjennes'),
            g.you.participant && !own
              ? h('button', { class: cls('btn btn-small reject-btn', a.youRejected && 'active'), onclick: () => act('reject', { answerId: a.id }) }, `👎 Passer ikke ${a.rejections}/${a.need}`)
              : h('span', { class: 'muted small reject-btn' }, `👎 ${a.rejections}/${a.need}`)
          );
        })
      ),
      known.length > 0 &&
        h(
          'p',
          { class: 'muted small' },
          `✓ Allerede godkjent fra ordlisten: ${known.map((a) => `${a.text} (${a.name})`).join(', ')}`
        ),
      g.you.participant &&
        h(
          'div',
          { class: 'button-row' },
          g.you.reviewDone
            ? h('p', { class: 'waiting' }, h('span', { class: 'pulse' }), `Du er ferdig. Venter på de andre (${done}/${g.playerCount}) …`)
            : h('button', { class: 'btn btn-primary', onclick: () => act('reviewDone') }, `Ferdig med å vurdere (${done}/${g.playerCount})`)
        )
    );
  }

  function resultPanel(g) {
    const labels = g.rules.tierLabels;
    const bonus = g.answers.find((a) => a.bonus);
    const jackpotWinners = g.answers.filter((a) => a.tier === 'jackpot');
    const rows = g.answers.map((a) =>
      h(
        'li',
        { class: cls('answer', a.tier === 'rejected' && 'rejected', a.tier === 'jackpot' && 'jackpot', a.bonus && 'bonus') },
        h('span', { class: 'rank' }, `${a.order}.`),
        h(
          'span',
          { class: 'answer-main' },
          h('span', { class: 'answer-text' }, a.text),
          h('span', { class: 'muted small' }, a.matched && a.matched.toLowerCase() !== a.text.toLowerCase() ? `${a.name} · tolket som ${a.matched}` : a.name)
        ),
        a.tier === 'rejected'
          ? h('span', { class: 'tier-badge tier-rejected' }, 'Underkjent')
          : h('span', { class: cls('tier-badge', TIER_CLASS[a.tier]) }, a.tier === 'jackpot' ? '💎 Jackpot' : labels[a.tier]),
        a.bonus && h('span', { class: 'tier-badge tier-bonus' }, `⭐ Siste +${g.rules.lastBonus}`),
        h('span', { class: 'answer-points' }, `+${a.points}`)
      )
    );
    return h(
      'div',
      { class: 'stack' },
      jackpotWinners.length
        ? h(
            'div',
            { class: 'card banner banner-jackpot' },
            h('div', { class: 'banner-emoji' }, '💎'),
            h('h2', null, `JACKPOT! ${jackpotWinners.map((a) => a.name).join(' og ')} fant ${g.jackpot}!`),
            h('p', null, `+${g.rules.tiers.jackpot} poeng`)
          )
        : h('div', { class: 'card jackpot-reveal' }, h('span', { class: 'muted' }, '💎 Jackpot-svaret denne runden var: '), h('strong', null, g.jackpot || '–')),
      h(
        'div',
        { class: cls('card banner', bonus ? 'banner-win' : 'banner-calm') },
        h('div', { class: 'banner-emoji' }, '⭐'),
        h('h2', null, bonus ? (bonus.playerId === state.you ? 'Du fikk ekstrapoengene for siste svar!' : `${bonus.name} fikk ekstrapoengene for siste svar!`) : 'Ingen fikk ekstrapoeng denne runden.'),
        bonus && h('p', null, `«${bonus.text}» var det siste unike svaret før tiden gikk ut (+${g.rules.lastBonus}).`)
      ),
      card(`Svarene i runde ${g.round}`, rows.length ? h('ul', { class: 'answers' }, rows) : h('p', { class: 'muted' }, 'Ingen svarte denne runden.')),
      h('p', { class: 'muted center' }, g.round < g.rounds ? 'Neste runde starter snart …' : 'Sluttresultatet kommer …')
    );
  }

  function historyCard(g) {
    if (!g.history || !g.history.length) return null;
    return card(
      'Rundene',
      h(
        'ul',
        { class: 'plain' },
        g.history.map((r) =>
          h(
            'li',
            null,
            h('strong', null, `${r.round}. ${r.category}`),
            ` – jackpot: ${r.jackpot}${r.jackpotFoundBy.length ? ` (funnet av ${r.jackpotFoundBy.join(', ')})` : ''} · siste svar: ${r.bonusPlayerId ? nameOf(r.bonusPlayerId) : 'ingen'}`
          )
        )
      )
    );
  }
})();
