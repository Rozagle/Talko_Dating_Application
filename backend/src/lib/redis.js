import { createClient } from 'redis';
import { config } from '../config/env.js';

let redisClient;

const connectRedis = async () => {
  try {
    redisClient = createClient({ url: config.redisUrl });

    redisClient.on('error', err => console.error('Redis Client Error:', err));
    redisClient.on('connect', () => console.log('✅ Redis connected successfully'));

    await redisClient.connect();
    console.log('🚀 Redis is ready (cache enabled)');
  } catch (err) {
    console.warn('⚠️  Redis connection failed. Cache disabled, application continues running...');
    redisClient = null; // continue without cache
  }
};

await connectRedis();

export default redisClient;