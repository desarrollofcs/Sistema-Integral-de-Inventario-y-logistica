import React, { useState, useEffect } from 'react';
import {
  X,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertTriangle,
  Info,
  ShieldCheck,
  Boxes,
  Lock,
  Plus,
  FileCheck2,
} from 'lucide-react';
import {
  Solicitud,
  DictamenValidacionLogistica,
  ItemDictamenValidacion,
  DistribucionDictamenValidacion,
  EstadoSolicitud,
  AutoridadDireccion,
  ResultadoValidacionDireccion,
  TipoEvidenciaDireccion,
  EvidenciaValidacionDireccion,
  EvaluacionPartidaInventario,
  ResultadoGeneralDisponibilidad,
} from '../../../types/solicitudes';
import { useInventario } from '../../../context/InventarioContext';
import { useSolicitudes } from '../../../context/SolicitudesContext';
import { useAuth } from '../../../context/AuthContext';
import { useCatalogo } from '../../../context/CatalogoContext';
import { validarPartidaEnCatalogoMaestro } from '../../../services/solicitudesService';
import { ValidacionService, BODEGAS_VALIDACION, PROVEEDORES_VALIDACION_DEFAULT } from '../../../services/validacionService';

interface ModalDictamenValidacionProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud | null;
}

export const ModalDictamenValidacion: React.FC<ModalDictamenValidacionProps> = ({
  isOpen,
  onClose,
  solicitud,
}) => {
  const { existencias } = useInventario();
  const { productos: productosCatalogo } = useCatalogo();
  const { actualizarSolicitud } = useSolicitudes();
  const { user } = useAuth();


  const [activeTab, setActiveTab] = useState<'direccion' | 'inventario' | 'destinos' | 'resolucion'>('direccion');
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  // Control 1: Validación operativa de Dirección State
  const [validacionesDireccion, setValidacionesDireccion] = useState<EvidenciaValidacionDireccion[]>([]);
  
  // Form fields for adding new Dirección Evidence
  const [formAutoridad, setFormAutoridad] = useState<AutoridadDireccion>('RTC');
  const [formUsuarioDecision, setFormUsuarioDecision] = useState<string>('');
  const [formResultado, setFormResultado] = useState<ResultadoValidacionDireccion>('Validada');
  const [formTipoEvidencia, setFormTipoEvidencia] = useState<TipoEvidenciaDireccion>('Correo Electrónico Institucional');
  const [formReferenciaDocumento, setFormReferenciaDocumento] = useState<string>('');
  const [formObservaciones, setFormObservaciones] = useState<string>('');
  const [formImagenUrl, setFormImagenUrl] = useState<string>('');
  const [imagenAmpliada, setImagenAmpliada] = useState<string | null>(null);

  // Control 2: Inventory Availability & Dictamen State
  const [bodegaGeneral, setBodegaGeneral] = useState<string>('Bodega 1');
  const [proveedorGeneral, setProveedorGeneral] = useState<string>(PROVEEDORES_VALIDACION_DEFAULT[0]);
  const [observacionesGenerales, setObservacionesGenerales] = useState<string>('');
  const [motivoDevolucionORechazo, setMotivoDevolucionORechazo] = useState<string>('');

  // Per-item dictamen state
  const [itemsDictamenState, setItemsDictamenState] = useState<ItemDictamenValidacion[]>([]);
  const [distribucionesDictamenState, setDistribucionesDictamenState] = useState<DistribucionDictamenValidacion[]>([]);

  // Initialize dictamen when modal opens or solicitud changes
  useEffect(() => {
    if (isOpen && solicitud) {
      setErrorValidacion(null);
      setActiveTab('direccion');

      const prevRev = solicitud.revisionLogistica;
      
      // Load previous Dirección evidence if exists
      if (prevRev?.validacionesDireccion && prevRev.validacionesDireccion.length > 0) {
        setValidacionesDireccion(prevRev.validacionesDireccion);
      } else {
        setValidacionesDireccion([]);
      }

      setFormUsuarioDecision(solicitud.solicitanteNombre || 'Director General RTC');
      setFormReferenciaDocumento('');
      setFormObservaciones('');
      setFormImagenUrl('');

      setBodegaGeneral(prevRev?.bodegaOrigenPropuestaGeneral || 'Bodega 1');
      setProveedorGeneral(prevRev?.proveedorSeleccionadoGeneral || PROVEEDORES_VALIDACION_DEFAULT[0]);
      setObservacionesGenerales(prevRev?.observacionesRevision || '');
      setMotivoDevolucionORechazo(prevRev?.motivoDevolucionORechazo || '');

      // Initialize items dictamen
      const initialItems: ItemDictamenValidacion[] = solicitud.items.map((item) => {
        const prevItem = prevRev?.itemsDictamen?.find((i) => i.itemId === item.id);

        const stockTotal = ValidacionService.obtenerDisponibilidadTotal(
          item.productoId,
          item.productoCodigo,
          existencias
        );

        const cantAuth = prevItem
          ? prevItem.cantidadAutorizada
          : item.cantidadSolicitada;

        return {
          itemId: item.id,
          productoId: item.productoId,
          productoCodigo: item.productoCodigo,
          idCvp: item.idCvp,
          productoNombre: item.productoNombre,
          cantidadSolicitada: item.cantidadSolicitada,
          cantidadDisponibleTotal: stockTotal,
          cantidadAutorizada: cantAuth,
          cantidadNoAutorizada: Math.max(0, item.cantidadSolicitada - cantAuth),
          bodegaOrigenPropuesta: prevItem?.bodegaOrigenPropuesta || 'Bodega 1',
          proveedorSeleccionado: prevItem?.proveedorSeleccionado || PROVEEDORES_VALIDACION_DEFAULT[0],
          justificacionDiferencia: prevItem?.justificacionDiferencia || '',
          observacionesValidacion: prevItem?.observacionesValidacion || '',
        };
      });

      setItemsDictamenState(initialItems);

      // Initialize distributions dictamen
      const initialDists: DistribucionDictamenValidacion[] = solicitud.distribuciones.map((dist) => {
        const prevDist = prevRev?.distribucionesDictamen?.find((d) => d.distribucionId === dist.id);
        return {
          distribucionId: dist.id,
          itemId: dist.itemId,
          unidadSaludDestino: dist.unidadSaludDestino,
          cluesIdentificador: dist.cluesIdentificador,
          cantidadSolicitada: dist.cantidadAsignada,
          cantidadAutorizada: prevDist ? prevDist.cantidadAutorizada : dist.cantidadAsignada,
        };
      });

      setDistribucionesDictamenState(initialDists);
    }
  }, [isOpen, solicitud, existencias]);

  if (!isOpen || !solicitud) return null;

  // Gate Check: Control 1 positive validation from ALL 3 Directors
  const puedeEvaluarInv = ValidacionService.puedeEvaluarInventario(validacionesDireccion);
  const estadoDirectores = ValidacionService.obtenerEstadoVistosBuenosDireccion(validacionesDireccion);

  // Compute evaluations for items in Control 2
  const evaluacionesPartidas: EvaluacionPartidaInventario[] = solicitud.items.map((item) =>
    ValidacionService.evaluarPartidaInventario(item, existencias, bodegaGeneral)
  );
  const resultadoGeneralDisponibilidad: ResultadoGeneralDisponibilidad =
    ValidacionService.calcularResultadoGeneralDisponibilidad(evaluacionesPartidas);

  // Handler: Add Direccion Evidence through ValidacionService
  const handleAgregarEvidenciaDireccion = () => {
    setErrorValidacion(null);
    const nuevaEv: Partial<EvidenciaValidacionDireccion> = {
      autoridad: formAutoridad,
      usuarioRegistra: user?.name || 'Validador SIIL',
      usuarioDecision: formUsuarioDecision.trim() || formAutoridad,
      resultado: formResultado,
      fechaHora: new Date().toISOString().replace('T', ' ').substring(0, 19),
      tipoEvidencia: formTipoEvidencia,
      referenciaDocumento: formReferenciaDocumento.trim(),
      observaciones: formObservaciones.trim() || undefined,
      imagenEvidenciaUrl: formImagenUrl.trim() || undefined,
    };

    const serviceRes = ValidacionService.registrarEvidenciaDireccion(
      solicitud,
      nuevaEv,
      user
    );

    if (!serviceRes.exito) {
      setErrorValidacion(serviceRes.error || 'Error al registrar la evidencia de Dirección.');
      return;
    }

    const updatedEvs = serviceRes.evidenciasActualizadas || validacionesDireccion;
    setValidacionesDireccion(updatedEvs);

    // Persist updated evidences in solicitud object
    const prevRev = solicitud.revisionLogistica || {};
    const dictamenActualizado: DictamenValidacionLogistica = {
      ...prevRev,
      solicitudId: solicitud.id,
      folio: solicitud.folio,
      validacionesDireccion: updatedEvs,
      resultadoDireccionGeneral: ValidacionService.puedeEvaluarInventario(updatedEvs) ? 'Validada' : 'Pendiente de validación',
      tieneAprobacionDireccion: ValidacionService.puedeEvaluarInventario(updatedEvs),
    };

    try {
      actualizarSolicitud(solicitud.id, { revisionLogistica: dictamenActualizado }, false);
    } catch (err: any) {
      setErrorValidacion(err.message || 'Error al guardar la evidencia.');
      return;
    }

    // Reset form fields
    setFormReferenciaDocumento('');
    setFormObservaciones('');
    setFormImagenUrl('');

    // Check updated status
    const estadoActualizado = ValidacionService.obtenerEstadoVistosBuenosDireccion(updatedEvs);
    if (estadoActualizado.alMenosUnoValidado) {
      setActiveTab('inventario');
    }
  };

  const handleEliminarEvidencia = (id: string) => {
    setValidacionesDireccion((prev) => prev.filter((e) => e.id !== id));
  };

  // Handler: Set Quick Dictamen per item
  const handleSetQuickDictamenItem = (itemId: string, modo: 'todo' | 'parcial' | 'ninguno') => {
    setItemsDictamenState((prev) =>
      prev.map((item) => {
        if (item.itemId !== itemId) return item;

        let cantAuth = item.cantidadSolicitada;
        if (modo === 'parcial') {
          cantAuth = Math.max(1, Math.floor(item.cantidadSolicitada / 2));
        } else if (modo === 'ninguno') {
          cantAuth = 0;
        }

        const noAuth = item.cantidadSolicitada - cantAuth;

        return {
          ...item,
          cantidadAutorizada: cantAuth,
          cantidadNoAutorizada: noAuth,
          justificacionDiferencia:
            noAuth > 0 && !item.justificacionDiferencia
              ? `Ajuste técnico por disponibilidad en bodega (${noAuth} unidad(es) no autorizadas).`
              : item.justificacionDiferencia,
        };
      })
    );
  };

  // Handler: Update Item Quantities
  const handleUpdateItemAutorizado = (itemId: string, nuevaCant: number) => {
    const itemTarget = itemsDictamenState.find((i) => i.itemId === itemId);
    if (!itemTarget) return;

    const cantClamped = Math.max(0, Math.min(itemTarget.cantidadSolicitada, nuevaCant));
    const noAuth = itemTarget.cantidadSolicitada - cantClamped;

    setItemsDictamenState((prev) =>
      prev.map((item) =>
        item.itemId === itemId
          ? {
              ...item,
              cantidadAutorizada: cantClamped,
              cantidadNoAutorizada: noAuth,
            }
          : item
      )
    );
  };

  // Handler: Update Item Property
  const handleUpdateItemProp = (itemId: string, campo: keyof ItemDictamenValidacion, valor: any) => {
    setItemsDictamenState((prev) =>
      prev.map((item) => (item.itemId === itemId ? { ...item, [campo]: valor } : item))
    );
  };

  // Handler: Update Distribution Quantity
  const handleUpdateDistAutorizada = (distId: string, nuevaCant: number) => {
    setDistribucionesDictamenState((prev) =>
      prev.map((dist) =>
        dist.distribucionId === distId
          ? { ...dist, cantidadAutorizada: Math.max(0, nuevaCant) }
          : dist
      )
    );
  };

  // Calculate overall dictamen totals
  const totalSolicitadoGlobal = itemsDictamenState.reduce((acc, curr) => acc + curr.cantidadSolicitada, 0);
  const totalAutorizadoGlobal = itemsDictamenState.reduce((acc, curr) => acc + curr.cantidadAutorizada, 0);
  const totalNoAutorizadoGlobal = totalSolicitadoGlobal - totalAutorizadoGlobal;

  const estadoResultanteAuto = ValidacionService.determinarEstadoRevision(itemsDictamenState);

  // Submit Dictamen Resolution
  const handleRegistrarDictamen = (accion: 'autorizar' | 'rechazar' | 'ajuste' | 'bloqueo_direccion') => {
    setErrorValidacion(null);

    // 1. Validar permisos e inicio de revisión con el servicio
    const permRes = ValidacionService.iniciarRevisionLogistica(solicitud, user);
    if (!permRes.exito && accion !== 'bloqueo_direccion') {
      setErrorValidacion(permRes.error || 'Acceso denegado para realizar dictamen de validación.');
      return;
    }

    // If action is explicit rejection from Direction
    if (accion === 'bloqueo_direccion') {
      const lastEv = validacionesDireccion.find((e) => e.resultado === 'No validada');
      const motivo = lastEv?.observaciones || 'Sin validación operativa favorable de Dirección (HGR/RMR/RTC).';
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

      const dictamenNoValido: DictamenValidacionLogistica = {
        solicitudId: solicitud.id,
        folio: solicitud.folio,
        revisadoPor: user?.name || 'Validador Logístico SIIL',
        emailRevisor: user?.email || 'validador@fcs.org',
        rolRevisor: user?.role || 'Colaborador Autorizado',
        fechaRevision: nowStr,
        estadoRevision: 'Sin autorización para surtir',
        motivoDevolucionORechazo: motivo,
        validacionesDireccion: validacionesDireccion,
        resultadoDireccionGeneral: 'No validada',
        tieneAprobacionDireccion: false,
      };

      const historialActualizado = [
        ...(solicitud.historial || []),
        {
          id: `HIST-VAL-DIR-${Date.now()}`,
          fechaHora: nowStr,
          usuario: user?.name || 'Validador Logístico SIIL',
          accion: 'Validación operativa de Dirección RECHAZADA - Sin autorización para surtir',
          estadoAnterior: solicitud.estado,
          estadoNuevo: 'Sin autorización para surtir' as EstadoSolicitud,
          observaciones: `Solicitud marcada como "Sin autorización para surtir" por dictamen negativo de Dirección. Motivo: ${motivo}.`,
        },
      ];

      try {
        actualizarSolicitud(
          solicitud.id,
          {
            estado: 'Sin autorización para surtir',
            revisionLogistica: dictamenNoValido,
            historial: historialActualizado,
          },
          false
        );
        onClose();
        return;
      } catch (err: any) {
        setErrorValidacion(err.message || 'Error al actualizar el estado de validación.');
        return;
      }
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const dictamenCompleto: DictamenValidacionLogistica = {
      solicitudId: solicitud.id,
      folio: solicitud.folio,
      revisadoPor: user?.name || 'Coordinador de Logística SIIL',
      emailRevisor: user?.email || 'desarrollo@desarrollofcs.mx',
      rolRevisor: user?.role || 'Colaborador Autorizado de Logística',
      fechaRevision: nowStr,
      motivoDevolucionORechazo: motivoDevolucionORechazo.trim() || undefined,
      observacionesRevision: observacionesGenerales.trim() || undefined,
      bodegaOrigenPropuestaGeneral: bodegaGeneral,
      proveedorSeleccionadoGeneral: bodegaGeneral === 'Bodega de Proveedor' ? proveedorGeneral : undefined,
      itemsDictamen: itemsDictamenState,
      distribucionesDictamen: distribucionesDictamenState,
      validacionesDireccion: validacionesDireccion,
      resultadoDireccionGeneral: puedeEvaluarInv ? 'Validada' : 'Pendiente de validación',
      tieneAprobacionDireccion: puedeEvaluarInv,
      evaluacionesPartidas: evaluacionesPartidas,
      resultadoGeneralDisponibilidad: resultadoGeneralDisponibilidad,
    };

    let estadoFinalDictamen: EstadoSolicitud;
    let accionHistorial: string;
    let observacionesHistorial: string;

    if (accion === 'autorizar') {
      // Validar que todas las partidas estén activas en el Catálogo Maestro antes de autorizar
      const itemsNoCatalogados = solicitud.items.filter(
        (i) => !validarPartidaEnCatalogoMaestro(i, productosCatalogo).activo
      );
      if (itemsNoCatalogados.length > 0) {
        setErrorValidacion(
          `No se puede autorizar la solicitud porque contiene ${itemsNoCatalogados.length} partida(s) que NO están registradas o activas en el Catálogo Maestro (${itemsNoCatalogados.map((i) => i.productoNombre).join(', ')}). Ingrese al Catálogo Maestro y dé de alta o active dichos productos antes de dictaminar.`
        );
        return;
      }

      // Confirmar autorización vía servicio ValidacionService
      const authRes = ValidacionService.autorizarCantidades(
        solicitud,
        dictamenCompleto,
        existencias,
        user
      );


      if (!authRes.exito) {
        setErrorValidacion(authRes.error || 'Error al autorizar la solicitud.');
        return;
      }

      estadoFinalDictamen = authRes.estadoFinal || estadoResultanteAuto;
      dictamenCompleto.estadoRevision = estadoFinalDictamen;
      accionHistorial = `Dictamen técnico de validación: ${estadoFinalDictamen}`;
      observacionesHistorial = `Validación operativa aprobada por Dirección. Dictamen registrado por ${user?.name} (${user?.role}). ${
        totalAutorizadoGlobal === totalSolicitadoGlobal
          ? 'Autorización completa al 100%.'
          : `Autorización parcial (${totalAutorizadoGlobal} de ${totalSolicitadoGlobal} unidades autorizadas).`
      } Disponibilidad general en inventario: ${resultadoGeneralDisponibilidad}. ${observacionesGenerales ? `Observaciones: ${observacionesGenerales}` : ''}`;
    } else if (accion === 'rechazar') {
      const rechRes = ValidacionService.rechazarSolicitud(solicitud, motivoDevolucionORechazo, user);
      if (!rechRes.exito) {
        setErrorValidacion(rechRes.error || 'Error al rechazar la solicitud.');
        return;
      }

      estadoFinalDictamen = 'Rechazada';
      dictamenCompleto.estadoRevision = 'Rechazada';
      accionHistorial = 'Dictamen técnico de rechazo de solicitud';
      observacionesHistorial = `Solicitud rechazada por Logística. Motivo: ${motivoDevolucionORechazo.trim()}. ${observacionesGenerales ? `Notas: ${observacionesGenerales}` : ''}`;
    } else {
      // devolución para ajuste
      const devRes = ValidacionService.devolverSolicitudParaAjuste(solicitud, motivoDevolucionORechazo, user);
      if (!devRes.exito) {
        setErrorValidacion(devRes.error || 'Error al devolver la solicitud.');
        return;
      }

      estadoFinalDictamen = 'Requiere ajuste';
      dictamenCompleto.estadoRevision = 'Requiere ajuste';
      accionHistorial = 'Devolución de solicitud para ajuste técnico';
      observacionesHistorial = `Devuelta al solicitante para corrección. Observaciones/Motivo: ${motivoDevolucionORechazo.trim()}.`;
    }

    const historialActualizado = [
      ...(solicitud.historial || []),
      {
        id: `HIST-VAL-${Date.now()}`,
        fechaHora: nowStr,
        usuario: user?.name || 'Validador Logístico SIIL',
        accion: accionHistorial,
        estadoAnterior: solicitud.estado,
        estadoNuevo: estadoFinalDictamen,
        observaciones: observacionesHistorial,
      },
    ];

    try {
      actualizarSolicitud(
        solicitud.id,
        {
          estado: estadoFinalDictamen,
          revisionLogistica: dictamenCompleto,
          historial: historialActualizado,
        },
        false
      );
      onClose();
    } catch (err: any) {
      setErrorValidacion(err.message || 'Error al actualizar el estado de validación.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0B2340] to-[#0B2340] text-white flex items-center justify-center shadow-md shrink-0 font-bold">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-base font-extrabold text-[#0B2340] dark:text-white">
                  {solicitud.folio}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 dark:bg-sky-950 text-[#0B2340] border border-sky-300">
                  Validación de Solicitud (Fase 2.2)
                </span>
                {puedeEvaluarInv ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
                    ✓ Validada por Dirección
                  </span>
                ) : validacionesDireccion.some((e) => e.resultado === 'No validada') ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300">
                    🔒 Sin autorización para surtir
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300">
                    ⏳ Pendiente de Dirección
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {solicitud.institucion} · {solicitud.entidadFederativa} · Solicitado por {solicitud.solicitanteNombre} el {solicitud.fechaSolicitud}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer self-end sm:self-auto"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Informative Sequential Workflow Banner */}
        <div className="px-6 py-2.5 bg-[#0B2340] text-white flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
            <span>
              <strong>Flujo Fase 2.2:</strong> 1. Validación operativa de Dirección (HGR / RMR / RTC) → 2. Evaluación de disponibilidad en Inventario (Solo habilitado con Aprobación).
            </span>
          </div>
          <span className="font-mono font-bold text-sky-300 hidden sm:inline">
            Inmutabilidad de Folio Garantizada
          </span>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('direccion')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'direccion'
                ? 'border-[#0B2340] text-[#0B2340] bg-sky-50/50 dark:bg-sky-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Control 1: Validación operativa de Dirección ({validacionesDireccion.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('inventario')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'inventario'
                ? 'border-[#0B2340] text-[#0B2340] bg-sky-50/50 dark:bg-sky-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            } ${!puedeEvaluarInv ? 'opacity-70' : ''}`}
          >
            {!puedeEvaluarInv ? <Lock className="w-3.5 h-3.5 text-amber-500" /> : <Boxes className="w-4 h-4 text-emerald-600" />}
            <span>Control 2: Evaluación de Disponibilidad</span>
          </button>

          <button
            onClick={() => setActiveTab('destinos')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer shrink-0 ${
              activeTab === 'destinos'
                ? 'border-[#0B2340] text-[#0B2340] bg-sky-50/50 dark:bg-sky-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <span>3. Matriz por Destino ({solicitud.distribuciones.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('resolucion')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer shrink-0 ${
              activeTab === 'resolucion'
                ? 'border-[#0B2340] text-[#0B2340] bg-sky-50/50 dark:bg-sky-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <span>4. Dictamen Final y Resolución</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-4">
          {errorValidacion && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorValidacion}</span>
            </div>
          )}

          {/* TAB 1: CONTROL 1 - VALIDACIÓN OPERATIVA DE DIRECCIÓN */}
          {activeTab === 'direccion' && (
            <div className="space-y-6 text-xs">
              <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 space-y-1">
                <h3 className="font-extrabold text-sky-900 dark:text-sky-200 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#0B2340]" />
                  Control 1: Validación operativa de los Directores de la Fundación Carlos Slim
                </h3>
                <p className="text-slate-600 dark:text-slate-300">
                  Para proceder con la evaluación de disponibilidad en inventario y el surtido, se requiere el <strong>visto bueno de cualquiera de los 3 directores</strong> de la Fundación Carlos Slim: <strong>RTC (Director General)</strong>, <strong>RMR (Director Ejecutivo)</strong> o <strong>HGR (Director de Soluciones Operativas)</strong>. Puede adjuntar oficios, correos o <strong>evidencia fotográfica</strong>.
                </p>
                <div className="pt-1 text-[11px] font-semibold text-[#0B2340] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" />
                  <span>Regla de Vistos Buenos: <strong>Cualquiera de los 3 directores</strong> — <em>Pendiente de confirmación institucional.</em></span>
                </div>
              </div>

              {/* Status Checklist for the 3 Directors */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="font-extrabold text-[#0B2340] dark:text-white text-xs flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#0B2340]" />
                    Visto Bueno de Dirección (Fundación Carlos Slim)
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    estadoDirectores.alMenosUnoValidado
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : estadoDirectores.algunRechazado
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}>
                    {estadoDirectores.alMenosUnoValidado
                      ? '✓ Visto Bueno Otorgado'
                      : estadoDirectores.algunRechazado
                      ? '🔒 Rechazado por Dirección (Sin autorización)'
                      : '⏳ Pendiente Visto Bueno de Dirección'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* RTC - Director General */}
                  <div className={`p-3 rounded-xl border flex items-center justify-between ${
                    estadoDirectores.rtc.validado
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                      : estadoDirectores.rtc.rechazado
                      ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-300 text-rose-900 dark:text-rose-200'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}>
                    <div>
                      <span className="font-extrabold text-xs block">RTC</span>
                      <span className="text-[10.5px] font-semibold block opacity-90">Director General</span>
                    </div>
                    {estadoDirectores.rtc.validado ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">✓ Aprobado</span>
                    ) : estadoDirectores.rtc.rechazado ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200">❌ Rechazado</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">⏳ Pendiente</span>
                    )}
                  </div>

                  {/* RMR - Director Ejecutivo */}
                  <div className={`p-3 rounded-xl border flex items-center justify-between ${
                    estadoDirectores.rmr.validado
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                      : estadoDirectores.rmr.rechazado
                      ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-300 text-rose-900 dark:text-rose-200'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}>
                    <div>
                      <span className="font-extrabold text-xs block">RMR</span>
                      <span className="text-[10.5px] font-semibold block opacity-90">Director Ejecutivo</span>
                    </div>
                    {estadoDirectores.rmr.validado ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">✓ Aprobado</span>
                    ) : estadoDirectores.rmr.rechazado ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200">❌ Rechazado</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">⏳ Pendiente</span>
                    )}
                  </div>

                  {/* HGR - Director de Soluciones Operativas */}
                  <div className={`p-3 rounded-xl border flex items-center justify-between ${
                    estadoDirectores.hgr.validado
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                      : estadoDirectores.hgr.rechazado
                      ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-300 text-rose-900 dark:text-rose-200'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}>
                    <div>
                      <span className="font-extrabold text-xs block">HGR</span>
                      <span className="text-[10.5px] font-semibold block opacity-90">Director de Soluciones Operativas</span>
                    </div>
                    {estadoDirectores.hgr.validado ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">✓ Aprobado</span>
                    ) : estadoDirectores.hgr.rechazado ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200">❌ Rechazado</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">⏳ Pendiente</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Recorded Evidences List */}
              <div className="space-y-3">
                <span className="font-extrabold text-slate-800 dark:text-slate-200 block text-xs">
                  Evidencias Registradas de Dirección ({validacionesDireccion.length})
                </span>

                {validacionesDireccion.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl border border-dashed border-amber-300 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200 space-y-1">
                    <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto mb-1" />
                    <span className="font-bold block">No hay evidencia de Dirección registrada</span>
                    <p className="text-[11px] text-amber-700 dark:text-amber-300 max-w-lg mx-auto">
                      Complete el formulario para registrar la evidencia oficial emitida por RTC (Director General), RMR (Director Ejecutivo) o HGR (Director de Soluciones Operativas).
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {validacionesDireccion.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#0B2340] text-white">
                              {ev.autoridad === 'RTC'
                                ? 'RTC — Director General'
                                : ev.autoridad === 'RMR'
                                ? 'RMR — Director Ejecutivo'
                                : 'HGR — Dir. Soluciones Operativas'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                ev.resultado === 'Validada'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : ev.resultado === 'No validada'
                                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                                  : 'bg-amber-100 text-amber-800 border-amber-300'
                              }`}
                            >
                              {ev.resultado}
                            </span>
                            <span className="font-mono text-slate-400 text-[10.5px]">{ev.fechaHora}</span>
                          </div>

                          <div className="text-slate-800 dark:text-slate-200 font-medium">
                            <strong>Autorizó / Decidió:</strong> {ev.usuarioDecision} · <strong>Registró:</strong> {ev.usuarioRegistra}
                          </div>

                          <div className="text-slate-600 dark:text-slate-400">
                            <strong>Evidencia ({ev.tipoEvidencia}):</strong> <span className="font-mono font-bold text-[#0B2340]">{ev.referenciaDocumento}</span>
                          </div>

                          {ev.imagenEvidenciaUrl && (
                            <div className="pt-1 flex items-center gap-2">
                              <button
                                onClick={() => setImagenAmpliada(ev.imagenEvidenciaUrl || null)}
                                className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 hover:ring-2 hover:ring-[#0B2340] transition-all cursor-pointer group"
                              >
                                <img
                                  src={ev.imagenEvidenciaUrl}
                                  alt="Evidencia fotográfica"
                                  className="w-16 h-16 object-cover"
                                />
                                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity">
                                  Ver
                                </div>
                              </button>
                              <span className="text-[11px] text-sky-700 dark:text-sky-300 font-bold">
                                📷 Evidencia fotográfica adjunta (Clic para ampliar)
                              </span>
                            </div>
                          )}

                          {ev.observaciones && (
                            <div className="text-slate-600 dark:text-slate-300 italic">
                              "{ev.observaciones}"
                            </div>
                          )}
                        </div>

                        <span
                          className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono text-[10px] font-bold border border-slate-200 dark:border-slate-700 self-start sm:self-center"
                          title="Registro histórico inmutable"
                        >
                          📌 Registro Inmutable
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form to Register New Dirección Evidence */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
                <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#0B2340]" />
                  Registrar Visto Bueno / Evidencia de Dirección
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Director / Autoridad que Valida *
                    </label>
                    <select
                      value={formAutoridad}
                      onChange={(e) => setFormAutoridad(e.target.value as AutoridadDireccion)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold text-slate-900 dark:text-white"
                    >
                      <option value="RTC">RTC — Director General</option>
                      <option value="RMR">RMR — Director Ejecutivo</option>
                      <option value="HGR">HGR — Director de Soluciones Operativas</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Resultado de Visto Bueno *
                    </label>
                    <select
                      value={formResultado}
                      onChange={(e) => setFormResultado(e.target.value as ResultadoValidacionDireccion)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold text-slate-900 dark:text-white"
                    >
                      <option value="Validada">Validada (Visto Bueno Aprobado)</option>
                      <option value="No validada">No validada (Rechazo de Dirección)</option>
                      <option value="Pendiente de validación">Pendiente de validación</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Tipo de Evidencia *
                    </label>
                    <select
                      value={formTipoEvidencia}
                      onChange={(e) => setFormTipoEvidencia(e.target.value as TipoEvidenciaDireccion)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-900 dark:text-white"
                    >
                      <option value="Correo Electrónico Institucional">Correo Electrónico Institucional</option>
                      <option value="Oficio PDF">Oficio PDF Oficial</option>
                      <option value="Fotografía / Evidencia Visual">Fotografía / Evidencia Visual</option>
                      <option value="Minuta de Reunión">Minuta de Reunión</option>
                      <option value="Dictamen de Dirección">Dictamen de Dirección</option>
                      <option value="Otro">Otro Documento Relevante</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Referencia del Documento / Correo / Foto *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Oficio-FCS-2026-089 / Email de rtc@fcs.org / Foto-Evidencia-01"
                      value={formReferenciaDocumento}
                      onChange={(e) => setFormReferenciaDocumento(e.target.value)}
                      className="w-full px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Persona / Cargo que tomó la Decisión *
                    </label>
                    <input
                      type="text"
                      placeholder={
                        formAutoridad === 'RTC'
                          ? 'Ej. Director General RTC'
                          : formAutoridad === 'RMR'
                          ? 'Ej. Director Ejecutivo RMR'
                          : 'Ej. Director de Soluciones Operativas HGR'
                      }
                      value={formUsuarioDecision}
                      onChange={(e) => setFormUsuarioDecision(e.target.value)}
                      className="w-full px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Optional File / Image Upload Section */}
                  <div className="sm:col-span-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                    <label className="block font-bold text-slate-700 dark:text-slate-300">
                      Adjuntar Fotografía o Evidencia Visual (Opcional)
                    </label>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              setFormImagenUrl(evt.target?.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-sky-100 file:text-[#0B2340] hover:file:bg-sky-200 cursor-pointer w-full sm:w-auto"
                      />
                      <span className="text-slate-400 font-medium text-[11px] hidden sm:inline">o pegar URL:</span>
                      <input
                        type="text"
                        placeholder="https://... o /public/assets/..."
                        value={formImagenUrl}
                        onChange={(e) => setFormImagenUrl(e.target.value)}
                        className="flex-1 w-full sm:w-auto px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    {formImagenUrl && (
                      <div className="mt-2 flex items-center gap-3">
                        <img
                          src={formImagenUrl}
                          alt="Vista previa de evidencia"
                          className="w-16 h-16 object-cover rounded-xl border border-slate-300 shadow-xs"
                        />
                        <span className="text-xs font-bold text-emerald-600">
                          ✓ Evidencia fotográfica cargada correctamente
                        </span>
                        <button
                          type="button"
                          onClick={() => setFormImagenUrl('')}
                          className="text-xs text-rose-600 hover:underline font-semibold"
                        >
                          Quitar foto
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Observaciones de Dirección {formResultado === 'No validada' ? '*' : '(Opcional)'}
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Indique las instrucciones, justificación o comentarios emitidos por la Dirección..."
                      value={formObservaciones}
                      onChange={(e) => setFormObservaciones(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-400">
                    Capturista en SIIL: <strong>{user?.name || 'Validador Logístico'}</strong>
                  </span>
                  <button
                    onClick={handleAgregarEvidenciaDireccion}
                    className="px-4 py-2 rounded-xl bg-[#0B2340] hover:bg-[#0B2340]/90 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Guardar Evidencia de Dirección</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONTROL 2 - EVALUACIÓN DE DISPONIBILIDAD EN INVENTARIO */}
          {activeTab === 'inventario' && (
            <div className="space-y-6 text-xs">
              {!puedeEvaluarInv ? (
                /* LOCK GATE BANNER */
                <div className="p-8 text-center rounded-3xl border border-amber-300 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 flex items-center justify-center mx-auto shadow-sm">
                    <Lock className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-extrabold">
                    EVALUACIÓN Y SURTIDO BLOQUEADO
                  </h3>
                  <p className="text-xs max-w-xl mx-auto text-amber-800 dark:text-amber-300">
                    Se requiere la aprobación operativa favorable (Validada) de Dirección (HGR / RMR / RTC) en el <strong>Control 1</strong> para habilitar la consulta de inventario, dictamen por partida y preparación del surtido.
                  </p>
                  <button
                    onClick={() => setActiveTab('direccion')}
                    className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                  >
                    Ir a Control 1: Registrar Evidencia de Dirección
                  </button>
                </div>
              ) : (
                /* UNLOCKED CONTROL 2 INVENTORY EVALUATION */
                <div className="space-y-6">
                  {/* General Result Summary Banner */}
                  <div className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                    resultadoGeneralDisponibilidad === 'Total'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                      : resultadoGeneralDisponibilidad === 'Parcial'
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-900 dark:text-amber-200'
                      : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-900 dark:text-rose-200'
                  }`}>
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider block opacity-80">
                        Resultado General de Disponibilidad en Inventario (Control 2)
                      </span>
                      <h4 className="text-base font-extrabold">
                        Disponibilidad: {resultadoGeneralDisponibilidad} (100% verificado en existencias)
                      </h4>
                    </div>
                    <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-white dark:bg-slate-900 shadow-2xs">
                      {solicitud.items.length} partida(s) evaluadas
                    </span>
                  </div>

                    {solicitud.items.length === 0 && (
                      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                        <div>
                          <span className="font-bold text-sm block">Esta solicitud no cuenta con productos ni partidas agregadas</span>
                          <span className="text-xs text-amber-800 dark:text-amber-300">
                            Para poder consultar la disponibilidad en Bodega 1, Bodega 2, Bodega 3 o Bodega 4, agregue los productos requeridos en el Paso 3 al registrar o editar la solicitud.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Per Partida Evaluation Breakdown */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-slate-800 dark:text-slate-200">
                          Evaluación por Partida y Existencias en 4 Bodegas
                        </span>
                        <span className="font-mono text-slate-500">
                          Total Solicitado: {totalSolicitadoGlobal} unids
                        </span>
                      </div>

                    {evaluacionesPartidas.map((evalPartida) => {
                      const itemDict = itemsDictamenState.find((i) => i.itemId === evalPartida.itemId);
                      const desglosesBodega = ValidacionService.obtenerDisponibilidadProducto(
                        evalPartida.productoId,
                        evalPartida.productoCodigo,
                        existencias
                      );

                      return (
                        <div
                          key={evalPartida.itemId}
                          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-100 text-[#0B2340] dark:bg-sky-950">
                                  {evalPartida.idCvp} ({evalPartida.productoCodigo})
                                </span>
                                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                                  {evalPartida.productoNombre}
                                </h4>
                              </div>
                            </div>

                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${
                                evalPartida.estadoDisponibilidad === 'Disponible'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : evalPartida.estadoDisponibilidad === 'Parcialmente disponible'
                                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                                  : 'bg-rose-100 text-rose-800 border-rose-300'
                              }`}
                            >
                              Estado Partida: {evalPartida.estadoDisponibilidad}
                            </span>
                          </div>

                          {/* Quantities & Warehouses breakdown */}
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Cant. Solicitada</span>
                              <span className="text-base font-mono font-extrabold text-slate-900 dark:text-white">{evalPartida.cantidadSolicitada}</span>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Cant. Disponible</span>
                              <span className="text-base font-mono font-extrabold text-emerald-600">{evalPartida.cantidadDisponible}</span>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Cant. Faltante</span>
                              <span className="text-base font-mono font-extrabold text-rose-600">{evalPartida.cantidadFaltante}</span>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Acciones Rápida</span>
                              <div className="flex gap-1 mt-1">
                                <button
                                  onClick={() => handleSetQuickDictamenItem(evalPartida.itemId, 'todo')}
                                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                >
                                  100%
                                </button>
                                <button
                                  onClick={() => handleSetQuickDictamenItem(evalPartida.itemId, 'parcial')}
                                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 hover:bg-amber-200"
                                >
                                  50%
                                </button>
                                <button
                                  onClick={() => handleSetQuickDictamenItem(evalPartida.itemId, 'ninguno')}
                                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 hover:bg-rose-200"
                                >
                                  0%
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* 4 Warehouses availability lookup */}
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                            {desglosesBodega.map((b, bIdx) => (
                              <div
                                key={bIdx}
                                className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                              >
                                <span className="text-[10px] uppercase font-bold text-slate-400 block truncate">
                                  {b.bodega}
                                </span>
                                {b.proveedorNombre && (
                                  <span className="text-[10px] font-semibold text-sky-700 block truncate">
                                    {b.proveedorNombre}
                                  </span>
                                )}
                                <span className="text-sm font-mono font-bold text-slate-900 dark:text-white block">
                                  {b.existenciaDisponible} unids
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Per item Dictamen controls */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                            <div>
                              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Cantidad Autorizada *
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={evalPartida.cantidadSolicitada}
                                value={itemDict?.cantidadAutorizada || 0}
                                onChange={(e) =>
                                  handleUpdateItemAutorizado(evalPartida.itemId, parseInt(e.target.value, 10) || 0)
                                }
                                className="w-full px-3 py-1.5 rounded-xl border border-sky-300 bg-white dark:bg-slate-900 font-mono font-bold text-slate-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Bodega Origen Propuesta *
                              </label>
                              <select
                                value={itemDict?.bodegaOrigenPropuesta || 'Bodega 1'}
                                onChange={(e) =>
                                  handleUpdateItemProp(evalPartida.itemId, 'bodegaOrigenPropuesta', e.target.value)
                                }
                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-900 dark:text-white"
                              >
                                {BODEGAS_VALIDACION.map((b) => (
                                  <option key={b} value={b}>
                                    {b}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {itemDict?.bodegaOrigenPropuesta === 'Bodega de Proveedor' ? (
                              <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                  Proveedor Seleccionado *
                                </label>
                                <select
                                  value={itemDict.proveedorSeleccionado}
                                  onChange={(e) =>
                                    handleUpdateItemProp(evalPartida.itemId, 'proveedorSeleccionado', e.target.value)
                                  }
                                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-900 dark:text-white"
                                >
                                  {PROVEEDORES_VALIDACION_DEFAULT.map((p) => (
                                    <option key={p} value={p}>
                                      {p}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            ) : (
                              <div>
                                <label className="block font-bold text-slate-400 mb-1">
                                  Cantidad No Autorizada
                                </label>
                                <input
                                  type="number"
                                  readOnly
                                  disabled
                                  value={itemDict?.cantidadNoAutorizada || 0}
                                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-rose-50 dark:bg-rose-950/30 text-rose-700 font-mono font-bold"
                                />
                              </div>
                            )}

                            {(itemDict?.cantidadNoAutorizada || 0) > 0 && (
                              <div className="sm:col-span-3">
                                <label className="block font-bold text-amber-800 dark:text-amber-300 mb-1">
                                  Justificación para Cantidad Parcial / No Autorizada *
                                </label>
                                <input
                                  type="text"
                                  placeholder="Justifique la razón técnica del ajuste en cantidad..."
                                  value={itemDict?.justificacionDiferencia || ''}
                                  onChange={(e) =>
                                    handleUpdateItemProp(evalPartida.itemId, 'justificacionDiferencia', e.target.value)
                                  }
                                  className="w-full px-3.5 py-1.5 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MATRIZ POR DESTINO */}
          {activeTab === 'destinos' && (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200">
                <strong>Matriz de Asignación por Destino Final:</strong> Ajuste las cantidades autorizadas para cada unidad de salud receptora final. La suma autorizada para los destinos de un producto no debe exceder la cantidad total autorizada del producto.
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-bold uppercase border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-3 py-2.5">Producto</th>
                      <th className="px-3 py-2.5">Unidad de Salud Destino</th>
                      <th className="px-3 py-2.5">CLUES</th>
                      <th className="px-3 py-2.5 text-right">Cant. Solicitada</th>
                      <th className="px-3 py-2.5 text-right">Cant. Autorizada Destino</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium">
                    {distribucionesDictamenState.map((dist) => {
                      const origDist = solicitud.distribuciones.find((d) => d.id === dist.distribucionId);

                      return (
                        <tr key={dist.distribucionId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">
                            {origDist?.productoNombre}
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                            {dist.unidadSaludDestino}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-slate-600 dark:text-slate-400">
                            {dist.cluesIdentificador || 'N/D'}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-700 dark:text-slate-300">
                            {dist.cantidadSolicitada}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <input
                              type="number"
                              min={0}
                              max={dist.cantidadSolicitada}
                              disabled={!puedeEvaluarInv}
                              value={dist.cantidadAutorizada}
                              onChange={(e) =>
                                handleUpdateDistAutorizada(dist.distribucionId || '', parseInt(e.target.value, 10) || 0)
                              }
                              className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-right font-mono font-bold text-slate-900 dark:text-white"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DICTAMEN FINAL Y RESOLUCIÓN */}
          {activeTab === 'resolucion' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 space-y-3">
                <h4 className="font-bold text-sky-900 dark:text-sky-200 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#0B2340]" />
                  Resumen Global de Dictamen
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Solicitado</span>
                    <span className="text-lg font-mono font-bold text-slate-900 dark:text-white">{totalSolicitadoGlobal} unids</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Autorizado</span>
                    <span className="text-lg font-mono font-bold text-emerald-600">{totalAutorizadoGlobal} unids</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total No Autorizado</span>
                    <span className="text-lg font-mono font-bold text-rose-600">{totalNoAutorizadoGlobal} unids</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Estado Resultante</span>
                    <span className="text-sm font-bold text-[#0B2340]">
                      {!puedeEvaluarInv ? 'Pendiente de Dirección' : estadoResultanteAuto}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Bodega de Origen Propuesta (General)
                </label>
                <select
                  value={bodegaGeneral}
                  disabled={!puedeEvaluarInv}
                  onChange={(e) => setBodegaGeneral(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-900 dark:text-white"
                >
                  {BODEGAS_VALIDACION.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Motivo de Devolución para Ajuste o Rechazo (Requerido al Devolver / Rechazar)
                </label>
                <textarea
                  rows={2}
                  placeholder="Detalle el motivo o justificación técnica..."
                  value={motivoDevolucionORechazo}
                  onChange={(e) => setMotivoDevolucionORechazo(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Observaciones Generales de Dictamen y Validación Logística
                </label>
                <textarea
                  rows={2}
                  placeholder="Observaciones adicionales para el equipo de Logística o Solicitante..."
                  value={observacionesGenerales}
                  onChange={(e) => setObservacionesGenerales(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 font-bold text-xs cursor-pointer transition-all"
          >
            Cancelar / Salir
          </button>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            {validacionesDireccion.some((e) => e.resultado === 'No validada') && (
              <button
                onClick={() => handleRegistrarDictamen('bloqueo_direccion')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Lock className="w-4 h-4 text-rose-400" />
                <span>Marcar 'Sin Autorización para Surtir'</span>
              </button>
            )}

            <button
              onClick={() => handleRegistrarDictamen('ajuste')}
              className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Devolver para Ajuste</span>
            </button>

            <button
              onClick={() => handleRegistrarDictamen('rechazar')}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <XCircle className="w-4 h-4" />
              <span>Rechazar Solicitud</span>
            </button>

            <button
              onClick={() => handleRegistrarDictamen('autorizar')}
              disabled={!puedeEvaluarInv}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5 ${
                puedeEvaluarInv
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {estadoResultanteAuto === 'Autorizada'
                  ? 'Autorizar Solicitud (100%)'
                  : 'Autorizar Parcialmente'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Visor de Imagen / Evidencia Fotográfica Ampliada */}
      {imagenAmpliada && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setImagenAmpliada(null)}
        >
          <div
            className="relative max-w-4xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-3xl p-3 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 px-2 border-b border-slate-200 dark:border-slate-800">
              <span className="font-extrabold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                📷 Evidencia Fotográfica Ampliada
              </span>
              <button
                onClick={() => setImagenAmpliada(null)}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 flex items-center justify-center">
              <img
                src={imagenAmpliada}
                alt="Evidencia fotográfica ampliada"
                className="max-w-full max-h-[75vh] object-contain rounded-2xl border border-slate-200 dark:border-slate-800"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

