/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RouteId =
  | 'home'
  | 'login'
  | 'dashboard'
  | 'catalogo-maestro'
  | 'catalogo-clues'
  | 'catalogo-proveedores'
  | 'catalogo-bodegas'
  | 'inventario'
  | 'solicitudes'
  | 'validacion'
  | 'envios'
  | 'entregas'
  | 'seguimiento'
  | 'incidencias'
  | 'recolecciones'
  | 'diagnostico'
  | 'tickets-mesa'
  | 'reportes'
  | 'administracion';

export type NavigationGroup =
  | 'General'
  | 'Gestión de inventario'
  | 'Gestión de solicitudes'
  | 'Gestión logística'
  | 'Operación y seguimiento'
  | 'Análisis'
  | 'Configuración';

export interface NavigationItem {
  id: RouteId;
  name: string;
  path: string;
  iconName: string;
  group: NavigationGroup;
  description: string;
  summary: string;
  scopeNotes: string[];
  isProvisional: boolean;
}

export interface NavigationSection {
  group: NavigationGroup;
  items: NavigationItem[];
}
