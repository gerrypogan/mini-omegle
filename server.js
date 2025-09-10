const express = require('express');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

app.use(express.static(__dirname + '/'));

let waitingUser = null;

io.on('connection', socket => {
  console.log('Nuevo usuario conectado');

  socket.on('join', () => {
    if (waitingUser) {
      // Emparejar usuarios
      waitingUser.emit('offer', { from: socket.id });
      socket.emit('offer', { from: waitingUser.id });
      waitingUser = null;
    } else {
      // Esperar a otro usuario
      waitingUser = socket;
    }
  });

  socket.on('disconnect', () => {
    console.log('Usuario desconectado');
    if (waitingUser === socket) {
      waitingUser = null;
    }
  });
});

server.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});

