// client.js — front-end logic for the chat app

const socket = io();

const loginScreen = document.getElementById('login-screen');
const chatScreen = document.getElementById('chat-screen');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');

const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const messagesEl = document.getElementById('messages');
const userListEl = document.getElementById('user-list');
const typingEl = document.getElementById('typing-indicator');

let myUsername = '';
let typingTimeout = null;

// --- Handle login ---
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = usernameInput.value.trim();
  if (!name) return;

  myUsername = name;
  socket.emit('join', name);

  loginScreen.classList.add('hidden');
  chatScreen.classList.remove('hidden');
  messageInput.focus();
});

// --- Handle sending a message ---
messageForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;

  socket.emit('chat-message', text);
  messageInput.value = '';
});

// --- Typing indicator (throttled) ---
messageInput.addEventListener('input', () => {
  socket.emit('typing');
});

// --- Incoming chat message ---
socket.on('chat-message', (payload) => {
  addMessage(payload.username, payload.text, payload.time, payload.username === myUsername);
});

// --- System messages (joins/leaves) ---
socket.on('system-message', (text) => {
  const div = document.createElement('div');
  div.classList.add('msg', 'system');
  div.textContent = `:: ${text}`;
  messagesEl.appendChild(div);
  scrollToBottom();
});

// --- Update online user list ---
socket.on('user-list', (users) => {
  userListEl.innerHTML = '';
  users.forEach((u) => {
    const li = document.createElement('li');
    li.textContent = u;
    userListEl.appendChild(li);
  });
});

// --- Typing indicator display ---
socket.on('typing', (username) => {
  typingEl.textContent = `${username} is typing...`;
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => { typingEl.textContent = ''; }, 1500);
});

function addMessage(username, text, time, isSelf) {
  const div = document.createElement('div');
  div.classList.add('msg');
  if (isSelf) div.classList.add('self');

  const t = new Date(time);
  const timeStr = t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  div.innerHTML = `<span class="time">[${timeStr}]</span><span class="user">${escapeHtml(username)}:</span> ${escapeHtml(text)}`;
  messagesEl.appendChild(div);
  scrollToBottom();
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// Basic XSS protection since we're rendering user input as HTML
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ===== Matrix rain background effect =====
const canvas = document.getElementById('matrix-bg');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const chars = 'アイウエオカキクケコ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const fontSize = 14;
let columns = Math.floor(canvas.width / fontSize);
let drops = new Array(columns).fill(1);

function drawMatrix() {
  ctx.fillStyle = 'rgba(10, 14, 10, 0.08)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#39ff6a';
  ctx.font = fontSize + 'px monospace';

  for (let i = 0; i < drops.length; i++) {
    const char = chars[Math.floor(Math.random() * chars.length)];
    ctx.fillText(char, i * fontSize, drops[i] * fontSize);

    if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i]++;
  }
}

setInterval(drawMatrix, 50);
