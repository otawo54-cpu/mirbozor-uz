import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// services/api/src/env.ts → services/api → repo ildizi
const here = path.dirname(fileURLToPath(import.meta.url));
const apiRoot = path.resolve(here, '..');
const repoRoot = path.resolve(here, '../../..');

// birinchi yuklangan qiymat ustun turadi: services/api/.env keyin repo .env
dotenv.config({ path: path.join(apiRoot, '.env') });
dotenv.config({ path: path.join(repoRoot, '.env') });

const toNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const nodeEnv = process.env.NODE_ENV ?? 'development';
const fallbackSecret = 'dev-only-change-me-please-32-characters';

if (!process.env.JWT_SECRET && nodeEnv === 'production') {
  throw new Error('JWT_SECRET production muhitida majburiy');
}

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: toNumber(process.env.PORT, 4000),
  mongoUri: process.env.MONGODB_URI ?? '',
  jwtSecret: process.env.JWT_SECRET ?? fallbackSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  clientOrigins: (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};

if (!process.env.JWT_SECRET) {
  console.warn("[api] JWT_SECRET berilmagan — faqat dev uchun zaxira kalit ishlatilmoqda.");
}

export function assertEnv(): void {
  if (!env.mongoUri) {
    console.warn('[api] MONGODB_URI berilmagan — ma\'lumotlar bazasi funksiyalari 503 qaytaradi.');
  }
  if (env.jwtSecret.length < 32) {
    console.warn('[api] JWT_SECRET 32 belgidan qisqa — ishlab chiqarishda almashtiring.');
  }
}
