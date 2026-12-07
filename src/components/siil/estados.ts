/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Colores compartidos para los chips de estado y prioridad de una solicitud
 * (Solicitudes y Validación). Un solo lugar para que todas las pantallas coincidan.
 */

const ESTADO_SOLICITUD: Record<string, string> = {
  Borrador: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300',
  'Pendiente de validación': 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300',
  'En revisión': 'bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-300',
  'Requiere ajuste': 'bg-orange-50 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300 border-orange-300',
  Autorizada: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300',
  'Autorizada parcialmente': 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border-teal-300',
  'Validada por Dirección': 'bg-emerald-100 dark:bg-emerald-950/90 text-emerald-900 dark:text-emerald-200 border-emerald-400 font-bold',
  'Sin autorización para surtir': 'bg-rose-100 dark:bg-rose-950/90 text-rose-900 dark:text-rose-200 border-rose-400 font-bold',
  Rechazada: 'bg-rose-50 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-300',
  Cancelada: 'bg-slate-200 dark:bg-slate-800 text-slate-600 border-slate-400',
};

const PRIORIDAD: Record<string, string> = {
  Urgente: 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 font-bold',
  Alta: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold',
};

/** Clases de color (fondo, texto y borde) para el estado de una solicitud. */
export const claseEstadoSolicitud = (estado: string) =>
  ESTADO_SOLICITUD[estado] || 'bg-slate-100 text-slate-700 border-slate-300';

/** Clases de color para la prioridad de una solicitud. */
export const clasePrioridad = (prioridad: string) =>
  PRIORIDAD[prioridad] || 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
