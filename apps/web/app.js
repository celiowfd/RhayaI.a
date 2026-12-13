const form = document.querySelector('#chat-form');
const input = document.querySelector('#message');
const messages = document.querySelector('#messages');
const status = document.querySelector('#status');
const button = form.querySelector('button');

function addMessage(text, role, label) {
  const article = document.createElement('article');
  article.className = `message ${role}`;
  article.innerHTML = `<div class="avatar">${role === 'assistant' ? 'R' : 'V'}</div><div><p></p><small>${label}</small></div>`;
  article.querySelector('p').textContent = text;
  messages.append(article);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message) return;
  button.disabled = true;
  status.className = 'status';
  status.textContent = 'Consultando o mock SHARKIA...';
  addMessage(message, 'user', 'Você · agora');
  input.value = '';
  try {
    const response = await fetch('http://127.0.0.1:8787/v1/assist', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ request_id: crypto.randomUUID(), message }) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    addMessage(data.result.message, 'assistant', 'RHAYA · mock local');
    status.textContent = 'Resposta mock recebida';
  } catch (error) {
    status.className = 'status error';
    status.textContent = 'Não foi possível conectar ao mock local.';
  } finally { button.disabled = false; input.focus(); }
});
