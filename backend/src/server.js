import dns from 'dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { config } from './config/env.js';
import { apiLimiter, authLimiter } from './middleware/rateLimiter.js';
import { connectDB } from './DB/db.js';
import redisClient from './lib/redis.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import chatRoutes from './routes/chat.routes.js';

dotenv.config();

const app = express();

app.set('trust proxy', 1); 
app.use(helmet());
app.use(mongoSanitize());

app.use(cors({
  origin: config.clientUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

// Rate limiting
app.use('/api/auth', authLimiter);
app.use('/api', apiLimiter);

// ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/chat', chatRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    environment: config.nodeEnv,
    port: config.port,
    redis: redisClient ? redisClient.isOpen : false,
    mongo: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global Error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    ...(config.nodeEnv === 'development' && { stack: err.stack })
  });
});

const startServer = async () => {
  try {
    await connectDB();
    if (redisClient) await redisClient.ping();

    console.log('✅ Redis connected successfully');
    console.log('✅ MongoDB Atlas connection successful!');

    app.listen(config.port, () => {
      console.log(` Server running on port ${config.port}`);
      console.log(` Environment: ${config.nodeEnv}`);
      console.log(` Health check: http://localhost:${config.port}/health`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

if (config.nodeEnv !== 'test') {
  startServer();
}
const gracefulShutdown = async () => {
  console.log('Shutdown signal received. Closing connections...');

  try {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed safely.');

    if (redisClient) {
      await redisClient.quit();
      console.log('✅ Redis connection closed safely.');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

export default app;