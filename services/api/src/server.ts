import { createServer } from 'node:http';
import { app } from './app.js';
import { connectDatabase, disconnectDatabase } from './db.js';
import { assertEnv, env } from './env.js';

import { provisionFixedAdmin } from './fixedAdmin.js';

assertEnv();

const server = createServer(app);

server.listen(env.port, () => {
  console.log(`[api] MIRBOZOR API http://localhost:${env.port} (${env.nodeEnv})`);
});

connectDatabase()
  .then(async () => {
    console.log('[api] MongoDB ulandi');
    try {
      await provisionFixedAdmin(process.env.MIRBOZOR_ADMIN_PASSWORD_HASH);
    } catch (error) {
      console.error('[api] Admin hisobini tayyorlashda xato:', error instanceof Error ? error.message : 'noma’lum xato');
    }
  })
  .catch((error: unknown) => {
    console.error('[api] MongoDB ga ulanib bo\'lmadi:', error instanceof Error ? error.message : error);
    console.error('[api] Katalog/auth/buyurtma endpointlari 503 qaytaradi. .env dagi MONGODB_URI ni tekshiring.');
  });

async function shutdown(signal: string): Promise<void> {
  console.log(`[api] ${signal} — server yopilmoqda`);
  server.close();
  try {
    await disconnectDatabase();
  } finally {
    process.exit(0);
  }
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
