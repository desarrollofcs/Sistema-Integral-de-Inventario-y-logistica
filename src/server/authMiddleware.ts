/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response, NextFunction } from 'express';
import { verifySiilJwt, resolveAuthoritativeRole, SiilRole } from './authConfig';
import { CuentasStore } from './cuentasStore';
import { TokenBlacklist } from './tokenBlacklist';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: SiilRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

/**
 * Middleware que verifica criptográficamente el JWT antes de otorgar acceso.
 * Rechaza:
 *  - Tokens ausentes (HTTP 401)
 *  - Cadenas arbitrarias que no son JWT válidos (HTTP 401)
 *  - Tokens sin firma o con firma alterada (HTTP 401)
 *  - Tokens expirados (HTTP 401)
 *  - Tokens con emisor o audiencia incorrectos (HTTP 401)
 */
export async function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Acceso no autorizado: Token de sesión requerido.',
    });
  }

  const result = await verifySiilJwt(token);
  if (!result.isValid || !result.payload) {
    return res.status(401).json({
      success: false,
      error: result.error || 'Sesión inválida o firma criptográfica rechazada.',
    });
  }

  const tokenEmail = (result.payload.email as string) || '';
  const tokenIat = result.payload.iat ?? 0;

  if (TokenBlacklist.isBlacklisted(tokenEmail, tokenIat)) {
    return res.status(401).json({
      success: false,
      error: 'Sesión cerrada. Inicia sesión de nuevo.',
    });
  }

  // Resolver la identidad y rol estrictamente mediante fuente confiable del backend
  const email = tokenEmail;
  const cuenta = CuentasStore.obtener(email);
  if (!cuenta || cuenta.estado !== 'Aprobada' || !cuenta.rol) {
    return res.status(403).json({
      success: false,
      cuentaPendiente: true,
      error: 'Tu cuenta aún no ha sido aprobada por un Administrador de SIIL.',
    });
  }
  const role = cuenta.rol ?? resolveAuthoritativeRole(email, result.payload.role);

  req.user = {
    id: (result.payload.userId as string) || (result.payload.sub as string) || 'usr-anonymous',
    email,
    name: (result.payload.userName as string) || 'Usuario SIIL',
    role,
  };

  next();
}

/**
 * Middleware de autorización RBAC basado en la identidad verificada por el servidor.
 * Si el usuario no cuenta con el rol requerido, responde con HTTP 403 Forbidden.
 */
export function requireRole(allowedRoles: SiilRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Sesión no verificada.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Acceso denegado: Esta acción requiere privilegios de [${allowedRoles.join(
          ', '
        )}]. El usuario autenticado posee rol [${req.user.role}].`,
      });
    }

    next();
  };
}
