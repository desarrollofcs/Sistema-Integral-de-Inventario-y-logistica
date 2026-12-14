import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { ZohoDeskService, ZohoDeskAPIConnection } from './src/services/zohoService';
import { authRouter } from './src/server/authRoutes';
import { makeGenericAPIRouteHandler } from '@keystatic/core/api/generic';
import keystaticConfig from './keystatic.config';

async function startServer() {
  const app = express();
  const port = 3000;

  app.use(express.json({ limit: '1mb' }));

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', system: 'SIIL Fundación Carlos Slim' });
  });

  // Autenticación con JWT firmado y aprobación de cuentas por Administrador
  app.use(authRouter);

  // Keystatic CMS — API routes (solo en desarrollo)
  const keystaticHandler = makeGenericAPIRouteHandler({ config: keystaticConfig });
  app.all('/api/keystatic/*', (req, res, next) => {
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({ error: 'No disponible en producción' });
    }
    next();
  }, async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const request = new Request(url.toString(), {
      method: req.method,
      headers: new Headers(req.headers as Record<string, string>),
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
    });
    const response = await keystaticHandler(request);
    res.status(response.status ?? 200);
    if (response.headers) {
      const h = response.headers;
      if (typeof h.forEach === 'function') {
        h.forEach((value: string, key: string) => res.setHeader(key, value));
      } else if (typeof h === 'object') {
        for (const [key, value] of Object.entries(h)) {
          res.setHeader(key, value as string);
        }
      }
    }
    const body = typeof response.body === 'string' ? response.body
      : typeof response.text === 'function' ? await response.text()
      : JSON.stringify(response.body ?? '');
    res.send(body);
  });

  // Zoho Desk Integration Endpoint (Fetches year 2026 tickets for Fallas de Equipo)
  app.get('/api/zoho/tickets', async (req, res) => {
    try {
      // Consultar el periodo 2026 completo (01 Jan 2026 - 31 Dec 2026) para traer los 66 tickets de Zoho Desk
      const startIso = '2026-01-01T00:00:00.000Z';
      const endIso = '2026-12-31T23:59:59.000Z';
      const tickets = await ZohoDeskAPIConnection.fetchTickets({
        createdTimeRange: `${startIso},${endIso}`,
        limit: 100
      });
      res.json({ success: true, count: tickets.length, tickets });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Error al consultar Zoho Desk' });
    }
  });

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  app.listen(port, () => {
    console.log(`SIIL Dev Server running on http://localhost:${port}`);
  });
}

startServer();
