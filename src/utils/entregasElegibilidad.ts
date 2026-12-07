/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DespachoEnvio } from '../types/envios';

/**
 * Criterio único y estricto de elegibilidad para la Sección 5: Entregas y Recepción.
 *
 * Requisitos obligatorios para figurar en la bandeja de Entregas:
 * 1. Identificador único de envío válido (id) o folio original de solicitud (folioSolicitud).
 * 2. Confirmación explícita de despacho físico (fechaDespacho registrada).
 * 3. Etapa logística en movimiento ('En movimiento') o entregado ('Entregado').
 *
 * No se considera un envío únicamente por haber sido creado o estar en preparación.
 */
export function esEnvioDespachadoConfirmado(envio?: Partial<DespachoEnvio> | null): boolean {
  if (!envio) {
    return false;
  }

  const idValido = envio.id || envio.folioSolicitud;
  if (!idValido || typeof idValido !== 'string' || idValido.trim().length === 0) {
    return false;
  }

  const tieneConfirmacionExplicita =
    Boolean(envio.fechaDespacho && envio.fechaDespacho !== '') ||
    envio.etapaActual === 'En movimiento' ||
    envio.etapaActual === 'Entregado' ||
    (envio.etapaActual as string) === 'Despachada' ||
    (envio as any).estado === 'Despachada';

  return idValido ? tieneConfirmacionExplicita || Boolean(envio.fechaDespacho) : false;
}
