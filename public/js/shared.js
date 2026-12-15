/* Felles hjelpefunksjoner for klienten. */
(function () {
  'use strict';

  /** Lager DOM-elementer. Tekst settes alltid som tekst (ingen innerHTML), så navn kan ikke injisere HTML. */
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value == null || value === false) continue;
      if (key === 'class') el.className = value;
      else if (key === 'dataset') Object.assign(el.dataset, value);
      else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2), value);
      else if (value === true) el.setAttribute(key, '');
      else el.setAttribute(key, String(value));
    }
    for (const child of children.flat(Infinity)) {
      if (child == null || child === false) continue;
      el.append(child instanceof Node ? child : String(child));
    }
    return el;
  }

  const SESSION_KEY = (code) => `klassespill:rom:${code}`;

  function saveSession(code, token) {
    try { sessionStorage.setItem(SESSION_KEY(code), JSON.stringify({ token })); } catch (e) { /* ignorer */ }
  }

  function getSession(code) {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY(code)) || 'null'); } catch (e) { return null; }
  }

  function clearSession(code) {
    try { sessionStorage.removeItem(SESSION_KEY(code)); } catch (e) { /* ignorer */ }
  }

  function lastName(value) {
    try {
      if (value !== undefined) localStorage.setItem('klassespill:navn', value);
      return localStorage.getItem('klassespill:navn') || '';
    } catch (e) { return ''; }
  }

  function toast(message, kind) {
    const box = document.getElementById('toasts');
    if (!box) return alert(message);
    const el = h('div', { class: `toast ${kind || 'error'}` }, message);
    box.append(el);
    setTimeout(() => el.classList.add('hide'), 3200);
    setTimeout(() => el.remove(), 3700);
  }

  /** Socket.emit som returnerer et Promise med serverens svar. */
  function request(socket, event, payload) {
    return new Promise((resolve) => {
      if (!socket.connected) return resolve({ ok: false, error: 'Ikke tilkoblet serveren.' });
      socket.timeout(8000).emit(event, payload || {}, (err, res) => {
        if (err) resolve({ ok: false, error: 'Serveren svarte ikke. Prøv igjen.' });
        else resolve(res || { ok: false, error: 'Ukjent svar fra serveren.' });
      });
    });
  }

  function colorFor(id) {
    let hash = 0;
    for (const ch of String(id)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return `hsl(${hash % 360} 65% 55%)`;
  }

  window.KS = { h, saveSession, getSession, clearSession, lastName, toast, request, colorFor };
})();
