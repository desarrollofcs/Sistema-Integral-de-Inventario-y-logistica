/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as jose from 'jose';

/**
 * Obtención de clave secreta criptográfica JWT.
 * Exige la variable de entorno SIIL_JWT_SECRET para producción real.
 * En entorno de pruebas automatizadas, se utiliza un secreto aislado de test.
 */
export function getJwtSecret(): Uint8Array {
  const envSecret = process.env.SIIL_JWT_SECRET;
  if (envSecret && envSecret.trim().length >= 32) {
    return new TextEncoder().encode(envSecret.trim());
  }

  // Permitir secreto exclusivo para entorno de pruebas automatizadas
  if (process.env.NODE_ENV === 'test' || Boolean(process.env.TSX_TEST_RUNNER)) {
    return new TextEncoder().encode('siil_test_suite_isolated_ephemeral_security_secret_32bytes');
  }

  throw new Error(
    'Configuración de Seguridad Crítica: La variable de entorno SIIL_JWT_SECRET no está configurada o no cumple la longitud mínima de 32 bytes.'
  );
}

export const JWT_ISSUER = 'siil.fundacioncarlosslim.org';
export const JWT_AUDIENCE = 'siil-app';
export const ALLOWED_ALGORITHMS = ['HS256'];
export const CLOCK_TOLERANCE_SECONDS = 5;

export type SiilRole = 'Administrador' | 'Colaborador' | 'Lector';

/**
 * Fuente de verdad del backend para roles autorizados.
 * Nunca confía en privilegios declarados por el cliente o localStorage.
 */
export const BACKEND_ROLE_REGISTRY: Record<string, SiilRole> = {
  'ejmora@fundacioncarlosslim.org': 'Administrador',
  'admin@fundacioncarlosslim.org': 'Administrador',
  'desarrollo@desarrollofcs.mx': 'Administrador',
  'colaborador@fundacioncarlosslim.org': 'Colaborador',
  'operador@fundacioncarlosslim.org': 'Colaborador',
  'lector@fundacioncarlosslim.org': 'Lector',
  'consulta@fundacioncarlosslim.org': 'Lector',
};

/**
 * Resuelve el rol mediante la fuente confiable del backend.
 * Aplica el principio de menor privilegio (Lector por defecto para usuarios no catalogados).
 */
export function resolveAuthoritativeRole(email: string, tokenRole?: string): SiilRole {
  const normalizedEmail = (email || '').toLowerCase().trim();
  if (BACKEND_ROLE_REGISTRY[normalizedEmail]) {
    return BACKEND_ROLE_REGISTRY[normalizedEmail];
  }

  // Si el token verificado criptográficamente ya contenía un rol oficial emitido por nuestro backend
  if (tokenRole === 'Administrador' || tokenRole === 'Colaborador' || tokenRole === 'Lector') {
    return tokenRole;
  }

  // Principio de menor privilegio
  return 'Lector';
}

/**
 * Firma criptográfica de JWT oficial de SIIL con 'jose' (algoritmo HS256)
 */
export async function signSiilJwt(
  payload: {
    userId: string;
    email: string;
    userName: string;
    role: SiilRole;
  },
  expiresIn = '8h'
): Promise<string> {
  return new jose.SignJWT({
    userId: payload.userId,
    email: payload.email.toLowerCase().trim(),
    userName: payload.userName,
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(expiresIn)
    .sign(getJwtSecret());
}

/**
 * Verificación criptográfica estricta con 'jose'.
 * Valida:
 *  - Firma criptográfica (HS256)
 *  - exp (expiración)
 *  - iss (emisor: siil.fundacioncarlosslim.org)
 *  - aud (audiencia: siil-app)
 *  - nbf (no antes de) con tolerancia justificada de 5s
 *  - Rechaza tokens sin firma, alterados, malformados o no-JWT.
 */
export async function verifySiilJwt(token: string): Promise<{
  isValid: boolean;
  payload?: jose.JWTPayload & {
    userId?: string;
    email?: string;
    userName?: string;
    role?: SiilRole;
  };
  error?: string;
}> {
  if (!token || typeof token !== 'string') {
    return { isValid: false, error: 'Token no proporcionado o formato inválido.' };
  }

  const trimmedToken = token.trim();
  const parts = trimmedToken.split('.');

  // Validación estricta: un JWT DEBE tener exactamente 3 segmentos codificados
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return {
      isValid: false,
      error: 'Formato de sesión inválido: no es un JWT criptográficamente estructurado.',
    };
  }

  try {
    const { payload } = await jose.jwtVerify(trimmedToken, getJwtSecret(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ALLOWED_ALGORITHMS,
      clockTolerance: CLOCK_TOLERANCE_SECONDS,
    });

    return {
      isValid: true,
      payload: payload as any,
    };
  } catch (err: any) {
    let errorMsg = 'Firma criptográfica inválida o token alterado.';
    if (err.code === 'ERR_JWT_EXPIRED') {
      errorMsg = 'El token de sesión ha expirado.';
    } else if (err.code === 'ERR_JWT_CLAIM_VALIDATION_FAILED') {
      errorMsg = `Validación de claims fallida (${err.claim || 'claim inválido'}).`;
    } else if (err.code === 'ERR_JWS_SIGNATURE_VERIFICATION_FAILED') {
      errorMsg = 'Firma criptográfica rechazada: firma alterada o no coincide con la clave secreta.';
    } else if (err.code === 'ERR_JWS_INVALID') {
      errorMsg = 'Estructura JWS inválida.';
    }

    return {
      isValid: false,
      error: errorMsg,
    };
  }
}
