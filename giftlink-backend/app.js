require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const connectToDatabase = require('./models/db');
const logger = require('./logger');
const giftRoutes = require('./routes/giftRoutes');
const searchRoutes = require('./routes/searchRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const port = process.env.PORT || 3060;

app.use(cors());
app.use(express.json());
app.use(pinoHttp({ logger, redact: ['req.headers.authorization'] }));

app.use('/api/gifts', giftRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.send('GiftLink API is running');
});

// Express recognises an error handler by its four arguments.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) logger.error(err);
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
});

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set. Copy .env.sample to .env and fill it in.');
  }
  await connectToDatabase();
  logger.info('Connected to MongoDB');
  app.listen(port, () => logger.info(`Server running on port ${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    logger.fatal(error);
    process.exit(1);
  });
}

module.exports = app;
