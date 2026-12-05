import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import portfolioRoutes from '../server/routes/portfolioRoutes.js';
import Portfolio from '../server/models/Portfolio.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Cached database connection promise for Vercel serverless functions
let cachedPromise = globalThis.__portfolioMongoPromise || null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  if (mongoose.connection.readyState === 2 && cachedPromise) {
    await cachedPromise;
    return mongoose.connection.readyState === 1;
  }

  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI || MONGODB_URI.includes('<username>')) {
    console.error('Vercel Serverless: MONGODB_URI is missing or uses placeholder.');
    return false;
  }

  try {
    if (!cachedPromise) {
      cachedPromise = mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      }).finally(() => {
        cachedPromise = null;
        globalThis.__portfolioMongoPromise = null;
      });
      globalThis.__portfolioMongoPromise = cachedPromise;
    }
    await cachedPromise;
    console.log('Vercel Serverless: Successfully connected to MongoDB Atlas!');
    return mongoose.connection.readyState === 1;
  } catch (err) {
    console.error('Vercel Serverless: MongoDB Atlas Connection Error:', err.message);
    return false;
  }
};

// Ensure database connection is ready before processing requests
app.use(async (req, res, next) => {
  await connectDB();
  next();
});

// Routes
app.use('/api/portfolio', portfolioRoutes);

// Base API route check
app.get('/api', (req, res) => {
  res.json({ status: 'online', message: 'Portfolio MongoDB Backend API Server Running on Vercel' });
});

export default app;
