import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { ZohoDeskService, ZohoDeskAPIConnection } from './src/services/zohoService';
import { authRouter } from './src/server/authRoutes';

async function startServer() {
  const app = express();
  const port = 3000;

  app.use(express.json());

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', system: 'SIIL Fundación Carlos Slim' });
  });

  // Autenticación con JWT firmado y aprobación de cuentas por Administrador
  app.use(authRouter);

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
