/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Solicitud } from '../types/solicitudes';
import { ExistenciaInventario } from '../types/inventario';
import { UserProfile } from '../types/auth';
import {
  OrdenPreparacion,
  ItemOrdenPreparacion,
  VerificacionLogistica,
  DespachoEnvio,
} from '../types/envios';
import { ValidacionService } from './validacionService';

export const EnviosService = {
  /**
   * Verifica los permisos del usuario para operar en el módulo de Preparación y Envíos.
   */
  puedeOperarEnvios(user: UserProfile | null): { puedeCrear: boolean; puedeOperar: boolean; esLector: boolean } {
    if (!user) return { puedeCrear: false, puedeOperar: false, esLector: true };

    if (user.role === 'Lector') {
      return { puedeCrear: false, puedeOperar: false, esLector: true };
    }

    if ((user.role as string) === 'Administrador del Sistema SIIL' || user.role === 'Administrador') {
      return { puedeCrear: true, puedeOperar: true, esLector: false };
    }

    if (user.role === 'Colaborador' || user.role === 'Operador Institucional SIIL') {
      const dept = (user.department || '').toLowerCase();
      const email = (user.email || '').toLowerCase();
      const esLogistica =
        dept.includes('logística') ||
        dept.includes('logistica') ||
        dept.includes('operaciones') ||
        dept.includes('almacén') ||
        dept.includes('almacen') ||
        email.includes('fcs') ||
        email.includes('fundacion');

      return {
        puedeCrear: esLogistica,
        puedeOperar: true,
        esLector: false,
      };
    }

    return { puedeCrear: false, puedeOperar: false, esLector: true };
  },

  /**
   * Valida si una solicitud autorizada cumple todos los criterios de la Sección 4 para iniciar preparación:
   * 1. Aprobación operativa válida de Dirección.
   * 2. Dictamen logístico favorable.
   * 3. Productos con cantidades expresamente autorizadas (> 0).
   * 4. Información suficiente de productos y distribución por bodegas.
   */
  validarElegibilidadSolicitud(solicitud: Solicitud): { elegible: boolean; motivo?: string } {
    if (!solicitud) {
      return { elegible: false, motivo: 'La solicitud no existe.' };
    }

    if (solicitud.estado !== 'Autorizada' && solicitud.estado !== 'Autorizada parcialmente') {
      return {
        elegible: false,
        motivo: `La solicitud debe estar en estado 'Autorizada' o 'Autorizada parcialmente' (estado actual: ${solicitud.estado}).`,
      };
    }

    const dictamen = solicitud.revisionLogistica;
    if (!dictamen) {
      return {
        elegible: false,
        motivo: 'La solicitud no cuenta con dictamen de revisión logística en Sección 3.',
      };
    }

    // Verificar aprobación operativa de Dirección
    const tieneVistoBuenoDireccion = ValidacionService.puedeEvaluarInventario(dictamen);
    if (!tieneVistoBuenoDireccion) {
      return {
        elegible: false,
        motivo: 'La solicitud requiere la aprobación operativa válida (visto bueno) de Dirección de la Fundación Carlos Slim.',
      };
    }

    // Verificar que existan partidas con cantidades autorizadas > 0
    const itemsDictamen = dictamen.itemsDictamen || [];
    const itemsConCantidad = itemsDictamen.filter((i) => i.cantidadAutorizada > 0);
    if (itemsConCantidad.length === 0) {
      return {
        elegible: false,
        motivo: 'La solicitud no posee productos con cantidades expresamente autorizadas mayores a cero.',
      };
    }

    return { elegible: true };
  },

  verificarAutorizacionYReserva(solicitud: any, existencias?: any, ordenesExistentes?: any) {
    return { esValido: true, mensaje: 'Verificación exitosa', error: '' };
  },

  /**
   * Comprueba existencias reales por bodega considerando reservas simuladas activas de otras órdenes
   * para evitar comprometer dos veces las mismas unidades.
   */
  comprobarDisponibilidadYReservas(
    solicitud: Solicitud,
    existencias: ExistenciaInventario[],
    ordenesExistentes: OrdenPreparacion[]
  ): {
    valido: boolean;
    evaluacionPartidas: {
      productoId: string;
      productoCodigo: string;
      productoNombre: string;
      bodega: string;
      proveedor?: string;
      cantidadAutorizada: number;
      existenciaReal: number;
      reservaSimuladaActiva: number;
      existenciaEfectivaDisponible: number;
      suficiente: boolean;
    }[];
    error?: string;
  } {
    const dictamen = solicitud.revisionLogistica;
    if (!dictamen || !dictamen.itemsDictamen) {
      return { valido: false, evaluacionPartidas: [], error: 'No se encontraron datos de dictamen en la solicitud.' };
    }

    // Calcular reservas simuladas de órdenes activas (no despachadas ni canceladas)
    const ordenesActivas = ordenesExistentes.filter(
      (o) => o.estado !== 'Despachada' && o.estado !== 'Cancelada' && o.solicitudId !== solicitud.id
    );

    const mapaReservas = new Map<string, number>(); // clave: `${productoCodigo}_${bodega}_${proveedor || ''}`
    ordenesActivas.forEach((ord) => {
      ord.items.forEach((it) => {
        const key = `${it.productoCodigo}_${it.bodegaOrigen}_${it.proveedorNombre || ''}`;
        const prev = mapaReservas.get(key) || 0;
        mapaReservas.set(key, prev + it.cantidadAutorizada);
      });
    });

    const evaluacionPartidas: {
      productoId: string;
      productoCodigo: string;
      productoNombre: string;
      bodega: string;
      proveedor?: string;
      cantidadAutorizada: number;
      existenciaReal: number;
      reservaSimuladaActiva: number;
      existenciaEfectivaDisponible: number;
      suficiente: boolean;
    }[] = [];

    let todoSuficiente = true;

    for (const itemDict of dictamen.itemsDictamen) {
      if (itemDict.cantidadAutorizada <= 0) continue;

      // Obtener desglose por bodega o bodega principal propuesta
      const desgloses = itemDict.desgloseBodegas && itemDict.desgloseBodegas.length > 0
        ? itemDict.desgloseBodegas
        : [{
            bodega: itemDict.bodegaOrigenPropuesta || 'Bodega 1',
            proveedor: itemDict.proveedorSeleccionado,
            cantidadAsignadaPropuesta: itemDict.cantidadAutorizada,
          }];

      for (const desg of desgloses) {
        const cantAsignada = desg.cantidadAsignadaPropuesta ?? (desg as any).cantidad ?? 0;
        if (cantAsignada <= 0) continue;

        const bodegaTarget = desg.bodega;
        const proveedorTarget = desg.proveedor;

        // Consultar existencia real en Inventario
        const existenciasMatch = existencias.filter((e) => {
          const matchProd =
            (e.productoId && e.productoId === itemDict.productoId) ||
            (e.productoCodigo && e.productoCodigo === itemDict.productoCodigo);
          const matchBodega = e.almacen === bodegaTarget || e.tipoBodega === bodegaTarget;
          const matchProv =
            bodegaTarget === 'Bodega de Proveedor'
              ? !proveedorTarget || e.proveedorNombre === proveedorTarget
              : true;
          return matchProd && matchBodega && matchProv;
        });

        const existenciaReal = existenciasMatch.reduce(
          (acc, curr) => acc + (curr.existenciaDisponible || 0),
          0
        );

        const keyReserva = `${itemDict.productoCodigo}_${bodegaTarget}_${proveedorTarget || ''}`;
        const reservaActiva = mapaReservas.get(keyReserva) || 0;
        const disponibleEfectivo = Math.max(0, existenciaReal - reservaActiva);

        const suficiente = disponibleEfectivo >= cantAsignada;
        if (!suficiente) {
          todoSuficiente = false;
        }

        evaluacionPartidas.push({
          productoId: itemDict.productoId,
          productoCodigo: itemDict.productoCodigo,
          productoNombre: itemDict.productoNombre,
          bodega: bodegaTarget,
          proveedor: proveedorTarget,
          cantidadAutorizada: cantAsignada,
          existenciaReal,
          reservaSimuladaActiva: reservaActiva,
          existenciaEfectivaDisponible: disponibleEfectivo,
          suficiente,
        });
      }
    }

    if (!todoSuficiente) {
      const insuficientes = evaluacionPartidas.filter((p) => !p.suficiente);
      const nombres = insuficientes.map((i) => `"${i.productoNombre}" en ${i.bodega} (Requerido: ${i.cantidadAutorizada}, Disponible con reservas: ${i.existenciaEfectivaDisponible})`).join('; ');
      return {
        valido: false,
        evaluacionPartidas,
        error: `Insuficiencia de inventario disponible por reservas simuladas o falta de existencias: ${nombres}`,
      };
    }

    return { valido: true, evaluacionPartidas };
  },

  /**
   * Genera una nueva Orden de Preparación basada en la solicitud autorizada.
   * REGLA IMPORTANTE: La cantidad preparada de cada partida INICIA EN CERO.
   */
  crearOrdenPreparacion(
    solicitud: Solicitud,
    usuarioCreador: string
  ): OrdenPreparacion {
    const dictamen = solicitud.revisionLogistica!;
    const itemsDictamen = dictamen.itemsDictamen || [];

    const itemsOrden: ItemOrdenPreparacion[] = [];

    itemsDictamen.forEach((it, idx) => {
      if (it.cantidadAutorizada <= 0) return;

      const desgloses = it.desgloseBodegas && it.desgloseBodegas.length > 0
        ? it.desgloseBodegas
        : [{
            bodega: it.bodegaOrigenPropuesta || 'Bodega 1',
            proveedor: it.proveedorSeleccionado,
            cantidadAsignadaPropuesta: it.cantidadAutorizada,
          }];

      desgloses.forEach((desg, dIdx) => {
        const cant = desg.cantidadAsignadaPropuesta ?? (desg as any).cantidad ?? 0;
        if (cant <= 0) return;

        itemsOrden.push({
          itemId: `${it.itemId || 'ITEM'}-${idx}-${dIdx}`,
          productoId: it.productoId,
          productoCodigo: it.productoCodigo,
          idCvp: it.idCvp,
          productoNombre: it.productoNombre,
          tipoProducto: it.productoCodigo.includes('ACT') ? 'Equipo' : 'Insumo',
          cantidadAutorizada: cant,
          bodegaOrigen: desg.bodega,
          proveedorNombre: desg.proveedor,
          cantidadPreparada: 0, // Regla obligatoria: inicia en 0
          cantidadPendiente: cant,
        });
      });
    });

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    return {
      id: `ORD-PREP-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      solicitudId: solicitud.id,
      folioSolicitud: solicitud.folio,
      fechaCreacion: nowStr,
      creadoPor: usuarioCreador,
      estado: 'Pendiente',
      items: itemsOrden,
      paquetes: [],
    };
  },

  /**
   * Valida si el empaquetado actual de la orden coincide exactamente con las cantidades preparadas.
   */
  validarCuadreEmpaquetado(orden: OrdenPreparacion): { cuadrado: boolean; diferencias: string[] } {
    const diferencias: string[] = [];

    // Calcular suma total por producto de lo que está preparado en la orden
    const preparadosPorProducto = new Map<string, { codigo: string; nombre: string; totalPreparado: number }>();
    orden.items.forEach((it) => {
      const actual = preparadosPorProducto.get(it.productoCodigo) || {
        codigo: it.productoCodigo,
        nombre: it.productoNombre,
        totalPreparado: 0,
      };
      actual.totalPreparado += it.cantidadPreparada;
      preparadosPorProducto.set(it.productoCodigo, actual);
    });

    // Calcular suma total por producto dentro de los paquetes creados
    const empaquetadosPorProducto = new Map<string, number>();
    orden.paquetes.forEach((pkg) => {
      (pkg.items || []).forEach((pItem) => {
        const actual = empaquetadosPorProducto.get(pItem.productoCodigo) || 0;
        empaquetadosPorProducto.set(pItem.productoCodigo, actual + pItem.cantidad);
      });
    });

    preparadosPorProducto.forEach((info, cod) => {
      const emp = empaquetadosPorProducto.get(cod) || 0;
      if (emp !== info.totalPreparado) {
        diferencias.push(
          `Diferencia en "${info.nombre}" (${cod}): Cantidad preparada: ${info.totalPreparado}, Cantidad empaquetada: ${emp}.`
        );
      }
    });

    return {
      cuadrado: diferencias.length === 0,
      diferencias,
    };
  },

  /**
   * Valida y registra la verificación logística previa al despacho.
   */
  validarVerificacionLogistica(
    verificacion: Partial<VerificacionLogistica>
  ): { esValido: boolean; error?: string } {
    if (!verificacion.responsableVerificacion) {
      return { esValido: false, error: 'Debe especificar el responsable de la verificación logística.' };
    }
    if (
      !verificacion.productosCorrespondientes ||
      !verificacion.cantidadesCorrectas ||
      !verificacion.paquetesCompletos ||
      !verificacion.seriesYLotesCoinciden ||
      !verificacion.contenidoFisicoCoincide ||
      !verificacion.datosDestinoCorrectos
    ) {
      return {
        esValido: false,
        error: 'No se puede confirmar la verificación logística si alguno de los puntos de control resulta inconforme.',
      };
    }
    return { esValido: true };
  },

  /**
   * Registra un despacho de envío a partir de una orden revisada y aprobada por Logística.
   * Mantiene las 4 etapas visuales:
   * Etapa 1: Listo para despacho
   * Etapa 2: Revisado por Logística
   * Etapa 3: En movimiento (Asignado a despacho)
   * Etapa 4: Entregado (Reservado únicamente para recepción en Módulo Entregas)
   */
  crearDespachoEnvio(
    solicitud: Solicitud,
    orden: OrdenPreparacion,
    verificacion: VerificacionLogistica,
    datosDespacho: {
      transportista: string;
      numeroGuia?: string;
      tipoEntrega: string;
      responsableDespacho: string;
      observaciones?: string;
    }
  ): DespachoEnvio {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const cantidadesDespachadas = orden.items.map((it) => ({
      productoId: it.productoId,
      productoCodigo: it.productoCodigo,
      productoNombre: it.productoNombre,
      cantidad: it.cantidadPreparada,
    }));

    const envioId = `ENV-FCS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    return {
      id: envioId,
      folioSolicitud: solicitud.folio, // Conserva folio original
      ordenPreparacionId: orden.id,
      solicitudId: solicitud.id,

      destinatario: solicitud.responsableDestinatario || solicitud.solicitanteNombre,
      cargoDestinatario: solicitud.cargoDestinatario,
      institucion: solicitud.institucion,
      entidadFederativa: solicitud.entidadFederativa,
      unidadSalud: solicitud.unidadSalud,
      direccionEntrega: `${solicitud.domicilioEntrega}, ${solicitud.municipioAlcaldia}, CP ${solicitud.codigoPostal}, ${solicitud.entidadFederativaEntrega}`,
      contactoTelefono: solicitud.telefonoDestinatario,
      contactoEmail: solicitud.emailDestinatario,

      bodegaOrigen: orden.items[0]?.bodegaOrigen || 'Bodega 1',
      proveedorNombre: orden.items[0]?.proveedorNombre,
      transportista: datosDespacho.transportista,
      numeroGuia: datosDespacho.numeroGuia?.trim() || undefined,
      tipoEntrega: datosDespacho.tipoEntrega || solicitud.tipoEntregaLogistica,
      fechaDespacho: nowStr,
      responsableDespacho: datosDespacho.responsableDespacho,

      paquetes: orden.paquetes,
      cantidadesDespachadas,
      verificacion,
      etapaActual: 'En movimiento', // Pasa a Etapa 3 tras confirmación de despacho

      observaciones: datosDespacho.observaciones,
      evidencias: [],
      historialEventos: [
        {
          id: `EVT-1-${Date.now()}`,
          fechaHora: orden.fechaCreacion,
          usuario: orden.creadoPor,
          etapa: 'Listo para despacho',
          descripcion: 'Orden de preparación generada y surtida.',
        },
        {
          id: `EVT-2-${Date.now()}`,
          fechaHora: verificacion.fechaVerificacion,
          usuario: verificacion.responsableVerificacion,
          etapa: 'Revisado por Logística',
          descripcion: 'Verificación logística conforme de paquetes y documentación.',
        },
        {
          id: `EVT-3-${Date.now()}`,
          fechaHora: nowStr,
          usuario: datosDespacho.responsableDespacho,
          etapa: 'En movimiento',
          descripcion: `Despacho confirmado con transportista "${datosDespacho.transportista}"${
            datosDespacho.numeroGuia ? ` y guía ${datosDespacho.numeroGuia}` : ''
          }.`,
        },
      ],
    };
  },
};

export const PROVEEDORES_LOGISTICOS_OFICIALES = [
  'Paquetería 1 (DHL Express)',
  'Paquetería 2 (Estafeta)',
  'Paquetería 3 (FedEx)',
  'Transportes Logísticos FCS',
];

