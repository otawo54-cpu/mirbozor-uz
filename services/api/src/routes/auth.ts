import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, HttpError, parseBody } from '../lib/http.js';
import { requireAuth, signToken, currentUser } from '../auth.js';
import { hashPassword, toPublicUser, User, verifyPassword } from '../models/User.js';

import { ADMIN_EMAIL, ADMIN_LOGIN } from '../fixedAdmin.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, "Ism kamida 2 belgi").max(60),
  email: z.string().trim().toLowerCase().email("Email formati noto'g'ri"),
  password: z.string().min(6, "Parol kamida 6 belgi"),
  // admin rolini faqat bazadan (seed) berish mumkin
  role: z.enum(['buyer', 'seller']).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.union([z.literal(ADMIN_LOGIN), z.string().email()])),
  password: z.string().min(1, 'Parolni kiriting'),
});

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = parseBody(registerSchema, req.body);
    if (data.email === ADMIN_EMAIL) throw new HttpError(409, "Bu hisob manzili band.");

    const existing = await User.findOne({ email: data.email });
    if (existing) throw new HttpError(409, 'Bu email allaqachon ro\'yxatdan o\'tgan');

    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash: await hashPassword(data.password),
      role: data.role ?? 'buyer',
    });

    res.status(201).json({
      token: signToken({ id: String(user._id), role: user.role as 'buyer' | 'seller' }),
      user: toPublicUser(user),
    });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const data = parseBody(loginSchema, req.body);

    const fixedAdmin = data.email === ADMIN_LOGIN || data.email === ADMIN_EMAIL;
    const user = await User.findOne(fixedAdmin
      ? { email: ADMIN_EMAIL, role: 'admin' }
      : { email: data.email }).select('+passwordHash');
    if (!user) throw new HttpError(401, "Email yoki parol noto'g'ri");

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) throw new HttpError(401, "Email yoki parol noto'g'ri");

    res.json({
      token: signToken({ id: String(user._id), role: user.role as 'admin' | 'seller' | 'buyer' }),
      user: toPublicUser(user),
    });
  }),
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const user = await User.findById(auth.id);
    if (!user) throw new HttpError(404, 'Foydalanuvchi topilmadi');
    res.json({ user: toPublicUser(user) });
  }),
);

export default router;
