/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Wrench,
  PowerOff,
  Clock,
  Building2,
  Truck,
  Layers,
  FileText,
  Search,
  Check,
  Info,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import {
  RegistrarReingresoDTO,
  MotivoReingreso,
  CondicionEquipoReingreso,
  DisposicionReingreso,
} from '../../../types/inventario';
import { useInventario } from '../../../context/InventarioContext';
import { useCatalogo } from '../../../context/CatalogoContext';
import { useEnvios } from '../../../context/EnviosContext';
import { useEntregas } from '../../../context/EntregasContext';
import { UBICACIONES_BODEGA_PERMITIDAS } from '../../../data/inventarioInitialData';

interface RegistrarReingresoModalProps {
  isOpen: boolean;
  onClose: () => void;
  usuarioActual?: string;
  onExito?: (mensaje: string) => void;
}

const MOTIVOS_REINGRESO_LISTA: { motivo: MotivoReingreso; icon: any; desc: string }[] = [
  {
    motivo: 'Dejó de operar / Inoperatividad total',
    icon: PowerOff,
    desc: 'El equipo no enciende, no realiza lectura o presenta fallo electrónico/eléctrico crítico.',
  },
  {
    motivo: 'Deterioro / Daño físico grave',
    icon: AlertTriangle,
    desc: 'Fractura en carcasa, sensores rotos, pantalla rota o desgaste estructural severo.',
  },
  {
    motivo: 'Mantenimiento / Falla técnica recurrente',
    icon: Wrench,
    desc: 'Requiere servicio preventivo, calibración periódica o reparación especializada.',
  },
  {
    motivo: 'Fin de vida útil programada',
    icon: Clock,
    desc: 'Ha alcanzado el término de su ciclo de depreciación o vida útil según fabricante.',
  },
  {
    motivo: 'Devolución de unidad de salud',
    icon: Building2,
    desc: 'Retornado por centro médico o jurisdicción por cambio de necesidades o excedente.',
  },
  {
    motivo: 'Garantía con fabricante / proveedor',
    icon: ShieldCheck,
    desc: 'Retorno para gestión de reemplazo o trámite de garantía con proveedor externo.',
  },
  {
    motivo: 'Término de comodato o programa',
    icon: Layers,
    desc: 'Conclusión de la asignación del proyecto o campaña de salud institucional.',
  },
  {
    motivo: 'Otro motivo técnico',
    icon: FileText,
    desc: 'Motivo particular documentado en el diagnóstico técnico detallado.',
  },
];

const CONDICIONES_EQUIPO: {
  condicion: CondicionEquipoReingreso;
  color: string;
  badge: string;
  sugerenciaBaja: boolean;
}[] = [
  {
    condicion: 'Deterioro grave / Irreparable (Inservible)',
    color: 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200',
    badge: 'Baja Directa Recomendada',
    sugerenciaBaja: true,
  },
  {
    condicion: 'Inoperativo / No enciende / Falla crítica',
    color: 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300',
    badge: 'Requiere Baja o Dictamen',
    sugerenciaBaja: true,
  },
  {
    condicion: 'Dañado pero reparable (Requiere mantenimiento mayor)',
    color: 'border-amber-400 bg-amber-50/50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-200',
    badge: 'Apto para Mantenimiento',
    sugerenciaBaja: false,
  },
  {
    condicion: 'Regular / Requiere calibración o mantenimiento preventivo',
    color: 'border-sky-400 bg-sky-50/50 dark:bg-sky-950/20 text-sky-800 dark:text-sky-200',
    badge: 'Calibración / Revisión',
    sugerenciaBaja: false,
  },
  {
    condicion: 'Operativo / Buenas condiciones',
    color: 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-200',
    badge: 'Reincorporable',
    sugerenciaBaja: false,
  },
];

const SECCION_CLS = 'bg-white dark:bg-slate-900/40 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4';

export const RegistrarReingresoModal: React.FC<RegistrarReingresoModalProps> = ({
  isOpen,
  onClose,
  usuarioActual = 'Ing. Enrique Juárez Mora (Administrador SIIL)',
  onExito,
}) => {
  const { registrarReingreso } = useInventario();
  const { productos } = useCatalogo();
  const { envios } = useEnvios();
  const { recepciones } = useEntregas();

  // Mode: 'seleccion' (from previous shipments or catalog)
  const [origenModo, setOrigenModo] = useState<'envios' | 'manual'>('envios');
  const [paso, setPaso] = useState<'formulario' | 'confirmacion'>('formulario');
  const [pasoForm, setPasoForm] = useState<number>(1);

  // Search by Serial Number query
  const [busquedaSerie, setBusquedaSerie] = useState<string>('');

  // Selected item data
  const [envioSeleccionadoId, setEnvioSeleccionadoId] = useState<string>('');
  const [productoId, setProductoId] = useState<string>('');
  const [productoCodigo, setProductoCodigo] = useState<string>('');
  const [productoNombre, setProductoNombre] = useState<string>('');
  const [tipoProducto, setTipoProducto] = useState<string>('Activo');
  const [cantidad, setCantidad] = useState<number>(1);

  // Identification
  const [numeroSerie, setNumeroSerie] = useState<string>('');
  const [idSiil, setIdSiil] = useState<string>('');
  const [lote] = useState<string>('');

  // Return context
  const [origenRetorno, setOrigenRetorno] = useState<string>('');
  const [folioEnvioOriginal, setFolioEnvioOriginal] = useState<string>('');

  // Reasons & Conditions
  const [motivoReingreso, setMotivoReingreso] = useState<MotivoReingreso>(
    'Dejó de operar / Inoperatividad total'
  );
  const [condicionEquipo, setCondicionEquipo] = useState<CondicionEquipoReingreso>(
    'Deterioro grave / Irreparable (Inservible)'
  );
  const [diagnosticoTecnico, setDiagnosticoTecnico] = useState<string>('');

  // Disposition
  const [disposicion, setDisposicion] = useState<DisposicionReingreso>(
    'Baja definitiva por reingreso'
  );
  const [almacenDestino, setAlmacenDestino] = useState<string>('Bodega Central FCS');
  const [ubicacionFisica, setUbicacionFisica] = useState<string>(
    'Área de Bajas y Desecho por Retorno'
  );
  const [responsableReingreso, setResponsableReingreso] = useState<string>(usuarioActual);
  const [fechaReingreso, setFechaReingreso] = useState<string>(
    new Date().toISOString().replace('T', ' ').slice(0, 16)
  );
  const [observaciones] = useState<string>('');
  const [evidenciaImagen] = useState<string>('');

  // Technical inspection checklist
  const [checkCarcasa, setCheckCarcasa] = useState(false);
  const [checkCableado, setCheckCableado] = useState(false);
  const [checkSensores, setCheckSensores] = useState(false);
  const [checkPlacaSerie, setCheckPlacaSerie] = useState(true);

  // Validation error
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  // Available previous dispatches / delivered goods
  const despachosPrevios = useMemo(() => {
    const list: {
      id: string;
      folioSolicitud: string;
      institucionDestino: string;
      productoId: string;
      productoCodigo: string;
      productoNombre: string;
      tipo: string;
      serieSugerida: string;
      fechaDespacho: string;
    }[] = [];

    // Add envíos that have packages or products
    envios.forEach((env) => {
      const paquetes = env.paquetes || [];
      paquetes.forEach((p) => {
        const items = p.items || [];
        if (items.length > 0) {
          items.forEach((it) => {
            list.push({
              id: `${env.id}-${p.id}-${it.productoCodigo}`,
              folioSolicitud: env.folioSolicitud || `ENV-${env.id}`,
              institucionDestino: `${env.institucion} — ${env.entidadFederativa || env.destino}`,
              productoId: it.productoId || it.productoCodigo,
              productoCodigo: it.productoCodigo,
              productoNombre: it.productoNombre,
              tipo: 'Activo',
              serieSugerida: it.numerosSerie?.[0] || p.codigoPaquete || p.id,
              fechaDespacho: env.fechaDespacho || '',
            });
          });
        } else {
          // Parse description content if no explicit items
          list.push({
            id: `${env.id}-${p.id}`,
            folioSolicitud: env.folioSolicitud || `ENV-${env.id}`,
            institucionDestino: `${env.institucion} — ${env.entidadFederativa || env.destino}`,
            productoId: 'SIIL-P0007-0001',
            productoCodigo: 'SIIL-P0007-0001',
            productoNombre: p.descripcionContenido || 'Báscula digital | Módulo',
            tipo: 'Activo',
            serieSugerida: p.codigoPaquete || p.id,
            fechaDespacho: env.fechaDespacho || '',
          });
        }
      });
    });

    // Also include recepciones
    recepciones.forEach((rec) => {
      (rec.itemsRecepcion || []).forEach((it) => {
        if (!list.some((l) => l.folioSolicitud === rec.folioOriginal && l.productoCodigo === it.productoCodigo)) {
          list.push({
            id: `${rec.id}-${it.productoCodigo}`,
            folioSolicitud: rec.folioOriginal,
            institucionDestino: rec.puntoFisicoRecepcion || 'Unidad de Salud Satélite',
            productoId: it.productoId,
            productoCodigo: it.productoCodigo,
            productoNombre: it.productoNombre,
            tipo: it.tipo || 'Activo',
            serieSugerida: rec.acuse?.hashIntegridad || 'PKG-FCS-2026-4509',
            fechaDespacho: rec.fechaHoraEfectiva,
          });
        }
      });
    });

    // Default sample if empty: Báscula digital Satélite, Laptops HP Pro Oaxaca, Baumanómetros Chiapas
    if (list.length === 0) {
      list.push(
        {
          id: 'SAMPLE-1',
          folioSolicitud: 'SOL-CDMX-IMSS-11/11/2026',
          institucionDestino: 'IMSS BIENESTAR — Satélite (Ciudad de México)',
          productoId: 'SIIL-P0007-0001',
          productoCodigo: 'SIIL-P0007-0001',
          productoNombre: 'Báscula digital | Módulo (SECA Mod. 874)',
          tipo: 'Equipo',
          serieSugerida: 'SECA-874-CDMX-01',
          fechaDespacho: '2026-11-11 15:00',
        },
        {
          id: 'SAMPLE-2',
          folioSolicitud: 'SOL-OAX-IMSS-01/11/2026',
          institucionDestino: 'IMSS BIENESTAR — Hosp. Gral. Dr. Aurelio Valdivieso (Oaxaca)',
          productoId: 'PROD-001',
          productoCodigo: 'HP-PRO-14-2026',
          productoNombre: 'Laptop HP ProBook 14" G9 Core i5',
          tipo: 'Activo',
          serieSugerida: 'HP-PRO-2026-001',
          fechaDespacho: '2026-11-08 10:30',
        },
        {
          id: 'SAMPLE-3',
          folioSolicitud: 'SOL-CHP-IMSS-02/11/2026',
          institucionDestino: 'IMSS — Hosp. Regional Tuxtla Gutiérrez (Chiapas)',
          productoId: 'PROD-002',
          productoCodigo: 'BAU-DIG-VC620',
          productoNombre: 'Baumanómetro Digital Grado Clínico Yuwell',
          tipo: 'Equipo',
          serieSugerida: 'VC-YE620B-2026-001',
          fechaDespacho: '2026-11-09 11:15',
        }
      );
    }

    return list;
  }, [envios, recepciones]);

  // Filter dispatched items by search query (S/N, folio, product, destination)
  const despachosFiltradosPorSerie = useMemo(() => {
    if (!busquedaSerie.trim()) return despachosPrevios;
    const q = busquedaSerie.toLowerCase().trim();
    return despachosPrevios.filter(
      (item) =>
        item.serieSugerida.toLowerCase().includes(q) ||
        item.folioSolicitud.toLowerCase().includes(q) ||
        item.productoNombre.toLowerCase().includes(q) ||
        item.productoCodigo.toLowerCase().includes(q) ||
        item.institucionDestino.toLowerCase().includes(q)
    );
  }, [busquedaSerie, despachosPrevios]);

  const envioSeleccionadoItem = useMemo(() => {
    return despachosPrevios.find((item) => item.id === envioSeleccionadoId);
  }, [envioSeleccionadoId, despachosPrevios]);

  // When opening, reset and set defaults
  useEffect(() => {
    if (isOpen) {
      setErrorValidacion(null);
      setPaso('formulario');
      setOrigenModo('envios');
      setBusquedaSerie('');
      setFechaReingreso(new Date().toISOString().replace('T', ' ').slice(0, 16));
      setResponsableReingreso(usuarioActual);
      setAlmacenDestino('Bodega Central FCS');
      setUbicacionFisica('Área de Bajas y Desecho por Retorno');
      setDisposicion('Baja definitiva por reingreso');

      if (despachosPrevios.length > 0) {
        seleccionarEnvioPrevio(despachosPrevios[0]);
      } else {
        const prodDef = productos[0];
        if (prodDef) {
          setProductoId(prodDef.id);
          setProductoCodigo(prodDef.codigoOriginal);
          setProductoNombre(prodDef.nombreEstandarizado);
          setTipoProducto(prodDef.tipoProducto || 'Activo');
        }
      }
    }
  }, [isOpen]);

  const seleccionarEnvioPrevio = (item: (typeof despachosPrevios)[0]) => {
    setEnvioSeleccionadoId(item.id);
    setProductoId(item.productoId);
    setProductoCodigo(item.productoCodigo);
    setProductoNombre(item.productoNombre);
    setTipoProducto(item.tipo || 'Activo');
    setNumeroSerie(item.serieSugerida || '');
    setOrigenRetorno(item.institucionDestino);
    setFolioEnvioOriginal(item.folioSolicitud);
    setCantidad(1);
    setDiagnosticoTecnico(
      `Equipo retornado desde ${item.institucionDestino}. Al ser revisado en almacén se constata que dejó de operar y presenta deterioro en componentes críticos, dictaminándose baja definitiva.`
    );
  };

  // Auto-adjust disposition if reason indicates permanent discharge
  useEffect(() => {
    if (
      motivoReingreso === 'Dejó de operar / Inoperatividad total' ||
      motivoReingreso === 'Deterioro / Daño físico grave' ||
      motivoReingreso === 'Fin de vida útil programada' ||
      condicionEquipo === 'Deterioro grave / Irreparable (Inservible)' ||
      condicionEquipo === 'Inoperativo / No enciende / Falla crítica'
    ) {
      setDisposicion('Baja definitiva por reingreso');
      setUbicacionFisica('Área de Desecho y Bajas por Retorno');
    } else if (
      motivoReingreso === 'Mantenimiento / Falla técnica recurrente' ||
      condicionEquipo === 'Dañado pero reparable (Requiere mantenimiento mayor)'
    ) {
      setDisposicion('Bodega de mantenimiento / Cuarentena técnica');
      setUbicacionFisica('Área de Taller y Mantenimiento Biomédico');
    }
  }, [motivoReingreso, condicionEquipo]);

  if (!isOpen) return null;

  const handleValidarYContinuar = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorValidacion(null);

    if (!productoId || !productoNombre) {
      setErrorValidacion('Debe seleccionar el producto o equipo que reingresa.');
      return;
    }
    if (!origenRetorno || !origenRetorno.trim()) {
      setErrorValidacion('Debe indicar la unidad de salud o procedencia de retorno.');
      return;
    }
    if (!diagnosticoTecnico || diagnosticoTecnico.trim().length < 8) {
      setErrorValidacion('El diagnóstico técnico del retorno es obligatorio (mínimo 8 caracteres).');
      return;
    }

    setPaso('confirmacion');
  };

  const handleConfirmarReingreso = () => {
    setErrorValidacion(null);

    const dto: RegistrarReingresoDTO = {
      productoId,
      productoNombre,
      productoCodigo,
      tipoProducto,
      cantidad,
      numeroSerie: numeroSerie.trim() || undefined,
      idSiil: idSiil.trim() || undefined,
      lote: lote.trim() || undefined,
      origenRetorno: origenRetorno.trim(),
      folioEnvioOriginal: folioEnvioOriginal.trim() || undefined,
      motivoReingreso,
      condicionEquipo,
      diagnosticoTecnico: diagnosticoTecnico.trim(),
      disposicion,
      almacenDestino,
      ubicacionFisica: ubicacionFisica.trim() || undefined,
      responsableReingreso,
      fechaReingreso,
      observaciones: observaciones.trim() || undefined,
      evidenciaImagen: evidenciaImagen || undefined,
    };

    const res = registrarReingreso(dto);

    if (!res.success) {
      setErrorValidacion(res.error || 'Ocurrió un error al registrar el reingreso.');
      setPaso('formulario');
      return;
    }

    const mensajeExito =
      disposicion === 'Baja definitiva por reingreso'
        ? `Reingreso registrado exitosamente. Se autorizó la baja definitiva del equipo (${productoNombre}) por ${motivoReingreso} con folio ${res.solicitudBaja?.folio || 'BAJA-REING'}.`
        : `Reingreso registrado exitosamente en ${almacenDestino} (${disposicion}).`;

    if (onExito) {
      onExito(mensajeExito);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-[1200px] h-[90vh] my-auto overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3.5 shrink-0">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#0B2340] text-white dark:bg-[#0B2340]">
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="siil-display text-xl font-extrabold text-slate-900 dark:text-white">Registrar reingreso</h2>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">Producto o equipo enviado previamente · trazabilidad inversa y bajas</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
        <nav aria-label="Pasos del reingreso" className="flex md:w-60 shrink-0 gap-1 overflow-x-auto md:overflow-y-auto md:flex-col border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#0D2A47]">
          {([
            ['Equipo a reingresar', 'Serie, folio y procedencia'],
            ['Motivo y condición', 'Validación del retorno'],
            ['Disposición', 'Bodega destino o baja técnica'],
            ['Confirmación', '¿Reingreso correcto?'],
          ] as const).map(([titulo, sub], i) => {
            const n = i + 1;
            const activo = n === 4 ? paso === 'confirmacion' : paso === 'formulario' && pasoForm === n;
            return (
              <button
                key={titulo}
                type="button"
                aria-current={activo ? 'step' : undefined}
                onClick={() => {
                  if (n === 4) {
                    (document.getElementById('form-reingreso') as HTMLFormElement | null)?.requestSubmit();
                    return;
                  }
                  setPaso('formulario');
                  setPasoForm(n);
                }}
                className={`flex min-w-44 md:min-w-0 items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors cursor-pointer ${activo ? 'bg-white shadow-xs dark:bg-[#143A5E]' : 'hover:bg-white/70 dark:hover:bg-white/5'}`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${activo ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]' : 'bg-slate-200 text-slate-800 dark:bg-white/10 dark:text-slate-200'}`}>{n}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[13px] font-bold ${activo ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-slate-900 dark:text-white'}`}>{titulo}</span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{sub}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Modal Body */}
        <div className="flex-1 min-w-0 overflow-y-auto p-5 sm:p-6 space-y-6">
          {errorValidacion && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{errorValidacion}</span>
            </div>
          )}

          {paso === 'formulario' ? (
            <form id="form-reingreso" onSubmit={handleValidarYContinuar} className="space-y-6">
              {/* SECCIÓN 1: IDENTIFICACIÓN Y PROCEDENCIA */}
              <div className={pasoForm === 1 ? SECCION_CLS : 'hidden'}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700/60 pb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                    <Truck className="w-4 h-4 text-amber-600" />
                    <span>1. Equipo o Producto a Reingresar (Enviado previamente)</span>
                  </div>

                  {/* Mode switcher */}
                  <div className="flex items-center bg-white dark:bg-slate-800 rounded-xl p-0.5 border border-slate-200 dark:border-slate-700 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setOrigenModo('envios')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        origenModo === 'envios'
                          ? 'bg-[#0B2340] text-white shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Envíos Realizados
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrigenModo('manual')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        origenModo === 'manual'
                          ? 'bg-[#0B2340] text-white shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Búsqueda en Catálogo
                    </button>
                  </div>
                </div>

                {origenModo === 'envios' ? (
                  <div className="space-y-3">
                    {/* Búsqueda por Serie y Selección Desplegable Compacta */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Buscar o Escanear por Número de Serie (S/N)
                        </label>
                        <div className="relative">
                          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                          <input
                            type="text"
                            value={busquedaSerie}
                            onChange={(e) => {
                              const val = e.target.value;
                              setBusquedaSerie(val);
                              // Auto-select if exact serial match
                              const matchExact = despachosPrevios.find(
                                (d) => d.serieSugerida.toLowerCase() === val.trim().toLowerCase()
                              );
                              if (matchExact) {
                                seleccionarEnvioPrevio(matchExact);
                              }
                            }}
                            placeholder="Escribe o escanea el S/N (ej. SECA-874-CDMX-01)..."
                            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Seleccionar por Número de Serie ({despachosFiltradosPorSerie.length} encontrados)
                        </label>
                        <select
                          value={envioSeleccionadoId}
                          onChange={(e) => {
                            const item = despachosPrevios.find((d) => d.id === e.target.value);
                            if (item) seleccionarEnvioPrevio(item);
                          }}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none font-mono"
                        >
                          <option value="">-- Selecciona el S/N del equipo despachado --</option>
                          {despachosFiltradosPorSerie.map((item) => (
                            <option key={item.id} value={item.id}>
                              S/N: {item.serieSugerida} — {item.productoNombre} ({item.folioSolicitud})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Ficha Resumida del Equipo Seleccionado por Serie */}
                    {envioSeleccionadoItem ? (
                      <div className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="font-extrabold text-[#0B2340] dark:text-white">
                              Serie Localizada: <span className="font-mono text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-800">{envioSeleccionadoItem.serieSugerida}</span>
                            </span>
                          </div>
                          <div className="text-slate-700 dark:text-slate-300 font-bold">
                            {envioSeleccionadoItem.productoNombre} <span className="text-slate-400 font-normal">[{envioSeleccionadoItem.productoCodigo}]</span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span>Folio: <strong className="font-mono text-slate-700 dark:text-slate-300">{envioSeleccionadoItem.folioSolicitud}</strong></span>
                            <span>Procedencia: <strong>{envioSeleccionadoItem.institucionDestino}</strong></span>
                            <span>Despachado: <strong>{envioSeleccionadoItem.fechaDespacho}</strong></span>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                            Registrado en Envíos
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
                        <Info className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Ingresa o escanea un Número de Serie (S/N) para autocompletar inmediatamente los datos del equipo y procedencia.</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Producto de Catálogo Maestro
                      </label>
                      <select
                        value={productoId}
                        onChange={(e) => {
                          const p = productos.find((prod) => prod.id === e.target.value);
                          if (p) {
                            setProductoId(p.id);
                            setProductoCodigo(p.codigoOriginal);
                            setProductoNombre(p.nombreEstandarizado);
                            setTipoProducto(p.tipoProducto || 'Activo');
                          }
                        }}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                      >
                        {productos.map((prod) => (
                          <option key={prod.id} value={prod.id}>
                            [{prod.codigoOriginal}] {prod.nombreEstandarizado}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Tipo de Producto
                      </label>
                      <select
                        value={tipoProducto}
                        onChange={(e) => setTipoProducto(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                      >
                        <option value="Activo">Activo (Equipo con serie / inventario individual)</option>
                        <option value="Insumo">Insumo / Consumible</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Identificadores específicos */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-200/50 dark:border-slate-700/50">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Número de Serie (S/N)
                    </label>
                    <input
                      type="text"
                      value={numeroSerie}
                      onChange={(e) => setNumeroSerie(e.target.value)}
                      placeholder="Ej. SECA-874-CDMX-01 / S/N-0012"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      ID Activo SIIL / Código
                    </label>
                    <input
                      type="text"
                      value={idSiil}
                      onChange={(e) => setIdSiil(e.target.value)}
                      placeholder="Ej. SIIL-ACT-0003 / PKG-FCS"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Cantidad a Reingresar
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={cantidad}
                      onChange={(e) => setCantidad(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Unidad de Salud / Procedencia del Retorno <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={origenRetorno}
                      onChange={(e) => setOrigenRetorno(e.target.value)}
                      placeholder="Ej. IMSS BIENESTAR Satélite / Hospital Valdivieso"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Folio de Envío Original (Opcional)
                    </label>
                    <input
                      type="text"
                      value={folioEnvioOriginal}
                      onChange={(e) => setFolioEnvioOriginal(e.target.value)}
                      placeholder="Ej. SOL-CDMX-IMSS-11/11/2026 / ENV-2026-004"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 2: VALIDACIÓN DE POR QUÉ REGRESA Y CONDICIÓN */}
              <div className={pasoForm === 2 ? SECCION_CLS : 'hidden'}>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider border-b border-slate-200/60 dark:border-slate-700/60 pb-3">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  <span>2. Validación del Motivo de Retorno y Condición del Equipo</span>
                </div>

                {/* Motivo de Reingreso */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    ¿Por qué regresa el equipo? (Motivo de reingreso):
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {MOTIVOS_REINGRESO_LISTA.map((item) => {
                      const isSelected = motivoReingreso === item.motivo;
                      const IconComp = item.icon;
                      return (
                        <div
                          key={item.motivo}
                          onClick={() => setMotivoReingreso(item.motivo)}
                          className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-start gap-2.5 ${
                            isSelected
                              ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 ring-2 ring-rose-500/30'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                          }`}
                        >
                          <div
                            className={`p-2 rounded-lg shrink-0 ${
                              isSelected
                                ? 'bg-rose-500 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`}
                          >
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 dark:text-slate-100">
                              {item.motivo}
                            </div>
                            <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                              {item.desc}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Condición Física del Equipo */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Condición física y técnica evaluada en recepción:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {CONDICIONES_EQUIPO.map((c) => {
                      const isSelected = condicionEquipo === c.condicion;
                      return (
                        <div
                          key={c.condicion}
                          onClick={() => setCondicionEquipo(c.condicion)}
                          className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                            isSelected
                              ? `${c.color} ring-2 ring-current font-bold`
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-white/60 dark:bg-black/30">
                              {c.badge}
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <div className="leading-snug">{c.condicion}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Checklist de Inspección Física */}
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <span className="text-[11px] font-bold uppercase text-slate-500 tracking-wider block">
                    Puntos de Verificación Física y de Seguridad:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkCarcasa}
                        onChange={(e) => setCheckCarcasa(e.target.checked)}
                        className="rounded text-[#0B2340] focus:ring-[#0B2340]"
                      />
                      <span>Carcasa, pantalla o estructura presenta daño evidente</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkCableado}
                        onChange={(e) => setCheckCableado(e.target.checked)}
                        className="rounded text-[#0B2340] focus:ring-[#0B2340]"
                      />
                      <span>Cableado / alimentación / conectores dañados</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkSensores}
                        onChange={(e) => setCheckSensores(e.target.checked)}
                        className="rounded text-[#0B2340] focus:ring-[#0B2340]"
                      />
                      <span>Sensores o mecanismos descalibrados / sin respuesta</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkPlacaSerie}
                        onChange={(e) => setCheckPlacaSerie(e.target.checked)}
                        className="rounded text-[#0B2340] focus:ring-[#0B2340]"
                      />
                      <span>Placa institucional / número de serie legible</span>
                    </label>
                  </div>
                </div>

                {/* Diagnóstico técnico */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Diagnóstico Técnico Detallado y Hallazgos <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={diagnosticoTecnico}
                    onChange={(e) => setDiagnosticoTecnico(e.target.value)}
                    placeholder="Describe detalladamente por qué regresa, qué falla presenta, si dejó de encender, deterioro en piezas, o dictamen técnico de inspección..."
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                    required
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Este dictamen quedará asentado en la bitácora inmutable de movimientos y en el expediente de baja.
                  </p>
                </div>
              </div>

              {/* SECCIÓN 3: DISPOSICIÓN FINAL Y DESTINO (DAR DE BAJA O ALMACÉN) */}
              <div className={pasoForm === 3 ? SECCION_CLS : 'hidden'}>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider border-b border-slate-200/60 dark:border-slate-700/60 pb-3">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>3. Disposición Final del Reingreso (Baja Definitiva o Almacén)</span>
                </div>

                {/* Opciones de disposición */}
                <div className="space-y-2">
                  {/* Opción 1: Baja definitiva directa */}
                  <div
                    onClick={() => setDisposicion('Baja definitiva por reingreso')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      disposicion === 'Baja definitiva por reingreso'
                        ? 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 ring-2 ring-rose-500/30'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-[#0B2340] dark:text-white flex items-center gap-2">
                            <span>Dar de Baja Definitiva por Reingreso</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-200 text-rose-800 dark:bg-rose-900 dark:text-rose-200">
                              Recomendado si dejó de operar / deterioro
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Desincorpora oficialmente el producto. Emite folio de baja autorizada y
                            lo registra en la bitácora histórica sin incrementar el stock disponible para despacho.
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 mt-1">
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            disposicion === 'Baja definitiva por reingreso'
                              ? 'border-rose-600 bg-rose-600'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {disposicion === 'Baja definitiva por reingreso' && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Opción 2: Mantenimiento / Cuarentena */}
                  <div
                    onClick={() => setDisposicion('Bodega de mantenimiento / Cuarentena técnica')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      disposicion === 'Bodega de mantenimiento / Cuarentena técnica'
                        ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/40 ring-2 ring-amber-500/30'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                          <Wrench className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-[#0B2340] dark:text-white">
                            Resguardar en Bodega de Mantenimiento / Cuarentena Técnica
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Permanece en resguardo en bodega técnica para reparación, peritaje o cambio de partes antes de resolución.
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 mt-1">
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            disposicion === 'Bodega de mantenimiento / Cuarentena técnica'
                              ? 'border-amber-600 bg-amber-600'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {disposicion === 'Bodega de mantenimiento / Cuarentena técnica' && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Opción 3: Reintegrar a disponible */}
                  <div
                    onClick={() => setDisposicion('Reintegrar a inventario disponible')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      disposicion === 'Reintegrar a inventario disponible'
                        ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 ring-2 ring-emerald-500/30'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-[#0B2340] dark:text-white">
                            Reintegrar a Inventario Disponible (Operativo)
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Suma nuevamente a las existencias físicas disponibles en la bodega seleccionada para atender pedidos.
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 mt-1">
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            disposicion === 'Reintegrar a inventario disponible'
                              ? 'border-emerald-600 bg-emerald-600'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {disposicion === 'Reintegrar a inventario disponible' && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Destino y Responsable */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/50 dark:border-slate-700/50">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Bodega de Resguardo
                    </label>
                    <select
                      value={almacenDestino}
                      onChange={(e) => setAlmacenDestino(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                    >
                      {UBICACIONES_BODEGA_PERMITIDAS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Ubicación Interna en Bodega
                    </label>
                    <input
                      type="text"
                      value={ubicacionFisica}
                      onChange={(e) => setUbicacionFisica(e.target.value)}
                      placeholder="Ej. Área de Bajas / Taller de Reparaciones / Estante A-01"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Técnico / Responsable que Dictamina Reingreso
                    </label>
                    <input
                      type="text"
                      value={responsableReingreso}
                      onChange={(e) => setResponsableReingreso(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Fecha y Hora del Registro
                    </label>
                    <input
                      type="text"
                      value={fechaReingreso}
                      onChange={(e) => setFechaReingreso(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Botón Siguiente / Validar */}
              <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-5 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <span className="flex-1" />
                <button
                  type="button"
                  onClick={() => setPasoForm((n) => Math.max(1, n - 1))}
                  disabled={pasoForm === 1}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Paso anterior
                </button>
                {pasoForm < 3 && (
                  <button
                    type="button"
                    onClick={() => setPasoForm((n) => Math.min(3, n + 1))}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Paso siguiente <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] transition-colors cursor-pointer"
                >
                  <span>Validar Dictamen y Continuar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            /* PASO DE CONFIRMACIÓN FINAL */
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200 font-bold text-sm">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <span>Confirmación del Dictamen de Reingreso</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Verifica que los datos de identificación, condición y dictamen de baja sean correctos.
                  Una vez confirmado, el movimiento quedará asentado en el Kardex institucional de inventario.
                </p>
              </div>

              {/* Resumen Ficha */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase">
                      Producto / Equipo
                    </span>
                    <span className="font-extrabold text-sm text-[#0B2340] dark:text-white">
                      {productoNombre}
                    </span>
                    <span className="block text-[11px] font-mono text-slate-500">
                      Código: {productoCodigo}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase">
                      Identificación Física
                    </span>
                    <span className="font-mono font-bold text-[#0B2340] block">
                      Serie (S/N): {numeroSerie || 'No especificada'}
                    </span>
                    {idSiil && (
                      <span className="font-mono text-[11px] text-slate-500">
                        ID SIIL: {idSiil}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                  <div>
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase">
                      Procedencia Retorno
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {origenRetorno}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase">
                      Motivo de Retorno
                    </span>
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      {motivoReingreso}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase">
                      Condición Evaluada
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {condicionEquipo}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="block text-[10.5px] font-bold text-slate-400 uppercase">
                    Diagnóstico Técnico
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 italic mt-0.5 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    "{diagnosticoTecnico}"
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                  <div>
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase">
                      Disposición Dictaminada
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold text-xs mt-1 ${
                        disposicion === 'Baja definitiva por reingreso'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : disposicion === 'Bodega de mantenimiento / Cuarentena técnica'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {disposicion === 'Baja definitiva por reingreso' && <Trash2 className="w-3.5 h-3.5" />}
                      {disposicion === 'Bodega de mantenimiento / Cuarentena técnica' && <Wrench className="w-3.5 h-3.5" />}
                      {disposicion === 'Reintegrar a inventario disponible' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{disposicion}</span>
                    </span>
                  </div>

                  <div>
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase">
                      Bodega de Resguardo
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                      {almacenDestino} ({ubicacionFisica})
                    </span>
                  </div>
                </div>
              </div>

              {/* Botones confirmación */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPaso('formulario')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  ← Modificar Datos
                </button>

                <button
                  type="button"
                  onClick={handleConfirmarReingreso}
                  className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {disposicion === 'Baja definitiva por reingreso'
                      ? 'Confirmar Reingreso y Dar de Baja'
                      : 'Confirmar Reingreso al Inventario'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
        <aside className="hidden xl:flex w-72 shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-slate-200 p-5 dark:border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Resumen del reingreso</div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="bg-[#0B2340] p-3.5 text-white dark:bg-[#0D2A47]">
              <div className="font-mono text-xs opacity-80">{numeroSerie || productoCodigo || 'Sin serie'}</div>
              <div className="siil-display mt-1 text-base font-extrabold leading-tight">{productoNombre || 'Selecciona un equipo'}</div>
            </div>
            <dl className="flex flex-col gap-2.5 bg-white px-3.5 py-3 dark:bg-[#10304F]">
              {([
                ['Cantidad', `${cantidad} pieza(s)`],
                ['Procedencia', origenRetorno || '—'],
                ['Motivo', motivoReingreso || '—'],
                ['Condición', condicionEquipo || '—'],
                ['Disposición', disposicion === 'Baja definitiva por reingreso' ? disposicion : `${disposicion} · ${almacenDestino}`],
              ] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="break-words text-[13px] font-semibold text-slate-900 dark:text-white">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl bg-[#FFF4E0] px-3.5 py-3 text-xs text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]">
            Si el dictamen es baja definitiva, el equipo pasa a la bandeja de bajas.
          </div>
        </aside>
        </div>
      </div>
    </div>
  );
};
