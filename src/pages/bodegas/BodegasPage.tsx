/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigation } from '../../context/NavigationContext';
import { useAuth } from '../../context/AuthContext';
import { useInventario } from '../../context/InventarioContext';
import { useSolicitudes } from '../../context/SolicitudesContext';
import { normalizarNombreBodega } from '../../data/inventarioInitialData';
import { ENTIDADES_FEDERATIVAS } from '../../data/solicitudesInitialData';
import { MUNICIPIOS_POR_ENTIDAD, OTRO_MUNICIPIO } from '../../data/municipiosPorEntidad';
import {
  ArrowLeft,
  Boxes,
  ShieldCheck,
  Warehouse,
  Edit,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Building2,
  MapPin,
  UserRound,
  Settings2,
  FileText,
  History,
  Lock,
  Upload,
  Trash2,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { CatalogHero, KpiTile, TARJETA, BTN_SECUNDARIO } from '../../components/catalogo/CatalogUI';

/* ------------------------------------------------------------------ */
/* Modelo                                                              */
/* ------------------------------------------------------------------ */

export type ClaveBodega = 'Bodega 1' | 'Bodega 2' | 'Bodega 3' | 'Bodega 4';
export type EstatusBodega = 'Operativa' | 'Mantenimiento' | 'Inactiva';

export interface EvidenciaBodega {
  id: string;
  nombre: string;
  tipo: string;
  tamano: number;
  categoria: 'Fotografía' | 'Contrato / Comodato' | 'Plano / Croquis' | 'Licencia / Permiso' | 'Otro';
  fecha: string;
  usuario: string;
}

export interface BodegaSIIL {
  /** Identificador único, no editable. */
  id: 'BOD-01' | 'BOD-02' | 'BOD-03' | 'BOD-04';
  /** Clave con la que el inventario y demás módulos referencian la bodega. No editable. */
  clave: ClaveBodega;
  /** Denominación institucional, no editable. */
  denominacion: string;
  // 1. Datos generales
  nombre: string;
  descripcion: string;
  estatus: EstatusBodega;
  fechaInicioOperacion: string;
  // 2. Domicilio y ubicación
  entidadFederativa: string;
  municipio: string;
  codigoPostal: string;
  calle: string;
  numeroExterior: string;
  numeroInterior: string;
  colonia: string;
  referencias: string;
  latitud: string;
  longitud: string;
  // 3. Responsable y contacto
  responsable: string;
  cargoResponsable: string;
  correo: string;
  telefono: string;
  extension: string;
  contactoAlterno: string;
  telefonoAlterno: string;
  // 4. Características y operación
  superficieM2: number;
  capacidadPosiciones: number;
  andenes: number;
  tiposAlmacenamiento: string[];
  diasOperacion: string[];
  horarioApertura: string;
  horarioCierre: string;
  observacionesOperacion: string;
  // 5. Evidencias
  evidencias: EvidenciaBodega[];
  // Auditoría
  actualizadoEn: string | null;
  actualizadoPor: string | null;
}

export interface CambioBitacora {
  campo: string;
  antes: string;
  despues: string;
}

export interface RegistroBitacoraBodega {
  id: string;
  bodegaId: BodegaSIIL['id'];
  clave: ClaveBodega;
  fecha: string;
  usuario: string;
  cambios: CambioBitacora[];
}

const STORAGE_KEY_BOD = 'siil_bodegas_catalog_v2';
const STORAGE_KEY_BITACORA = 'siil_bodegas_bitacora_v1';

const TIPOS_ALMACENAMIENTO = ['Seco / ambiente', 'Refrigerado (2–8 °C)', 'Congelación', 'Temperatura controlada', 'Material peligroso', 'Activos y equipo'];
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const CATEGORIAS_EVIDENCIA: EvidenciaBodega['categoria'][] = ['Fotografía', 'Contrato / Comodato', 'Plano / Croquis', 'Licencia / Permiso', 'Otro'];

const base = (id: BodegaSIIL['id'], clave: ClaveBodega, denominacion: string): BodegaSIIL => ({
  id,
  clave,
  denominacion,
  nombre: `${clave} – ${denominacion}`,
  descripcion: '',
  estatus: 'Operativa',
  fechaInicioOperacion: '',
  entidadFederativa: '',
  municipio: '',
  codigoPostal: '',
  calle: '',
  numeroExterior: '',
  numeroInterior: '',
  colonia: '',
  referencias: '',
  latitud: '',
  longitud: '',
  responsable: '',
  cargoResponsable: '',
  correo: '',
  telefono: '',
  extension: '',
  contactoAlterno: '',
  telefonoAlterno: '',
  superficieM2: 0,
  capacidadPosiciones: 0,
  andenes: 0,
  tiposAlmacenamiento: [],
  diasOperacion: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
  horarioApertura: '09:00',
  horarioCierre: '18:00',
  observacionesOperacion: '',
  evidencias: [],
  actualizadoEn: null,
  actualizadoPor: null,
});

/** Las cuatro bodegas institucionales. No se pueden agregar ni eliminar. */
const BODEGAS_PREDEFINIDAS: BodegaSIIL[] = [
  base('BOD-01', 'Bodega 1', 'Logística Principal'),
  base('BOD-02', 'Bodega 2', 'Logística Local'),
  base('BOD-03', 'Bodega 3', 'Fundación Carlos Slim'),
  base('BOD-04', 'Bodega 4', 'Proveedor'),
];

/** Garantiza siempre exactamente las cuatro bodegas, conservando lo guardado. */
const cargarBodegas = (): BodegaSIIL[] => {
  let guardadas: Partial<BodegaSIIL>[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BOD);
    if (raw) guardadas = JSON.parse(raw);
  } catch {
    // ignore
  }
  return BODEGAS_PREDEFINIDAS.map((def) => {
    const g = guardadas.find((x) => x && x.id === def.id) || {};
    // id, clave y denominación siempre provienen de la definición institucional
    return { ...def, ...g, id: def.id, clave: def.clave, denominacion: def.denominacion };
  });
};

const cargarBitacora = (): RegistroBitacoraBodega[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BITACORA);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
};

/* ------------------------------------------------------------------ */
/* Validación y bitácora                                               */
/* ------------------------------------------------------------------ */

type CampoForm = keyof BodegaSIIL;

const ETIQUETAS: Partial<Record<CampoForm, string>> = {
  nombre: 'Nombre de la bodega',
  descripcion: 'Descripción',
  estatus: 'Estatus',
  fechaInicioOperacion: 'Inicio de operación',
  entidadFederativa: 'Entidad federativa',
  municipio: 'Municipio / alcaldía',
  codigoPostal: 'Código postal',
  calle: 'Calle',
  numeroExterior: 'Número exterior',
  numeroInterior: 'Número interior',
  colonia: 'Colonia',
  referencias: 'Referencias',
  latitud: 'Latitud',
  longitud: 'Longitud',
  responsable: 'Responsable',
  cargoResponsable: 'Cargo del responsable',
  correo: 'Correo electrónico',
  telefono: 'Teléfono',
  extension: 'Extensión',
  contactoAlterno: 'Contacto alterno',
  telefonoAlterno: 'Teléfono alterno',
  superficieM2: 'Superficie (m²)',
  capacidadPosiciones: 'Capacidad (posiciones)',
  andenes: 'Andenes',
  tiposAlmacenamiento: 'Tipos de almacenamiento',
  diasOperacion: 'Días de operación',
  horarioApertura: 'Horario de apertura',
  horarioCierre: 'Horario de cierre',
  observacionesOperacion: 'Observaciones de operación',
  evidencias: 'Evidencias',
};

const aTexto = (v: unknown): string => {
  if (Array.isArray(v)) {
    if (v.length && typeof v[0] === 'object') return `${v.length} archivo(s)`;
    return v.join(', ');
  }
  if (v === null || v === undefined) return '';
  return String(v);
};

const calcularCambios = (antes: BodegaSIIL, despues: BodegaSIIL): CambioBitacora[] =>
  (Object.keys(ETIQUETAS) as CampoForm[])
    .map((k) => {
      const a = k === 'evidencias' ? antes.evidencias.map((e) => e.id).join('|') : aTexto(antes[k]);
      const d = k === 'evidencias' ? despues.evidencias.map((e) => e.id).join('|') : aTexto(despues[k]);
      if (a === d) return null;
      return { campo: ETIQUETAS[k] as string, antes: aTexto(antes[k]) || '—', despues: aTexto(despues[k]) || '—' };
    })
    .filter((c): c is CambioBitacora => c !== null);

type Errores = Partial<Record<CampoForm, string>>;

const validar = (b: BodegaSIIL): Errores => {
  const e: Errores = {};
  const req = (k: CampoForm) => {
    if (!aTexto(b[k]).trim()) e[k] = 'Campo obligatorio';
  };
  (['nombre', 'entidadFederativa', 'municipio', 'codigoPostal', 'calle', 'numeroExterior', 'colonia', 'responsable', 'cargoResponsable', 'correo', 'telefono', 'horarioApertura', 'horarioCierre'] as CampoForm[]).forEach(req);
  if (b.municipio === OTRO_MUNICIPIO) e.municipio = 'Captura el nombre del municipio';
  if (b.codigoPostal && !/^\d{5}$/.test(b.codigoPostal)) e.codigoPostal = 'Debe tener 5 dígitos';
  if (b.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.correo)) e.correo = 'Correo no válido';
  if (b.telefono && b.telefono.replace(/\D/g, '').length !== 10) e.telefono = 'Debe tener 10 dígitos';
  if (b.telefonoAlterno && b.telefonoAlterno.replace(/\D/g, '').length !== 10) e.telefonoAlterno = 'Debe tener 10 dígitos';
  if (!(b.superficieM2 > 0)) e.superficieM2 = 'Debe ser mayor a 0';
  if (b.latitud && (isNaN(Number(b.latitud)) || Math.abs(Number(b.latitud)) > 90)) e.latitud = 'Latitud no válida';
  if (b.longitud && (isNaN(Number(b.longitud)) || Math.abs(Number(b.longitud)) > 180)) e.longitud = 'Longitud no válida';
  if (b.tiposAlmacenamiento.length === 0) e.tiposAlmacenamiento = 'Selecciona al menos uno';
  if (b.diasOperacion.length === 0) e.diasOperacion = 'Selecciona al menos un día';
  if (b.horarioApertura && b.horarioCierre && b.horarioApertura >= b.horarioCierre) e.horarioCierre = 'Debe ser posterior a la apertura';
  return e;
};

/* ------------------------------------------------------------------ */
/* Secciones del formulario                                            */
/* ------------------------------------------------------------------ */

type SeccionId = 'generales' | 'domicilio' | 'responsable' | 'operacion' | 'evidencias';

const SECCIONES: { id: SeccionId; label: string; icon: React.ElementType; campos: CampoForm[] }[] = [
  { id: 'generales', label: 'Datos generales', icon: Building2, campos: ['nombre', 'descripcion', 'estatus', 'fechaInicioOperacion'] },
  { id: 'domicilio', label: 'Domicilio y ubicación', icon: MapPin, campos: ['entidadFederativa', 'municipio', 'codigoPostal', 'calle', 'numeroExterior', 'numeroInterior', 'colonia', 'referencias', 'latitud', 'longitud'] },
  { id: 'responsable', label: 'Responsable y contacto', icon: UserRound, campos: ['responsable', 'cargoResponsable', 'correo', 'telefono', 'extension', 'contactoAlterno', 'telefonoAlterno'] },
  { id: 'operacion', label: 'Características y operación', icon: Settings2, campos: ['superficieM2', 'capacidadPosiciones', 'andenes', 'tiposAlmacenamiento', 'diasOperacion', 'horarioApertura', 'horarioCierre', 'observacionesOperacion'] },
  { id: 'evidencias', label: 'Evidencias y documentación', icon: FileText, campos: ['evidencias'] },
];

const lleno = (b: BodegaSIIL, k: CampoForm) => {
  const v = b[k];
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'number') return v > 0;
  return !!aTexto(v).trim();
};

const fmtFecha = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : 'Sin actualizaciones';

const fmtTamano = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

const BADGE_ESTATUS: Record<EstatusBodega, { cls: string; punto: string }> = {
  Operativa: { cls: 'bg-[#E3F4F1] text-[#00695F] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]', punto: 'bg-[#14365C]' },
  Mantenimiento: { cls: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300', punto: 'bg-amber-500' },
  Inactiva: { cls: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300', punto: 'bg-rose-500' },
};

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

export const BodegasPage: React.FC = () => {
  const { navigate } = useNavigation();
  const { user } = useAuth();
  const { existencias } = useInventario();
  const { solicitudes } = useSolicitudes();

  const solicitudesPorBodega = useMemo(() => {
    const m: Record<string, number> = {};
    solicitudes.forEach((s) => {
      if (s.bodegaOrigenId) m[s.bodegaOrigenId] = (m[s.bodegaOrigenId] || 0) + 1;
    });
    return m;
  }, [solicitudes]);
  const usuarioActual: string = user?.name ? `${user.name}${user.role ? ` (${user.role})` : ''}` : 'Usuario SIIL';

  const [bodegas, setBodegas] = useState<BodegaSIIL[]>(cargarBodegas);
  const [bitacora, setBitacora] = useState<RegistroBitacoraBodega[]>(cargarBitacora);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOD, JSON.stringify(bodegas));
    } catch {
      // ignore
    }
  }, [bodegas]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BITACORA, JSON.stringify(bitacora));
    } catch {
      // ignore
    }
  }, [bitacora]);

  /** Vínculo con Inventario: existencias por clave de bodega. */
  const inventarioPorBodega = useMemo(() => {
    const m: Record<string, { registros: number; unidades: number }> = {};
    (existencias || []).forEach((e: { almacen?: string; existenciaDisponible?: number }) => {
      const k = normalizarNombreBodega(e.almacen || '');
      m[k] = m[k] || { registros: 0, unidades: 0 };
      m[k].registros += 1;
      m[k].unidades += Number(e.existenciaDisponible) || 0;
    });
    return m;
  }, [existencias]);

  const [editando, setEditando] = useState<BodegaSIIL | null>(null);
  const [form, setForm] = useState<BodegaSIIL | null>(null);
  const [seccion, setSeccion] = useState<SeccionId | 'historial'>('generales');
  const [errores, setErrores] = useState<Errores>({});
  const [municipioOtro, setMunicipioOtro] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [bitacoraAbierta, setBitacoraAbierta] = useState(false);

  const abrir = (b: BodegaSIIL) => {
    setEditando(b);
    setForm(JSON.parse(JSON.stringify(b)));
    setSeccion('generales');
    setErrores({});
    const lista = MUNICIPIOS_POR_ENTIDAD[b.entidadFederativa] || [];
    setMunicipioOtro(!!b.municipio && !lista.includes(b.municipio));
  };
  const cerrar = () => {
    setEditando(null);
    setForm(null);
  };

  const set = <K extends CampoForm>(k: K, v: BodegaSIIL[K]) => {
    setForm((f) => (f ? { ...f, [k]: v } : f));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
  };

  const guardar = () => {
    if (!form || !editando) return;
    const err = validar(form);
    const conError = Object.keys(err).filter((k) => err[k as CampoForm]) as CampoForm[];
    if (conError.length) {
      setErrores(err);
      const primera = SECCIONES.find((s) => s.campos.some((c) => conError.includes(c)));
      if (primera) setSeccion(primera.id);
      return;
    }
    const cambios = calcularCambios(editando, form);
    if (cambios.length === 0) {
      cerrar();
      setToast(`Sin cambios en ${form.clave}.`);
      setTimeout(() => setToast(null), 4000);
      return;
    }
    const ahora = new Date().toISOString();
    const actualizado: BodegaSIIL = { ...form, actualizadoEn: ahora, actualizadoPor: usuarioActual };
    setBodegas((bs) => bs.map((b) => (b.id === actualizado.id ? actualizado : b)));
    setBitacora((bt) => [
      { id: `BIT-${Date.now()}`, bodegaId: actualizado.id, clave: actualizado.clave, fecha: ahora, usuario: usuarioActual, cambios },
      ...bt,
    ]);
    cerrar();
    setToast(`${actualizado.clave} actualizada: ${cambios.length} cambio(s) registrados en la bitácora.`);
    setTimeout(() => setToast(null), 4500);
  };

  const agregarEvidencias = (files: FileList | null, categoria: EvidenciaBodega['categoria']) => {
    if (!files || !form) return;
    const nuevas: EvidenciaBodega[] = Array.from(files).map((f, i) => ({
      id: `EV-${Date.now()}-${i}`,
      nombre: f.name,
      tipo: f.type || 'archivo',
      tamano: f.size,
      categoria,
      fecha: new Date().toISOString(),
      usuario: usuarioActual,
    }));
    set('evidencias', [...form.evidencias, ...nuevas]);
  };

  const operativas = bodegas.filter((b) => b.estatus === 'Operativa').length;
  const superficie = bodegas.reduce((a, b) => a + (b.superficieM2 || 0), 0);

  return (
    <div className="siil-cat space-y-6 pb-12">
      <CatalogHero
        miga={['Gestión de Inventario', 'Catálogo de Bodegas']}
        chip={{ icon: Warehouse, label: '4 bodegas institucionales' }}
        titulo="Catálogo de Bodegas"
        descripcion="Las cuatro bodegas autorizadas del SIIL. Consulta y actualiza su información; cada cambio queda registrado en la bitácora con fecha, hora y usuario."
        acciones={
          <>
            <button type="button" onClick={() => navigate('dashboard')} className={BTN_SECUNDARIO}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Regresar al Dashboard
            </button>
            <button type="button" onClick={() => setBitacoraAbierta(true)} className={BTN_SECUNDARIO}>
              <History className="h-4 w-4" aria-hidden="true" />
              Bitácora ({bitacora.length})
            </button>
          </>
        }
      />

      {toast && (
        <div role="status" className="flex items-center justify-between rounded-2xl border border-[#BFE5DF] bg-[#E3F4F1] px-4 py-3 text-sm font-semibold text-[#00695F] dark:border-[#8FBFE3]/30 dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Cerrar aviso" className="font-bold">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiTile icon={Warehouse} tono="blue" valor={bodegas.length} label="Bodegas institucionales" />
        <KpiTile icon={ShieldCheck} tono="teal" valor={operativas} label="Operativas" />
        <KpiTile icon={Boxes} tono="amber" valor={`${superficie.toLocaleString('es-MX')} m²`} label="Superficie registrada" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {bodegas.map((b) => {
          const inv = inventarioPorBodega[b.clave] || { registros: 0, unidades: 0 };
          const llenos = SECCIONES.flatMap((s) => s.campos).filter((c) => lleno(b, c)).length;
          const total = SECCIONES.flatMap((s) => s.campos).length;
          const badge = BADGE_ESTATUS[b.estatus];
          return (
            <article key={b.id} className={`${TARJETA} flex flex-col gap-4 p-5`}>
              <div className="flex items-start gap-3">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0B2340] text-white">
                  <Warehouse className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs font-bold text-[#0B2340] dark:text-[#8FBFE3]">{b.id} · {b.clave}</p>
                  <h2 className="siil-display text-lg leading-tight text-slate-900">{b.denominacion}</h2>
                  <p className="truncate text-[13px] text-slate-500">{b.nombre}</p>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${badge.cls}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${badge.punto}`} aria-hidden="true" />
                  {b.estatus}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">Ubicación</dt>
                  <dd className="truncate font-semibold text-slate-900">
                    {[b.municipio, b.entidadFederativa].filter(Boolean).join(', ') || '—'}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">Responsable</dt>
                  <dd className="truncate font-semibold text-slate-900">{b.responsable || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Superficie</dt>
                  <dd className="font-semibold text-slate-900">{b.superficieM2 ? `${b.superficieM2.toLocaleString('es-MX')} m²` : '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Última actualización</dt>
                  <dd className="font-semibold text-slate-900">{fmtFecha(b.actualizadoEn)}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#E8F2FA] px-3.5 py-2.5 text-[13px] dark:bg-[#0B2340]/10">
                <span className="font-bold text-[#0B2340] dark:text-[#8FBFE3]">Inventario:</span>
                <span className="text-slate-900">{inv.registros} registros · {inv.unidades.toLocaleString('es-MX')} unidades</span>
                <span className="flex-1" />
                <button type="button" onClick={() => navigate('inventario')} className="-my-1.5 py-1.5 font-bold text-[#0B2340] hover:underline dark:text-[#8FBFE3] cursor-pointer">
                  Ver inventario ↗
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 px-3.5 py-2.5 text-[13px] dark:bg-white/[0.03]">
                <FileText className="h-3.5 w-3.5 text-[#0B2340] dark:text-[#8FBFE3]" aria-hidden="true" />
                <span className="font-bold text-[#0B2340] dark:text-[#8FBFE3]">Solicitudes:</span>
                <span className="text-slate-900">{solicitudesPorBodega[b.id] || 0} vinculadas</span>
                {(solicitudesPorBodega[b.id] || 0) > 0 && (
                  <>
                    <span className="flex-1" />
                    <button type="button" onClick={() => navigate('solicitudes')} className="-my-1.5 py-1.5 font-bold text-[#0B2340] hover:underline dark:text-[#8FBFE3] cursor-pointer">
                      Ver solicitudes ↗
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-[140px] flex-1">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>Ficha completa</span>
                    <span>{llenos} de {total}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-[#0B2340] dark:bg-[#0B2340]" style={{ width: `${(llenos / total) * 100}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => abrir(b)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] dark:bg-[#0B2340] transition-colors cursor-pointer"
                >
                  <Edit className="h-4 w-4" aria-hidden="true" />
                  Consultar / actualizar
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bitácora general */}
      {bitacoraAbierta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:bg-[#10304F]">
            <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#0B2340] text-white">
                <History className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <h2 className="siil-display text-xl text-slate-900">Bitácora de modificaciones</h2>
                <p className="text-[13px] text-slate-500">Cuatro bodegas institucionales · {bitacora.length} registros</p>
              </div>
              <button type="button" onClick={() => setBitacoraAbierta(false)} aria-label="Cerrar bitácora" className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6">
              <ListaBitacora registros={bitacora} />
            </div>
          </div>
        </div>
      )}

      {/* Formulario de actualización */}
      {form && editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="relative flex h-[90vh] w-full max-w-[1200px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:bg-[#10304F]">
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-6 py-4">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#0B2340] text-white">
                <Warehouse className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-[240px] flex-1">
                <h2 className="siil-display text-xl text-slate-900">{form.clave} – {form.denominacion}</h2>
                <p className="text-[13px] text-slate-500">Actualización de ficha · Catálogo de Bodegas SIIL</p>
              </div>
              <button type="button" onClick={cerrar} aria-label="Cerrar formulario de bodega" className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
              <nav aria-label="Apartados de la bodega" className="shrink-0 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3 md:w-60 md:overflow-y-auto md:border-b-0 md:border-r md:p-4 dark:bg-[#0D2A47]">
                <ol className="flex gap-1 md:flex-col">
                  {SECCIONES.map((s, i) => {
                    const Icono = s.icon;
                    const actual = seccion === s.id;
                    const n = s.campos.filter((c) => lleno(form, c)).length;
                    const conError = s.campos.some((c) => errores[c]);
                    const completa = n === s.campos.length;
                    return (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => setSeccion(s.id)}
                          aria-current={actual ? 'step' : undefined}
                          className={`flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors cursor-pointer ${actual ? 'bg-white shadow-xs dark:bg-[#143A5E]' : 'hover:bg-white/70 dark:hover:bg-white/5'}`}
                        >
                          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${conError ? 'bg-rose-500 text-white' : actual ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]' : completa ? 'bg-[#14365C] text-white' : 'bg-slate-200 text-slate-600'}`}>
                            {conError ? '!' : completa && !actual ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : i + 1}
                          </span>
                          <span className="min-w-0 whitespace-nowrap md:whitespace-normal">
                            <span className={`flex items-center gap-1.5 text-[13px] font-bold leading-tight ${actual ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-slate-800'}`}>
                              <Icono className="hidden h-3.5 w-3.5 md:inline" aria-hidden="true" />
                              {s.label}
                            </span>
                            <span className="hidden text-xs text-slate-500 md:block">{n} de {s.campos.length} capturados</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                  <li className="md:mt-2 md:border-t md:border-slate-200 md:pt-2">
                    <button
                      type="button"
                      onClick={() => setSeccion('historial')}
                      aria-current={seccion === 'historial' ? 'step' : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors cursor-pointer ${seccion === 'historial' ? 'bg-white shadow-xs dark:bg-[#143A5E]' : 'hover:bg-white/70 dark:hover:bg-white/5'}`}
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-200 text-slate-600">
                        <History className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="whitespace-nowrap text-[13px] font-bold text-slate-800">
                        Historial ({bitacora.filter((r) => r.bodegaId === form.id).length})
                      </span>
                    </button>
                  </li>
                </ol>
              </nav>

              <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-5">
                {Object.values(errores).some(Boolean) && (
                  <div role="alert" className="mb-4 flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Revisa los campos marcados antes de guardar.
                  </div>
                )}

                {seccion === 'generales' && (
                  <div className="flex flex-col gap-5">
                    <Bloque titulo="Identificación institucional">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <SoloLectura label="Identificador" valor={form.id} />
                        <SoloLectura label="Clave en inventario" valor={form.clave} />
                        <SoloLectura label="Denominación" valor={form.denominacion} />
                      </div>
                      <p className="mt-3 text-xs text-slate-500">Estos valores son únicos y no se pueden editar: vinculan la bodega con Inventario, Envíos y Entregas.</p>
                    </Bloque>
                    <Bloque titulo="Datos generales">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
                        <Campo label="Nombre de la bodega" req error={errores.nombre} className="md:col-span-6">
                          <input type="text" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} className={INPUT} />
                        </Campo>
                        <Campo label="Descripción / uso principal" className="md:col-span-6">
                          <textarea rows={3} value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)} placeholder="Ej. Recepción y resguardo de insumos médicos para distribución nacional" className={`${INPUT} resize-y py-2.5`} />
                        </Campo>
                        <div className="flex flex-col gap-2 md:col-span-4" role="radiogroup" aria-label="Estatus">
                          <span className="text-[13px] font-bold text-slate-900">Estatus</span>
                          <div className="flex flex-wrap gap-2">
                            {(['Operativa', 'Mantenimiento', 'Inactiva'] as EstatusBodega[]).map((s) => (
                              <button key={s} type="button" role="radio" aria-checked={form.estatus === s} onClick={() => set('estatus', s)} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-colors cursor-pointer ${chip(form.estatus === s)}`}>
                                <span className={`h-2 w-2 rounded-full ${BADGE_ESTATUS[s].punto}`} aria-hidden="true" />
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                        <Campo label="Inicio de operación" className="md:col-span-2">
                          <input type="date" value={form.fechaInicioOperacion} onChange={(e) => set('fechaInicioOperacion', e.target.value)} className={INPUT} />
                        </Campo>
                      </div>
                    </Bloque>
                  </div>
                )}

                {seccion === 'domicilio' && (
                  <div className="flex flex-col gap-5">
                    <Bloque titulo="Entidad y municipio">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Campo label="Entidad federativa" req error={errores.entidadFederativa}>
                          <select
                            value={form.entidadFederativa}
                            onChange={(e) => {
                              setForm((f) => (f ? { ...f, entidadFederativa: e.target.value, municipio: '' } : f));
                              setMunicipioOtro(false);
                              setErrores((er) => ({ ...er, entidadFederativa: undefined }));
                            }}
                            className={INPUT}
                          >
                            <option value="">Selecciona una entidad</option>
                            {ENTIDADES_FEDERATIVAS.map((en) => <option key={en} value={en}>{en}</option>)}
                          </select>
                        </Campo>
                        <Campo label={form.entidadFederativa === 'Ciudad de México' ? 'Alcaldía' : 'Municipio'} req error={errores.municipio}>
                          <select
                            disabled={!form.entidadFederativa}
                            value={municipioOtro ? OTRO_MUNICIPIO : form.municipio}
                            onChange={(e) => {
                              if (e.target.value === OTRO_MUNICIPIO) {
                                setMunicipioOtro(true);
                                set('municipio', '');
                              } else {
                                setMunicipioOtro(false);
                                set('municipio', e.target.value);
                              }
                            }}
                            className={`${INPUT} disabled:opacity-60`}
                          >
                            <option value="">{form.entidadFederativa ? 'Selecciona' : 'Primero elige la entidad'}</option>
                            {(MUNICIPIOS_POR_ENTIDAD[form.entidadFederativa] || []).map((m) => <option key={m} value={m}>{m}</option>)}
                            {form.entidadFederativa && <option value={OTRO_MUNICIPIO}>{OTRO_MUNICIPIO}</option>}
                          </select>
                        </Campo>
                        {municipioOtro && (
                          <Campo label="Nombre del municipio" req className="md:col-span-2">
                            <input type="text" value={form.municipio} onChange={(e) => set('municipio', e.target.value)} className={INPUT} />
                          </Campo>
                        )}
                      </div>
                    </Bloque>
                    <Bloque titulo="Domicilio">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                        <Campo label="Calle" req error={errores.calle} className="sm:col-span-4">
                          <input type="text" value={form.calle} onChange={(e) => set('calle', e.target.value)} className={INPUT} />
                        </Campo>
                        <Campo label="Código postal" req error={errores.codigoPostal} className="sm:col-span-2">
                          <input type="text" inputMode="numeric" maxLength={5} value={form.codigoPostal} onChange={(e) => set('codigoPostal', e.target.value.replace(/\D/g, ''))} className={`${INPUT} font-mono`} />
                        </Campo>
                        <Campo label="Número exterior" req error={errores.numeroExterior} className="sm:col-span-2">
                          <input type="text" value={form.numeroExterior} onChange={(e) => set('numeroExterior', e.target.value)} placeholder="Ej. 400 o S/N" className={INPUT} />
                        </Campo>
                        <Campo label="Número interior" className="sm:col-span-2">
                          <input type="text" value={form.numeroInterior} onChange={(e) => set('numeroInterior', e.target.value)} className={INPUT} />
                        </Campo>
                        <Campo label="Colonia" req error={errores.colonia} className="sm:col-span-2">
                          <input type="text" value={form.colonia} onChange={(e) => set('colonia', e.target.value)} className={INPUT} />
                        </Campo>
                        <Campo label="Referencias" className="sm:col-span-6">
                          <textarea rows={2} value={form.referencias} onChange={(e) => set('referencias', e.target.value)} placeholder="Entre calles, accesos para carga, puntos de referencia…" className={`${INPUT} resize-y py-2.5`} />
                        </Campo>
                      </div>
                    </Bloque>
                    <Bloque titulo="Georreferencia">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Campo label="Latitud" error={errores.latitud}>
                          <input type="text" inputMode="decimal" value={form.latitud} onChange={(e) => set('latitud', e.target.value)} placeholder="Ej. 19.4326" className={`${INPUT} font-mono`} />
                        </Campo>
                        <Campo label="Longitud" error={errores.longitud}>
                          <input type="text" inputMode="decimal" value={form.longitud} onChange={(e) => set('longitud', e.target.value)} placeholder="Ej. -99.1332" className={`${INPUT} font-mono`} />
                        </Campo>
                      </div>
                      {form.latitud && form.longitud && !errores.latitud && !errores.longitud && !isNaN(Number(form.latitud)) && !isNaN(Number(form.longitud)) && (
                        <a href={`https://www.google.com/maps?q=${form.latitud},${form.longitud}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[13px] font-bold text-[#0B2340] hover:underline dark:text-[#8FBFE3]">
                          Ver en Google Maps ↗
                        </a>
                      )}
                    </Bloque>
                  </div>
                )}

                {seccion === 'responsable' && (
                  <div className="flex flex-col gap-5">
                    <Bloque titulo="Responsable de la bodega">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Campo label="Nombre completo" req error={errores.responsable}>
                          <input type="text" value={form.responsable} onChange={(e) => set('responsable', e.target.value)} className={INPUT} />
                        </Campo>
                        <Campo label="Cargo" req error={errores.cargoResponsable}>
                          <input type="text" value={form.cargoResponsable} onChange={(e) => set('cargoResponsable', e.target.value)} placeholder="Ej. Jefe de almacén" className={INPUT} />
                        </Campo>
                        <Campo label="Correo electrónico" req error={errores.correo}>
                          <input type="email" value={form.correo} onChange={(e) => set('correo', e.target.value)} className={INPUT} />
                        </Campo>
                        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3">
                          <Campo label="Teléfono" req error={errores.telefono}>
                            <input type="tel" value={form.telefono} onChange={(e) => set('telefono', e.target.value)} placeholder="55 1234 5678" className={INPUT} />
                          </Campo>
                          <Campo label="Extensión">
                            <input type="text" value={form.extension} onChange={(e) => set('extension', e.target.value)} className={INPUT} />
                          </Campo>
                        </div>
                      </div>
                    </Bloque>
                    <Bloque titulo="Contacto alterno">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Campo label="Nombre">
                          <input type="text" value={form.contactoAlterno} onChange={(e) => set('contactoAlterno', e.target.value)} className={INPUT} />
                        </Campo>
                        <Campo label="Teléfono" error={errores.telefonoAlterno}>
                          <input type="tel" value={form.telefonoAlterno} onChange={(e) => set('telefonoAlterno', e.target.value)} className={INPUT} />
                        </Campo>
                      </div>
                    </Bloque>
                  </div>
                )}

                {seccion === 'operacion' && (
                  <div className="flex flex-col gap-5">
                    <Bloque titulo="Capacidad">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Campo label="Superficie (m²)" req error={errores.superficieM2}>
                          <input type="number" min={0} value={form.superficieM2 || ''} onChange={(e) => set('superficieM2', Number(e.target.value))} className={INPUT} />
                        </Campo>
                        <Campo label="Posiciones de almacenaje">
                          <input type="number" min={0} value={form.capacidadPosiciones || ''} onChange={(e) => set('capacidadPosiciones', Number(e.target.value))} className={INPUT} />
                        </Campo>
                        <Campo label="Andenes de carga">
                          <input type="number" min={0} value={form.andenes || ''} onChange={(e) => set('andenes', Number(e.target.value))} className={INPUT} />
                        </Campo>
                      </div>
                    </Bloque>
                    <Bloque titulo="Tipos de almacenamiento">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {TIPOS_ALMACENAMIENTO.map((t) => {
                          const on = form.tiposAlmacenamiento.includes(t);
                          return (
                            <button key={t} type="button" aria-pressed={on} onClick={() => set('tiposAlmacenamiento', on ? form.tiposAlmacenamiento.filter((x) => x !== t) : [...form.tiposAlmacenamiento, t])} className={`min-h-[48px] rounded-2xl px-3.5 py-2 text-left text-[13px] font-bold transition-colors cursor-pointer ${chip(on)}`}>
                              {t}
                            </button>
                          );
                        })}
                      </div>
                      {errores.tiposAlmacenamiento && <p className="mt-2 text-xs font-semibold text-rose-600">{errores.tiposAlmacenamiento}</p>}
                    </Bloque>
                    <Bloque titulo="Horario de operación">
                      <div className="flex flex-col gap-4">
                        <div>
                          <span className="mb-2 block text-[13px] font-bold text-slate-900">Días <span className="text-rose-500">*</span></span>
                          <div className="flex flex-wrap gap-2">
                            {DIAS.map((d) => {
                              const on = form.diasOperacion.includes(d);
                              return (
                                <button key={d} type="button" aria-pressed={on} onClick={() => set('diasOperacion', on ? form.diasOperacion.filter((x) => x !== d) : DIAS.filter((x) => x === d || form.diasOperacion.includes(x)))} className={`min-h-11 min-w-14 rounded-full px-3 text-[13px] font-bold transition-colors cursor-pointer ${chip(on)}`}>
                                  {d}
                                </button>
                              );
                            })}
                          </div>
                          {errores.diasOperacion && <p className="mt-2 text-xs font-semibold text-rose-600">{errores.diasOperacion}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-4 sm:max-w-md">
                          <Campo label="Apertura" req error={errores.horarioApertura}>
                            <input type="time" value={form.horarioApertura} onChange={(e) => set('horarioApertura', e.target.value)} className={INPUT} />
                          </Campo>
                          <Campo label="Cierre" req error={errores.horarioCierre}>
                            <input type="time" value={form.horarioCierre} onChange={(e) => set('horarioCierre', e.target.value)} className={INPUT} />
                          </Campo>
                        </div>
                        <Campo label="Observaciones de operación">
                          <textarea rows={3} value={form.observacionesOperacion} onChange={(e) => set('observacionesOperacion', e.target.value)} placeholder="Restricciones de acceso, citas de recepción, seguridad…" className={`${INPUT} resize-y py-2.5`} />
                        </Campo>
                      </div>
                    </Bloque>
                  </div>
                )}

                {seccion === 'evidencias' && (
                  <EvidenciasSeccion
                    evidencias={form.evidencias}
                    onAgregar={agregarEvidencias}
                    onQuitar={(id) => set('evidencias', form.evidencias.filter((e) => e.id !== id))}
                  />
                )}

                {seccion === 'historial' && (
                  <Bloque titulo={`Historial de ${form.clave}`}>
                    <ListaBitacora registros={bitacora.filter((r) => r.bodegaId === form.id)} />
                  </Bloque>
                )}
              </div>

              <aside aria-label="Resumen de la bodega" className="hidden w-72 shrink-0 flex-col gap-3 overflow-y-auto border-l border-slate-200 p-5 xl:flex">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Resumen de la bodega</p>
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="bg-[#0B2340] p-4 text-white">
                    <p className="flex items-center gap-1.5 font-mono text-xs text-white/75"><Lock className="h-3 w-3" aria-hidden="true" />{form.id} · {form.clave}</p>
                    <p className="siil-display mt-1 text-base leading-tight">{form.denominacion}</p>
                  </div>
                  <dl className="flex flex-col gap-2.5 p-4">
                    {[
                      ['Estatus', form.estatus],
                      ['Ubicación', [form.municipio, form.entidadFederativa].filter(Boolean).join(', ')],
                      ['Responsable', form.responsable],
                      ['Superficie', form.superficieM2 ? `${form.superficieM2.toLocaleString('es-MX')} m²` : ''],
                      ['Horario', `${form.diasOperacion.join(', ')} · ${form.horarioApertura}–${form.horarioCierre}`],
                      ['Evidencias', `${form.evidencias.length} archivo(s)`],
                    ].map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="text-[11px] text-slate-500">{k}</dt>
                        <dd className="break-words text-[13px] font-semibold text-slate-900">{v || '—'}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="rounded-2xl bg-[#E8F2FA] p-3.5 text-xs text-slate-900 dark:bg-[#0B2340]/10">
                  <p className="font-bold">Última actualización</p>
                  <p>{fmtFecha(editando.actualizadoEn)}</p>
                  {editando.actualizadoPor && <p className="text-slate-600">{editando.actualizadoPor}</p>}
                </div>
                <p className="text-xs text-slate-500">Al guardar se registra automáticamente: {usuarioActual}.</p>
              </aside>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200 px-6 py-3.5">
              <button type="button" onClick={cerrar} className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                Cancelar
              </button>
              <span className="flex-1" />
              {(() => {
                const idx = SECCIONES.findIndex((s) => s.id === seccion);
                return (
                  <>
                    <button type="button" disabled={idx <= 0} onClick={() => setSeccion(SECCIONES[idx - 1].id)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer">
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Anterior
                    </button>
                    <button type="button" disabled={idx < 0 || idx >= SECCIONES.length - 1} onClick={() => setSeccion(SECCIONES[idx + 1].id)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer">
                      Siguiente <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                );
              })()}
              <button type="button" onClick={guardar} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] dark:bg-[#0B2340] transition-colors cursor-pointer">
                <Save className="h-4 w-4" aria-hidden="true" />
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Piezas de UI                                                        */
/* ------------------------------------------------------------------ */

const INPUT = 'w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B2340] dark:bg-[#143A5E] dark:focus:ring-[#0B2340]';

const chip = (on: boolean) =>
  on
    ? 'border-2 border-[#0B2340] bg-[#E8F2FA] text-[#0B2340] dark:border-[#0B2340] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]'
    : 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:bg-[#143A5E] dark:hover:bg-[#1A4670]';

const Bloque: React.FC<{ titulo: string; children: React.ReactNode }> = ({ titulo, children }) => (
  <fieldset className="rounded-2xl border border-slate-200 px-4 pb-5 pt-2 sm:px-5">
    <legend className="px-1.5 text-xs font-bold uppercase tracking-wider text-[#0B2340] dark:text-[#8FBFE3]">{titulo}</legend>
    {children}
  </fieldset>
);

const Campo: React.FC<{ label: string; req?: boolean; error?: string; className?: string; children: React.ReactNode }> = ({ label, req, error, className = '', children }) => (
  <label className={`flex min-w-0 flex-col gap-1.5 text-[13px] font-bold text-slate-900 ${className}`}>
    <span>
      {label} {req && <span className="text-rose-500">*</span>}
    </span>
    <span className={error ? 'rounded-xl ring-2 ring-rose-400' : ''}>{children}</span>
    {error && <span className="text-xs font-semibold text-rose-600">{error}</span>}
  </label>
);

const SoloLectura: React.FC<{ label: string; valor: string }> = ({ label, valor }) => (
  <div className="flex flex-col gap-1.5">
    <span className="flex items-center gap-1.5 text-[13px] font-bold text-slate-900">
      <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
      {label}
    </span>
    <span className="flex min-h-[2.75rem] items-center rounded-xl border border-dashed border-slate-300 bg-slate-100 px-3 font-mono text-sm font-semibold text-slate-700 dark:bg-white/5">
      {valor}
    </span>
  </div>
);

const EvidenciasSeccion: React.FC<{
  evidencias: EvidenciaBodega[];
  onAgregar: (files: FileList | null, categoria: EvidenciaBodega['categoria']) => void;
  onQuitar: (id: string) => void;
}> = ({ evidencias, onAgregar, onQuitar }) => {
  const [categoria, setCategoria] = useState<EvidenciaBodega['categoria']>('Fotografía');
  return (
    <div className="flex flex-col gap-5">
      <Bloque titulo="Agregar evidencias">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de documento">
            {CATEGORIAS_EVIDENCIA.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={categoria === c} onClick={() => setCategoria(c)} className={`min-h-11 rounded-full px-4 text-[13px] font-bold transition-colors cursor-pointer ${chip(categoria === c)}`}>
                {c}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center hover:border-[#0B2340] dark:bg-white/5">
            <Upload className="h-7 w-7 text-[#0B2340] dark:text-[#8FBFE3]" aria-hidden="true" />
            <span className="text-sm font-bold text-slate-900">Selecciona archivos de {categoria.toLowerCase()}</span>
            <span className="text-xs text-slate-500">Imágenes JPG/PNG o documentos PDF</span>
            <input
              type="file"
              multiple
              accept="image/*,.pdf"
              className="sr-only"
              onChange={(e) => {
                onAgregar(e.target.files, categoria);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </Bloque>
      <Bloque titulo={`Documentación registrada (${evidencias.length})`}>
        {evidencias.length === 0 ? (
          <p className="py-4 text-center text-[13px] text-slate-500">Aún no hay evidencias para esta bodega.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-slate-200">
            {evidencias.map((ev) => (
              <li key={ev.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#E8F2FA] text-[#0B2340] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
                  {ev.tipo.startsWith('image/') ? <Eye className="h-4 w-4" aria-hidden="true" /> : <FileText className="h-4 w-4" aria-hidden="true" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-slate-900">{ev.nombre}</p>
                  <p className="text-xs text-slate-500">{ev.categoria} · {fmtTamano(ev.tamano)} · {fmtFecha(ev.fecha)} · {ev.usuario}</p>
                </div>
                <button type="button" onClick={() => onQuitar(ev.id)} aria-label={`Quitar ${ev.nombre}`} className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Bloque>
    </div>
  );
};

const ListaBitacora: React.FC<{ registros: RegistroBitacoraBodega[] }> = ({ registros }) =>
  registros.length === 0 ? (
    <p className="py-6 text-center text-[13px] text-slate-500">Sin modificaciones registradas.</p>
  ) : (
    <ol className="flex flex-col gap-3">
      {registros.map((r) => (
        <li key={r.id} className="rounded-2xl border border-slate-200 p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[13px]">
            <span className="rounded-full bg-[#E8F2FA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0B2340] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">{r.clave}</span>
            <span className="font-bold text-slate-900">{fmtFecha(r.fecha)}</span>
            <span className="text-slate-500">· {r.usuario}</span>
          </div>
          <ul className="flex flex-col gap-1 text-[13px]">
            {r.cambios.map((c, i) => (
              <li key={i} className="text-slate-700">
                <span className="font-semibold text-slate-900">{c.campo}:</span>{' '}
                <span className="line-through decoration-slate-400">{c.antes}</span> → <span className="font-semibold text-slate-900">{c.despues}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
