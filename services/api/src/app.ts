import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { env } from './env.js';
import { dbStatus, isDbReady } from './db.js';
import { HttpError } from './lib/http.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';

export const app = express();

app.disable('x-powered-by');
app.use(
  cors({
    origin(origin, callback) {
      // server-server so'rovlar (origin yo'q) va dev muhitda hammasi ruxsat etiladi
      if (!origin || !env.isProduction || env.clientOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS: ${origin} ruxsat etilmagan`));
    },
  }),
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'mirbozor-api',
    db: dbStatus(),
    uptime: Math.round(process.uptime()),
  });
});

/** Ma'lumotlar bazasi ulanmagan bo'lsa, aniq 503 qaytaramiz (demo UI ishlashda davom etadi). */
function requireDatabase(_req: Request, res: Response, next: NextFunction): void {
  if (!isDbReady()) {
    res.status(503).json({ error: "Ma'lumotlar bazasi hali ulanmagan. MONGODB_URI ni tekshiring." });
    return;
  }
  next();
}

app.use('/api/auth', requireDatabase, authRoutes);
app.use('/api', requireDatabase, catalogRoutes);
app.use('/api', requireDatabase, productRoutes);
app.use('/api', requireDatabase, orderRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint topilmadi' });
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  if (error instanceof Error && 'name' in error && error.name === 'ValidationError') {
    res.status(400).json({ error: "Ma'lumot tekshiruvdan o'tmadi" });
    return;
  }

  if (error instanceof Error && 'code' in error && (error as { code?: number }).code === 11000) {
    res.status(409).json({ error: 'Bunday yozuv allaqachon mavjud' });
    return;
  }

  console.error('[api] kutilmagan xato:', error);
  res.status(500).json({ error: 'Server xatosi' });
});
