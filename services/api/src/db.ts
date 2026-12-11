import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase(): Promise<void> {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI berilmagan (.env faylini tekshiring)');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 8000,
  });
}

export function isDbReady(): boolean {
  return mongoose.connection.readyState === 1;
}

export function dbStatus(): 'ulanmagan' | 'ulanmoqda' | 'ulangan' | 'uzilgan' {
  switch (mongoose.connection.readyState) {
    case 0:
      return 'ulanmagan';
    case 1:
      return 'ulangan';
    case 2:
      return 'ulanmoqda';
    default:
      return 'uzilgan';
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
