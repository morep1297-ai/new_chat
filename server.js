// server.js
// Real-time chat server using Express + Socket.io
// Handles: user joins, broadcasting messages, online user list, disconnects

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve everything in /public as static files (index.html, style.css, client.js)
app.use(express.static(path.join(__dirname, 'public')));

// Keep track of connected users: { socketId: username }
const onlineUsers = {};

io.on('connection', (socket) => {
  console.log(`[+] New connection: ${socket.id}`);

  // 1. User sends their chosen username after connecting
  socket.on('join', (username) => {
    // Basic sanitization — trim and cap length
    const cleanName = String(username).trim().slice(0, 20) || 'anon';
    onlineUsers[socket.id] = cleanName;

    // Tell everyone else this user joined
    socket.broadcast.emit('system-message', `${cleanName} has connected to the network.`);

    // Send the updated user list to everyone
    io.emit('user-list', Object.values(onlineUsers));

    console.log(`[+] ${cleanName} joined (${socket.id})`);
  });

  // 2. Broadcast chat messages to everyone
  socket.on('chat-message', (msg) => {
    const username = onlineUsers[socket.id] || 'unknown';
    const payload = {
      username,
      text: String(msg).slice(0, 500), // cap message length
      time: new Date().toISOString(),
    };
    io.emit('chat-message', payload);
  });

  // 3. Typing indicator (optional nice-to-have)
  socket.on('typing', () => {
    const username = onlineUsers[socket.id];
    if (username) socket.broadcast.emit('typing', username);
  });

  // 4. Handle disconnects
  socket.on('disconnect', () => {
    const username = onlineUsers[socket.id];
    if (username) {
      delete onlineUsers[socket.id];
      socket.broadcast.emit('system-message', `${username} has disconnected.`);
      io.emit('user-list', Object.values(onlineUsers));
      console.log(`[-] ${username} disconnected (${socket.id})`);
    }
  });
});

server.listen(PORT, () => {
  console.log(`>> Server running at http://localhost:${PORT}`);
});
