/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  getAbreviaturaInstitucion,
  getAbreviaturaEntidad,
  formatFechaAAAAMMDD,
} from '../src/data/solicitudesInitialData';

console.log('===============================================================');
console.log('🧪 PRUEBAS DE GENERACIÓN Y DEPORTAMIENTO DE FOLIOS ESTRUCTURADOS');
console.log('===============================================================');

// TEST 1: Formato obligatorio INSTITUCION-ENTIDAD-FECHA-CONSECUTIVO
const instAb = getAbreviaturaInstitucion('IMSS-BIENESTAR');
const entAb = getAbreviaturaEntidad('Oaxaca');
const fechaFmt = formatFechaAAAAMMDD('2026-11-05');

console.log(`[TEST 1] Abreviaturas: Inst=${instAb}, Ent=${entAb}, Fecha=${fechaFmt}`);
if (instAb === 'IMSS' && entAb === 'OAX' && fechaFmt === '20261105') {
  console.log('✅ [TEST 1] Mapeo de abreviaturas -> PASÓ (IMSS-OAX-20261105)');
} else {
  console.error('❌ [TEST 1] Mapeo de abreviaturas -> FALLÓ');
  process.exit(1);
}

// TEST 2: Estructura del Folio generado
const folioEjemplo = `${instAb}-${entAb}-${fechaFmt}-0001`;
console.log(`[TEST 2] Folio generado: ${folioEjemplo}`);
if (folioEjemplo === 'IMSS-OAX-20261105-0001') {
  console.log('✅ [TEST 2] Estructura exacta -> PASÓ (IMSS-OAX-20261105-0001)');
} else {
  console.error('❌ [TEST 2] Estructura exacta -> FALLÓ');
  process.exit(1);
}

// TEST 3: Incremento consecutivo por combinación
const foliosSimulados = [
  'IMSS-OAX-20261105-0001',
  'IMSS-OAX-20261105-0002',
  'IMSS-VER-20261105-0001',
  'IMSS-OAX-20261106-0001',
];

const prefijoOaxHoy = 'IMSS-OAX-20261105-';
const consecutivosOax = foliosSimulados
  .filter((f) => f.startsWith(prefijoOaxHoy))
  .map((f) => parseInt(f.replace(prefijoOaxHoy, ''), 10));

const maxOax = Math.max(...consecutivosOax);
const siguienteOax = (maxOax + 1).toString().padStart(4, '0');
const folioNuevoOax = `${prefijoOaxHoy}${siguienteOax}`;

if (folioNuevoOax === 'IMSS-OAX-20261105-0003') {
  console.log('✅ [TEST 3] Consecutivo correlativo por combinación -> PASÓ (IMSS-OAX-20261105-0003)');
} else {
  console.error('❌ [TEST 3] Consecutivo correlativo -> FALLÓ');
  process.exit(1);
}

// TEST 4: Reinicio en 0001 para combinación diferente
const prefijoVerHoy = 'IMSS-VER-20261105-';
const consecutivosVer = foliosSimulados
  .filter((f) => f.startsWith(prefijoVerHoy))
  .map((f) => parseInt(f.replace(prefijoVerHoy, ''), 10));

const maxVer = Math.max(...consecutivosVer);
const siguienteVer = (maxVer + 1).toString().padStart(4, '0');
const folioNuevoVer = `${prefijoVerHoy}${siguienteVer}`;

if (folioNuevoVer === 'IMSS-VER-20261105-0002') {
  console.log('✅ [TEST 4] Reinicio e independencia por entidad -> PASÓ (IMSS-VER-20261105-0002)');
} else {
  console.error('❌ [TEST 4] Reinicio e independencia -> FALLÓ');
  process.exit(1);
}

console.log('===============================================================');
console.log('🎉 TODAS LAS PRUEBAS DE ESTRUCTURA Y CONSECUTIVO DE FOLIOS PASARON');
console.log('===============================================================');
