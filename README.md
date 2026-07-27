# Hacker Terminal Chat

A real-time, multi-user chat app with a green-on-black hacker/terminal theme.
Built with **Node.js + Express + Socket.io** on the backend, plain HTML/CSS/JS on the frontend.

## How it works

- **server.js** — runs the web server and manages Socket.io connections. Keeps track of
  who's online in memory (`onlineUsers`), and broadcasts messages to every connected client.
- **public/index.html** — the two screens: a login/handle screen and the main chat terminal.
- **public/style.css** — the hacker theme: green monospace text, scanline glow, terminal borders.
- **public/client.js** — connects to the server via Socket.io, sends/receives messages,
  updates the online users list, and renders the Matrix-style falling character background.

## Setup

1. Make sure you have [Node.js](https://nodejs.org) installed (v18+ recommended).
2. Open a terminal in this folder and install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open your browser to:
   ```
   http://localhost:3000
   ```
5. Open a **second browser tab** (or a second device on the same network) and connect with
   a different handle — you'll see real-time messages appear in both.

## How the real-time part actually works (for your understanding)

- The browser and server keep an open **WebSocket connection** via Socket.io (instead of the
  browser having to repeatedly ask the server "any new messages?").
- When a user sends a message, the browser emits a `chat-message` event to the server.
- The server receives it and immediately re-broadcasts (`io.emit`) that event to **every**
  connected browser — including the sender, so all clients render the same state.
- The same pattern is used for join/disconnect events (`system-message`) and the online
  user list (`user-list`).

## Ideas to extend it yourself (good practice exercises)

- Add persistent chat history using a database (SQLite is easiest to start with) so messages
  survive a server restart.
- Add private/direct messages between two specific users.
- Add chat "rooms" or channels instead of one global room.
- Add basic authentication instead of free-text handles.
- Rate-limit messages per user to prevent spam.

## Notes

- This is a learning/personal project setup — it has no authentication and no persistent
  storage, so it's not meant to be exposed to the public internet as-is.
- Usernames and messages are trimmed and length-capped server-side, and messages are
  HTML-escaped client-side to prevent basic injection issues, but this hasn't been
  hardened for production use.
