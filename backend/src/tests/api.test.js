import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server.js';
import redisClient from '../lib/redis.js';

describe('Talko API Tests', () => {

    afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    if (redisClient && redisClient.isOpen) {
      await redisClient.quit();
    }
  });

  describe('System Health & Connection', () => {
    it('should return 200 OK and system status from /health route', async () => {
      const res = await request(app).get('/health'); 
      
      expect(res.statusCode).toBe(200); 
      expect(res.body.status).toBe('OK');
      expect(res.body.port).toBeDefined();
    });
  });

  describe('Security & Authentication Middleware', () => {
    it('should return 401 Unauthorized when accessing protected route without token', async () => {

        const res = await request(app).get('/api/auth/test'); 
      
      expect(res.statusCode).toBe(401); 
    });
  });
});