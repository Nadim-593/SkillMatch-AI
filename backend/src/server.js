require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const { validateEnv } = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const healthRouter = require('./routes/health');
const authRouter = require('./routes/auth');
const cvRouter = require('./routes/cv');
const candidateRouter = require('./routes/candidates');
const matchRouter = require('./routes/matches');
const jobRouter = require('./routes/jobs');
const { seedLearningResources } = require('./config/seedResources');
const { seedSampleJobs } = require('./config/seedJobs');

// Validate environment variables
validateEnv();

const app = express();

// Trust reverse proxy (Render) for accurate client IP & rate limiting
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS — support comma-separated CLIENT_URL / FRONTEND_URL, deployed Vercel frontend, and local dev
const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '');
const envOrigins = [process.env.CLIENT_URL, process.env.FRONTEND_URL]
  .filter(Boolean)
  .flatMap((val) => val.split(','))
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set([
  ...envOrigins,
  'https://skill-match-ai-eosin.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }
    if (allowedOrigins.has(normalizeOrigin(origin))) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting — global
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use(globalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api/v1/health', healthRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/cvs', cvRouter);
app.use('/api/v1/candidates', candidateRouter);
app.use('/api/v1/matches', matchRouter);
app.use('/api/v1/jobs', jobRouter);

// 404 and error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    try {
      await seedLearningResources();
      await seedSampleJobs();
    } catch (e) {
      console.warn('[WARN] Seeding warning:', e.message);
    }

    app.listen(PORT, () => {
      console.log(`[INFO] Express server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('[FATAL] Failed to start server:', err.message);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;
