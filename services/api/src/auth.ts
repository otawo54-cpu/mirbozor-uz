import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '@mirbozor/shared';
import { env } from './env.js';
import { User } from './models/User.js';
import { HttpError } from './lib/http.js';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

interface TokenPayload {
  sub: string;
  role: Role;
}

export function signToken(user: { id: string; role: Role }): string {
  const payload: TokenPayload = { sub: user.id, role: user.role };
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] });
}

function readBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = readBearer(req);
    if (!token) throw new HttpError(401, 'Avtorizatsiya talab qilinadi');

    let payload: TokenPayload;
    try {
      payload = jwt.verify(token, env.jwtSecret) as TokenPayload;
    } catch {
      throw new HttpError(401, "Token yaroqsiz yoki muddati o'tgan");
    }

    const user = await User.findById(payload.sub);
    if (!user) throw new HttpError(401, 'Foydalanuvchi topilmadi');

    req.user = {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role as Role,
    };
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new HttpError(401, 'Avtorizatsiya talab qilinadi'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new HttpError(403, "Bu amal uchun ruxsat yo'q"));
      return;
    }
    next();
  };
}

export function currentUser(req: Request): AuthUser {
  if (!req.user) throw new HttpError(401, 'Avtorizatsiya talab qilinadi');
  return req.user;
}
