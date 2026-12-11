import bcrypt from 'bcryptjs';
import { Schema, model } from 'mongoose';
import type { Role, UserPublic } from '@mirbozor/shared';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'seller', 'buyer'], default: 'buyer' },
    level: { type: Number, default: 1, min: 1 },
    xp: { type: Number, default: 0, min: 0 },
    coins: { type: Number, default: 250, min: 0 },
  },
  { timestamps: true },
);

export const User = model('User', userSchema);

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface PublicUserSource {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  level: number;
  xp: number;
  coins: number;
  createdAt: Date;
}

export function toPublicUser(user: PublicUserSource): UserPublic {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role as Role,
    level: user.level,
    xp: user.xp,
    coins: user.coins,
    createdAt: user.createdAt.toISOString(),
  };
}
