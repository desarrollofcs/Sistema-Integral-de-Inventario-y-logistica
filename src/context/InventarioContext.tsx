/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { safeSetItem } from '../utils/safeStorage';
import {
  ExistenciaInventario,
  MovimientoInventario,
  SolicitudBajaInventario,
  RegistrarIngresoDTO,
  SolicitarBajaDTO,
  EstadoExistencia,
  UnidadFisicaActivo,
  LoteInventario,
  ProveedorInventario,
  RegistrarReingresoDTO,
  EquipoMantenimiento,
  EstatusMantenimiento,
  NotaMantenimiento,
} from '../types/inventario';
import {
  INITIAL_EXISTENCIAS,
  INITIAL_MOVIMIENTOS,
  INITIAL_SOLICITUDES_BAJA,
  INITIAL_EQUIPOS_MANTENIMIENTO,
  UBICACIONES_MAESTRAS,
  UBICACIONES_BODEGA_PERMITIDAS,
  normalizarNombreBodega,
} from '../data/inventarioInitialData';
import { useCatalogo } from './CatalogoContext';
import { NotificationService } from '../services/notificationService';
import { AuthService } from '../services/authService';

const STORAGE_EXISTENCIAS_KEY = 'siil_inventario_fase1_existencias_v050_bascula';
const STORAGE_MOVIMIENTOS_KEY = 'siil_inventario_fase1_movimientos';
const STORAGE_SOLICITUDES_BAJA_KEY = 'siil_inventario_fase1_solicitudes_baja';
const STORAGE_ALMACENES_KEY = 'siil_inventario_fase1_almacenes';
const STORAGE_PROVEEDORES_KEY = 'siil_inventario_fase1_proveedores';
const STORAGE_EQUIPOS_MANTENIMIENTO_KEY = 'siil_inventario_fase1_equipos_mantenimiento_v1';

interface InventarioContextType {
  existencias: ExistenciaInventario[];
  movimientos: MovimientoInventario[];
  solicitudesBaja: SolicitudBajaInventario[];
  equiposMantenimiento: EquipoMantenimiento[];
  almacenes: string[];
  ubicacionesMaestras: readonly string[];
  ubicacionesBodegaPermitidas: readonly string[];
  proveedores: ProveedorInventario[];
  agregarProveedor: (nombre: string) => ProveedorInventario;
  registrarIngreso: (datos: RegistrarIngresoDTO) => {
    success: boolean;
    error?: string;
    existencia?: ExistenciaInventario;
    movimiento?: MovimientoInventario;
  };
  registrarReingreso: (datos: RegistrarReingresoDTO) => {
    success: boolean;
    error?: string;
    existencia?: ExistenciaInventario;
    movimiento?: MovimientoInventario;
    solicitudBaja?: SolicitudBajaInventario;
  };
  reincorporarMantenimientoAInventario: (
    idMantenimiento: string,
    usuario: string,
    observaciones?: string
  ) => {
    success: boolean;
    error?: string;
  };
  dictaminarBajaMantenimiento: (
    idMantenimiento: string,
    usuario: string,
    justificacion: string
  ) => {
    success: boolean;
    error?: string;
  };
  actualizarEstatusMantenimiento: (
    idMantenimiento: string,
    usuario: string,
    nuevoEstatus: EstatusMantenimiento,
    nota: string,
    diagnosticoNuevo?: string,
    tecnico?: string
  ) => {
    success: boolean;
    error?: string;
  };
  solicitarBaja: (datos: SolicitarBajaDTO) => {
    success: boolean;
    error?: string;
    solicitud?: SolicitudBajaInventario;
  };
  autorizarBaja: (
    solicitudId: string,
    resolutor: string,
    observaciones?: string
  ) => {
    success: boolean;
    error?: string;
  };
  rechazarBaja: (
    solicitudId: string,
    resolutor: string,
    observaciones?: string
  ) => {
    success: boolean;
    error?: string;
  };
  modificarExistencia: (
    id: string,
    datos: Partial<ExistenciaInventario>,
    motivo: string,
    responsable?: string
  ) => {
    success: boolean;
    error?: string;
  };
  limpiarTodoInventario: () => void;
  getExistencia: (id: string) => ExistenciaInventario | undefined;
  getMovimientosPorExistencia: (productoId: string) => MovimientoInventario[];
  agregarAlmacen: (nombre: string) => void;
  generarSiguienteIdSiil: () => string;
}

const InventarioContext = createContext<InventarioContextType | undefined>(undefined);

export const InventarioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { productos } = useCatalogo();

  // Load from localStorage or initialize with sample existencias
  const [existencias, setExistencias] = useState<ExistenciaInventario[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_EXISTENCIAS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const list = parsed.map((e: any) => ({
            ...e,
            almacen: normalizarNombreBodega(e.almacen),
            tipoBodega: normalizarNombreBodega(e.tipoBodega || e.almacen),
          }));
          // Merge missing INITIAL_EXISTENCIAS if saved has fewer than 5 items
          const existingCodes = new Set(list.map((e: any) => (e.productoNombre || '').toLowerCase()));
          INITIAL_EXISTENCIAS.forEach((initItem) => {
            if (!existingCodes.has(initItem.productoNombre.toLowerCase())) {
              list.push(initItem);
            }
          });
          return Array.from(new Map(list.map((item: any) => [item.id, item])).values());
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_EXISTENCIAS;
  });

  const [movimientos, setMovimientos] = useState<MovimientoInventario[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MOVIMIENTOS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const list = parsed.map((m: any) => ({
            ...m,
            almacen: normalizarNombreBodega(m.almacen),
            tipoBodega: normalizarNombreBodega(m.tipoBodega || m.almacen),
          }));
          return Array.from(new Map(list.map((item: any) => [item.id || item.folio, item])).values());
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_MOVIMIENTOS;
  });

  const [solicitudesBaja, setSolicitudesBaja] = useState<SolicitudBajaInventario[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SOLICITUDES_BAJA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const list = parsed.map((s: any) => ({
            ...s,
            almacen: normalizarNombreBodega(s.almacen),
          }));
          const existingIds = new Set(list.map((s: any) => s.id));
          INITIAL_SOLICITUDES_BAJA.forEach((initS) => {
            if (!existingIds.has(initS.id)) {
              list.push(initS);
            }
          });
          return Array.from(new Map(list.map((item: any) => [item.id, item])).values());
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_SOLICITUDES_BAJA;
  });

  const [almacenes] = useState<string[]>([...UBICACIONES_BODEGA_PERMITIDAS]);

  const [proveedores, setProveedores] = useState<ProveedorInventario[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROVEEDORES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
    // Descubrir proveedores existentes en existencias para no perder nada histórico
    const proveedoresDeExistencias: ProveedorInventario[] = [];
    existencias.forEach((e) => {
      if (e.proveedorNombre && !proveedoresDeExistencias.some(p => p.nombre.toLowerCase() === e.proveedorNombre?.toLowerCase())) {
        proveedoresDeExistencias.push({
          id: e.proveedorId || `PROV-${String(proveedoresDeExistencias.length + 1).padStart(3, '0')}`,
          nombre: e.proveedorNombre,
        });
      }
    });
    return proveedoresDeExistencias;
  });

  const [equiposMantenimiento, setEquiposMantenimiento] = useState<EquipoMantenimiento[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_EQUIPOS_MANTENIMIENTO_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return Array.from(new Map(parsed.map((item: any) => [item.id, item])).values());
        }
      }
    } catch {}
    return INITIAL_EQUIPOS_MANTENIMIENTO;
  });

  // Persistence
  useEffect(() => {
    safeSetItem(STORAGE_EXISTENCIAS_KEY, JSON.stringify(existencias));
  }, [existencias]);

  useEffect(() => {
    safeSetItem(STORAGE_MOVIMIENTOS_KEY, JSON.stringify(movimientos));
  }, [movimientos]);

  useEffect(() => {
    safeSetItem(STORAGE_SOLICITUDES_BAJA_KEY, JSON.stringify(solicitudesBaja));
  }, [solicitudesBaja]);

  useEffect(() => {
    safeSetItem(STORAGE_PROVEEDORES_KEY, JSON.stringify(proveedores));
  }, [proveedores]);

  useEffect(() => {
    safeSetItem(STORAGE_EQUIPOS_MANTENIMIENTO_KEY, JSON.stringify(equiposMantenimiento));
  }, [equiposMantenimiento]);

  // Sincronización continua de existencias y movimientos con cambios en Catálogo Maestro
  useEffect(() => {
    if (!productos || productos.length === 0) return;

    setExistencias((prevExistencias) => {
      let huboCambios = false;
      const actualizadas = prevExistencias.map((existencia) => {
        const prodCatalogo = productos.find(
          (p) =>
            p.id === existencia.productoId ||
            (p.idProducto && p.idProducto === existencia.productoId) ||
            p.codigoOriginal === existencia.productoId
        );
        if (!prodCatalogo) return existencia;

        const cambio =
          existencia.productoNombre !== prodCatalogo.nombreEstandarizado ||
          existencia.categoria !== prodCatalogo.categoria ||
          existencia.subcategoria !== prodCatalogo.subcategoria ||
          existencia.marca !== (prodCatalogo.marca || existencia.marca) ||
          existencia.modelo !== (prodCatalogo.modelo || existencia.modelo) ||
          existencia.unidadMedida !== prodCatalogo.unidadMedida ||
          existencia.presentacion !== (prodCatalogo.presentacion || existencia.presentacion) ||
          existencia.tipoControl !== prodCatalogo.tipoControl ||
          existencia.tipoProducto !== prodCatalogo.tipoProducto ||
          (Boolean(prodCatalogo.evidenciaImagen) && !existencia.evidenciaImagen);

        if (cambio) {
          huboCambios = true;
          return {
            ...existencia,
            productoNombre: prodCatalogo.nombreEstandarizado,
            categoria: prodCatalogo.categoria,
            subcategoria: prodCatalogo.subcategoria,
            marca: prodCatalogo.marca || existencia.marca,
            modelo: prodCatalogo.modelo || existencia.modelo,
            unidadMedida: prodCatalogo.unidadMedida,
            presentacion: prodCatalogo.presentacion || existencia.presentacion,
            tipoProducto: prodCatalogo.tipoProducto as any,
            tipoControl: prodCatalogo.tipoControl,
            evidenciaImagen: existencia.evidenciaImagen || prodCatalogo.evidenciaImagen,
            imagenUrl: existencia.imagenUrl || existencia.evidenciaImagen || prodCatalogo.evidenciaImagen,
            ultimaActualizacion: new Date().toISOString().replace('T', ' ').slice(0, 16),
          };
        }
        return existencia;
      });

      return huboCambios ? actualizadas : prevExistencias;
    });
    // REGLA INSTITUCIONAL DE AUDITORÍA (KARDEX):
    // Los movimientos históricos en la bitácora son inmutables y preservan fielmente
    // el estado y denominación registrados al momento exacto de la operación.
  }, [productos]);

  const agregarProveedor = (nombre: string): ProveedorInventario => {
    const trimmed = nombre.trim();
    const existente = proveedores.find(
      (p) => p.nombre.toLowerCase() === trimmed.toLowerCase()
    );
    if (existente) return existente;

    const nuevo: ProveedorInventario = {
      id: `PROV-${String(proveedores.length + 1).padStart(3, '0')}`,
      nombre: trimmed,
    };
    setProveedores((prev) => [...prev, nuevo]);
    return nuevo;
  };

  const agregarAlmacen = (_nombre: string) => {
    // Las 4 opciones de bodega son fijas e inmutables conforme a la regla institucional
  };

  /**
   * Genera el correlativo siguiente para identificador único SIIL (ej. SIIL-ACT-0001)
   */
  const generarSiguienteIdSiil = (): string => {
    const todosIds: string[] = [];
    existencias.forEach((e) => {
      e.unidadesActivo.forEach((u) => {
        todosIds.push(u.id);
      });
    });

    let maxNum = 0;
    todosIds.forEach((id) => {
      const match = id.match(/SIIL-ACT-(\d+)/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > maxNum) {
          maxNum = n;
        }
      }
    });

    return `SIIL-ACT-${String(maxNum + 1).padStart(4, '0')}`;
  };

  /**
   * FLUJO 1: Ingreso o alta de existencia física
   */
  const registrarIngreso = (
    datos: RegistrarIngresoDTO
  ): {
    success: boolean;
    error?: string;
    existencia?: ExistenciaInventario;
    movimiento?: MovimientoInventario;
  } => {
    // 1. Validar que el producto exista en Catálogo Maestro y esté Activo
    const prodCatalogo = productos.find((p) => p.id === datos.productoId);
    if (!prodCatalogo) {
      return {
        success: false,
        error: 'El producto no existe en el Catálogo Maestro. Debe registrarse y autorizarse previamente.',
      };
    }

    if (prodCatalogo.estado !== 'Activo') {
      return {
        success: false,
        error: `El producto "${prodCatalogo.nombreEstandarizado}" tiene estado "${prodCatalogo.estado}". Únicamente se pueden ingresar productos en estado Activo.`,
      };
    }

    // 2. Validar cantidad numérica entera positiva
    if (!datos.cantidad || datos.cantidad <= 0 || !Number.isInteger(datos.cantidad)) {
      return {
        success: false,
        error: 'La cantidad debe ser un número entero mayor a cero.',
      };
    }

    // 3. Validar tipo de bodega permitido (exactamente las 4 opciones autorizadas)
    const bodegaNormalizada = normalizarNombreBodega(datos.tipoBodega || datos.almacen);
    if (!UBICACIONES_BODEGA_PERMITIDAS.includes(bodegaNormalizada as any)) {
      return {
        success: false,
        error: 'Debe seleccionar una de las cuatro opciones autorizadas en "Ubicación en Bodega".',
      };
    }

    let provNombreFinal: string | undefined = undefined;
    let provIdFinal: string | undefined = undefined;

    if (datos.proveedorNombre && datos.proveedorNombre.trim()) {
      provNombreFinal = datos.proveedorNombre.trim();
      const provObj = agregarProveedor(provNombreFinal!);
      provIdFinal = datos.proveedorId || provObj.id;
    }

    if (!datos.ubicacion || !datos.ubicacion.trim()) {
      return { success: false, error: 'Debe especificar la ubicación física interna dentro de la bodega.' };
    }

    // 4. Reglas según Tipo de Producto (Activo vs Insumo)
    const esActivo = datos.tipoProducto === 'Activo';
    const unidadesGeneradas: UnidadFisicaActivo[] = [];
    const idsSiilMovimiento: string[] = [];
    const seriesMovimiento: string[] = [];

    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const fechaIngresoFinal = datos.fechaIngreso || nowStr.slice(0, 10);

    if (esActivo) {
      if (!datos.responsableAsignado || !datos.responsableAsignado.trim()) {
        return {
          success: false,
          error: 'Para productos de tipo Activo, es obligatorio especificar el usuario o responsable asignado.',
        };
      }

      // Validar series si fueron proporcionadas o si control es por serie
      const requiereSeries =
        (datos.series && datos.series.length > 0) ||
        prodCatalogo.tipoControl?.toLowerCase().includes('serie');

      if (requiereSeries) {
        if (!datos.series || datos.series.length !== datos.cantidad) {
          return {
            success: false,
            error: `Debe registrar exactamente ${datos.cantidad} número(s) de serie único(s) para las unidades físicas a ingresar.`,
          };
        }

        // Validar series sin duplicados en la misma entrada
        const seriesSet = new Set(datos.series.map((s: string) => s.trim().toUpperCase()));
        if (seriesSet.size !== datos.series.length) {
          return {
            success: false,
            error: 'No se permiten números de serie duplicados en la lista de ingreso.',
          };
        }

        // Validar que ninguna serie ya exista activa en inventario
        const todasSeriesExistentes = existencias.flatMap((e) =>
          e.unidadesActivo
            .filter((u) => u.estado === 'Disponible' || u.estado === 'Pendiente de baja')
            .map((u) => u.numeroSerie.toUpperCase())
        );

        for (const s of datos.series) {
          const sUpper = s.trim().toUpperCase();
          if (todasSeriesExistentes.includes(sUpper)) {
            return {
              success: false,
              error: `El número de serie "${s.trim()}" ya se encuentra registrado y activo en el inventario.`,
            };
          }
        }
      }

      // Obtener el contador base para generar IDs SIIL consecutivos
      const todosIds: string[] = [];
      existencias.forEach((e) => e.unidadesActivo.forEach((u) => todosIds.push(u.id)));
      let maxNum = 0;
      todosIds.forEach((id) => {
        const match = id.match(/SIIL-ACT-(\d+)/);
        if (match) {
          const n = parseInt(match[1], 10);
          if (!isNaN(n) && n > maxNum) maxNum = n;
        }
      });

      for (let i = 0; i < datos.cantidad; i++) {
        maxNum++;
        const idSiil = `SIIL-ACT-${String(maxNum).padStart(4, '0')}`;
        const numeroSerie = datos.series?.[i]?.trim() || `S/N-${idSiil}`;

        idsSiilMovimiento.push(idSiil);
        seriesMovimiento.push(numeroSerie);

        unidadesGeneradas.push({
          id: idSiil,
          numeroSerie,
          responsableAsignado: datos.responsableAsignado.trim(),
          marca: datos.marca?.trim() || prodCatalogo.marca,
          modelo: datos.modelo?.trim() || prodCatalogo.modelo,
          fechaCompra: datos.fechaCompra,
          facturaCompra: datos.facturaCompra,
          tieneGarantia: datos.tieneGarantia,
          tipoGarantia: datos.tieneGarantia ? datos.tipoGarantia : undefined,
          mesesGarantia: datos.mesesGarantia,
          fechaVencimientoGarantia: datos.fechaVencimientoGarantia,
          tipoProcedencia: datos.tipoProcedencia || (provNombreFinal ? 'Proveedor externo' : 'Bodega FCS'),
          detalleProcedencia: datos.detalleProcedencia?.trim() || provNombreFinal || bodegaNormalizada,
          acuseDocumento: datos.acuseDocumento,
          tipoBodega: bodegaNormalizada,
          proveedorId: provIdFinal,
          proveedorNombre: provNombreFinal,
          estado: 'Disponible',
          fechaIngreso: fechaIngresoFinal,
          observaciones: datos.observaciones,
        });
      }
    } else {
      // Insumo
      if (datos.series && datos.series.length > 0) {
        seriesMovimiento.push(...datos.series.map((s: string) => s.trim()));
      }
    }

    // Manejo de lotes y presentaciones para insumos
    const lotesGenerados: LoteInventario[] = [];
    if (!esActivo) {
      lotesGenerados.push({
        lote: datos.lote?.trim() || `LOTE-${new Date().getFullYear()}`,
        fechaCompra: datos.fechaCompra?.trim() || '',
        fechaCaducidad: datos.fechaCaducidad?.trim() || '',
        cantidad: datos.cantidad,
        tipoPresentacion: datos.tipoPresentacion?.trim() || prodCatalogo.presentacion || 'Pieza individual',
        estadoEtiquetado: datos.estadoEtiquetado?.trim(),
        cantidadCajas: datos.cantidadCajas,
        unidadesPorCaja: datos.unidadesPorCaja,
        unidadesSueltas: datos.unidadesSueltas,
        tipoProcedencia: datos.tipoProcedencia || (provNombreFinal ? 'Proveedor externo' : 'Bodega FCS'),
        detalleProcedencia: datos.detalleProcedencia?.trim() || provNombreFinal || bodegaNormalizada,
        acuseDocumento: datos.acuseDocumento,
        tipoBodega: bodegaNormalizada,
        proveedorId: provIdFinal,
        proveedorNombre: provNombreFinal,
        fechaIngreso: fechaIngresoFinal,
        estado: 'Vigente',
      });
    }

    // 5. Buscar si ya existe un registro de existencia para este producto en este almacén, proveedor y ubicación
    const idxExistente = existencias.findIndex(
      (e) =>
        e.productoId === datos.productoId &&
        normalizarNombreBodega(e.almacen) === bodegaNormalizada &&
        e.ubicacion.toLowerCase() === datos.ubicacion.trim().toLowerCase() &&
        (!provNombreFinal || (e.proveedorNombre || '').toLowerCase() === provNombreFinal.toLowerCase())
    );

    let existenciaResultado: ExistenciaInventario;
    const imagenProducto = datos.evidenciaImagen || prodCatalogo.evidenciaImagen || undefined;

    if (idxExistente >= 0) {
      const prev = existencias[idxExistente];
      const nuevaDisponible = prev.existenciaDisponible + datos.cantidad;

      let lotesActualizados = [...prev.lotes];
      if (lotesGenerados.length > 0) {
        lotesGenerados.forEach((nuevoLote) => {
          const lIdx = lotesActualizados.findIndex((l) => l.lote === nuevoLote.lote);
          if (lIdx >= 0) {
            lotesActualizados[lIdx].cantidad += nuevoLote.cantidad;
          } else {
            lotesActualizados.push(nuevoLote);
          }
        });
      }

      existenciaResultado = {
        ...prev,
        almacen: bodegaNormalizada,
        tipoBodega: bodegaNormalizada,
        proveedorId: provIdFinal || prev.proveedorId,
        proveedorNombre: provNombreFinal || prev.proveedorNombre,
        existenciaDisponible: nuevaDisponible,
        estado: 'Disponible',
        unidadesActivo: [...prev.unidadesActivo, ...unidadesGeneradas],
        lotes: lotesActualizados,
        tipoProcedencia: datos.tipoProcedencia || prev.tipoProcedencia || (provNombreFinal ? 'Proveedor externo' : 'Bodega FCS'),
        detalleProcedencia: datos.detalleProcedencia?.trim() || provNombreFinal || prev.detalleProcedencia || bodegaNormalizada,
        acuseDocumento: datos.acuseDocumento || prev.acuseDocumento,
        fechaCompra: datos.fechaCompra || prev.fechaCompra,
        facturaCompra: datos.facturaCompra || prev.facturaCompra,
        tipoGarantia: (datos.tieneGarantia ? datos.tipoGarantia : undefined) || prev.tipoGarantia,
        ultimaActualizacion: nowStr,
        responsableGeneral: datos.responsableAsignado || prev.responsableGeneral,
        observaciones: datos.observaciones || prev.observaciones,
        evidenciaImagen: imagenProducto || prev.evidenciaImagen,
        imagenUrl: imagenProducto || prev.imagenUrl,
      };

      const copy = [...existencias];
      copy[idxExistente] = existenciaResultado;
      setExistencias(copy);
    } else {
      const nuevoId = `INV-${String(existencias.length + 1).padStart(4, '0')}`;

      existenciaResultado = {
        id: nuevoId,
        productoId: prodCatalogo.id,
        productoCodigo: prodCatalogo.codigoOriginal,
        productoNombre: prodCatalogo.nombreEstandarizado,
        categoria: prodCatalogo.categoria,
        subcategoria: prodCatalogo.subcategoria,
        marca: datos.marca?.trim() || prodCatalogo.marca || 'FCS',
        modelo: datos.modelo?.trim() || prodCatalogo.modelo || 'Estándar',
        tipoProducto: datos.tipoProducto,
        tipoControl: prodCatalogo.tipoControl || (esActivo ? 'Serie Individual' : 'Cantidad'),
        unidadMedida: prodCatalogo.unidadMedida || 'Pieza',
        presentacion: datos.tipoPresentacion?.trim() || prodCatalogo.presentacion || 'Individual',
        almacen: bodegaNormalizada,
        ubicacion: datos.ubicacion.trim(),
        tipoBodega: bodegaNormalizada,
        proveedorId: provIdFinal,
        proveedorNombre: provNombreFinal,
        existenciaDisponible: datos.cantidad,
        stockMinimo: datos.stockMinimo || 5,
        estado: 'Disponible',
        unidadesActivo: unidadesGeneradas,
        lotes: lotesGenerados,
        tipoProcedencia: datos.tipoProcedencia || (provNombreFinal ? 'Proveedor externo' : 'Bodega FCS'),
        detalleProcedencia: datos.detalleProcedencia?.trim() || provNombreFinal || bodegaNormalizada,
        acuseDocumento: datos.acuseDocumento,
        fechaCompra: datos.fechaCompra,
        facturaCompra: datos.facturaCompra,
        tipoGarantia: datos.tieneGarantia ? datos.tipoGarantia : undefined,
        responsableGeneral: datos.responsableAsignado,
        observaciones: datos.observaciones,
        fechaIngreso: fechaIngresoFinal,
        ultimaActualizacion: nowStr,
        evidenciaImagen: imagenProducto,
        imagenUrl: imagenProducto,
      };

      setExistencias([existenciaResultado, ...existencias]);
    }

    // 6. Registrar en Bitácora histórica con identificador único de registro
    const folioNum = movimientos.length + 1;
    const folioRegistro = `REG-INV-${new Date().getFullYear()}-${String(folioNum).padStart(4, '0')}`;

    const nuevoMovimiento: MovimientoInventario = {
      id: `MOV-INV-${String(folioNum).padStart(4, '0')}`,
      folio: `FOLIO-ING-${String(folioNum).padStart(4, '0')}`,
      folioRegistro,
      tipo: 'Entrada',
      productoId: prodCatalogo.id,
      productoNombre: prodCatalogo.nombreEstandarizado,
      productoCodigo: prodCatalogo.codigoOriginal,
      almacen: bodegaNormalizada,
      ubicacion: datos.ubicacion.trim(),
      tipoBodega: bodegaNormalizada,
      proveedorId: provIdFinal,
      proveedorNombre: provNombreFinal,
      cantidad: datos.cantidad,
      existenciaAnterior: idxExistente >= 0 ? existencias[idxExistente].existenciaDisponible : 0,
      existenciaPosterior:
        idxExistente >= 0
          ? existencias[idxExistente].existenciaDisponible + datos.cantidad
          : datos.cantidad,
      justificacion: provNombreFinal
        ? `Registro de inventario físico en ${bodegaNormalizada} (Proveedor: ${provNombreFinal})`
        : `Registro de inventario físico en ${bodegaNormalizada}`,
      responsable: datos.usuarioRegistro || datos.responsableAsignado || 'Operador Logístico SIIL',
      fechaHora: nowStr,
      tipoProcedencia: datos.tipoProcedencia || (provNombreFinal ? 'Proveedor externo' : 'Ingreso directo'),
      detalleProcedencia: datos.detalleProcedencia?.trim() || provNombreFinal || bodegaNormalizada,
      acuseDocumento: datos.acuseDocumento,
      tipoPresentacion: datos.tipoPresentacion,
      estadoEtiquetado: datos.estadoEtiquetado,
      cantidadCajas: datos.cantidadCajas,
      unidadesPorCaja: datos.unidadesPorCaja,
      unidadesSueltas: datos.unidadesSueltas,
      garantia: datos.tieneGarantia
        ? `${datos.tipoGarantia ? `[${datos.tipoGarantia}] ` : ''}${datos.mesesGarantia || 12} meses (Vigente hasta ${datos.fechaVencimientoGarantia || 'N/D'})`
        : undefined,
      tipoGarantia: datos.tieneGarantia ? datos.tipoGarantia : undefined,
      fechaCompra: datos.fechaCompra,
      facturaCompra: datos.facturaCompra,
      identificadoresSiil: idsSiilMovimiento.length > 0 ? idsSiilMovimiento : undefined,
      numerosSerie: seriesMovimiento.length > 0 ? seriesMovimiento : undefined,
      lote: datos.lote,
      fechaCaducidad: datos.fechaCaducidad,
      observaciones: datos.observaciones,
      evidenciaImagen: imagenProducto,
    };

    setMovimientos([nuevoMovimiento, ...movimientos]);

    return {
      success: true,
      existencia: existenciaResultado,
      movimiento: nuevoMovimiento,
    };
  };

  /**
   * FLUJO DE REINGRESO LOGÍSTICO:
   * Valida el retorno de un equipo o producto enviado anteriormente, evaluando el motivo de retorno
   * (dejo de operar, mantenimiento o deterioro), la condición física/técnica del equipo,
   * y ejecutando la baja definitiva o el reingreso al almacén de mantenimiento / disponible.
   */
  const registrarReingreso = (
    datos: RegistrarReingresoDTO
  ): {
    success: boolean;
    error?: string;
    existencia?: ExistenciaInventario;
    movimiento?: MovimientoInventario;
    solicitudBaja?: SolicitudBajaInventario;
  } => {
    // 1. Validaciones
    if (!datos.productoId && !datos.productoCodigo) {
      return { success: false, error: 'Debe especificar el producto o equipo que reingresa.' };
    }
    if (!datos.cantidad || datos.cantidad <= 0 || !Number.isInteger(datos.cantidad)) {
      return { success: false, error: 'La cantidad a reingresar debe ser un número entero mayor a cero.' };
    }
    if (!datos.origenRetorno || !datos.origenRetorno.trim()) {
      return { success: false, error: 'Debe indicar la unidad médica o procedencia del equipo retornado.' };
    }
    if (!datos.motivoReingreso || !datos.motivoReingreso.trim()) {
      return { success: false, error: 'Es obligatorio validar y registrar el motivo por el cual regresa el equipo.' };
    }
    if (!datos.condicionEquipo || !datos.condicionEquipo.trim()) {
      return { success: false, error: 'Es obligatorio validar la condición física y técnica del equipo retornado.' };
    }
    if (!datos.diagnosticoTecnico || datos.diagnosticoTecnico.trim().length < 8) {
      return { success: false, error: 'Debe ingresar un diagnóstico técnico o justificación detallada (mínimo 8 caracteres).' };
    }

    const bodegaNormalizada = normalizarNombreBodega(datos.almacenDestino || 'Bodega Central FCS');
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const fechaHora = datos.fechaReingreso || nowStr;
    const prodCatalogo = productos.find((p) => p.id === datos.productoId || p.codigoOriginal === datos.productoCodigo);
    const productoNombre = datos.productoNombre || prodCatalogo?.nombreEstandarizado || 'Equipo Logístico';
    const productoCodigo = datos.productoCodigo || prodCatalogo?.codigoOriginal || datos.productoId;
    const esActivo = datos.tipoProducto === 'Activo' || prodCatalogo?.tipoProducto === 'Activo' || Boolean(datos.numeroSerie?.trim());

    const movFolioNum = movimientos.length + 1;
    const folioReingreso = `FOLIO-REING-${new Date().getFullYear()}-${String(movFolioNum).padStart(4, '0')}`;
    const folioReg = `REG-REING-${Date.now().toString().slice(-6)}`;

    // CASO A: BAJA DEFINITIVA POR REINGRESO (Deterioro, Dejó de operar, Daño irreparable)
    if (datos.disposicion === 'Baja definitiva por reingreso') {
      const bajaFolioNum = solicitudesBaja.length + 1;
      const idBaja = `BAJA-REING-${String(bajaFolioNum).padStart(4, '0')}`;
      const folioBaja = `FOLIO-BAJA-REING-${String(bajaFolioNum).padStart(4, '0')}`;

      // Localizar si existe una ficha de existencia previa para asociarla
      const existenciaAsociada = existencias.find(
        (e) => e.productoId === datos.productoId || e.productoCodigo === productoCodigo
      );

      const nuevaSolicitudBaja: SolicitudBajaInventario = {
        id: idBaja,
        folio: folioBaja,
        folioBaja: folioBaja,
        existenciaId: existenciaAsociada?.id || `INV-REING-${Date.now().toString().slice(-4)}`,
        productoId: datos.productoId,
        productoNombre,
        productoCodigo,
        almacen: bodegaNormalizada,
        ubicacion: datos.ubicacionFisica || 'Área de Desecho y Bajas por Retorno',
        cantidad: datos.cantidad,
        motivo: `Baja por Reingreso: ${datos.motivoReingreso} (${datos.condicionEquipo})`,
        justificacion: `Retorno de ${datos.origenRetorno}${datos.folioEnvioOriginal ? ` [Ref. Envío: ${datos.folioEnvioOriginal}]` : ''}. Diagnóstico técnico: ${datos.diagnosticoTecnico.trim()}`,
        solicitante: datos.responsableReingreso,
        fechaSolicitud: fechaHora,
        estado: 'Baja autorizada por reingreso',
        seriesAfectadas: datos.numeroSerie ? [datos.numeroSerie.trim()] : undefined,
        idSiilAfectados: datos.idSiil ? [datos.idSiil.trim()] : undefined,
        observacionesResolucion: `Baja inmediata validada en recepción de reingreso. Condición: ${datos.condicionEquipo}. Dictamen técnico: ${datos.diagnosticoTecnico.trim()}`,
        fechaResolucion: fechaHora,
        resolutor: datos.responsableReingreso,
      };

      // Si existe la existencia previa y contiene la unidad serializada, marcarla como Baja autorizada
      if (existenciaAsociada && datos.numeroSerie) {
        const existenciasModificadas = existencias.map((e) => {
          if (e.id === existenciaAsociada.id) {
            const unidadesAct = e.unidadesActivo.map((u) => {
              if (
                u.numeroSerie.toLowerCase() === datos.numeroSerie?.trim().toLowerCase() ||
                (datos.idSiil && u.id.toLowerCase() === datos.idSiil.trim().toLowerCase())
              ) {
                return {
                  ...u,
                  estado: 'Baja autorizada' as EstadoExistencia,
                  fechaBaja: fechaHora,
                  motivoBaja: `Reingreso con baja: ${datos.motivoReingreso}`,
                  observaciones: datos.diagnosticoTecnico,
                };
              }
              return u;
            });
            return {
              ...e,
              unidadesActivo: unidadesAct,
              ultimaActualizacion: fechaHora,
            };
          }
          return e;
        });
        setExistencias(existenciasModificadas);
      }

      setSolicitudesBaja([nuevaSolicitudBaja, ...solicitudesBaja]);

      const nuevoMovimiento: MovimientoInventario = {
        id: `MOV-INV-${String(movFolioNum).padStart(4, '0')}`,
        folio: folioReingreso,
        folioRegistro: folioReg,
        tipo: 'Baja por Reingreso',
        productoId: datos.productoId,
        productoNombre,
        productoCodigo,
        almacen: bodegaNormalizada,
        ubicacion: datos.ubicacionFisica || 'Área de Desecho y Bajas por Retorno',
        tipoBodega: bodegaNormalizada,
        cantidad: datos.cantidad,
        existenciaAnterior: existenciaAsociada ? existenciaAsociada.existenciaDisponible : 0,
        existenciaPosterior: existenciaAsociada ? existenciaAsociada.existenciaDisponible : 0, // No suma a disponible porque es baja directa
        justificacion: `Reingreso con Baja Inmediata por ${datos.motivoReingreso} (Condición: ${datos.condicionEquipo}) procedente de ${datos.origenRetorno}. Diagnóstico: ${datos.diagnosticoTecnico}`,
        responsable: datos.responsableReingreso,
        fechaHora,
        identificadoresSiil: datos.idSiil ? [datos.idSiil.trim()] : undefined,
        numerosSerie: datos.numeroSerie ? [datos.numeroSerie.trim()] : undefined,
        lote: datos.lote,
        referenciaDocumental: datos.folioEnvioOriginal ? `Envío/Entrega: ${datos.folioEnvioOriginal}` : folioBaja,
        observaciones: `Procedencia: ${datos.origenRetorno}. Dictamen: ${datos.diagnosticoTecnico}. ${datos.observaciones || ''}`,
        evidenciaImagen: datos.evidenciaImagen,
        acuseDocumento: datos.documentoRespaldo,
      };

      setMovimientos([nuevoMovimiento, ...movimientos]);

      NotificationService.notificarAdministrador({
        tipo: 'Reingreso',
        titulo: `Reingreso con Baja: ${productoNombre}`,
        mensaje: `Se dio de baja directa por ${datos.motivoReingreso} (${datos.condicionEquipo}) procedente de ${datos.origenRetorno}.`,
        productoNombre,
        productoCodigo,
        responsable: datos.responsableReingreso,
        folio: folioBaja,
      });

      return {
        success: true,
        movimiento: nuevoMovimiento,
        solicitudBaja: nuevaSolicitudBaja,
        existencia: existenciaAsociada,
      };
    }

    // CASO B / C: REINGRESO A BODEGA DE MANTENIMIENTO O REINGRESO OPERATIVO DISPONIBLE
    const esMantenimiento = datos.disposicion === 'Bodega de mantenimiento / Cuarentena técnica';
    const estadoDestinoUnidad: EstadoExistencia = esMantenimiento ? 'En mantenimiento' : 'Disponible';

    const idxExistente = existencias.findIndex(
      (e) =>
        e.productoId === datos.productoId &&
        normalizarNombreBodega(e.almacen) === bodegaNormalizada
    );

    const idSiilNuevo = datos.idSiil || generarSiguienteIdSiil();
    const unidadNueva: UnidadFisicaActivo = {
      id: idSiilNuevo,
      numeroSerie: datos.numeroSerie?.trim() || `S/N-${idSiilNuevo}`,
      responsableAsignado: datos.responsableReingreso,
      marca: prodCatalogo?.marca || 'FCS',
      modelo: prodCatalogo?.modelo || 'Estándar',
      ubicacion: datos.ubicacionFisica || (esMantenimiento ? 'Área de Mantenimiento y Revisión' : 'Estante Central'),
      tipoBodega: bodegaNormalizada,
      estado: estadoDestinoUnidad,
      fechaIngreso: fechaHora.slice(0, 10),
      observaciones: `Reingreso (${datos.motivoReingreso}) desde ${datos.origenRetorno}. Condición: ${datos.condicionEquipo}. Diagnóstico: ${datos.diagnosticoTecnico}`,
      acuseDocumento: datos.documentoRespaldo,
    };

    let existenciaResultado: ExistenciaInventario;

    if (idxExistente >= 0) {
      const prev = existencias[idxExistente];
      const sumaDisponible = esMantenimiento ? 0 : datos.cantidad;
      const nuevaDisponible = prev.existenciaDisponible + sumaDisponible;

      existenciaResultado = {
        ...prev,
        existenciaDisponible: nuevaDisponible,
        estado: (nuevaDisponible > 0 ? 'Disponible' : prev.estado) as EstadoExistencia,
        unidadesActivo: esActivo ? [...prev.unidadesActivo, unidadNueva] : prev.unidadesActivo,
        ultimaActualizacion: fechaHora,
      };

      const copy = [...existencias];
      copy[idxExistente] = existenciaResultado;
      setExistencias(copy);
    } else {
      const nuevoId = `INV-${String(existencias.length + 1).padStart(4, '0')}`;
      const disponibleInicial = esMantenimiento ? 0 : datos.cantidad;

      existenciaResultado = {
        id: nuevoId,
        productoId: datos.productoId,
        productoCodigo,
        productoNombre,
        categoria: prodCatalogo?.categoria || 'Equipamiento',
        subcategoria: prodCatalogo?.subcategoria || 'General',
        marca: prodCatalogo?.marca || 'FCS',
        modelo: prodCatalogo?.modelo || 'Estándar',
        tipoProducto: datos.tipoProducto || 'Activo',
        tipoControl: prodCatalogo?.tipoControl || (esActivo ? 'Serie Individual' : 'Cantidad'),
        unidadMedida: prodCatalogo?.unidadMedida || 'Pieza',
        presentacion: prodCatalogo?.presentacion || 'Individual',
        almacen: bodegaNormalizada,
        ubicacion: datos.ubicacionFisica || (esMantenimiento ? 'Área de Mantenimiento' : 'Almacén Central'),
        tipoBodega: bodegaNormalizada,
        existenciaDisponible: disponibleInicial,
        stockMinimo: 5,
        estado: (disponibleInicial > 0 ? 'Disponible' : 'En mantenimiento') as EstadoExistencia,
        unidadesActivo: esActivo ? [unidadNueva] : [],
        lotes: [],
        tipoProcedencia: `Retorno de ${datos.origenRetorno}`,
        detalleProcedencia: `Reingreso por ${datos.motivoReingreso} (${datos.condicionEquipo})`,
        fechaIngreso: fechaHora.slice(0, 10),
        ultimaActualizacion: fechaHora,
        evidenciaImagen: datos.evidenciaImagen,
        acuseDocumento: datos.documentoRespaldo,
      };

      setExistencias([existenciaResultado, ...existencias]);
    }

    const nuevoMovimiento: MovimientoInventario = {
      id: `MOV-INV-${String(movFolioNum).padStart(4, '0')}`,
      folio: folioReingreso,
      folioRegistro: folioReg,
      tipo: esMantenimiento ? 'Reingreso para mantenimiento' : 'Reingreso a inventario disponible',
      productoId: datos.productoId,
      productoNombre,
      productoCodigo,
      almacen: bodegaNormalizada,
      ubicacion: datos.ubicacionFisica || (esMantenimiento ? 'Área de Mantenimiento' : 'Almacén Central'),
      tipoBodega: bodegaNormalizada,
      cantidad: datos.cantidad,
      existenciaAnterior: idxExistente >= 0 ? existencias[idxExistente].existenciaDisponible : 0,
      existenciaPosterior: existenciaResultado.existenciaDisponible,
      justificacion: `Reingreso por ${datos.motivoReingreso} (${datos.condicionEquipo}) procedente de ${datos.origenRetorno}. Destino: ${datos.disposicion}. Dictamen: ${datos.diagnosticoTecnico}`,
      responsable: datos.responsableReingreso,
      fechaHora,
      identificadoresSiil: esActivo ? [unidadNueva.id] : undefined,
      numerosSerie: datos.numeroSerie ? [datos.numeroSerie.trim()] : undefined,
      lote: datos.lote,
      referenciaDocumental: datos.folioEnvioOriginal,
      observaciones: datos.observaciones,
      evidenciaImagen: datos.evidenciaImagen,
      acuseDocumento: datos.documentoRespaldo,
    };

    setMovimientos([nuevoMovimiento, ...movimientos]);

    // Register in equiposMantenimiento list if disposition is maintenance
    if (esMantenimiento || datos.disposicion.includes('mantenimiento')) {
      const nuevoMantenimientoItem: EquipoMantenimiento = {
        id: `MANT-2026-${String(equiposMantenimiento.length + 1).padStart(4, '0')}`,
        existenciaId: existenciaResultado.id,
        productoId: datos.productoId,
        productoCodigo,
        productoNombre,
        tipoProducto: datos.tipoProducto || 'Activo',
        numeroSerie: datos.numeroSerie?.trim() || `S/N-${idSiilNuevo}`,
        idSiil: idSiilNuevo,
        origenRetorno: datos.origenRetorno,
        folioEnvioOriginal: datos.folioEnvioOriginal,
        motivoReingreso: datos.motivoReingreso,
        condicionEquipo: datos.condicionEquipo,
        diagnosticoInicial: datos.diagnosticoTecnico,
        almacen: bodegaNormalizada,
        ubicacionFisica: datos.ubicacionFisica || 'Área de Taller Biomédico',
        responsableIngreso: datos.responsableReingreso,
        fechaIngreso: fechaHora,
        fechaUltimaActualizacion: fechaHora,
        estatusMantenimiento: 'En diagnóstico',
        historialNotas: [
          {
            id: `NOTA-${Date.now()}`,
            fecha: fechaHora,
            usuario: datos.responsableReingreso,
            nota: `Ingreso a taller registrado desde ${datos.origenRetorno}. Dictamen inicial: ${datos.diagnosticoTecnico}`,
            estatusNuevo: 'En diagnóstico',
          },
        ],
        evidenciaImagen: datos.evidenciaImagen,
        documentoRespaldo: datos.documentoRespaldo,
      };
      setEquiposMantenimiento([nuevoMantenimientoItem, ...equiposMantenimiento]);
    }

    return {
      success: true,
      existencia: existenciaResultado,
      movimiento: nuevoMovimiento,
    };
  };

  /**
   * REINCORPORAR EQUIPO DE MANTENIMIENTO A INVENTARIO DISPONIBLE
   */
  const reincorporarMantenimientoAInventario = (
    idMantenimiento: string,
    usuario: string,
    observaciones?: string
  ) => {
    const item = equiposMantenimiento.find((e) => e.id === idMantenimiento);
    if (!item) return { success: false, error: 'Equipo en mantenimiento no encontrado.' };

    const fechaHora = new Date().toISOString().replace('T', ' ').slice(0, 19);

    const actualizados = equiposMantenimiento.map((m) => {
      if (m.id === idMantenimiento) {
        const notaNueva: NotaMantenimiento = {
          id: `NOTA-${Date.now()}`,
          fecha: fechaHora,
          usuario,
          nota: `Equipo liberado e ingresado a inventario disponible. ${observaciones || ''}`,
          estatusPrevio: m.estatusMantenimiento,
          estatusNuevo: 'Reparado / Listo para entrega',
        };
        return {
          ...m,
          estatusMantenimiento: 'Reparado / Listo para entrega' as EstatusMantenimiento,
          fechaUltimaActualizacion: fechaHora,
          historialNotas: [notaNueva, ...(m.historialNotas || [])],
        };
      }
      return m;
    });
    setEquiposMantenimiento(actualizados);

    const bodegaNormalizada = normalizarNombreBodega(item.almacen);
    const idxExistente = existencias.findIndex(
      (e) =>
        e.productoId === item.productoId &&
        normalizarNombreBodega(e.almacen) === bodegaNormalizada
    );

    const unidadNueva: UnidadFisicaActivo = {
      id: item.idSiil || generarSiguienteIdSiil(),
      numeroSerie: item.numeroSerie,
      responsableAsignado: usuario,
      marca: 'FCS',
      modelo: 'Estándar',
      ubicacion: item.ubicacionFisica || 'Almacén Central',
      tipoBodega: bodegaNormalizada,
      estado: 'Disponible',
      fechaIngreso: fechaHora.slice(0, 10),
      observaciones: `Reincorporado desde mantenimiento. ${observaciones || ''}`,
    };

    if (idxExistente >= 0) {
      const prev = existencias[idxExistente];
      const copy = [...existencias];
      copy[idxExistente] = {
        ...prev,
        existenciaDisponible: prev.existenciaDisponible + 1,
        estado: 'Disponible',
        unidadesActivo: [...(prev.unidadesActivo || []), unidadNueva],
        ultimaActualizacion: fechaHora,
      };
      setExistencias(copy);
    }

    const movFolioNum = movimientos.length + 1;
    const nuevoMov: MovimientoInventario = {
      id: `MOV-INV-${String(movFolioNum).padStart(4, '0')}`,
      folio: `REINC-${item.id}`,
      tipo: 'Reincorporación desde Mantenimiento',
      productoId: item.productoId,
      productoNombre: item.productoNombre,
      productoCodigo: item.productoCodigo,
      almacen: bodegaNormalizada,
      ubicacion: item.ubicacionFisica,
      cantidad: 1,
      existenciaAnterior: idxExistente >= 0 ? existencias[idxExistente].existenciaDisponible : 0,
      existenciaPosterior: idxExistente >= 0 ? existencias[idxExistente].existenciaDisponible + 1 : 1,
      justificacion: `Equipo S/N ${item.numeroSerie} reparado y liberado técnicamente de mantenimiento. ${observaciones || ''}`,
      responsable: usuario,
      fechaHora,
      numerosSerie: [item.numeroSerie],
      identificadoresSiil: item.idSiil ? [item.idSiil] : undefined,
    };

    setMovimientos([nuevoMov, ...movimientos]);

    return { success: true };
  };

  /**
   * DICTAMINAR BAJA DEFINITIVA DESDE MANTENIMIENTO
   */
  const dictaminarBajaMantenimiento = (
    idMantenimiento: string,
    usuario: string,
    justificacion: string
  ) => {
    const item = equiposMantenimiento.find((e) => e.id === idMantenimiento);
    if (!item) return { success: false, error: 'Equipo en mantenimiento no encontrado.' };

    const fechaHora = new Date().toISOString().replace('T', ' ').slice(0, 19);

    // Remover el equipo de equiposMantenimiento ya que causó baja definitiva y pasa a Bandeja de Bajas
    const nuevosEquiposMantenimiento = equiposMantenimiento.filter((e) => e.id !== idMantenimiento);
    setEquiposMantenimiento(nuevosEquiposMantenimiento);

    const numBaja = solicitudesBaja.length + 1;
    const folioBaja = `SOL-BAJA-MANT-${String(numBaja).padStart(4, '0')}`;
    const nuevaSolicitudBaja: SolicitudBajaInventario = {
      id: `BAJA-MANT-${Date.now()}`,
      folio: folioBaja,
      folioBaja: `BAJA-DEF-${Date.now().toString().slice(-6)}`,
      existenciaId: item.existenciaId || `INV-MANT-${item.id}`,
      productoId: item.productoId,
      productoNombre: item.productoNombre,
      productoCodigo: item.productoCodigo,
      marca: item.marca || 'Marca institucional',
      modelo: item.modelo || 'Modelo institucional',
      almacen: item.almacen,
      ubicacion: item.ubicacionFisica,
      cantidad: 1,
      motivo: `Dictamen de Baja Definitiva (${item.motivoReingreso})`,
      justificacion: `Equipo dictaminado para baja definitiva por el área técnica tras mantenimiento. Justificación: ${justificacion}`,
      solicitante: usuario,
      fechaSolicitud: fechaHora.slice(0, 10),
      estado: 'Autorizada',
      seriesAfectadas: [item.numeroSerie],
      idSiilAfectados: item.idSiil ? [item.idSiil] : undefined,
      fechaResolucion: fechaHora.slice(0, 10),
      resolutor: usuario,
      observacionesResolucion: `Dictamen biomédico/técnico de baja confirmado por ${usuario}. Traslado oficial a Bandeja de Bajas.`,
      historialReingresos: [
        {
          id: `REING-MANT-${Date.now()}`,
          unidadSalud: item.origenRetorno || 'Unidad de salud destino',
          periodoUso: 'Periodo operativo previo al reingreso por falla',
          motivoReingreso: item.motivoReingreso,
          diagnostico: item.diagnosticoInicial || justificacion,
          tecnico: item.tecnicoAsignado || usuario,
        }
      ]
    };

    setSolicitudesBaja([nuevaSolicitudBaja, ...solicitudesBaja]);

    const movFolioNum = movimientos.length + 1;
    const nuevoMov: MovimientoInventario = {
      id: `MOV-INV-${String(movFolioNum).padStart(4, '0')}`,
      folio: folioBaja,
      tipo: 'Baja Definitiva por Mantenimiento',
      productoId: item.productoId,
      productoNombre: item.productoNombre,
      productoCodigo: item.productoCodigo,
      almacen: item.almacen,
      ubicacion: item.ubicacionFisica,
      cantidad: 1,
      justificacion: `Baja definitiva procesada desde mantenimiento y trasladada a Bandeja de Bajas. S/N: ${item.numeroSerie}. Dictamen: ${justificacion}`,
      responsable: usuario,
      fechaHora,
      numerosSerie: [item.numeroSerie],
      identificadoresSiil: item.idSiil ? [item.idSiil] : undefined,
    };

    setMovimientos([nuevoMov, ...movimientos]);

    return { success: true };
  };

  /**
   * ACTUALIZAR ESTATUS Y DIAGNÓSTICO DE MANTENIMIENTO
   */
  const actualizarEstatusMantenimiento = (
    idMantenimiento: string,
    usuario: string,
    nuevoEstatus: EstatusMantenimiento,
    nota: string,
    diagnosticoNuevo?: string,
    tecnico?: string
  ) => {
    const item = equiposMantenimiento.find((e) => e.id === idMantenimiento);
    if (!item) return { success: false, error: 'Equipo en mantenimiento no encontrado.' };

    const fechaHora = new Date().toISOString().replace('T', ' ').slice(0, 19);

    const actualizados = equiposMantenimiento.map((m) => {
      if (m.id === idMantenimiento) {
        const notaNueva: NotaMantenimiento = {
          id: `NOTA-${Date.now()}`,
          fecha: fechaHora,
          usuario,
          nota,
          estatusPrevio: m.estatusMantenimiento,
          estatusNuevo: nuevoEstatus,
        };
        return {
          ...m,
          estatusMantenimiento: nuevoEstatus,
          diagnosticoActualizado: diagnosticoNuevo || m.diagnosticoActualizado,
          tecnicoAsignado: tecnico || m.tecnicoAsignado,
          fechaUltimaActualizacion: fechaHora,
          historialNotas: [notaNueva, ...(m.historialNotas || [])],
        };
      }
      return m;
    });

    setEquiposMantenimiento(actualizados);
    return { success: true };
  };

  /**
   * FLUJO 2 (Paso 1 - 5): Solicitar baja de existencia física
   */
  const solicitarBaja = (
    datos: SolicitarBajaDTO
  ): {
    success: boolean;
    error?: string;
    solicitud?: SolicitudBajaInventario;
  } => {
    const existencia = existencias.find((e) => e.id === datos.existenciaId);
    if (!existencia) {
      return { success: false, error: 'No se encontró la existencia seleccionada.' };
    }

    if (!datos.cantidad || datos.cantidad <= 0 || !Number.isInteger(datos.cantidad)) {
      return { success: false, error: 'La cantidad a dar de baja debe ser un número entero mayor a cero.' };
    }

    if (datos.cantidad > existencia.existenciaDisponible) {
      return {
        success: false,
        error: `La existencia física disponible actual es de ${existencia.existenciaDisponible} unidad(es); no se pueden solicitar ${datos.cantidad} unidades para baja.`,
      };
    }

    if (!datos.motivo || !datos.motivo.trim()) {
      return { success: false, error: 'Debe especificar el motivo de la baja.' };
    }

    if (!datos.justificacion || datos.justificacion.trim().length < 8) {
      return {
        success: false,
        error: 'La justificación técnica de la baja es obligatoria (mínimo 8 caracteres).',
      };
    }

    // Si es producto Activo con unidades, validar que se hayan seleccionado las series / IDs SIIL a dar de baja
    let seriesAfectadas: string[] = [];
    let idsSiilAfectados: string[] = [];

    if (existencia.tipoProducto === 'Activo' && existencia.unidadesActivo.length > 0) {
      if (!datos.idSiilAfectados || datos.idSiilAfectados.length !== datos.cantidad) {
        return {
          success: false,
          error: `Debe seleccionar exactamente ${datos.cantidad} unidad(es) física(s) específica(s) con identificador SIIL para dar de baja.`,
        };
      }
      idsSiilAfectados = datos.idSiilAfectados;
      seriesAfectadas = existencia.unidadesActivo
        .filter((u) => idsSiilAfectados.includes(u.id))
        .map((u) => u.numeroSerie);
    }

    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const folioNum = solicitudesBaja.length + 1;
    const nuevaSolicitudId = `BAJA-SOL-${String(folioNum).padStart(4, '0')}`;

    const nuevaSolicitud: SolicitudBajaInventario = {
      id: nuevaSolicitudId,
      folio: `FOLIO-BAJA-${String(folioNum).padStart(4, '0')}`,
      existenciaId: existencia.id,
      productoId: existencia.productoId,
      productoNombre: existencia.productoNombre,
      productoCodigo: existencia.productoCodigo,
      almacen: existencia.almacen,
      ubicacion: existencia.ubicacion,
      cantidad: datos.cantidad,
      motivo: datos.motivo.trim(),
      justificacion: datos.justificacion.trim(),
      solicitante: datos.solicitante || 'Coordinación de Inventario',
      fechaSolicitud: nowStr,
      estado: 'Pendiente de autorización',
      seriesAfectadas: seriesAfectadas.length > 0 ? seriesAfectadas : undefined,
      idSiilAfectados: idsSiilAfectados.length > 0 ? idsSiilAfectados : undefined,
      observacionesResolucion: datos.observaciones,
    };

    // Marcar las unidades seleccionadas o la existencia en estado "Pendiente de baja"
    const existenciasActualizadas = existencias.map((e) => {
      if (e.id === existencia.id) {
        const unidadesActualizadas = e.unidadesActivo.map((u) => {
          if (idsSiilAfectados.includes(u.id)) {
            return { ...u, estado: 'Pendiente de baja' as EstadoExistencia };
          }
          return u;
        });

        return {
          ...e,
          estado: 'Pendiente de baja' as EstadoExistencia,
          unidadesActivo: unidadesActualizadas,
          ultimaActualizacion: nowStr,
        };
      }
      return e;
    });

    setExistencias(existenciasActualizadas);
    setSolicitudesBaja([nuevaSolicitud, ...solicitudesBaja]);

    // Bitácora de la solicitud
    const movFolioNum = movimientos.length + 1;
    const nuevoMovimiento: MovimientoInventario = {
      id: `MOV-INV-${String(movFolioNum).padStart(4, '0')}`,
      folio: `FOLIO-SOLBAJA-${String(movFolioNum).padStart(4, '0')}`,
      tipo: 'Solicitud de baja',
      productoId: existencia.productoId,
      productoNombre: existencia.productoNombre,
      productoCodigo: existencia.productoCodigo,
      almacen: existencia.almacen,
      ubicacion: existencia.ubicacion,
      cantidad: datos.cantidad,
      existenciaAnterior: existencia.existenciaDisponible,
      existenciaPosterior: existencia.existenciaDisponible, // no se reduce hasta autorización
      justificacion: `Solicitud de baja en trámite (${datos.motivo}): ${datos.justificacion}`,
      responsable: datos.solicitante || 'Coordinación de Inventario',
      fechaHora: nowStr,
      identificadoresSiil: idsSiilAfectados.length > 0 ? idsSiilAfectados : undefined,
      numerosSerie: seriesAfectadas.length > 0 ? seriesAfectadas : undefined,
      observaciones: 'Enviado a revisión por Administrador SIIL y Logística',
    };

    setMovimientos([nuevoMovimiento, ...movimientos]);

    return {
      success: true,
      solicitud: nuevaSolicitud,
    };
  };

  /**
   * FLUJO 2 (Paso 6 - 8): Administrador SIIL Autoriza la baja
   */
  const autorizarBaja = (
    solicitudId: string,
    resolutor: string,
    observaciones?: string
  ): { success: boolean; error?: string } => {
    // Control de roles RBAC: Lector no puede autorizar bajas
    const session = AuthService.getStoredSession();
    if (session && (session.role === 'Lector' || session.role === 'Consulta')) {
      return {
        success: false,
        error: 'Acceso denegado: El rol Lector no tiene privilegios para autorizar bajas (HTTP 403 Forbidden).',
      };
    }

    const solicitud = solicitudesBaja.find((s) => s.id === solicitudId);
    if (!solicitud) {
      return { success: false, error: 'No se encontró la solicitud de baja especificada.' };
    }

    if (solicitud.estado !== 'Pendiente de autorización') {
      return {
        success: false,
        error: `La solicitud ya se encuentra en estado "${solicitud.estado}".`,
      };
    }

    const existencia = existencias.find((e) => e.id === solicitud.existenciaId);
    if (!existencia) {
      return {
        success: false,
        error: 'La existencia física asociada a esta solicitud ya no se encuentra registrada.',
      };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const nuevaDisponible = Math.max(0, existencia.existenciaDisponible - solicitud.cantidad);

    // Actualizar unidades físicas conservando el registro histórico
    const idsAfectados = solicitud.idSiilAfectados || [];
    const unidadesActualizadas = existencia.unidadesActivo.map((u) => {
      if (idsAfectados.includes(u.id)) {
        return {
          ...u,
          estado: 'Baja autorizada' as EstadoExistencia,
          fechaBaja: nowStr,
          motivoBaja: `${solicitud.motivo} (Autorizado por ${resolutor})`,
          observaciones: observaciones || u.observaciones,
        };
      }
      return u;
    });

    // Determinar nuevo estado de la existencia
    let nuevoEstadoExistencia: EstadoExistencia = 'Disponible';
    if (nuevaDisponible === 0) {
      nuevoEstadoExistencia = 'Sin existencias';
    } else {
      const quedanPendientes = unidadesActualizadas.some((u) => u.estado === 'Pendiente de baja');
      if (quedanPendientes) {
        nuevoEstadoExistencia = 'Pendiente de baja';
      }
    }

    const existenciasActualizadas = existencias.map((e) => {
      if (e.id === existencia.id) {
        return {
          ...e,
          existenciaDisponible: nuevaDisponible,
          estado: nuevoEstadoExistencia,
          unidadesActivo: unidadesActualizadas,
          ultimaActualizacion: nowStr,
        };
      }
      return e;
    });

    // Actualizar la solicitud a Autorizada
    const solicitudesActualizadas = solicitudesBaja.map((s) => {
      if (s.id === solicitudId) {
        return {
          ...s,
          estado: 'Autorizada' as const,
          fechaResolucion: nowStr,
          resolutor,
          observacionesResolucion: observaciones || 'Baja autorizada por Administrador SIIL',
        };
      }
      return s;
    });

    setExistencias(existenciasActualizadas);
    setSolicitudesBaja(solicitudesActualizadas);

    // Registrar en Bitácora el movimiento definitivo de Baja
    const movFolioNum = movimientos.length + 1;
    const nuevoMovimiento: MovimientoInventario = {
      id: `MOV-INV-${String(movFolioNum).padStart(4, '0')}`,
      folio: `FOLIO-BAJA-${String(movFolioNum).padStart(4, '0')}`,
      tipo: 'Baja',
      productoId: existencia.productoId,
      productoNombre: existencia.productoNombre,
      productoCodigo: existencia.productoCodigo,
      almacen: existencia.almacen,
      ubicacion: existencia.ubicacion,
      cantidad: solicitud.cantidad,
      existenciaAnterior: existencia.existenciaDisponible,
      existenciaPosterior: nuevaDisponible,
      justificacion: `Baja autorizada por ${resolutor} (${solicitud.motivo}): ${solicitud.justificacion}`,
      responsable: resolutor,
      fechaHora: nowStr,
      identificadoresSiil: solicitud.idSiilAfectados,
      numerosSerie: solicitud.seriesAfectadas,
      referenciaDocumental: solicitud.folio,
      observaciones: observaciones || 'Baja física autorizada e imputada conforme a Flujo 2',
    };

    setMovimientos([nuevoMovimiento, ...movimientos]);

    return { success: true };
  };

  /**
   * FLUJO 2 (Paso 7): Administrador SIIL Rechaza la baja
   */
  const rechazarBaja = (
    solicitudId: string,
    resolutor: string,
    observaciones?: string
  ): { success: boolean; error?: string } => {
    const solicitud = solicitudesBaja.find((s) => s.id === solicitudId);
    if (!solicitud) {
      return { success: false, error: 'No se encontró la solicitud de baja especificada.' };
    }

    if (solicitud.estado !== 'Pendiente de autorización') {
      return {
        success: false,
        error: `La solicitud ya se encuentra en estado "${solicitud.estado}".`,
      };
    }

    const existencia = existencias.find((e) => e.id === solicitud.existenciaId);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);

    if (existencia) {
      // Restaurar las unidades y la existencia a estado Disponible
      const idsAfectados = solicitud.idSiilAfectados || [];
      const unidadesActualizadas = existencia.unidadesActivo.map((u) => {
        if (idsAfectados.includes(u.id)) {
          return { ...u, estado: 'Disponible' as EstadoExistencia };
        }
        return u;
      });

      const quedanPendientes = unidadesActualizadas.some((u) => u.estado === 'Pendiente de baja');

      const existenciasActualizadas = existencias.map((e) => {
        if (e.id === existencia.id) {
          return {
            ...e,
            estado: (quedanPendientes ? 'Pendiente de baja' : 'Disponible') as EstadoExistencia,
            unidadesActivo: unidadesActualizadas,
            ultimaActualizacion: nowStr,
          };
        }
        return e;
      });

      setExistencias(existenciasActualizadas);
    }

    // Actualizar solicitud a Rechazada
    const solicitudesActualizadas = solicitudesBaja.map((s) => {
      if (s.id === solicitudId) {
        return {
          ...s,
          estado: 'Rechazada' as const,
          fechaResolucion: nowStr,
          resolutor,
          observacionesResolucion: observaciones || 'Baja rechazada por Administrador SIIL',
        };
      }
      return s;
    });

    setSolicitudesBaja(solicitudesActualizadas);

    // Registrar en Bitácora el rechazo de la baja con todos los detalles
    const movFolioNum = movimientos.length + 1;
    const nuevoMovimiento: MovimientoInventario = {
      id: `MOV-INV-${String(movFolioNum).padStart(4, '0')}`,
      folio: `FOLIO-RECH-${String(movFolioNum).padStart(4, '0')}`,
      tipo: 'Rechazo de baja',
      productoId: solicitud.productoId,
      productoNombre: solicitud.productoNombre,
      productoCodigo: solicitud.productoCodigo,
      almacen: solicitud.almacen,
      ubicacion: solicitud.ubicacion,
      cantidad: solicitud.cantidad,
      existenciaAnterior: existencia ? existencia.existenciaDisponible : 0,
      existenciaPosterior: existencia ? existencia.existenciaDisponible : 0,
      justificacion: `Baja rechazada por ${resolutor}. Motivo original: ${solicitud.motivo}. Solicitante: ${solicitud.solicitante}. Motivo de rechazo: ${observaciones || 'No cumple criterios técnicos'}`,
      responsable: resolutor,
      fechaHora: nowStr,
      identificadoresSiil: solicitud.idSiilAfectados,
      numerosSerie: solicitud.seriesAfectadas,
      referenciaDocumental: solicitud.folio,
      observaciones: 'La existencia física conserva su estado Disponible inalterado',
    };

    setMovimientos([nuevoMovimiento, ...movimientos]);

    return { success: true };
  };

  /**
   * Modifica o corrige una existencia física registrada en caso de error de captura
   * o reclasificación, registrando el movimiento en bitácora y notificando formalmente al Administrador SIIL
   */
  const modificarExistencia = (
    id: string,
    datos: Partial<ExistenciaInventario>,
    motivo: string,
    responsable: string = 'Administrador SIIL'
  ): { success: boolean; error?: string } => {
    const existencia = existencias.find((e) => e.id === id);
    if (!existencia) {
      return { success: false, error: 'No se encontró la existencia a modificar.' };
    }
    if (!motivo || !motivo.trim()) {
      return {
        success: false,
        error: 'Es obligatorio indicar el motivo o justificación de la corrección.',
      };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const folioCorr = `CORR-${Date.now().toString().slice(-6)}`;

    // Identificar campos modificados para auditoría
    const camposCambiados: { campo: string; anterior: any; nuevo: any }[] = [];
    Object.entries(datos).forEach(([k, v]) => {
      const valorAnterior = (existencia as any)[k];
      if (valorAnterior !== v && v !== undefined) {
        camposCambiados.push({ campo: k, anterior: valorAnterior, nuevo: v });
      }
    });

    const existenciaActualizada: ExistenciaInventario = {
      ...existencia,
      ...datos,
      id: existencia.id, // Preservar identificador inmutable
      productoId: existencia.productoId,
      productoCodigo: existencia.productoCodigo,
      ultimaActualizacion: nowStr,
    };

    setExistencias((prev) =>
      prev.map((e) => (e.id === id ? existenciaActualizada : e))
    );

    // Registrar en Bitácora Kardex oficial
    const nuevoMovimiento: MovimientoInventario = {
      id: `MOV-CORR-${Date.now()}`,
      folio: folioCorr,
      folioRegistro: folioCorr,
      tipo: 'Ajuste positivo',
      productoId: existencia.productoId,
      productoNombre: existenciaActualizada.productoNombre,
      productoCodigo: existencia.productoCodigo,
      almacen: existenciaActualizada.almacen,
      ubicacion: existenciaActualizada.ubicacion,
      tipoBodega: existenciaActualizada.tipoBodega,
      proveedorId: existenciaActualizada.proveedorId,
      proveedorNombre: existenciaActualizada.proveedorNombre,
      cantidad: existencia.existenciaDisponible,
      existenciaAnterior: existencia.existenciaDisponible,
      existenciaPosterior: existencia.existenciaDisponible,
      justificacion: `Corrección de captura / clasificación: ${motivo.trim()}`,
      responsable,
      fechaHora: nowStr,
      referenciaDocumental: folioCorr,
      observaciones: `Modificación por ${responsable}. Campos modificados: ${
        camposCambiados.map((c) => c.campo).join(', ') || 'Actualización de datos'
      }`,
    };

    setMovimientos((prev) => [nuevoMovimiento, ...prev]);

    // Notificación oficial automática al Administrador del SIIL
    NotificationService.notificarAdministrador({
      tipo: 'Modificación de existencia',
      titulo: `Corrección en existencia: ${existenciaActualizada.productoNombre}`,
      mensaje: `Se modificaron datos de captura en ${existenciaActualizada.almacen}. Motivo: ${motivo.trim()}.`,
      productoNombre: existenciaActualizada.productoNombre,
      productoCodigo: existenciaActualizada.productoCodigo,
      responsable,
      folio: folioCorr,
      detallesCambio: camposCambiados,
    });

    return { success: true };
  };

  /**
   * Limpia únicamente la información del módulo Inventario sin tocar Catálogo Maestro ni Usuarios
   */
  const limpiarTodoInventario = () => {
    localStorage.removeItem(STORAGE_EXISTENCIAS_KEY);
    localStorage.removeItem(STORAGE_MOVIMIENTOS_KEY);
    localStorage.removeItem(STORAGE_SOLICITUDES_BAJA_KEY);
    localStorage.removeItem(STORAGE_ALMACENES_KEY);
    localStorage.removeItem('siil_inventario_existencias_v02_clean');
    localStorage.removeItem('siil_inventario_movimientos_v02_clean');
    localStorage.removeItem('siil_inventario_existencias_v01');
    localStorage.removeItem('siil_inventario_movimientos_v01');

    setExistencias([]);
    setMovimientos([]);
    setSolicitudesBaja([]);
  };

  const getExistencia = (id: string): ExistenciaInventario | undefined => {
    return existencias.find((e) => e.id === id);
  };

  const getMovimientosPorExistencia = (productoId: string): MovimientoInventario[] => {
    return movimientos.filter((m) => m.productoId === productoId);
  };

  return (
    <InventarioContext.Provider
      value={{
        existencias,
        movimientos,
        solicitudesBaja,
        equiposMantenimiento,
        almacenes,
        ubicacionesMaestras: UBICACIONES_MAESTRAS,
        ubicacionesBodegaPermitidas: UBICACIONES_BODEGA_PERMITIDAS,
        proveedores,
        agregarProveedor,
        registrarIngreso,
        registrarReingreso,
        reincorporarMantenimientoAInventario,
        dictaminarBajaMantenimiento,
        actualizarEstatusMantenimiento,
        solicitarBaja,
        autorizarBaja,
        rechazarBaja,
        modificarExistencia,
        limpiarTodoInventario,
        getExistencia,
        getMovimientosPorExistencia,
        agregarAlmacen,
        generarSiguienteIdSiil,
      }}
    >
      {children}
    </InventarioContext.Provider>
  );
};

export const useInventario = (): InventarioContextType => {
  const context = useContext(InventarioContext);
  if (!context) {
    throw new Error('useInventario must be used within an InventarioProvider');
  }
  return context;
};
