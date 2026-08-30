import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import errorHandler from './middleware/errorHandler.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Validate critical environment configurations
if (!process.env.JWT_SECRET) {
  console.warn('⚠️ WARNING: JWT_SECRET is not set in environment variables. Falling back to development secret.');
}
if (!process.env.MONGODB_URI) {
  console.warn('⚠️ NOTICE: MONGODB_URI is not set. Defaulting to local mongodb://localhost:27017/citizen_complaints');
}
if (!process.env.ANTHROPIC_API_KEY) {
  console.log('ℹ️ NOTICE: ANTHROPIC_API_KEY is not configured. AI briefing will use deterministic fallback engine.');
}

// Allowed CORS origins
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server health checks)
      if (!origin) {
        return callback(null, true);
      }

      // Check if origin matches allowed list or if in development mode
      if (allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }

      return callback(new Error(`CORS Error: Origin ${origin} is not permitted.`));
    },
    credentials: true,
  })
);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images and media statically for local and hackathon testing
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint (deployment-ready)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Citizen Complaint Portal API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount modular API routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/ai', aiRoutes);

// Centralized error handling middleware
app.use(errorHandler);

// Connect to MongoDB & Start Server
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/citizen_complaints';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
  });

app.listen(PORT, () => {
  console.log(`🚀 Citizen Complaint Portal Server running on port ${PORT}`);
});

export default app;
