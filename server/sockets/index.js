const { Server } = require('socket.io');

function initSockets(httpServer, clientUrl = 'http://localhost:5173') {
  const io = new Server(httpServer, {
    cors: {
      origin: clientUrl,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join:user', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
      }
    });
  });

  return io;
}

module.exports = { initSockets };
