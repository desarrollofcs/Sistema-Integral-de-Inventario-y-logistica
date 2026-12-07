/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState } from 'react';
import { RegistroRecepcion } from '../types/entregas';
import { DespachoEnvio } from '../types/envios';
import { EntregasService } from '../services/entregasService';
import { useAuth } from './AuthContext';
import { safeSetItem } from '../utils/safeStorage';

interface EntregasContextType {
  recepciones: RegistroRecepcion[];
  iniciarRecepcionEnvio: (envio: DespachoEnvio) => RegistroRecepcion;
  verificarFisicoRecepcion: (recepcionOrId: RegistroRecepcion | string, items: any[], empaque: any, paquetesCount: number) => void;
  confirmarConformeRecepcion: (recepcionOrId: RegistroRecepcion | string, firma?: any) => void;
  registrarIncidenciaRecepcion: (recepcionOrId: RegistroRecepcion | string, incidencia: any) => void;
  cerrarExpedienteRecepcion: (recepcionId: string, observacion?: string) => void;
  registrarRedistribucionDestino: (recepcionId: string, redistribucion: any) => void;
  actualizarRecepcion: (recepcionId: string, datos: Partial<RegistroRecepcion>) => void;
}

const STORAGE_KEY = 'siil_entregas_recepciones_v2_bascula';

const defaultRecepciones: RegistroRecepcion[] = [
  {
    id: 'REC-2026-004',
    envioId: 'ENV-2026-004',
    solicitudId: 'SOL-CDMX-IMSS-11/11/2026',
    folioOriginal: 'SOL-CDMX-IMSS-11/11/2026',
    numeroEnvio: 'ENV-2026-004',
    fechaHoraEfectiva: '2026-11-11 16:30',
    fechaHoraRegistro: '2026-11-11 16:30',
    puntoFisicoRecepcion: 'Satelite',
    tipoPunto: 'Directo a Unidad de Salud',
    paquetesEnviadosCount: 1,
    paquetesRecibidosCount: 1,
    condicionesEmpaque: 'Excelente',
    itemsRecepcion: [
      {
        itemId: 'ITM-REC-001',
        productoId: 'SIIL-P0007-0001',
        productoCodigo: 'SIIL-P0007-0001',
        idCvp: 'SIIL-P0007-0001',
        productoNombre: 'Báscula digital | Módulo',
        tipo: 'Equipo',
        cantidadDespachada: 1,
        cantidadRecibida: 1,
        cantidadPendiente: 0,
        resultado: 'Conforme',
      },
    ],
    esConforme: true,
    estadoRecepcion: 'Recepción conforme',
    incidencias: [],
    redistribucionesDestinoFinal: [],
    historialAuditado: [
      {
        id: 'AUD-REC-001',
        fechaHora: '2026-11-11 16:30',
        evento: 'Recepción Conforme Registrada',
        usuario: 'Enrique Juárez Mora',
        detalles: 'Se validó empaque sin daños y totalidad de productos surtidos.',
      },
    ],
    receptor: {
      nombreReceptor: 'Enrique Juárez Mora',
      cargo: 'Administrador del Sistema SIIL',
      institucionUnidad: 'IMSS BIENESTAR - Satelite',
      fechaHoraCaptura: '2026-11-11 16:30',
      firmaDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      evidenciaUrl: '/assets/aistudio/image_3fe3b08a.png',
      observaciones: 'Entregado conforme en Almacén Satelite por transporte FCS.',
    },
    acuse: {
      id: 'ACU-REC-20261111-004',
      folioSolicitud: 'SOL-CDMX-IMSS-11/11/2026',
      numeroEnvio: 'ENV-2026-004',
      eventoRecepcionId: 'REC-2026-004',
      fechaHora: '2026-11-11 16:30',
      firma: {
        nombreReceptor: 'Enrique Juárez Mora',
        cargo: 'Administrador del Sistema SIIL',
        institucionUnidad: 'IMSS BIENESTAR - Satelite',
        fechaHoraCaptura: '2026-11-11 16:30',
        firmaDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      },
      conforme: true,
      resumenCantidades: {
        totalEnviado: 1,
        totalRecibido: 1,
        totalConDiferencia: 0,
      },
      hashIntegridad: 'FCS-INTEGRITY-HASH-2026-CDMX-4509',
    },
    documentoAcuseFirmado: {
      id: 'ACU-DOC-2026-004',
      nombreArchivo: 'Acuse de entrega SECA.jpg',
      tipoArchivo: 'jpg',
      tamanoFormateado: '1667 KB',
      fechaSubida: '2026-11-11 16:30',
      usuarioSubida: 'Enrique Juárez Mora',
      urlOrBase64: '/assets/aistudio/image_3fe3b08a.png',
      esPdf: false,
      observaciones: 'Acuse escaneado y firmado en la entrega física en Satélite.',
    },
  },
];

const EntregasContext = createContext<EntregasContextType | undefined>(undefined);

export const EntregasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [recepciones, setRecepciones] = useState<RegistroRecepcion[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((r: any) => r.id));
          defaultRecepciones.forEach((def) => {
            if (!existingIds.has(def.id)) {
              parsed.push(def);
            }
          });
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return defaultRecepciones;
  });

  const save = (data: RegistroRecepcion[]) => {
    setRecepciones(data);
    safeSetItem(STORAGE_KEY, JSON.stringify(data));
  };

  const getTargetRecepcion = (target: RegistroRecepcion | string): RegistroRecepcion | undefined => {
    if (typeof target === 'string') {
      return recepciones.find(r => r.id === target || r.envioId === target);
    }
    return target;
  };

  const iniciarRecepcionEnvio = (envio: DespachoEnvio): RegistroRecepcion => {
    const res = EntregasService.iniciarRecepcion(envio, undefined, user);
    if (res.exito && res.recepcion) {
      const exist = recepciones.find(r => r.envioId === envio.id);
      if (exist) return exist;
      save([...recepciones, res.recepcion]);
      return res.recepcion;
    }
    return res.recepcion || {
      id: `REC-${Date.now().toString().slice(-6)}`,
      envioId: envio.id,
      solicitudId: envio.solicitudId || '',
      folioOriginal: envio.folioSolicitud || '',
      numeroEnvio: envio.id,
      fechaHoraEfectiva: new Date().toISOString(),
      fechaHoraRegistro: new Date().toISOString(),
      puntoFisicoRecepcion: envio.unidadSalud || 'Destino',
      tipoPunto: 'Directo a Unidad de Salud',
      paquetesEnviadosCount: envio.paquetes?.length || 1,
      paquetesRecibidosCount: envio.paquetes?.length || 1,
      condicionesEmpaque: 'Excelente',
      itemsRecepcion: [],
      esConforme: true,
      estadoRecepcion: 'Recepción conforme',
      incidencias: [],
      redistribucionesDestinoFinal: [],
      historialAuditado: [],
    };
  };

  const verificarFisicoRecepcion = (recepcionOrId: RegistroRecepcion | string, items: any[], empaque: any, paquetesCount: number) => {
    const rec = getTargetRecepcion(recepcionOrId);
    if (!rec) return;
    const res = EntregasService.verificarYCompararFisico(rec, items, empaque, paquetesCount, user);
    if (res.exito && res.recepcionActualizada) {
      save(recepciones.map(r => r.id === rec.id ? res.recepcionActualizada! : r));
    }
  };

  const confirmarConformeRecepcion = (recepcionOrId: RegistroRecepcion | string, firma?: any) => {
    const rec = getTargetRecepcion(recepcionOrId);
    if (!rec) return;
    const updated: RegistroRecepcion = {
      ...rec,
      esConforme: true,
      estadoRecepcion: 'Recepción conforme',
      ...(firma ? { firmaReceptor: firma } : {}),
    };
    save(recepciones.map(r => r.id === rec.id ? updated : r));
  };

  const registrarIncidenciaRecepcion = (recepcionOrId: RegistroRecepcion | string, incidencia: any) => {
    const rec = getTargetRecepcion(recepcionOrId);
    if (!rec) return;
    const updated: RegistroRecepcion = {
      ...rec,
      incidencias: [...(rec.incidencias || []), incidencia],
      estadoRecepcion: 'Con diferencias / Parcial',
    };
    save(recepciones.map(r => r.id === rec.id ? updated : r));
  };

  const cerrarExpedienteRecepcion = (recepcionId: string) => {
    save(recepciones.map(r => r.id === recepcionId ? { ...r, estadoRecepcion: 'Cerrada' } : r));
  };

  const registrarRedistribucionDestino = (recepcionId: string, redistribucion: any) => {
    save(recepciones.map(r => r.id === recepcionId ? {
      ...r,
      redistribucionesDestinoFinal: [...(r.redistribucionesDestinoFinal || []), redistribucion],
    } : r));
  };

  const actualizarRecepcion = (recepcionId: string, datos: Partial<RegistroRecepcion>) => {
    const exist = recepciones.find(r => r.id === recepcionId || r.envioId === recepcionId || r.solicitudId === recepcionId);
    if (exist) {
      save(recepciones.map(r => (r.id === exist.id ? { ...r, ...datos } : r)));
    } else {
      const nueva: RegistroRecepcion = {
        id: datos.id || `REC-${Date.now()}`,
        envioId: datos.envioId || recepcionId,
        solicitudId: datos.solicitudId || '',
        folioOriginal: datos.folioOriginal || '',
        numeroEnvio: datos.numeroEnvio || datos.envioId || '',
        fechaHoraEfectiva: datos.fechaHoraEfectiva || new Date().toISOString(),
        fechaHoraRegistro: new Date().toISOString(),
        puntoFisicoRecepcion: datos.puntoFisicoRecepcion || 'Destino',
        tipoPunto: 'Directo a Unidad de Salud',
        paquetesEnviadosCount: 1,
        paquetesRecibidosCount: 1,
        condicionesEmpaque: datos.condicionesEmpaque || 'Excelente',
        itemsRecepcion: datos.itemsRecepcion || [],
        esConforme: datos.esConforme ?? true,
        estadoRecepcion: datos.estadoRecepcion || 'Recepción conforme',
        incidencias: [],
        redistribucionesDestinoFinal: [],
        historialAuditado: [
          {
            id: `AUD-${Date.now()}`,
            fechaHora: new Date().toISOString(),
            evento: 'Registro actualizado por Administrador SIIL',
            usuario: 'Administrador SIIL',
            detalles: 'Edición administrativa de datos de entrega.',
          },
        ],
        receptor: datos.receptor,
      };
      save([...recepciones, nueva]);
    }
  };

  return (
    <EntregasContext.Provider
      value={{
        recepciones,
        iniciarRecepcionEnvio,
        verificarFisicoRecepcion,
        confirmarConformeRecepcion,
        registrarIncidenciaRecepcion,
        cerrarExpedienteRecepcion,
        registrarRedistribucionDestino,
        actualizarRecepcion,
      }}
    >
      {children}
    </EntregasContext.Provider>
  );
};

export const useEntregas = () => {
  const context = useContext(EntregasContext);
  if (!context) {
    throw new Error('useEntregas debe ser usado dentro de un EntregasProvider');
  }
  return context;
};
