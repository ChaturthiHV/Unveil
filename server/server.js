require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSockets } = require('./sockets');
const { startRankingCron } = require('./jobs/rankingJob');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  const httpServer = http.createServer(app);
  const io = initSockets(httpServer, process.env.CLIENT_URL);
  app.set('io', io);

  if (process.env.NODE_ENV !== 'test') {
    startRankingCron();
  }

  httpServer.listen(PORT, () => {
    console.log(`UNVEIL server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start UNVEIL server:', err);
  process.exit(1);
});
