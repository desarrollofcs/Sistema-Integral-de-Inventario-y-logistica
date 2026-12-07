/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { OrdenPreparacion, DespachoEnvio, IncidenciaEnvio, PaqueteEnvio, VerificacionLogistica, ItemOrdenPreparacion } from '../types/envios';
import { Solicitud } from '../types/solicitudes';
import { EnviosService } from '../services/enviosService';
import { safeSetItem } from '../utils/safeStorage';

interface EnviosContextType {
  ordenes: OrdenPreparacion[];
  envios: DespachoEnvio[];
  incidencias: IncidenciaEnvio[];
  crearOrdenPreparacion: (solicitud: Solicitud, usuario: string) => OrdenPreparacion;
  crearOrden?: (solicitud: any, usuario?: string) => any;
  actualizarSurtidoOrden: (ordenId: string, items: ItemOrdenPreparacion[], observaciones?: string) => void;
  agregarPaqueteAOrden: (ordenId: string, paquete: PaqueteEnvio) => void;
  eliminarPaqueteDeOrden: (ordenId: string, paqueteId: string) => void;
  guardarVerificacionLogistica: (ordenId: string, verificacion: VerificacionLogistica) => void;
  confirmarDespachoEnvio: (
    solicitudOrEnvioId: any,
    ordenIdOrDatos?: any,
    datosDespacho?: any
  ) => DespachoEnvio | null;
  actualizarDespachoEnvio: (envioId: string, datos: Partial<DespachoEnvio>) => void;
  registrarIncidencia: (incidencia: Partial<IncidenciaEnvio>, usuario: string) => IncidenciaEnvio;
  obtenerOrdenPorSolicitud: (solicitudId: string) => OrdenPreparacion | undefined;
  obtenerEnvioPorSolicitud: (solicitudId: string) => DespachoEnvio | undefined;
  ordenesPreparacion?: OrdenPreparacion[];
  iniciarPreparacionSolicitud?: any;
  registrarDiferencia?: any;
  confirmarVerificacionContenido?: any;
  crearEnvioDesdeOrden?: any;
  asociarGuiaODocumentacionEnvio?: any;
  actualizarOrdenPreparacion?: any;
  confirmarEntrega?: any;
  verificarContenido?: any;
  registrarRevisionLogistica?: any;
  despacharEnMovimiento?: any;
}

const STORAGE_ORDENES_KEY = 'siil_envios_ordenes_v1';
const STORAGE_ENVIOS_KEY = 'siil_envios_despachos_v2_bascula';
const STORAGE_INCIDENCIAS_KEY = 'siil_envios_incidencias_v1';

const EnviosContext = createContext<EnviosContextType | undefined>(undefined);

export const EnviosProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ordenes, setOrdenes] = useState<OrdenPreparacion[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDENES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Error al cargar órdenes de preparación de localStorage', e);
      return [];
    }
  });

  const [envios, setEnvios] = useState<DespachoEnvio[]>(() => {
    const defaultDespachos: DespachoEnvio[] = [
      {
        id: 'ENV-2026-004',
        solicitudId: 'SOL-CDMX-IMSS-11/11/2026',
        ordenId: 'ORD-PREP-2026-CDMX',
        folioSolicitud: 'SOL-CDMX-IMSS-11/11/2026',
        institucion: 'IMSS BIENESTAR',
        entidadFederativa: 'Ciudad de México',
        unidadSalud: 'Satelite',
        destino: 'Unidad de Salud Satelite (Almacén General)',
        fechaDespacho: '2026-11-11 15:00',
        transportista: 'Transportes Logísticos FCS Central',
        numeroGuia: 'FCS-CDMX-889911',
        tipoEntrega: 'Directa a Unidad de Salud',
        responsableDespacho: 'Enrique Juárez Mora (Administrador del Sistema SIIL)',
        estado: 'Entregado',
        etapaActual: 'Entregado',
        paquetes: [
          {
            id: 'PKG-FCS-2026-4509',
            codigoPaquete: 'PKG-FCS-2026-4509',
            pesoKg: 5.0,
            dimensiones: '45x35x25 cm',
            descripcionContenido: 'Báscula digital | Módulo (SIIL-P0007-0001)',
          },
        ],
        observaciones: 'Despacho y entrega completada satisfactoriamente con firma de recepción conforme.',
        documentoAcuseFirmado: {
          id: 'ACU-DOC-2026-004',
          nombreArchivo: 'Acuse de entrega SECA.jpg',
          tipoArchivo: 'jpg',
          tamanoFormateado: '1667 KB',
          fechaSubida: '2026-11-11 16:30',
          usuarioSubida: 'Enrique Juárez Mora',
          urlOrBase64: '/assets/aistudio/image_3fe3b08a.png',
          esPdf: false,
          observaciones: 'Acuse escaneado y firmado de entrega física en Satélite.',
        },
      },
      {
        id: 'ENV-2026-001',
        solicitudId: 'sol-001',
        ordenId: 'ORD-PREP-2026-001',
        folioSolicitud: 'SOL-OAX-IMSS-01/11/2026',
        institucion: 'IMSS BIENESTAR',
        entidadFederativa: 'Oaxaca',
        destino: 'Hospital General Dr. Aurelio Valdivieso (Almacén General)',
        fechaDespacho: '2026-11-08 10:30',
        transportista: 'Transportes Logísticos FCS 1 / DHL Express',
        numeroGuia: 'DHL-MEX-9988221',
        tipoEntrega: 'Directa a Unidad de Salud',
        responsableDespacho: 'Ing. Enrique Juárez Mora (Almacén Central)',
        estado: 'Despachado',
        paquetes: [
          {
            id: 'PAQ-001-A',
            codigoPaquete: 'PAQ-OAX-001',
            pesoKg: 14.5,
            dimensiones: '50x40x30 cm',
            descripcionContenido: '1 Laptop HP Pro 14" (SIIL-ACT-0003, S/N: HP-PRO-2026-001) y 5 Bidones Gel Conductor',
          },
          {
            id: 'PAQ-001-B',
            codigoPaquete: 'PAQ-OAX-002',
            pesoKg: 14.2,
            dimensiones: '50x40x30 cm',
            descripcionContenido: '1 Laptop HP Pro 14" (SIIL-ACT-0004, S/N: HP-PRO-2026-002) y 5 Bidones Gel Conductor',
          },
        ],
        observaciones: 'Despacho verificado e inspeccionado con sello inviolable. Asignado a Courier 1 (DHL Express).',
      },
      {
        id: 'ENV-2026-002',
        solicitudId: 'sol-002',
        ordenId: 'ORD-PREP-2026-002',
        folioSolicitud: 'SOL-CHP-IMSS-02/11/2026',
        institucion: 'IMSS',
        entidadFederativa: 'Chiapas',
        destino: 'Hospital Regional Tuxtla Gutiérrez (UCI)',
        fechaDespacho: '2026-11-09 11:15',
        transportista: 'Transportes Logísticos FCS 2 / Estafeta México',
        numeroGuia: 'EST-CH-774411',
        tipoEntrega: 'Directa a Unidad de Salud',
        responsableDespacho: 'Ing. Enrique Juárez Mora (Almacén Central)',
        estado: 'Despachado',
        paquetes: [
          {
            id: 'PAQ-002-A',
            codigoPaquete: 'PAQ-CHP-001',
            pesoKg: 18.0,
            dimensiones: '60x45x40 cm',
            descripcionContenido: '5 Baumanómetros digitales (Series VC-YE620B-2026-001 a 005, IDs SIIL SIIL-ACT-0101 a 0105)',
          },
        ],
        observaciones: 'Despacho prioritario para cuidados intensivos. Asignado a Courier 2 (Estafeta México).',
      },
      {
        id: 'ENV-2026-003',
        solicitudId: 'sol-003',
        ordenId: 'ORD-PREP-2026-003',
        folioSolicitud: 'SOL-VER-SSA-03/11/2026',
        institucion: 'Secretaría de Salud',
        entidadFederativa: 'Veracruz',
        destino: 'Jurisdicción Sanitaria No. 8 (Almacén Jurisdiccional)',
        fechaDespacho: '2026-11-10 08:45',
        transportista: 'Transportes Logísticos FCS 3 / FedEx Logistics',
        numeroGuia: 'FDX-VER-551133',
        tipoEntrega: 'Directa a Jurisdicción Sanitaria',
        responsableDespacho: 'Ing. Enrique Juárez Mora (Almacén Central)',
        estado: 'Despachado',
        paquetes: [
          {
            id: 'PAQ-003-A',
            codigoPaquete: 'PAQ-VER-001',
            pesoKg: 22.0,
            dimensiones: '55x55x50 cm',
            descripcionContenido: '100 Cajas de Tiras reactivas de glucosa FreeStyle Optium (Lote LOTE-TRG-2026A, Venc: 2027-09-20)',
          },
        ],
        observaciones: 'Cadena de custodia y control térmico verificado. Asignado a Courier 3 (FedEx Logistics).',
      },
    ];

    try {
      const saved = localStorage.getItem(STORAGE_ENVIOS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge missing default exercise despachos
          const existingIds = new Set(parsed.map((d: any) => d.id));
          defaultDespachos.forEach((defItem) => {
            if (!existingIds.has(defItem.id)) {
              parsed.push(defItem);
            }
          });
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error al cargar envíos de localStorage', e);
    }
    return defaultDespachos;
  });

  const [incidencias, setIncidencias] = useState<IncidenciaEnvio[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_INCIDENCIAS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Error al cargar incidencias de localStorage', e);
      return [];
    }
  });

  // Guardar en localStorage ante cambios de forma segura
  useEffect(() => {
    safeSetItem(STORAGE_ORDENES_KEY, JSON.stringify(ordenes));
  }, [ordenes]);

  useEffect(() => {
    safeSetItem(STORAGE_ENVIOS_KEY, JSON.stringify(envios));
  }, [envios]);

  useEffect(() => {
    safeSetItem(STORAGE_INCIDENCIAS_KEY, JSON.stringify(incidencias));
  }, [incidencias]);

  const crearOrdenPreparacion = (solicitud: Solicitud, usuario: string): OrdenPreparacion => {
    const ordenExistente = ordenes.find((o) => o.solicitudId === solicitud.id && o.estado !== 'Cancelada');
    if (ordenExistente) {
      return ordenExistente;
    }

    const nuevaOrden = EnviosService.crearOrdenPreparacion(solicitud, usuario);
    setOrdenes((prev) => [nuevaOrden, ...prev]);
    return nuevaOrden;
  };

  const actualizarSurtidoOrden = (ordenId: string, items: ItemOrdenPreparacion[], observaciones?: string) => {
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id !== ordenId) return ord;

        const todosPreparados = items.every((it) => it.cantidadPreparada === it.cantidadAutorizada);
        const algunoPreparado = items.some((it) => it.cantidadPreparada > 0);

        let nuevoEstado = ord.estado;
        if (todosPreparados) {
          nuevoEstado = 'Preparada';
        } else if (algunoPreparado) {
          nuevoEstado = 'En preparación';
        }

        return {
          ...ord,
          items,
          estado: nuevoEstado,
          observacionesGenerales: observaciones || ord.observacionesGenerales,
        };
      })
    );
  };

  const agregarPaqueteAOrden = (ordenId: string, paquete: PaqueteEnvio) => {
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id !== ordenId) return ord;
        const paquetesActualizados = [...ord.paquetes, paquete];
        const cuadre = EnviosService.validarCuadreEmpaquetado({ ...ord, paquetes: paquetesActualizados });

        return {
          ...ord,
          paquetes: paquetesActualizados,
          estado: cuadre.cuadrado ? 'Empaquetada' : 'En preparación',
        };
      })
    );
  };

  const eliminarPaqueteDeOrden = (ordenId: string, paqueteId: string) => {
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id !== ordenId) return ord;
        const paquetesFiltrados = ord.paquetes.filter((p) => p.id !== paqueteId);
        return {
          ...ord,
          paquetes: paquetesFiltrados,
          estado: 'En preparación',
        };
      })
    );
  };

  const guardarVerificacionLogistica = (ordenId: string, verificacion: VerificacionLogistica) => {
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id !== ordenId) return ord;
        return {
          ...ord,
          verificacionLogistica: verificacion,
          estado: verificacion.resultado === 'Conforme' ? 'Revisada' : 'En preparación',
        };
      })
    );
  };

  const confirmarDespachoEnvio = (
    solicitudOrEnvioId: any,
    ordenIdOrDatos?: any,
    datosDespachoInput?: any
  ): DespachoEnvio | null => {
    if (typeof solicitudOrEnvioId === 'string') {
      const envioId = solicitudOrEnvioId;
      const datos = ordenIdOrDatos;
      setEnvios((prev) =>
        prev.map((e) => {
          if (e.id !== envioId) return e;
          return {
            ...e,
            etapaActual: 'En movimiento',
            responsableDespacho: datos?.responsable || e.responsableDespacho,
            fechaDespacho: datos?.fechaHoraSalida || e.fechaDespacho,
            observaciones: datos?.observaciones || e.observaciones,
          };
        })
      );
      return envios.find((e) => e.id === envioId) || null;
    }

    const solicitud = solicitudOrEnvioId;
    const ordenId = ordenIdOrDatos;
    const datosDespacho = datosDespachoInput;
    const orden = ordenes.find((o) => o.id === ordenId);
    if (!orden || !orden.verificacionLogistica) {
      return null;
    }

    const nuevoEnvio = EnviosService.crearDespachoEnvio(solicitud, orden, orden.verificacionLogistica, datosDespacho);

    setOrdenes((prev) =>
      prev.map((o) => {
        if (o.id !== ordenId) return o;
        return {
          ...o,
          estado: 'Despachada',
          despacho: nuevoEnvio,
        };
      })
    );

    setEnvios((prev) => [nuevoEnvio, ...prev]);

    return nuevoEnvio;
  };

  const actualizarDespachoEnvio = (envioId: string, datos: Partial<DespachoEnvio>) => {
    setEnvios((prev) =>
      prev.map((e) => {
        if (e.id !== envioId && e.solicitudId !== envioId) return e;
        return {
          ...e,
          ...datos,
        };
      })
    );
  };

  const registrarIncidencia = (incidencia: Partial<IncidenciaEnvio>, usuario: string): IncidenciaEnvio => {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const nueva: IncidenciaEnvio = {
      id: `INC-ENV-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      solicitudId: incidencia.solicitudId || '',
      folioSolicitud: incidencia.folioSolicitud || 'SOL-FCS',
      ordenId: incidencia.ordenId,
      envioId: incidencia.envioId,
      tipo: incidencia.tipo || 'Otra observación logística',
      descripcion: incidencia.descripcion || '',
      productoCodigo: incidencia.productoCodigo,
      productoNombre: incidencia.productoNombre,
      paqueteId: incidencia.paqueteId,
      registradoPor: usuario,
      fechaHora: nowStr,
      estado: 'Pendiente',
    };

    setIncidencias((prev) => [nueva, ...prev]);
    return nueva;
  };

  const obtenerOrdenPorSolicitud = (solicitudId: string) => {
    return ordenes.find((o) => (o.solicitudId === solicitudId || o.folioSolicitud === solicitudId || o.id === solicitudId) && o.estado !== 'Cancelada');
  };

  const obtenerEnvioPorSolicitud = (solicitudId: string) => {
    return envios.find((e) => e.solicitudId === solicitudId || e.folioSolicitud === solicitudId || e.id === solicitudId);
  };

  return (
    <EnviosContext.Provider
      value={{
        ordenes,
        envios,
        incidencias,
        crearOrdenPreparacion,
        crearOrden: (sol: any, u?: string) => crearOrdenPreparacion(sol, u || 'Operador'),
        actualizarSurtidoOrden,
        agregarPaqueteAOrden,
        eliminarPaqueteDeOrden,
        guardarVerificacionLogistica,
        confirmarDespachoEnvio,
        actualizarDespachoEnvio,
        registrarIncidencia,
        obtenerOrdenPorSolicitud,
        obtenerEnvioPorSolicitud,
      }}
    >
      {children}
    </EnviosContext.Provider>
  );
};

export const useEnvios = () => {
  const context = useContext(EnviosContext);
  if (!context) {
    throw new Error('useEnvios debe ser usado dentro de un EnviosProvider');
  }
  return context;
};
