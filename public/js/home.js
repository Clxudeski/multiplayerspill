(function () {
  'use strict';
  const { request, saveSession, lastName } = window.KS;

  const socket = io();
  const errorBox = document.getElementById('form-error');
  const createForm = document.getElementById('create-form');
  const joinForm = document.getElementById('join-form');
  const codeInput = document.getElementById('join-code');

  const remembered = lastName();
  if (remembered) {
    document.getElementById('create-name').value = remembered;
    document.getElementById('join-name').value = remembered;
  }

  codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.toUpperCase().replace(/[^A-Z]/g, '');
  });

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }

  async function submit(form, event, payload) {
    showError('');
    const button = form.querySelector('button');
    button.disabled = true;
    const res = await request(socket, event, payload);
    if (!res.ok) {
      button.disabled = false;
      return showError(res.error);
    }
    lastName(payload.name.trim());
    saveSession(res.code, res.token);
    location.href = `/rom/${res.code}`;
  }

  createForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submit(createForm, 'room:create', { name: document.getElementById('create-name').value });
  });

  joinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submit(joinForm, 'room:join', {
      code: codeInput.value,
      name: document.getElementById('join-name').value,
    });
  });
})();
