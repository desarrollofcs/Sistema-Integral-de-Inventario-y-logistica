import { ExistenciaInventario } from '../types/inventario';
import {
  DictamenValidacionLogistica,
  ItemDictamenValidacion,
  DistribucionDictamenValidacion,
  EstadoSolicitud,
  Solicitud,
  ItemSolicitud,
  EvidenciaValidacionDireccion,
  EvaluacionPartidaInventario,
  ResultadoGeneralDisponibilidad,
  EstadoDisponibilidadPartida,
  ReglaAprobacionDireccion,
} from '../types/solicitudes';
import { UserProfile } from '../types/auth';
import { normalizarNombreBodega } from '../data/inventarioInitialData';

export const BODEGAS_VALIDACION = [
  'Bodega 1',
  'Bodega 2',
  'Bodega 3',
  'Bodega 4',
] as const;

export type TipoBodegaValidacion = typeof BODEGAS_VALIDACION[number];

export const PROVEEDORES_VALIDACION_DEFAULT = [
  'Medtronic México',
  'Baxter Healthcare',
  'Becton Dickinson (BD)',
  'Roche Diagnostics',
  'Abbott Laboratories',
  'Siemens Healthineers',
];

export interface DisponibilidadPorBodega {
  bodega: TipoBodegaValidacion | string;
  proveedorNombre?: string;
  existenciaDisponible: number;
}

export const TITULOS_DIRECTORES = {
  RTC: 'RTC — Director General',
  RMR: 'RMR — Director Ejecutivo',
  HGR: 'HGR — Director de Soluciones Operativas',
} as const;

export const ValidacionService = {
  /**
   * Retorna el estado de los vistos buenos de los Directores de la Fundación Carlos Slim:
   *  - RTC: Director General
   *  - RMR: Director Ejecutivo
   *  - HGR: Director de Soluciones Operativas
   * 
   * Basta con que CUALQUIERA de los 3 directores otorgue la validación.
   */
  obtenerEstadoVistosBuenosDireccion(
    validaciones?: EvidenciaValidacionDireccion[],
    regla: ReglaAprobacionDireccion = 'CUALQUIERA'
  ) {
    const evs = validaciones || [];

    const evHGR = evs.filter((e) => e.autoridad === 'HGR').pop();
    const evRMR = evs.filter((e) => e.autoridad === 'RMR').pop();
    const evRTC = evs.filter((e) => e.autoridad === 'RTC').pop();

    const hgrValidado = Boolean(evHGR && evHGR.resultado === 'Validada');
    const rmrValidado = Boolean(evRMR && evRMR.resultado === 'Validada');
    const rtcValidado = Boolean(evRTC && evRTC.resultado === 'Validada');

    const hgrRechazado = Boolean(evHGR && evHGR.resultado === 'No validada');
    const rmrRechazado = Boolean(evRMR && evRMR.resultado === 'No validada');
    const rtcRechazado = Boolean(evRTC && evRTC.resultado === 'No validada');

    const algunRechazado = hgrRechazado || rmrRechazado || rtcRechazado;
    const totalAprobadosCount = (hgrValidado ? 1 : 0) + (rmrValidado ? 1 : 0) + (rtcValidado ? 1 : 0);

    let alMenosUnoValidado = false;
    if (regla === 'CUALQUIERA') {
      alMenosUnoValidado = hgrValidado || rmrValidado || rtcValidado;
    } else if (regla === 'TODOS') {
      alMenosUnoValidado = hgrValidado && rmrValidado && rtcValidado;
    } else if (regla === 'MAYORIA') {
      alMenosUnoValidado = totalAprobadosCount >= 2;
    } else if (regla === 'RTC_O_MAYORIA') {
      alMenosUnoValidado = rtcValidado || totalAprobadosCount >= 2;
    }

    const todosValidados = hgrValidado && rmrValidado && rtcValidado;

    return {
      hgr: { validado: hgrValidado, rechazado: hgrRechazado, evidencia: evHGR },
      rmr: { validado: rmrValidado, rechazado: rmrRechazado, evidencia: evRMR },
      rtc: { validado: rtcValidado, rechazado: rtcRechazado, evidencia: evRTC },
      todosValidados,
      alMenosUnoValidado,
      algunRechazado,
      totalAprobadosCount,
      reglaAplicada: regla,
    };
  },

  /**
   * Consulta existencias reales de un producto agrupadas por Bodega 1, Bodega 2, Bodega 3 y Bodega 4
   */
  obtenerDisponibilidadProducto(
    productoId: string,
    productoCodigo: string,
    existencias: ExistenciaInventario[]
  ): DisponibilidadPorBodega[] {
    const pIdClean = (productoId || '').toLowerCase().trim();
    const pCodClean = (productoCodigo || '').toLowerCase().trim();

    const coincidencia = existencias.filter((e) => {
      const eProdId = (e.productoId || '').toLowerCase().trim();
      const eProdCod = (e.productoCodigo || '').toLowerCase().trim();
      const eCvp = (e.idCvp || '').toLowerCase().trim();

      if (pIdClean && (eProdId === pIdClean || eProdCod === pIdClean || eCvp === pIdClean)) return true;
      if (pCodClean && (eProdId === pCodClean || eProdCod === pCodClean || eCvp === pCodClean)) return true;
      return false;
    });

    const mapaBodegas = new Map<string, number>([
      ['Bodega 1', 0],
      ['Bodega 2', 0],
      ['Bodega 3', 0],
      ['Bodega 4', 0],
    ]);

    coincidencia.forEach((e) => {
      const bNombre = normalizarNombreBodega(e.almacen || e.tipoBodega || e.ubicacion || '');
      const actual = mapaBodegas.get(bNombre) || 0;
      mapaBodegas.set(bNombre, actual + (e.existenciaDisponible || 0));
    });

    const desglose: DisponibilidadPorBodega[] = [];
    mapaBodegas.forEach((stock, bodega) => {
      desglose.push({
        bodega,
        existenciaDisponible: stock,
      });
    });

    return desglose;
  },

  /**
   * Obtiene la disponibilidad total sumada de un producto
   */
  obtenerDisponibilidadTotal(
    productoId: string,
    productoCodigo: string,
    existencias: ExistenciaInventario[]
  ): number {
    const pIdClean = (productoId || '').toLowerCase().trim();
    const pCodClean = (productoCodigo || '').toLowerCase().trim();

    return existencias
      .filter((e) => {
        const eProdId = (e.productoId || '').toLowerCase().trim();
        const eProdCod = (e.productoCodigo || '').toLowerCase().trim();
        const eCvp = (e.idCvp || '').toLowerCase().trim();

        if (pIdClean && (eProdId === pIdClean || eProdCod === pIdClean || eCvp === pIdClean)) return true;
        if (pCodClean && (eProdId === pCodClean || eProdCod === pCodClean || eCvp === pCodClean)) return true;
        return false;
      })
      .reduce((acc, curr) => acc + (curr.existenciaDisponible || 0), 0);
  },

  /**
   * Valida los datos requeridos para la evidencia de validación operativa de Dirección (HGR/RMR/RTC)
   */
  validarEvidenciaDireccion(
    evidencia: Partial<EvidenciaValidacionDireccion>
  ): { esValida: boolean; error?: string } {
    if (!evidencia.autoridad) {
      return { esValida: false, error: 'Debe seleccionar la autoridad de Dirección que valida (RTC: Director General, RMR: Director Ejecutivo o HGR: Director de Soluciones Operativas).' };
    }
    if (!evidencia.resultado) {
      return { esValida: false, error: 'Debe especificar el resultado de la validación operativa.' };
    }
    if (!evidencia.tipoEvidencia) {
      return { esValida: false, error: 'Debe seleccionar el tipo de evidencia (Correo, Oficio PDF, Fotografía/Evidencia Visual, etc.).' };
    }
    if (!evidencia.referenciaDocumento || !evidencia.referenciaDocumento.trim()) {
      return { esValida: false, error: 'Debe registrar la referencia obligatoria del documento, correo o imagen de evidencia.' };
    }
    if (evidencia.resultado === 'No validada') {
      if (!evidencia.observaciones || !evidencia.observaciones.trim() || evidencia.observaciones.trim().length < 5) {
        return {
          esValida: false,
          error: 'Debe detallar el motivo u observaciones de la falta de validación operativa de Dirección (mínimo 5 caracteres).',
        };
      }
    }
    return { esValida: true };
  },

  /**
   * CRITICAL GATE (Bloqueo de surtido):
   * Comprueba si la evaluación de inventario está habilitada. Se permite cuando existe
   * el visto bueno favorable ('Validada') de CUALQUIERA de los 3 Directores de la Fundación Carlos Slim
   * (RTC — Director General, RMR — Director Ejecutivo, HGR — Director de Soluciones Operativas)
   * y no existe un rechazo explícito de Dirección.
   */
  puedeEvaluarInventario(
    target: DictamenValidacionLogistica | EvidenciaValidacionDireccion[] | null | undefined
  ): boolean {
    if (!target) return false;

    let evs: EvidenciaValidacionDireccion[] = [];
    if (Array.isArray(target)) {
      evs = target;
    } else if (target.validacionesDireccion) {
      evs = target.validacionesDireccion;
    }

    if (evs.length === 0) return false;

    const estado = this.obtenerEstadoVistosBuenosDireccion(evs);

    if (estado.algunRechazado) return false;

    // Basta con que CUALQUIERA de los 3 directores otorgue el visto bueno (Validada)
    return estado.alMenosUnoValidado;
  },

  /**
   * Evalúa la disponibilidad por partida (item) según diagrama Fase 2.2
   */
  evaluarPartidaInventario(
    item: ItemSolicitud,
    existencias: ExistenciaInventario[],
    bodegaFiltro?: string
  ): EvaluacionPartidaInventario {
    let stockTotal = 0;

    const pIdClean = (item.productoId || '').toLowerCase().trim();
    const pCodClean = (item.productoCodigo || '').toLowerCase().trim();

    if (bodegaFiltro) {
      const bFiltroNorm = normalizarNombreBodega(bodegaFiltro);
      stockTotal = existencias
        .filter((e) => {
          const eProdId = (e.productoId || '').toLowerCase().trim();
          const eProdCod = (e.productoCodigo || '').toLowerCase().trim();
          const eCvp = (e.idCvp || '').toLowerCase().trim();

          const matchProd =
            (pIdClean && (eProdId === pIdClean || eProdCod === pIdClean || eCvp === pIdClean)) ||
            (pCodClean && (eProdId === pCodClean || eProdCod === pCodClean || eCvp === pCodClean));

          const eBodega = normalizarNombreBodega(e.almacen || e.tipoBodega || e.ubicacion || '');
          return matchProd && eBodega === bFiltroNorm;
        })
        .reduce((acc, curr) => acc + (curr.existenciaDisponible || 0), 0);
    } else {
      stockTotal = this.obtenerDisponibilidadTotal(item.productoId, item.productoCodigo, existencias);
    }

    const faltante = Math.max(0, item.cantidadSolicitada - stockTotal);
    let estado: EstadoDisponibilidadPartida = 'No disponible';

    if (stockTotal >= item.cantidadSolicitada) {
      estado = 'Disponible';
    } else if (stockTotal > 0) {
      estado = 'Parcialmente disponible';
    } else {
      estado = 'No disponible';
    }

    return {
      itemId: item.id,
      productoId: item.productoId,
      productoCodigo: item.productoCodigo,
      idCvp: item.idCvp,
      productoNombre: item.productoNombre,
      cantidadSolicitada: item.cantidadSolicitada,
      cantidadDisponibleTotal: stockTotal,
      cantidadAutorizada: stockTotal >= item.cantidadSolicitada ? item.cantidadSolicitada : stockTotal,
      cantidadNoAutorizada: stockTotal >= item.cantidadSolicitada ? 0 : item.cantidadSolicitada - stockTotal,
      cantidadDisponible: stockTotal,
      cantidadFaltante: faltante,
      bodega: bodegaFiltro ? normalizarNombreBodega(bodegaFiltro) : 'Bodega 1',
      estadoDisponibilidad: estado,
      observaciones:
        estado === 'Disponible'
          ? 'Stock completo disponible para surtido'
          : estado === 'Parcialmente disponible'
          ? `Disponibilidad parcial (${stockTotal} de ${item.cantidadSolicitada}). Faltante: ${faltante}`
          : `Sin disponibilidad en inventario. Faltante total: ${item.cantidadSolicitada}`,
    };
  },

  /**
   * Calcula el resultado general de disponibilidad según las evaluaciones de partidas
   */
  calcularResultadoGeneralDisponibilidad(
    evaluaciones: EvaluacionPartidaInventario[]
  ): ResultadoGeneralDisponibilidad {
    if (!evaluaciones || evaluaciones.length === 0) return 'Nula';

    const todasDisponibles = evaluaciones.every((e) => e.estadoDisponibilidad === 'Disponible');
    if (todasDisponibles) return 'Total';

    const todasNoDisponibles = evaluaciones.every((e) => e.estadoDisponibilidad === 'No disponible');
    if (todasNoDisponibles) return 'Nula';

    return 'Parcial';
  },

  /**
   * Determina el estado de resolución resultante según cantidades autorizadas
   */
  determinarEstadoRevision(
    itemsDictamen: ItemDictamenValidacion[]
  ): EstadoSolicitud {
    if (!itemsDictamen || itemsDictamen.length === 0) return 'Pendiente de validación';

    let totalSolicitado = 0;
    let totalAutorizado = 0;

    itemsDictamen.forEach((item) => {
      totalSolicitado += item.cantidadSolicitada;
      totalAutorizado += item.cantidadAutorizada;
    });

    if (totalAutorizado === totalSolicitado) {
      return 'Autorizada';
    }

    if (totalAutorizado > 0 && totalAutorizado < totalSolicitado) {
      return 'Autorizada parcialmente';
    }

    if (totalAutorizado === 0) {
      return 'Rechazada';
    }

    return 'Pendiente de validación';
  },

  /**
   * Valida la conciliación estricta por bodega de un producto (partida dictaminada)
   */
  validarConciliacionPartidaBodegas(
    itemDictamen: ItemDictamenValidacion,
    existencias: ExistenciaInventario[]
  ): { esValido: boolean; error?: string } {
    if (!itemDictamen.desgloseBodegas || itemDictamen.desgloseBodegas.length === 0) {
      return { esValido: true };
    }

    let sumaAsignacionesBodegas = 0;
    const disponibilidades = this.obtenerDisponibilidadProducto(
      itemDictamen.productoId,
      itemDictamen.productoCodigo,
      existencias
    );

    for (const bAlloc of itemDictamen.desgloseBodegas) {
      const cantPropuesta = bAlloc.cantidadAsignadaPropuesta ?? (bAlloc as any).cantidad ?? 0;
      if (cantPropuesta < 0) {
        return {
          esValido: false,
          error: `La asignación propuesta para ${bAlloc.bodega} en "${itemDictamen.productoNombre}" no puede ser negativa.`,
        };
      }

      // Validar contra existencias consultadas de esa bodega
      let stockBodega = 0;
      if (bAlloc.bodega === 'Bodega de Proveedor' && bAlloc.proveedor) {
        const itemP = disponibilidades.find(
          (d) => d.bodega === 'Bodega de Proveedor' && d.proveedorNombre === bAlloc.proveedor
        );
        stockBodega = itemP?.existenciaDisponible || 0;
      } else {
        const itemB = disponibilidades.find((d) => d.bodega === bAlloc.bodega);
        stockBodega = itemB?.existenciaDisponible || 0;
      }

      if (cantPropuesta > stockBodega) {
        return {
          esValido: false,
          error: `La asignación propuesta en ${bAlloc.bodega} (${cantPropuesta} unids) para "${itemDictamen.productoNombre}" excede el stock disponible consultado (${stockBodega} unids).`,
        };
      }

      sumaAsignacionesBodegas += cantPropuesta;
    }

    if (sumaAsignacionesBodegas !== itemDictamen.cantidadAutorizada) {
      return {
        esValido: false,
        error: `Inconsistencia en "${itemDictamen.productoNombre}": La suma de asignaciones por bodega (${sumaAsignacionesBodegas}) debe ser EXACTAMENTE IGUAL a la cantidad autorizada del producto (${itemDictamen.cantidadAutorizada}).`,
      };
    }

    return { esValido: true };
  },

  /**
   * Valida un dictamen técnico antes de registrar la resolución
   */
  validarDictamen(
    solicitud: Solicitud,
    itemsDictamen: ItemDictamenValidacion[],
    distribucionesDictamen: DistribucionDictamenValidacion[],
    accion: 'autorizar' | 'rechazar' | 'ajuste',
    motivoDevolucionORechazo?: string,
    existencias: ExistenciaInventario[] = []
  ): { esValido: boolean; error?: string } {
    if (!solicitud) {
      return { esValido: false, error: 'Solicitud no encontrada.' };
    }

    if (accion === 'ajuste') {
      if (!motivoDevolucionORechazo || !motivoDevolucionORechazo.trim() || motivoDevolucionORechazo.trim().length < 5) {
        return {
          esValido: false,
          error: 'Debe especificar el motivo o justificación de la devolución (mínimo 5 caracteres).',
        };
      }
      return { esValido: true };
    }

    if (accion === 'rechazar') {
      if (!motivoDevolucionORechazo || !motivoDevolucionORechazo.trim() || motivoDevolucionORechazo.trim().length < 5) {
        return {
          esValido: false,
          error: 'Debe proporcionar una justificación detallada (mínimo 5 caracteres) para rechazar la solicitud.',
        };
      }
      return { esValido: true };
    }

    // Validación de cantidades autorizadas
    for (const itemDictamen of itemsDictamen) {
      if (itemDictamen.cantidadAutorizada < 0) {
        return {
          esValido: false,
          error: `El producto "${itemDictamen.productoNombre}" no puede tener una cantidad autorizada negativa.`,
        };
      }

      if (itemDictamen.cantidadAutorizada > itemDictamen.cantidadSolicitada) {
        return {
          esValido: false,
          error: `El producto "${itemDictamen.productoNombre}" no puede autorizarse por una cantidad mayor a la solicitada (${itemDictamen.cantidadAutorizada} > ${itemDictamen.cantidadSolicitada}).`,
        };
      }

      if (itemDictamen.cantidadAutorizada < itemDictamen.cantidadSolicitada) {
        if (!itemDictamen.justificacionDiferencia || !itemDictamen.justificacionDiferencia.trim()) {
          return {
            esValido: false,
            error: `Debe registrar una justificación explicativa para la cantidad parcial o no autorizada del producto "${itemDictamen.productoNombre}".`,
          };
        }
      }

      // Conciliación estricta por bodegas si existencias fueron proporcionadas
      if (existencias.length > 0) {
        const valBodegas = this.validarConciliacionPartidaBodegas(itemDictamen, existencias);
        if (!valBodegas.esValido) {
          return valBodegas;
        }
      }

      // Validar distribuciones por destino (Conciliación estricta por destino)
      const distsItem = distribucionesDictamen.filter((d) => d.itemId === itemDictamen.itemId);
      if (distsItem.length > 0) {
        const totalDistAutorizado = distsItem.reduce((acc, curr) => acc + (Number(curr.cantidadAutorizada) || 0), 0);

        if (totalDistAutorizado !== itemDictamen.cantidadAutorizada) {
          return {
            esValido: false,
            error: `Inconsistencia en "${itemDictamen.productoNombre}": La suma de cantidades autorizadas por destino (${totalDistAutorizado}) debe ser EXACTAMENTE IGUAL a la cantidad autorizada del producto (${itemDictamen.cantidadAutorizada}).`,
          };
        }
      }
    }

    return { esValido: true };
  },

  /**
   * Comprueba si el usuario tiene permisos de validación logística (Administrador o Colaborador de Logística)
   */
  puedeValidarSolicitudes(user: UserProfile | null): boolean {
    if (!user) return false;
    if (user.role === 'Lector') return false;

    const email = (user.email || '').toLowerCase();
    const name = (user.name || '').toLowerCase();

    // Administradores oficiales de Inventario y Validación SIIL: Víctor Belmont Morales y Enrique Juárez Mora
    if (
      email.includes('vbelmont') ||
      email.includes('ejmora') ||
      email.includes('ejuarez') ||
      name.includes('belmont') ||
      name.includes('víctor') ||
      name.includes('victor') ||
      name.includes('enrique') ||
      name.includes('juárez') ||
      name.includes('juarez')
    ) {
      return true;
    }

    // Administrador
    if ((user.role as string) === 'Administrador del Sistema SIIL' || user.role === 'Administrador') {
      return true;
    }

    // Colaborador de Logística
    if (user.role === 'Colaborador' || user.role === 'Operador Institucional SIIL') {
      const dept = (user.department || '').toLowerCase();
      if (
        dept.includes('logística') ||
        dept.includes('logistica') ||
        dept.includes('operaciones') ||
        dept.includes('inventario') ||
        email === 'ejmora@fundacioncarlosslim.org' ||
        email === 'colaborador@fundacioncarlosslim.org'
      ) {
        return true;
      }
    }

    return false;
  },

  /**
   * Servicio específico: Inicia la revisión logística validando permisos y estado de origen
   */
  iniciarRevisionLogistica(
    solicitud: Solicitud,
    user: UserProfile | null
  ): { exito: boolean; error?: string } {
    if (!this.puedeValidarSolicitudes(user)) {
      return { exito: false, error: 'Acceso denegado: El usuario no cuenta con permisos de validación logística.' };
    }

    if (solicitud.estado === 'Autorizada' || solicitud.estado === 'Rechazada' || solicitud.estado === 'Cancelada') {
      return { exito: false, error: `No se puede iniciar revisión en una solicitud en estado final (${solicitud.estado}).` };
    }

    return { exito: true };
  },

  /**
   * Servicio específico: Registra evidencia de Dirección de forma inmutable / append-only
   */
  registrarEvidenciaDireccion(
    solicitud: Solicitud,
    nuevaEvidencia: Partial<EvidenciaValidacionDireccion>,
    user: UserProfile | null,
    regla: ReglaAprobacionDireccion = 'CUALQUIERA'
  ): { exito: boolean; evidenciasActualizadas?: EvidenciaValidacionDireccion[]; error?: string } {
    const perm = this.iniciarRevisionLogistica(solicitud, user);
    if (!perm.exito) return perm;

    const valEv = this.validarEvidenciaDireccion(nuevaEvidencia);
    if (!valEv.esValida) {
      return { exito: false, error: valEv.error };
    }

    const evidenciaCompleta: EvidenciaValidacionDireccion = {
      id: `EVID-DIR-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      autoridad: nuevaEvidencia.autoridad!,
      usuarioRegistra: user?.name || 'Validador Logístico SIIL',
      usuarioDecision: nuevaEvidencia.usuarioDecision?.trim() || nuevaEvidencia.autoridad!,
      resultado: nuevaEvidencia.resultado!,
      fechaHora: new Date().toISOString().replace('T', ' ').substring(0, 19),
      tipoEvidencia: nuevaEvidencia.tipoEvidencia!,
      referenciaDocumento: nuevaEvidencia.referenciaDocumento!.trim(),
      observaciones: nuevaEvidencia.observaciones?.trim(),
      imagenEvidenciaUrl: nuevaEvidencia.imagenEvidenciaUrl?.trim(),
      evidenciaPadreId: nuevaEvidencia.evidenciaPadreId,
      esAjusteCorrectivo: nuevaEvidencia.esAjusteCorrectivo,
    };

    // Apéndice inmutable: Preservar histórico completo sin sobrescribir o eliminar registros anteriores
    const prevEvs = solicitud.revisionLogistica?.validacionesDireccion || [];
    const evidenciasActualizadas = [...prevEvs, evidenciaCompleta];

    return { exito: true, evidenciasActualizadas };
  },

  /**
   * Servicio específico: Guarda la evaluación de disponibilidad por partida en inventario
   */
  guardarEvaluacionDisponibilidad(
    solicitud: Solicitud,
    evaluaciones: EvaluacionPartidaInventario[],
    user: UserProfile | null
  ): { exito: boolean; resultadoGeneral?: ResultadoGeneralDisponibilidad; error?: string } {
    const perm = this.iniciarRevisionLogistica(solicitud, user);
    if (!perm.exito) return perm;

    if (!this.puedeEvaluarInventario(solicitud.revisionLogistica)) {
      return { exito: false, error: 'Bloqueo de surtido: Requiere visto bueno favorable de Dirección de la Fundación Carlos Slim.' };
    }

    const resGen = this.calcularResultadoGeneralDisponibilidad(evaluaciones);
    return { exito: true, resultadoGeneral: resGen };
  },

  /**
   * Servicio específico: Autoriza la solicitud registrando dictamen técnico y conciliación estricta
   */
  autorizarCantidades(
    solicitud: Solicitud,
    dictamen: DictamenValidacionLogistica,
    existencias: ExistenciaInventario[],
    user: UserProfile | null
  ): { exito: boolean; estadoFinal?: EstadoSolicitud; error?: string } {
    const perm = this.iniciarRevisionLogistica(solicitud, user);
    if (!perm.exito) return perm;

    if (!this.puedeEvaluarInventario(dictamen)) {
      return { exito: false, error: 'No se puede autorizar sin visto bueno operativo favorable de Dirección.' };
    }

    const valDict = this.validarDictamen(
      solicitud,
      dictamen.itemsDictamen || [],
      dictamen.distribucionesDictamen || [],
      'autorizar',
      undefined,
      existencias
    );

    if (!valDict.esValido) {
      return { exito: false, error: valDict.error };
    }

    const estadoFinal = this.determinarEstadoRevision(dictamen.itemsDictamen || []);
    return { exito: true, estadoFinal };
  },

  /**
   * Servicio específico: Rechaza una solicitud con justificación obligatoria
   */
  rechazarSolicitud(
    solicitud: Solicitud,
    motivo: string,
    user: UserProfile | null
  ): { exito: boolean; error?: string } {
    const perm = this.iniciarRevisionLogistica(solicitud, user);
    if (!perm.exito) return perm;

    if (!motivo || !motivo.trim() || motivo.trim().length < 5) {
      return { exito: false, error: 'Debe especificar una justificación explicativa (mínimo 5 caracteres) para rechazar.' };
    }

    return { exito: true };
  },

  /**
   * Servicio específico: Devuelve una solicitud para ajuste técnico con justificación obligatoria
   */
  devolverSolicitudParaAjuste(
    solicitud: Solicitud,
    motivo: string,
    user: UserProfile | null
  ): { exito: boolean; error?: string } {
    const perm = this.iniciarRevisionLogistica(solicitud, user);
    if (!perm.exito) return perm;

    if (!motivo || !motivo.trim() || motivo.trim().length < 5) {
      return { exito: false, error: 'Debe especificar el motivo o justificación (mínimo 5 caracteres) para devolver la solicitud.' };
    }

    return { exito: true };
  },
};

