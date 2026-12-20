import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import dns from "node:dns";

import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
import pathRoutes from './routes/pathRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import storyRoutes from './routes/storyRoutes.js';
import { handleRazorpayWebhook } from './controllers/subscriptionController.js';
import { protect, admin } from './middleware/authMiddleware.js';

// Load env vars from the backend folder regardless of the command cwd
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });


dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Middleware (capture raw body for Razorpay webhook HMAC verification)
app.use(express.json({
  limit: '10mb',
  verify: (req, res, buf) => {
    if (req.originalUrl === '/api/webhooks/razorpay') {
      req.rawBody = buf.toString('utf8');
    }
  }
}));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
// Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(cors(
  allowedOrigins.length
    ? {
        origin: (origin, callback) => {
          const cleanOrigin = origin ? origin.replace(/\/$/, '') : '';
          if (!cleanOrigin || allowedOrigins.includes(cleanOrigin)) {
            return callback(null, true);
          }
          return callback(new Error('Not allowed by CORS'));
        },
        credentials: true
      }
    : undefined
));

// Cached MongoDB connection for both traditional servers and Vercel serverless
let dbConnectPromise = null;
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured.');
  }
  if (!dbConnectPromise) {
    dbConnectPromise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .then(() => {
        console.log('MongoDB connected successfully');
      })
      .catch((err) => {
        dbConnectPromise = null;
        console.error('MongoDB connection error:', err.message);
        throw err;
      });
  }
  await dbConnectPromise;
};

// Ensure DB is connected before any /api/* route runs (skip OPTIONS preflight)
app.use('/api', async (req, res, next) => {
  if (req.method === 'OPTIONS') return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(503).json({
      message: 'Database connection unavailable. Check MONGODB_URI and MongoDB Atlas Network Access (0.0.0.0/0).',
      detail: process.env.NODE_ENV === 'production' ? undefined : err.message
    });
  }
});

// Webhook Route (verified via HMAC SHA256 using rawBody)
app.post('/api/webhooks/razorpay', handleRazorpayWebhook);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/paths', pathRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// Middleware to ensure all API errors return JSON, not HTML
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// Basic Route for testing
app.get('/', (req, res) => {
  res.send('PathPilot Backend API is running');
});

// Debug Route (disabled in production; admin-only in development)
if (process.env.NODE_ENV !== 'production') {
  app.get('/api/debug-users', protect, admin, async (req, res) => {
    try {
      const users = await mongoose.model('User').find({}).select('-password');
      res.json({ count: users.length, users });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}

// 404 API Handler
app.use((req, res, next) => {
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ message: `API Route ${req.originalUrl} not found` });
  }
  next();
});

// Database Connection
const PORT = process.env.PORT || 5005;

// Start server when running outside Vercel serverless
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

connectDB().catch((err) => {
  console.error('Initial MongoDB connection error:', err.message);
});

export default app;
