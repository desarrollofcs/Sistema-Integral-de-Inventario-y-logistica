/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface NotificacionSIIL {
  id: string;
  folio?: string;
  tipo:
    | 'Nueva solicitud enviada'
    | 'Dictamen de solicitud'
    | 'Modificación de existencia'
    | 'Corrección de clasificación'
    | 'Modificación de catálogo'
    | 'Solicitud de baja'
    | 'Reingreso'
    | 'Alerta de inventario'
    | 'Aviso institucional';
  titulo: string;
  mensaje: string;
  productoNombre?: string;
  productoCodigo?: string;
  responsable: string;
  destinatario: string;
  fechaHora: string;
  leida: boolean;
  detallesCambio?: {
    campo: string;
    anterior: any;
    nuevo: any;
  }[];
}

const STORAGE_NOTIFICACIONES_KEY = 'siil_notificaciones_oficiales_admin_v2';

// Administrador de Inventario y Validación en Salud Inteligente
export const INVENTORY_ADMIN_NAME = 'Víctor Belmont Morales';
export const INVENTORY_ADMIN_EMAIL = 'vbelmont@fundacioncarlosslim.org';
export const INVENTORY_ADMIN_ALIAS_EMAIL = 'vbelmont@fundacion';

export const SIIL_ADMIN_EMAIL = 'ejmora@fundacioncarlosslim.org';
export const SIIL_ADMIN_NAME = 'Enrique Juárez Mora';

const NOTIFICACIONES_INICIALES: NotificacionSIIL[] = [
  {
    id: 'NOTIF-INICIAL-001',
    tipo: 'Nueva solicitud enviada',
    folio: 'SOL-MEX-IMSS-02/11/2026',
    titulo: '🔔 Nueva Solicitud Pendiente de Validación: SOL-MEX-IMSS-02/11/2026',
    mensaje:
      'Lic. Sofía Alarcón (salarcon@imssbienestar.gob.mx) envió la solicitud SOL-MEX-IMSS-02/11/2026 de IMSS BIENESTAR (Estado de México) con 1 partida (50 unidades de Tiras reactivas). Requiere validación de existencias y despacho con bodegas por Víctor Belmont Morales.',
    responsable: 'Lic. Sofía Alarcón',
    destinatario: `${INVENTORY_ADMIN_NAME} (${INVENTORY_ADMIN_EMAIL})`,
    fechaHora: '2026-11-02 11:30',
    leida: false,
  },
  {
    id: 'NOTIF-INICIAL-002',
    tipo: 'Aviso institucional',
    titulo: 'Asignación de Administrador de Inventario y Validación',
    mensaje:
      'Víctor Belmont Morales (vbelmont@fundacioncarlosslim.org) ha sido asignado como Administrador de Inventario y Validación de Solicitudes para Salud Inteligente.',
    responsable: 'Dirección SIIL',
    destinatario: `${INVENTORY_ADMIN_NAME} (${INVENTORY_ADMIN_EMAIL})`,
    fechaHora: '2026-11-01 08:00',
    leida: true,
  },
];

type NotificationListener = (notificaciones: NotificacionSIIL[]) => void;
const listeners: Set<NotificationListener> = new Set();

export const NotificationService = {
  getNotificaciones(): NotificacionSIIL[] {
    if (typeof window === 'undefined') return NOTIFICACIONES_INICIALES;
    try {
      const saved = localStorage.getItem(STORAGE_NOTIFICACIONES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return NOTIFICACIONES_INICIALES;
  },

  guardarNotificaciones(lista: NotificacionSIIL[]) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_NOTIFICACIONES_KEY, JSON.stringify(lista));
    } catch {
      // ignore
    }
    listeners.forEach((l) => l(lista));
  },

  notificarAdministradorInventario(params: {
    folio: string;
    solicitanteNombre: string;
    solicitanteEmail?: string;
    institucion: string;
    entidadFederativa: string;
    totalItems: number;
    totalUnidades: number;
  }): NotificacionSIIL {
    const actuales = this.getNotificaciones();
    const nueva: NotificacionSIIL = {
      id: `NOTIF-SOL-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      folio: params.folio,
      tipo: 'Nueva solicitud enviada',
      titulo: `🔔 Nueva Solicitud para Validación: ${params.folio}`,
      mensaje: `El solicitante ${params.solicitanteNombre} (${params.solicitanteEmail || 'Salud Inteligente'}) ha enviado la solicitud ${params.folio} de ${params.institucion} (${params.entidadFederativa}) con ${params.totalItems} partida(s) y ${params.totalUnidades} unidades físicas. Pendiente de dictamen de existencias, bodegas y despacho logístico por Administración SIIL (Víctor Belmont Morales / Enrique Juárez Mora).`,
      responsable: params.solicitanteNombre,
      destinatario: `Administración SIIL (ejmora@fundacioncarlosslim.org / vbelmont@fundacioncarlosslim.org)`,
      fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 16),
      leida: false,
    };

    const actualizadas = [nueva, ...actuales];
    this.guardarNotificaciones(actualizadas);
    return nueva;
  },

  notificarDictamenSolicitud(params: {
    folio: string;
    estadoNuevo: string;
    solicitanteNombre: string;
    solicitanteEmail?: string;
    validadorNombre?: string;
    observaciones?: string;
  }): NotificacionSIIL {
    const actuales = this.getNotificaciones();
    const nueva: NotificacionSIIL = {
      id: `NOTIF-DICT-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      folio: params.folio,
      tipo: 'Dictamen de solicitud',
      titulo: `📋 Solicitud ${params.folio}: ${params.estadoNuevo}`,
      mensaje: `El Administrador de Inventario ${params.validadorNombre || INVENTORY_ADMIN_NAME} ha dictaminado la solicitud ${params.folio} como "${params.estadoNuevo}". ${params.observaciones ? `Observaciones: ${params.observaciones}` : 'Verifique los detalles en la sección de Solicitudes.'}`,
      responsable: params.validadorNombre || INVENTORY_ADMIN_NAME,
      destinatario: `${params.solicitanteNombre} (${params.solicitanteEmail || 'Solicitante'})`,
      fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 16),
      leida: false,
    };

    const actualizadas = [nueva, ...actuales];
    this.guardarNotificaciones(actualizadas);
    return nueva;
  },

  notificarAdministrador(params: {
    tipo: NotificacionSIIL['tipo'];
    titulo: string;
    mensaje: string;
    productoNombre?: string;
    productoCodigo?: string;
    responsable: string;
    detallesCambio?: { campo: string; anterior: any; nuevo: any }[];
    folio?: string;
  }): NotificacionSIIL {
    const actuales = this.getNotificaciones();
    const nueva: NotificacionSIIL = {
      id: `NOTIF-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      folio: params.folio || `NOT-${Date.now().toString().slice(-6)}`,
      tipo: params.tipo,
      titulo: params.titulo,
      mensaje: params.mensaje,
      productoNombre: params.productoNombre,
      productoCodigo: params.productoCodigo,
      responsable: params.responsable,
      destinatario: `${INVENTORY_ADMIN_NAME} (${INVENTORY_ADMIN_EMAIL})`,
      fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 16),
      leida: false,
      detallesCambio: params.detallesCambio,
    };

    const actualizadas = [nueva, ...actuales];
    this.guardarNotificaciones(actualizadas);
    return nueva;
  },

  marcarComoLeida(id: string) {
    const actuales = this.getNotificaciones();
    const actualizadas = actuales.map((n) => (n.id === id ? { ...n, leida: true } : n));
    this.guardarNotificaciones(actualizadas);
  },

  marcarTodasComoLeidas() {
    const actuales = this.getNotificaciones();
    const actualizadas = actuales.map((n) => ({ ...n, leida: true }));
    this.guardarNotificaciones(actualizadas);
  },

  subscribe(listener: NotificationListener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
