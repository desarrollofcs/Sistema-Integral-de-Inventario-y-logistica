/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response } from 'express';
import { timingSafeEqual } from 'crypto';
import { rateLimit } from 'express-rate-limit';
import { signSiilJwt, verifySiilJwt } from './authConfig';
import {
  authenticateToken,
  requireRole,
  AuthenticatedRequest,
} from './authMiddleware';
import { CuentasStore, esRolValido } from './cuentasStore';
import { TokenBlacklist } from './tokenBlacklist';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_STR = 500;

function esStringValido(val: unknown, maxLen = MAX_STR): val is string {
  return typeof val === 'string' && val.length > 0 && val.length <= maxLen;
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Demasiados intentos de inicio de sesión. Intenta de nuevo en 15 minutos.' },
});

export const authRouter = Router();

/**
 * Cuentas de prueba opcionales para desarrollo local.
 * Se activan solo con SIIL_ENABLE_DEMO_LOGIN=true y se definen en SIIL_DEMO_USERS con el formato
 *   correo|contraseña|Nombre completo;correo2|contraseña2|Nombre 2
 * Ninguna credencial vive en el código. La cuenta igualmente debe estar aprobada por un Administrador.
 */
function buscarCuentaDemo(email: string, password: string): { userId: string; nombre: string } | null {
  if (process.env.SIIL_ENABLE_DEMO_LOGIN !== 'true') return null;
  const definidas = (process.env.SIIL_DEMO_USERS || '').split(';');
  for (const def of definidas) {
    const [correo, clave, nombre] = def.split('|').map((s) => s?.trim() ?? '');
    if (!correo || !clave || clave.length < 8) continue;
    const a = Buffer.from(clave);
    const b = Buffer.from(String(password));
    if (correo.toLowerCase() === email && a.length === b.length && timingSafeEqual(a, b)) {
      return { userId: `usr-demo-${correo.split('@')[0]}`, nombre: nombre || correo };
    }
  }
  return null;
}

// ==========================================
// 1. Endpoint de Inicio de Sesión
// ==========================================
authRouter.post('/api/auth/login', loginLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};

    if (!esStringValido(email, 254) || !esStringValido(password, 128)) {
      return res.status(400).json({
        success: false,
        error: 'Correo electrónico y contraseña requeridos.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_RE.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Formato de correo electrónico inválido.',
      });
    }

    // Verificación contra el servicio externo oficial de Salud Inteligente si está disponible
    let authenticated = false;
    let externalUserId = '';
    let fullName = 'Usuario SIIL';
    let photo: string | null = null;

    try {
      const fcsRes = await fetch('https://api.fcs-monitoreo.com/covid-19/v1/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });

      if (fcsRes.ok) {
        const data: any = await fcsRes.json().catch(() => ({}));
        if (data.token) {
          authenticated = true;
          externalUserId = String(data.user_id || `fcs-${Date.now()}`);
          fullName = data.user_name || 'Usuario';

          // Consulta complementaria de perfil
          if (data.user_id) {
            try {
              const userRes = await fetch(
                `https://api.fcs-monitoreo.com/covid-19/v2/users/${data.user_id}`,
                {
                  method: 'POST',
                  headers: { Authorization: `Bearer ${data.token}` },
                }
              );
              if (userRes.ok) {
                const userData: any = await userRes.json();
                const info = userData?.data;
                if (info) {
                  if (info.nombre) {
                    fullName = info.paterno
                      ? `${info.nombre} ${info.paterno}`
                      : info.nombre;
                  }
                  const perfilPhoto =
                    info.fotos?.perfil || info.foto_perfil || info.foto || info.avatar;
                  if (perfilPhoto && typeof perfilPhoto === 'string') {
                    photo = perfilPhoto.startsWith('http')
                      ? perfilPhoto
                      : `https://api.fcs-monitoreo.com/${perfilPhoto.replace(/^\//, '')}`;
                  }
                }
              }
            } catch {
              // En caso de falla en obtención de perfil extendido, se continúa con los datos base
            }
          }
        }
      }
    } catch {
      // Servicio externo no disponible en este entorno; continúa con verificación institucional
    }

    // Cuentas de prueba locales: apagadas por defecto. Solo se activan con
    // SIIL_ENABLE_DEMO_LOGIN=true y se leen de SIIL_DEMO_USERS en el .env (nunca del código).
    if (!authenticated) {
      const demo = buscarCuentaDemo(normalizedEmail, password);
      if (demo) {
        authenticated = true;
        externalUserId = demo.userId;
        fullName = demo.nombre;
      }
    }

    if (!authenticated) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas.',
      });
    }

    // Toda cuenta debe ser aprobada por un Administrador antes de recibir sesión
    const cuenta = CuentasStore.registrarAcceso(normalizedEmail, fullName, externalUserId);
    if (cuenta.estado !== 'Aprobada' || !cuenta.rol) {
      return res.status(403).json({
        success: false,
        cuentaPendiente: true,
        estado: cuenta.estado,
        nombre: cuenta.nombre,
        email: cuenta.email,
        solicitadaEn: cuenta.solicitadaEn,
        motivo: cuenta.motivo || null,
        error:
          cuenta.estado === 'Rechazada'
            ? 'Tu solicitud de acceso a SIIL fue rechazada.'
            : 'Tu cuenta está pendiente de aprobación por un Administrador de SIIL.',
      });
    }

    // El rol lo asigna el Administrador al aprobar la cuenta
    const authoritativeRole = cuenta.rol;

    // Firmar criptográficamente el JWT con 'jose'
    const signedToken = await signSiilJwt({
      userId: externalUserId,
      email: normalizedEmail,
      userName: fullName,
      role: authoritativeRole,
    });

    return res.json({
      success: true,
      token: signedToken,
      userId: externalUserId,
      userName: fullName,
      userPhoto: photo,
      email: normalizedEmail,
      role: authoritativeRole,
    });
  } catch (error) {
    // Nunca registrar contraseñas ni tokens en logs
    console.error('[SIIL Auth] Error en proceso de autenticación');
    return res.status(500).json({
      success: false,
      error: 'Error interno en el servicio de autenticación.',
    });
  }
});

// ==========================================
// 2. Endpoint de Validación Criptográfica de Sesión
// ==========================================
authRouter.post('/api/auth/validate-session', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Token no proporcionado.',
    });
  }

  // Verificación criptográfica estricta con 'jose'
  const verification = await verifySiilJwt(token);

  if (!verification.isValid || !verification.payload) {
    return res.status(401).json({
      success: false,
      isSessionRejected: true,
      error: verification.error || 'Firma criptográfica inválida o sesión expirada.',
    });
  }

  const email = (verification.payload.email as string) || '';
  const cuenta = CuentasStore.obtener(email);
  if (!cuenta || cuenta.estado !== 'Aprobada' || !cuenta.rol) {
    return res.status(403).json({
      success: false,
      isSessionRejected: true,
      cuentaPendiente: true,
      error: 'Tu cuenta ya no está aprobada para usar SIIL.',
    });
  }
  const authoritativeRole = cuenta.rol;

  return res.json({
    success: true,
    message: 'Sesión activa y firma criptográfica verificada.',
    user: {
      id: verification.payload.userId || verification.payload.sub,
      email,
      name: verification.payload.userName,
      role: authoritativeRole,
    },
    role: authoritativeRole,
  });
});

// ==========================================
// 3. Endpoint de Cierre de Sesión
// ==========================================
authRouter.post('/api/auth/logout', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (token) {
    const result = await verifySiilJwt(token);
    if (result.isValid && result.payload) {
      const email = (result.payload.email as string) || '';
      const iat = result.payload.iat ?? 0;
      const expMs = result.payload.exp ? result.payload.exp * 1000 : Date.now() + 8 * 60 * 60 * 1000;
      TokenBlacklist.add(email, iat, expMs);
    }
  }
  return res.json({
    success: true,
    message: 'Sesión cerrada exitosamente.',
  });
});

// ==========================================
// 4. Endpoints Sensibles Protegidos con RBAC
// ==========================================

// Consulta de perfil de sesión autenticada
authRouter.get(
  '/api/auth/me',
  authenticateToken,
  (req: AuthenticatedRequest, res: Response) => {
    return res.json({
      success: true,
      user: req.user,
    });
  }
);

// Autorización formal de baja de inventario (Exclusivo Administrador)
authRouter.post(
  '/api/inventario/bajas/:id/autorizar',
  authenticateToken,
  requireRole(['Administrador']),
  (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id?.slice(0, 100);
    const observaciones = esStringValido(req.body?.observaciones) ? req.body.observaciones : 'Autorización concedida.';

    return res.json({
      success: true,
      message: `Baja [${id}] autorizada formalmente por el Administrador.`,
      solicitudId: id,
      autorizadoPor: req.user?.name,
      emailAutorizador: req.user?.email,
      rolVerificado: req.user?.role,
      observaciones,
      fechaAutorizacion: new Date().toISOString(),
    });
  }
);

// Rechazo formal de baja de inventario (Exclusivo Administrador)
authRouter.post(
  '/api/inventario/bajas/:id/rechazar',
  authenticateToken,
  requireRole(['Administrador']),
  (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id?.slice(0, 100);
    const motivoRechazo = esStringValido(req.body?.motivoRechazo) ? req.body.motivoRechazo : 'Rechazado tras revisión técnica.';

    return res.json({
      success: true,
      message: `Baja [${id}] rechazada formalmente por el Administrador.`,
      solicitudId: id,
      rechazadoPor: req.user?.name,
      motivoRechazo,
      fechaResolucion: new Date().toISOString(),
    });
  }
);

// Modificación o reclasificación de existencias (Administrador o Colaborador)
authRouter.post(
  '/api/inventario/existencias/:id/modificar',
  authenticateToken,
  requireRole(['Administrador', 'Colaborador']),
  (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id?.slice(0, 100);
    return res.json({
      success: true,
      message: `Existencia [${id}] actualizada conforme a permisos de [${req.user?.role}].`,
      modificadoPor: req.user?.name,
      rolVerificado: req.user?.role,
    });
  }
);

// ==========================================
// 5. Administración de cuentas de acceso (Exclusivo Administrador)
// ==========================================
authRouter.get(
  '/api/admin/cuentas',
  authenticateToken,
  requireRole(['Administrador']),
  (_req: AuthenticatedRequest, res: Response) => {
    return res.json({ success: true, cuentas: CuentasStore.listar() });
  }
);

authRouter.post(
  '/api/admin/cuentas/aprobar',
  authenticateToken,
  requireRole(['Administrador']),
  (req: AuthenticatedRequest, res: Response) => {
    const { email, rol } = req.body || {};
    if (!esStringValido(email, 254) || !esRolValido(rol)) {
      return res.status(400).json({ success: false, error: 'Indica la cuenta y un rol válido.' });
    }
    const cuenta = CuentasStore.aprobar(String(email).trim().toLowerCase(), rol, req.user?.email || 'Administrador');
    if (!cuenta) return res.status(404).json({ success: false, error: 'Cuenta no encontrada.' });
    return res.json({ success: true, cuenta });
  }
);

authRouter.post(
  '/api/admin/cuentas/rechazar',
  authenticateToken,
  requireRole(['Administrador']),
  (req: AuthenticatedRequest, res: Response) => {
    const { email, motivo } = req.body || {};
    if (!esStringValido(email, 254)) return res.status(400).json({ success: false, error: 'Indica la cuenta.' });
    if (String(email).trim().toLowerCase() === req.user?.email) {
      return res.status(400).json({ success: false, error: 'No puedes rechazar tu propia cuenta.' });
    }
    const cuenta = CuentasStore.rechazar(String(email), req.user?.email || 'Administrador', motivo);
    if (!cuenta) return res.status(404).json({ success: false, error: 'Cuenta no encontrada.' });
    return res.json({ success: true, cuenta });
  }
);