/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SIIL — Servicio Consolidado para la Sección 5: Entregas y Recepción
 * Conforme al Diagrama Oficial "SIIL — Fase 2.4: Entregas"
 */

import { UserProfile } from '../types/auth';
import { DespachoEnvio, PaqueteEnvio, ItemContenidoPaquete } from '../types/envios';
import { Solicitud } from '../types/solicitudes';
import {
  RegistroRecepcion,
  ItemRecepcion,
  FirmaReceptor,
  AcuseRecepcion,
  RedistribucionDestinoFinal,
  IncidenciaRecepcion,
  EstadoRecepcion,
  TipoResultadoPartida,
} from '../types/entregas';

export const EntregasService = {
  /**
   * RBAC check for reception operations
   */
  puedeConfirmarRecepcion(user: UserProfile | null): boolean {
    if (!user) return false;
    if (user.role === 'Lector') return false;
    return true; // Admin, Colaborador, Coordinador, Receptor
  },

  puedeCerrarExpediente(user: UserProfile | null): boolean {
    if (!user) return false;
    if (user.role === 'Lector') return false;
    const r = (user.role || '').toLowerCase();
    const d = (user.department || '').toLowerCase();
    return r.includes('admin') || r.includes('coordinador') || d.includes('logística') || d.includes('operaciones');
  },

  /**
   * Retorna envíos elegibles para proceso de recepción física
   */
  obtenerEnviosElegibles(envios: DespachoEnvio[]): DespachoEnvio[] {
    return envios.filter(
      (e) =>
        e.etapaActual === 'En movimiento' ||
        e.etapaActual === 'Entregado' ||
        (e.etapaActual as string) === 'Despachada' ||
        Boolean(e.fechaDespacho) ||
        (e as any).estado === 'Despachada'
    );
  },

  /**
   * Inicia un nuevo expediente de recepción para un envío
   */
  iniciarRecepcion(
    envio: DespachoEnvio,
    solicitud?: Solicitud,
    user?: UserProfile | null
  ): { exito: boolean; recepcion?: RegistroRecepcion; error?: string } {
    if (!this.puedeConfirmarRecepcion(user || null)) {
      return { exito: false, error: 'Acceso denegado: Se requieren permisos de recepción o gestión para iniciar el registro.' };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    // Mapear items despachados desde el envío/orden
    const itemsRecepcion: ItemRecepcion[] = (envio.paquetes || []).flatMap((paq: PaqueteEnvio) =>
      (paq.items || []).map((item: ItemContenidoPaquete) => ({
        itemId: `item-rec-${item.productoCodigo}-${Math.floor(Math.random() * 1000)}`,
        productoId: item.productoId || '',
        productoCodigo: item.productoCodigo,
        idCvp: `CVP-${item.productoCodigo}`,
        productoNombre: item.productoNombre,
        tipo: item.numerosSerie?.length ? 'Equipo' : 'Insumo',
        cantidadDespachada: item.cantidad,
        cantidadRecibida: item.cantidad, // por defecto sugiere coincidencia
        cantidadPendiente: 0,
        numerosSerieEsperados: item.numerosSerie || [],
        numerosSerieRecibidos: item.numerosSerie || [],
        lote: item.lote || 'N/A',
        fechaCaducidad: item.fechaCaducidad || 'N/A',
        resultado: 'Conforme' as TipoResultadoPartida,
      }))
    );

    // Si no hay items en paquetes, tomar de la información global
    if (itemsRecepcion.length === 0 && solicitud) {
      solicitud.items.forEach((item) => {
        itemsRecepcion.push({
          itemId: item.id,
          productoId: item.productoId,
          productoCodigo: item.productoCodigo,
          idCvp: item.idCvp,
          productoNombre: item.productoNombre,
          tipo: item.tipo,
          cantidadDespachada: item.cantidadSolicitada,
          cantidadRecibida: item.cantidadSolicitada,
          cantidadPendiente: 0,
          resultado: 'Conforme',
        });
      });
    }

    const esConcentrada = (envio.unidadSalud || '').toLowerCase().includes('almacén') ||
      (envio.unidadSalud || '').toLowerCase().includes('concentrador');

    const recepcion: RegistroRecepcion = {
      id: `REC-${Date.now().toString().slice(-6)}`,
      envioId: envio.id,
      solicitudId: envio.solicitudId || '',
      folioOriginal: envio.folioSolicitud || '',
      numeroEnvio: envio.id,
      fechaHoraEfectiva: nowStr,
      fechaHoraRegistro: nowStr,
      puntoFisicoRecepcion: envio.unidadSalud || 'Unidad de Salud Destino',
      tipoPunto: esConcentrada ? 'Punto Concentrador Estatal' : 'Directo a Unidad de Salud',
      paquetesEnviadosCount: envio.paquetes?.length || 1,
      paquetesRecibidosCount: envio.paquetes?.length || 1,
      condicionesEmpaque: 'Excelente',
      itemsRecepcion,
      esConforme: false, // Inicialmente pendiente de confirmación física y firma
      estadoRecepcion: 'Pendiente de recepción',
      incidencias: [],
      redistribucionesDestinoFinal: [],
      historialAuditado: [
        {
          id: `AUD-${Date.now()}`,
          fechaHora: nowStr,
          evento: `Expediente de Recepción ${envio.id} Inicializado`,
          usuario: user?.name || 'Operador de Recepción SIIL',
          detalles: `Inicio del proceso de recepción física para el folio ${envio.folioSolicitud}.`,
        },
      ],
    };

    return { exito: true, recepcion };
  },

  /**
   * Evalúa y compara la recepción física contra el acuse despachado
   */
  verificarYCompararFisico(
    recepcion: RegistroRecepcion,
    itemsInput: ItemRecepcion[],
    condicionesEmpaque: 'Excelente' | 'Buen estado' | 'Empaque dañado' | 'Sellos violentados',
    paquetesRecibidosCount: number,
    user: UserProfile | null
  ): { exito: boolean; recepcionActualizada?: RegistroRecepcion; error?: string } {
    if (!this.puedeConfirmarRecepcion(user)) {
      return { exito: false, error: 'Acceso denegado: Se requieren permisos para registrar verificación física.' };
    }

    if (paquetesRecibidosCount < 0) {
      return { exito: false, error: 'La cantidad de paquetes recibidos no puede ser negativa.' };
    }

    // Validar por producto: cantidadRecibida <= cantidadDespachada
    for (const item of itemsInput) {
      if (item.cantidadRecibida < 0) {
        return { exito: false, error: `La cantidad recibida no puede ser negativa para "${item.productoNombre}".` };
      }
      if (item.cantidadRecibida > item.cantidadDespachada) {
        return {
          exito: false,
          error: `No se permite ingresar una cantidad recibida (${item.cantidadRecibida}) superior a la despachada (${item.cantidadDespachada}) para "${item.productoNombre}" sin un folio formal de discrepancia.`,
        };
      }
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const itemsProcesados: ItemRecepcion[] = itemsInput.map((item) => {
      const cantPend = Math.max(0, item.cantidadDespachada - item.cantidadRecibida);
      let res: TipoResultadoPartida = 'Conforme';

      if (item.cantidadRecibida === 0) {
        res = 'No recibida';
      } else if (cantPend > 0) {
        res = 'Recibida parcialmente';
      } else if (item.cantidadDamaged && item.cantidadDamaged > 0) {
        res = 'Dañada';
      }

      return {
        ...item,
        cantidadPendiente: cantPend,
        resultado: res,
      };
    });

    const tieneDiferencias = itemsProcesados.some(
      (i) => i.cantidadPendiente > 0 || (i.cantidadDamaged && i.cantidadDamaged > 0) || i.resultado !== 'Conforme'
    ) || paquetesRecibidosCount !== recepcion.paquetesEnviadosCount || condicionesEmpaque === 'Empaque dañado' || condicionesEmpaque === 'Sellos violentados';

    const nuevoEstado: EstadoRecepcion = tieneDiferencias
      ? 'Con diferencias / Parcial'
      : 'En revisión física';

    const recepcionActualizada: RegistroRecepcion = {
      ...recepcion,
      paquetesRecibidosCount,
      condicionesEmpaque,
      itemsRecepcion: itemsProcesados,
      estadoRecepcion: nuevoEstado,
      historialAuditado: [
        ...recepcion.historialAuditado,
        {
          id: `AUD-VERIF-${Date.now()}`,
          fechaHora: nowStr,
          evento: `Verificación Física Cotejada: ${nuevoEstado}`,
          usuario: user?.name || 'Receptor SIIL',
          detalles: `Condiciones empaque: ${condicionesEmpaque}. Paquetes recibidos: ${paquetesRecibidosCount}/${recepcion.paquetesEnviadosCount}.`,
        },
      ],
    };

    return { exito: true, recepcionActualizada };
  },

  /**
   * Confirma la recepción conforme con datos del responsable y firma digital vinculada
   */
  confirmarRecepcionConforme(
    recepcion: RegistroRecepcion,
    firmaInput: FirmaReceptor,
    user: UserProfile | null
  ): { exito: boolean; recepcionActualizada?: RegistroRecepcion; acuse?: AcuseRecepcion; error?: string } {
    if (!this.puedeConfirmarRecepcion(user)) {
      return { exito: false, error: 'Acceso denegado: Se requieren permisos para confirmar recepción conforme.' };
    }

    if (!firmaInput.nombreReceptor || !firmaInput.nombreReceptor.trim()) {
      return { exito: false, error: 'El nombre completo del responsable receptor es obligatorio.' };
    }

    if (!firmaInput.cargo || !firmaInput.cargo.trim()) {
      return { exito: false, error: 'El cargo o puesto del responsable receptor es obligatorio.' };
    }

    if (!firmaInput.institucionUnidad || !firmaInput.institucionUnidad.trim()) {
      return { exito: false, error: 'La unidad de salud u institución de recepción es obligatoria.' };
    }

    if (!firmaInput.firmaDataUrl || !firmaInput.firmaDataUrl.trim()) {
      return { exito: false, error: 'Debe capturar la firma digital autógrafa del responsable receptor.' };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const totalDespachado = (recepcion.itemsRecepcion || []).reduce((acc, i) => acc + i.cantidadDespachada, 0);
    const totalRecibido = (recepcion.itemsRecepcion || []).reduce((acc, i) => acc + i.cantidadRecibida, 0);
    const totalDiferencia = totalDespachado - totalRecibido;

    const esPlenaConformidad = totalDiferencia === 0 &&
      recepcion.paquetesRecibidosCount === recepcion.paquetesEnviadosCount &&
      !recepcion.incidencias.some((i) => i.estado !== 'Resuelta' && i.estado !== 'Cerrada');

    const acuse: AcuseRecepcion = {
      id: `ACU-REC-${Date.now().toString().slice(-6)}`,
      folioSolicitud: recepcion.folioOriginal,
      numeroEnvio: recepcion.numeroEnvio,
      eventoRecepcionId: recepcion.id,
      fechaHora: nowStr,
      firma: firmaInput,
      conforme: esPlenaConformidad,
      resumenCantidades: {
        totalEnviado: totalDespachado,
        totalRecibido,
        totalConDiferencia: totalDiferencia,
      },
      hashIntegridad: `HASH-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    };

    const recepcionActualizada: RegistroRecepcion = {
      ...recepcion,
      receptor: firmaInput,
      esConforme: esPlenaConformidad,
      estadoRecepcion: esPlenaConformidad ? 'Recepción conforme' : 'Con diferencias / Parcial',
      acuse,
      historialAuditado: [
        ...recepcion.historialAuditado,
        {
          id: `AUD-ACUSE-${Date.now()}`,
          fechaHora: nowStr,
          evento: `Firma de Recepción Capturada y Acuse ${acuse.id} Generado`,
          usuario: firmaInput.nombreReceptor,
          detalles: `Recepción confirmada por ${firmaInput.nombreReceptor} (${firmaInput.cargo}) para ${firmaInput.institucionUnidad}.`,
        },
      ],
    };

    return { exito: true, recepcionActualizada, acuse };
  },

  /**
   * Registra una recepción no conforme o incidencia de recepción
   */
  registrarIncidenciaRecepcion(
    recepcion: RegistroRecepcion,
    incidenciaInput: Partial<IncidenciaRecepcion>,
    user: UserProfile | null
  ): { exito: boolean; recepcionActualizada?: RegistroRecepcion; error?: string } {
    if (!this.puedeConfirmarRecepcion(user)) {
      return { exito: false, error: 'Acceso denegado: Se requieren permisos para reportar incidencias de recepción.' };
    }

    if (!incidenciaInput.tipo) {
      return { exito: false, error: 'Debe seleccionar el tipo de incidencia de recepción.' };
    }

    if (!incidenciaInput.descripcion || !incidenciaInput.descripcion.trim() || incidenciaInput.descripcion.trim().length < 5) {
      return { exito: false, error: 'Debe detallar la descripción de la incidencia (mínimo 5 caracteres).' };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const nuevaIncidencia: IncidenciaRecepcion = {
      id: `INC-REC-${Date.now()}`,
      recepcionId: recepcion.id,
      folioOriginal: recepcion.folioOriginal,
      numeroEnvio: recepcion.numeroEnvio,
      tipo: incidenciaInput.tipo,
      descripcion: incidenciaInput.descripcion.trim(),
      responsableSeguimiento: user?.name || 'Coordinador de Recepciones SIIL',
      fechaRegistro: nowStr,
      evidenciaUrl: incidenciaInput.evidenciaUrl?.trim(),
      estado: 'Abierta',
    };

    const incidencias = [...recepcion.incidencias, nuevaIncidencia];

    const recepcionActualizada: RegistroRecepcion = {
      ...recepcion,
      estadoRecepcion: 'Recepción no conforme',
      incidencias,
      historialAuditado: [
        ...recepcion.historialAuditado,
        {
          id: `AUD-INC-${Date.now()}`,
          fechaHora: nowStr,
          evento: `INCIDENCIA DE RECEPCIÓN: ${nuevaIncidencia.tipo}`,
          usuario: nuevaIncidencia.responsableSeguimiento,
          detalles: nuevaIncidencia.descripcion,
        },
      ],
    };

    return { exito: true, recepcionActualizada };
  },

  /**
   * Registra una entrega concentrada hacia su destino final (Redistribución)
   */
  registrarEntregaDestinoFinal(
    recepcion: RegistroRecepcion,
    redistribucionInput: Partial<RedistribucionDestinoFinal>,
    user: UserProfile | null
  ): { exito: boolean; recepcionActualizada?: RegistroRecepcion; error?: string } {
    if (!this.puedeConfirmarRecepcion(user)) {
      return { exito: false, error: 'Acceso denegado: Se requieren permisos para registrar entregas a destino final.' };
    }

    if (!redistribucionInput.unidadSaludDestinoFinal || !redistribucionInput.unidadSaludDestinoFinal.trim()) {
      return { exito: false, error: 'Debe especificar el centro o unidad de salud de destino final.' };
    }

    if (!redistribucionInput.responsableDestinoFinal || !redistribucionInput.responsableDestinoFinal.trim()) {
      return { exito: false, error: 'Debe indicar el responsable que recibe en la unidad de destino final.' };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const nuevaRedistribucion: RedistribucionDestinoFinal = {
      id: `REDIST-${Date.now()}`,
      puntoConcentracion: recepcion.puntoFisicoRecepcion,
      unidadSaludDestinoFinal: redistribucionInput.unidadSaludDestinoFinal.trim(),
      clues: redistribucionInput.clues?.trim(),
      responsableDestinoFinal: redistribucionInput.responsableDestinoFinal.trim(),
      cargoResponsable: redistribucionInput.cargoResponsable?.trim() || 'Encargado de Unidad',
      telefonoContacto: redistribucionInput.telefonoContacto?.trim(),
      itemsRedistribuidos: redistribucionInput.itemsRedistribuidos || [],
      fechaHoraEntrega: nowStr,
      confirmado: true,
      acuseDestinoUrl: redistribucionInput.acuseDestinoUrl?.trim(),
      observaciones: redistribucionInput.observaciones?.trim() || 'Redistribución desde almacén concentrador confirmada.',
    };

    const redistribuciones = [...(recepcion.redistribucionesDestinoFinal || []), nuevaRedistribucion];

    const recepcionActualizada: RegistroRecepcion = {
      ...recepcion,
      redistribucionesDestinoFinal: redistribuciones,
      historialAuditado: [
        ...recepcion.historialAuditado,
        {
          id: `AUD-REDIST-${Date.now()}`,
          fechaHora: nowStr,
          evento: `Entrega Concentrada Entregada en Destino Final: ${nuevaRedistribucion.unidadSaludDestinoFinal}`,
          usuario: user?.name || 'Coordinador Logístico',
          detalles: `Receptor final: ${nuevaRedistribucion.responsableDestinoFinal}.`,
        },
      ],
    };

    return { exito: true, recepcionActualizada };
  },

  /**
   * Resuelve una incidencia de recepción
   */
  resolverIncidenciaRecepcion(
    recepcion: RegistroRecepcion,
    incidenciaId: string,
    resolucion: string,
    user: UserProfile | null
  ): { exito: boolean; recepcionActualizada?: RegistroRecepcion; error?: string } {
    if (!this.puedeConfirmarRecepcion(user)) {
      return { exito: false, error: 'Acceso denegado: Se requieren permisos para resolver incidencias de recepción.' };
    }

    if (!resolucion || !resolucion.trim() || resolucion.trim().length < 5) {
      return { exito: false, error: 'Debe especificar el detalle de la resolución de la incidencia (mínimo 5 caracteres).' };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const incidenciasActualizadas = recepcion.incidencias.map((inc) => {
      if (inc.id !== incidenciaId) return inc;
      return {
        ...inc,
        estado: 'Resuelta' as const,
        resolucion: resolucion.trim(),
        fechaResolucion: nowStr,
      };
    });

    const todasResueltas = incidenciasActualizadas.every((i) => i.estado === 'Resuelta' || i.estado === 'Cerrada');

    const recepcionActualizada: RegistroRecepcion = {
      ...recepcion,
      estadoRecepcion: todasResueltas ? (recepcion.esConforme ? 'Recepción conforme' : 'Con diferencias / Parcial') : 'Recepción no conforme',
      incidencias: incidenciasActualizadas,
      historialAuditado: [
        ...recepcion.historialAuditado,
        {
          id: `AUD-INC-RES-${Date.now()}`,
          fechaHora: nowStr,
          evento: 'Incidencia de Recepción Resuelta',
          usuario: user?.name || 'Receptor SIIL',
          detalles: `Resolución: ${resolucion.trim()}`,
        },
      ],
    };

    return { exito: true, recepcionActualizada };
  },

  /**
   * Cierre administrativo definitivo del expediente de recepción
   */
  cerrarExpedienteRecepcion(
    recepcion: RegistroRecepcion,
    observaciones: string | undefined,
    user: UserProfile | null
  ): { exito: boolean; recepcionActualizada?: RegistroRecepcion; error?: string } {
    if (!this.puedeCerrarExpediente(user)) {
      return { exito: false, error: 'Acceso denegado: Se requieren permisos directivos o de coordinación para cerrar expedientes.' };
    }

    if (!recepcion.receptor || !recepcion.acuse) {
      return { exito: false, error: 'No se puede cerrar el expediente sin la firma y el acuse de recepción generados.' };
    }

    const tieneIncidenciasAbiertas = recepcion.incidencias.some((i) => i.estado !== 'Resuelta' && i.estado !== 'Cerrada');
    if (tieneIncidenciasAbiertas) {
      return { exito: false, error: 'No se puede cerrar el expediente mientras existan incidencias pendientes de resolución.' };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const recepcionActualizada: RegistroRecepcion = {
      ...recepcion,
      estadoRecepcion: 'Cerrada',
      cierreDefinitivo: {
        cerrado: true,
        fechaHoraCierre: nowStr,
        usuarioCierre: user?.name || 'Coordinador SIIL',
        observaciones: observaciones?.trim() || 'Expediente conciliado y cerrado a entera satisfacción.',
      },
      historialAuditado: [
        ...recepcion.historialAuditado,
        {
          id: `AUD-CIERRE-${Date.now()}`,
          fechaHora: nowStr,
          evento: 'EXPEDIENTE DE RECEPCIÓN CERRADO DEFINITIVAMENTE',
          usuario: user?.name || 'Coordinador SIIL',
          detalles: `Cierre administrativo confirmado. Acuse ${recepcion.acuse.id} archivado.`,
        },
      ],
    };

    return { exito: true, recepcionActualizada };
  },
};

export function obtenerEntregasElegibles(envios: DespachoEnvio[]): DespachoEnvio[] {
  return EntregasService.obtenerEnviosElegibles(envios);
}
