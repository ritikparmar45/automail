const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { ensureSeedData } = require('./seed/seedData');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const startupRoutes = require('./routes/startupRoutes');
const founderRoutes = require('./routes/founderRoutes');
const matchingRoutes = require('./routes/matchingRoutes');
const emailRoutes = require('./routes/emailRoutes');
const outreachRoutes = require('./routes/outreachRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

dotenv.config();

const app = express();

const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

if (process.env.VERCEL_URL) {
  configuredOrigins.push(`https://${process.env.VERCEL_URL}`);
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (
        configuredOrigins.includes(normalized) ||
        normalized.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    return res.json({ status: 'ok', service: 'FounderReach AI API', dbConnected: true });
  } catch (error) {
    return res.status(503).json({
      status: 'degraded',
      service: 'FounderReach AI API',
      dbConnected: false,
      message: error.message,
    });
  }
});

// Ensure MongoDB connection and initial seed on serverless cold starts
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    await ensureSeedData();
    return next();
  } catch (error) {
    return next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/startups', startupRoutes);
app.use('/api/founders', founderRoutes);
app.use('/api/matching', matchingRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/outreach', outreachRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/settings', settingsRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await ensureSeedData();
    app.listen(PORT, () => {
      console.log(`FounderReach AI server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
