import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { config } from '../config/env.js';

dotenv.config();

export const connectDB = async (retries = 5) => {
  for (let i = 0; i < retries; i++) {
    try {
      await mongoose.connect(config.mongoUri, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });
      console.log('MongoDB Atlas connection successful!');
      return;
    } catch (error) {
      console.error(` MongoDB connection attempt ${i + 1}/${retries} failed:`, error.message);
      
      if (i === retries - 1) {
        console.error('MongoDB connection failed on the final attempt.');
        process.exit(1);
      }
      
      await new Promise(res => setTimeout(res, 3000)); 
    }
  }
};