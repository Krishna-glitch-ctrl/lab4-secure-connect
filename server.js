require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const noteRoutes = require('./routes/notes');
const appEvents = require('./events/appEvents');

const app = express();
const server = http.createServer(app);
const io = new Server(server);


app.use(express.json());
app.use(express.static('public')); 


app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);


io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('joinRoom', (room) => {
    socket.join(room);
    console.log(`${socket.id} joined room ${room}`);
  });

  socket.on('sendMessage', ({ room, username, message }) => {
    io.to(room).emit('receiveMessage', { username, message });
    appEvents.emit('chatMessage', { room, username, message });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});


const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    server.listen(PORT, () => {
      console.log(`[server] listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => console.error('MongoDB connection error:', err));