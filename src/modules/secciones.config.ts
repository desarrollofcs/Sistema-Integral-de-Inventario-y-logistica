/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  INTERRUPTORES DE SECCIONES DE SIIL                              │
 * │  Cambia `true` por `false` para desactivar una sección:          │
 * │  desaparece del menú y del Dashboard, y su código ya no se carga. │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Los datos de una sección desactivada se siguen cargando solo si otra sección
 * activa los necesita (p. ej. Inventario lee Envíos y Entregas), así que apagar
 * una sección nunca rompe a las demás. Los datos guardados no se borran.
 */

import type { RouteId } from '../types/navigation';

export const SECCIONES_ACTIVAS: Partial<Record<RouteId, boolean>> = {
  dashboard: true,
  'catalogo-maestro': true,
  'catalogo-clues': true,
  'catalogo-proveedores': true,
  'catalogo-bodegas': true,
  inventario: true,
  solicitudes: true,
  validacion: true,
  envios: true,
  entregas: true,
  'tickets-mesa': true,
  administracion: true,
  // Secciones aún en construcción (pantalla "Pronto")
  seguimiento: true,
  incidencias: true,
  recolecciones: true,
  diagnostico: true,
  reportes: true,
};

/** Una sección no listada se considera activa. */
export const seccionActiva = (id: RouteId): boolean => SECCIONES_ACTIVAS[id] !== false;
