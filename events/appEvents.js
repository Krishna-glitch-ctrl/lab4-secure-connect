const EventEmitter = require('events');

const appEvents = new EventEmitter();

appEvents.on('userRegistered', (username) => {
  console.log(`[EVENT] New user registered: ${username}`);
});

appEvents.on('noteCreated', (title, userId) => {
  console.log(`[EVENT] Note "${title}" created by user ${userId}`);
});

appEvents.on('chatMessage', ({ room, username, message }) => {
  console.log(`[${room}] ${username}: ${message}`);
});

module.exports = appEvents;