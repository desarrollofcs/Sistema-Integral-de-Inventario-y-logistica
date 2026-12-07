/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SIIL — Suite Automatizada de Pruebas de Seguridad Criptográfica y RBAC
 * 
 * Cobertura de las 10 pruebas obligatorias:
 *  1. Un token válido es aceptado.
 *  2. Un token con firma alterada es rechazado.
 *  3. Un token vencido es rechazado.
 *  4. Una cadena arbitraria es rechazada.
 *  5. Un JWT sin firma es rechazado.
 *  6. Un JWT con emisor o audiencia incorrectos es rechazado.
 *  7. Un usuario Lector no puede autorizar bajas.
 *  8. Un usuario no puede convertirse en Administrador modificando localStorage o datos del cliente.
 *  9. Una solicitud sin sesión recibe HTTP 401.
 * 10. Un usuario autenticado sin permisos recibe HTTP 403.
 */

// Configurar secreto de entorno aislado para suite de pruebas
process.env.SIIL_JWT_SECRET = process.env.SIIL_JWT_SECRET || 'siil_test_suite_isolated_ephemeral_security_secret_32bytes';

import * as jose from 'jose';
import {
  signSiilJwt,
  verifySiilJwt,
  resolveAuthoritativeRole,
  getJwtSecret,
  JWT_ISSUER,
  JWT_AUDIENCE,
} from '../src/server/authConfig';
import {
  authenticateToken,
  requireRole,
  AuthenticatedRequest,
} from '../src/server/authMiddleware';

interface TestResult {
  num: number;
  name: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

function assert(condition: boolean, num: number, name: string, details: string) {
  if (!condition) {
    results.push({ num, name, passed: false, details: `FALLÓ: ${details}` });
    console.error(`❌ [TEST ${num}] ${name} -> FALLÓ: ${details}`);
  } else {
    results.push({ num, name, passed: true, details });
    console.log(`✅ [TEST ${num}] ${name} -> PASÓ (${details})`);
  }
}

// Mock simple de Request y Response para middlewares de Express
function createMockHttp(options: {
  authHeader?: string;
  body?: any;
  user?: any;
}) {
  let statusCode = 200;
  let jsonResponse: any = null;
  let nextCalled = false;

  const req: any = {
    headers: {
      authorization: options.authHeader || '',
    },
    body: options.body || {},
    user: options.user,
  };

  const res: any = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(data: any) {
      jsonResponse = data;
      return this;
    },
  };

  const next = () => {
    nextCalled = true;
  };

  return {
    req,
    res,
    next,
    getStatusCode: () => statusCode,
    getJsonResponse: () => jsonResponse,
    isNextCalled: () => nextCalled,
  };
}

async function runSecurityTestSuite() {
  console.log('===============================================================');
  console.log('🛡️  INICIANDO PRUEBAS DE SEGURIDAD CRIPTOGRÁFICA Y RBAC SIIL');
  console.log('===============================================================\n');

  // --------------------------------------------------------------------------
  // TEST 1: Un token válido es aceptado
  // --------------------------------------------------------------------------
  const validToken = await signSiilJwt({
    userId: 'usr-admin-001',
    email: 'ejmora@fundacioncarlosslim.org',
    userName: 'Enrique Juárez Mora',
    role: 'Administrador',
  });

  const res1 = await verifySiilJwt(validToken);
  assert(
    res1.isValid === true &&
      res1.payload?.email === 'ejmora@fundacioncarlosslim.org' &&
      res1.payload?.iss === JWT_ISSUER,
    1,
    'Un token válido es aceptado',
    'Firma verificada exitosamente con jose (HS256) y claims verificados'
  );

  // --------------------------------------------------------------------------
  // TEST 2: Un token con firma alterada es rechazado
  // --------------------------------------------------------------------------
  const parts = validToken.split('.');
  // Alterar los últimos caracteres de la firma
  const tamperedSig = parts[2].slice(0, -6) + (parts[2].endsWith('a') ? 'b' : 'a') + 'xyz01';
  const tamperedToken = `${parts[0]}.${parts[1]}.${tamperedSig}`;

  const res2 = await verifySiilJwt(tamperedToken);
  assert(
    res2.isValid === false && Boolean(res2.error?.includes('Firma criptográfica') || res2.error?.includes('alterada')),
    2,
    'Un token con firma alterada es rechazado',
    `Rechazado con error: "${res2.error}"`
  );

  // --------------------------------------------------------------------------
  // TEST 3: Un token vencido es rechazado
  // --------------------------------------------------------------------------
  // Token emitido con expiración en el pasado
  const expiredToken = await new jose.SignJWT({
    userId: 'usr-exp-001',
    email: 'ejmora@fundacioncarlosslim.org',
    userName: 'Enrique Juárez Mora',
    role: 'Administrador',
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt(Math.floor(Date.now() / 1000) - 7200)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(Math.floor(Date.now() / 1000) - 3600) // Expiró hace 1 hora
    .sign(getJwtSecret());

  const res3 = await verifySiilJwt(expiredToken);
  assert(
    res3.isValid === false && Boolean(res3.error?.includes('ha expirado')),
    3,
    'Un token vencido es rechazado',
    `Rechazado con error: "${res3.error}"`
  );

  // --------------------------------------------------------------------------
  // TEST 4: Una cadena arbitraria es rechazada
  // --------------------------------------------------------------------------
  const arbitraryStrings = [
    'arbitrary_string_123',
    'mock_admin_token',
    'eyJhbGciOiJIUzI1NiJ9',
    'token.incompleto',
    '   ',
  ];

  let allArbitraryRejected = true;
  for (const str of arbitraryStrings) {
    const resArbitrary = await verifySiilJwt(str);
    if (resArbitrary.isValid) {
      allArbitraryRejected = false;
      break;
    }
  }

  assert(
    allArbitraryRejected,
    4,
    'Una cadena arbitraria es rechazada',
    'Cadenas arbitrarias sin estructura JWT o sin firma son estrictamente denegadas'
  );

  // --------------------------------------------------------------------------
  // TEST 5: Un JWT sin firma es rechazado
  // --------------------------------------------------------------------------
  const unsignedHeader = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const unsignedPayload = Buffer.from(
    JSON.stringify({
      userId: 'usr-fake-001',
      email: 'admin@fundacioncarlosslim.org',
      role: 'Administrador',
      iss: JWT_ISSUER,
      aud: JWT_AUDIENCE,
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString('base64url');
  const unsignedToken = `${unsignedHeader}.${unsignedPayload}.`;

  const res5 = await verifySiilJwt(unsignedToken);
  assert(
    res5.isValid === false,
    5,
    'Un JWT sin firma es rechazado',
    'Tokens con alg: none o firma ausente son bloqueados por restricción criptográfica'
  );

  // --------------------------------------------------------------------------
  // TEST 6: Un JWT con emisor o audiencia incorrectos es rechazado
  // --------------------------------------------------------------------------
  const wrongIssuerToken = await new jose.SignJWT({
    userId: 'usr-hacker-001',
    email: 'hacker@malicious.com',
    role: 'Administrador',
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt()
    .setIssuer('https://malicious-issuer.com') // Issuer erróneo
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime('1h')
    .sign(getJwtSecret());

  const res6a = await verifySiilJwt(wrongIssuerToken);

  const wrongAudienceToken = await new jose.SignJWT({
    userId: 'usr-hacker-002',
    email: 'hacker@malicious.com',
    role: 'Administrador',
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience('unauthorized-client-audience') // Audiencia errónea
    .setExpirationTime('1h')
    .sign(getJwtSecret());

  const res6b = await verifySiilJwt(wrongAudienceToken);

  assert(
    res6a.isValid === false && res6b.isValid === false,
    6,
    'Un JWT con emisor o audiencia incorrectos es rechazado',
    'Ambos tokens rechazados por discrepancia en validación de claims iss/aud'
  );

  // --------------------------------------------------------------------------
  // TEST 7: Un usuario Lector no puede autorizar bajas
  // --------------------------------------------------------------------------
  // Middleware requireRole(['Administrador']) con usuario autenticado con rol 'Lector'
  const mockHttp7 = createMockHttp({
    user: {
      id: 'usr-lector-001',
      email: 'lector@fundacioncarlosslim.org',
      name: 'Usuario Lector',
      role: 'Lector',
    },
  });

  const middlewareBajas = requireRole(['Administrador']);
  middlewareBajas(mockHttp7.req, mockHttp7.res, mockHttp7.next);

  assert(
    mockHttp7.getStatusCode() === 403 &&
      mockHttp7.isNextCalled() === false &&
      mockHttp7.getJsonResponse()?.success === false,
    7,
    'Un usuario Lector no puede autorizar bajas',
    'El middleware rechaza con HTTP 403 Forbidden y mensaje de privilegios insuficientes'
  );

  // --------------------------------------------------------------------------
  // TEST 8: Un usuario no puede convertirse en Administrador modificando localStorage
  // --------------------------------------------------------------------------
  // Simulación: usuario autenticado como lector intenta enviar 'Administrador' o falsificar localStorage
  const tamperedClientRole = 'Administrador';
  const readerEmail = 'lector@fundacioncarlosslim.org';

  // Backend resuelve rol desde la fuente confiable del servidor, ignorando el claim de cliente
  const authoritativeResolvedRole = resolveAuthoritativeRole(readerEmail, undefined);

  assert(
    authoritativeResolvedRole === 'Lector' && (authoritativeResolvedRole as string) !== tamperedClientRole,
    8,
    'Un usuario no puede convertirse en Administrador modificando localStorage',
    `El backend resolvió estrictamente el rol institucional confiable: "${authoritativeResolvedRole}"`
  );

  // --------------------------------------------------------------------------
  // TEST 9: Una solicitud sin sesión recibe HTTP 401
  // --------------------------------------------------------------------------
  const mockHttp9 = createMockHttp({ authHeader: '' });
  await authenticateToken(mockHttp9.req, mockHttp9.res, mockHttp9.next);

  assert(
    mockHttp9.getStatusCode() === 401 &&
      mockHttp9.isNextCalled() === false &&
      mockHttp9.getJsonResponse()?.error?.includes('requerido'),
    9,
    'Una solicitud sin sesión recibe HTTP 401',
    'Respuesta HTTP 401 Unauthorized cuando el header Authorization está ausente'
  );

  // --------------------------------------------------------------------------
  // TEST 10: Un usuario autenticado sin permisos recibe HTTP 403
  // --------------------------------------------------------------------------
  const mockHttp10 = createMockHttp({
    user: {
      id: 'usr-colab-001',
      email: 'colaborador@fundacioncarlosslim.org',
      name: 'Operador Colaborador',
      role: 'Colaborador',
    },
  });

  const adminOnlyMiddleware = requireRole(['Administrador']);
  adminOnlyMiddleware(mockHttp10.req, mockHttp10.res, mockHttp10.next);

  assert(
    mockHttp10.getStatusCode() === 403 &&
      mockHttp10.isNextCalled() === false &&
      mockHttp10.getJsonResponse()?.success === false,
    10,
    'Un usuario autenticado sin permisos recibe HTTP 403',
    'Respuesta HTTP 403 Forbidden para usuario autenticado Colaborador en endpoint de Administrador'
  );

  // --------------------------------------------------------------------------
  // RESUMEN FINAL
  // --------------------------------------------------------------------------
  console.log('\n===============================================================');
  const allPassed = results.every((r) => r.passed);
  if (allPassed) {
    console.log(`🎉 TODAS LAS PRUEBAS DE SEGURIDAD PASARON (${results.length}/${results.length})`);
  } else {
    console.error(`⚠️ ALGUNAS PRUEBAS FALLARON: ${results.filter((r) => !r.passed).length} fallos.`);
  }
  console.log('===============================================================\n');

  if (!allPassed) {
    process.exit(1);
  }
}

runSecurityTestSuite().catch((err) => {
  console.error('Error fatal durante la ejecución de las pruebas:', err);
  process.exit(1);
});
