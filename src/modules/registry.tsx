/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Registro de secciones de SIIL: qué página carga cada sección y qué datos usa.
 * Cada página se descarga solo al entrar a ella (carga diferida).
 * Para activar o desactivar secciones usa `secciones.config.ts`.
 */

import React, { lazy } from 'react';
import type { RouteId } from '../types/navigation';
import { seccionActiva } from './secciones.config';
import { CatalogoProvider } from '../context/CatalogoContext';
import { CluesProvider } from '../context/CluesContext';
import { InventarioProvider } from '../context/InventarioContext';
import { SolicitudesProvider } from '../context/SolicitudesContext';
import { EnviosProvider } from '../context/EnviosContext';
import { EntregasProvider } from '../context/EntregasContext';

/** Fuentes de datos compartidas (una por contexto). */
export type FuenteDatos = 'catalogo' | 'clues' | 'inventario' | 'solicitudes' | 'envios' | 'entregas';

export interface SeccionSIIL {
  id: RouteId;
  nombre: string;
  /** Datos que usa la página de esta sección. */
  datos: FuenteDatos[];
  Pagina: React.LazyExoticComponent<React.ComponentType>;
}

const retryImport = <T,>(importar: () => Promise<T>, retries = 2, delay = 1000): Promise<T> =>
  importar().catch((err) =>
    retries > 0
      ? new Promise<T>((res) => setTimeout(() => res(retryImport(importar, retries - 1, delay)), delay))
      : Promise.reject(err),
  );

const cargar = <K extends string>(importar: () => Promise<Record<K, React.ComponentType>>, exportName: K) =>
  lazy(() => retryImport(importar).then((m) => ({ default: m[exportName] })));

export const SECCIONES: SeccionSIIL[] = [
  { id: 'dashboard', nombre: 'Dashboard', datos: ['catalogo', 'inventario', 'solicitudes', 'envios'],
    Pagina: cargar(() => import('../pages/dashboard/DashboardPage'), 'DashboardPage') },
  { id: 'administracion', nombre: 'Administración', datos: [],
    Pagina: cargar(() => import('../pages/modules/AdminPage'), 'AdminPage') },
  { id: 'catalogo-maestro', nombre: 'Catálogo Maestro', datos: ['catalogo'],
    Pagina: cargar(() => import('../pages/catalogo/CatalogoMaestroPage'), 'CatalogoMaestroPage') },
  { id: 'catalogo-clues', nombre: 'Catálogo CLUES', datos: ['clues'],
    Pagina: cargar(() => import('../pages/clues/CluesPage'), 'CluesPage') },
  { id: 'catalogo-proveedores', nombre: 'Catálogo de Proveedores', datos: ['solicitudes'],
    Pagina: cargar(() => import('../pages/proveedores/ProveedoresPage'), 'ProveedoresPage') },
  { id: 'catalogo-bodegas', nombre: 'Catálogo de Bodegas', datos: ['inventario', 'solicitudes'],
    Pagina: cargar(() => import('../pages/bodegas/BodegasPage'), 'BodegasPage') },
  { id: 'inventario', nombre: 'Inventario', datos: ['catalogo', 'inventario', 'envios', 'entregas'],
    Pagina: cargar(() => import('../pages/inventario/InventarioPage'), 'InventarioPage') },
  { id: 'solicitudes', nombre: 'Solicitudes', datos: ['catalogo', 'inventario', 'solicitudes'],
    Pagina: cargar(() => import('../pages/solicitudes/SolicitudesPage'), 'SolicitudesPage') },
  { id: 'validacion', nombre: 'Validación', datos: ['catalogo', 'inventario', 'solicitudes'],
    Pagina: cargar(() => import('../pages/validacion/ValidacionPage'), 'ValidacionPage') },
  { id: 'envios', nombre: 'Envíos', datos: ['inventario', 'solicitudes', 'envios'],
    Pagina: cargar(() => import('../pages/envios/EnviosPage'), 'EnviosPage') },
  { id: 'entregas', nombre: 'Entregas', datos: ['envios', 'entregas'],
    Pagina: cargar(() => import('../pages/entregas/EntregasPage'), 'EntregasPage') },
  { id: 'tickets-mesa', nombre: 'Mesa de Tickets', datos: [],
    Pagina: cargar(() => import('../pages/tickets/TicketsMesaPage'), 'TicketsMesaPage') },
  { id: 'reportes', nombre: 'Reportes', datos: [],
    Pagina: cargar(() => import('../pages/reportes/ReportesPage'), 'ReportesPage') },
];

export const getSeccion = (id: RouteId) => SECCIONES.find((s) => s.id === id);

/* ───────── Proveedores de datos ───────── */

/** Orden de anidación (de afuera hacia adentro) y dependencias entre fuentes de datos. */
const PROVEEDORES: { fuente: FuenteDatos; nombre: string; Provider: React.FC<{ children: React.ReactNode }>; requiere?: FuenteDatos[] }[] = [
  { fuente: 'catalogo', nombre: 'Catálogo Maestro', Provider: CatalogoProvider },
  { fuente: 'clues', nombre: 'Catálogo CLUES', Provider: CluesProvider },
  { fuente: 'inventario', nombre: 'Inventario', Provider: InventarioProvider, requiere: ['catalogo'] },
  { fuente: 'solicitudes', nombre: 'Solicitudes', Provider: SolicitudesProvider },
  { fuente: 'envios', nombre: 'Envíos', Provider: EnviosProvider },
  { fuente: 'entregas', nombre: 'Entregas', Provider: EntregasProvider },
];

/** Fuentes de datos que necesitan las secciones activas (incluye sus dependencias). */
export function fuentesNecesarias(): Set<FuenteDatos> {
  const necesarias = new Set<FuenteDatos>();
  SECCIONES.filter((s) => seccionActiva(s.id)).forEach((s) => s.datos.forEach((d) => necesarias.add(d)));
  let cambio = true;
  while (cambio) {
    cambio = false;
    PROVEEDORES.forEach((p) => {
      if (necesarias.has(p.fuente)) {
        p.requiere?.forEach((r) => {
          if (!necesarias.has(r)) {
            necesarias.add(r);
            cambio = true;
          }
        });
      }
    });
  }
  return necesarias;
}

/** Monta solo los proveedores de datos que alguna sección activa necesita. */
export const ProveedoresDeDatos: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const necesarias = fuentesNecesarias();
  return PROVEEDORES.filter((p) => necesarias.has(p.fuente)).reduceRight<React.ReactNode>(
    (hijos, { Provider, fuente }) => <Provider key={fuente}>{hijos}</Provider>,
    children
  ) as React.ReactElement;
};

/** Nombres de las fuentes de datos cargadas (para mensajes de error). */
export const nombresFuentesCargadas = () =>
  PROVEEDORES.filter((p) => fuentesNecesarias().has(p.fuente)).map((p) => p.nombre).join(', ');
