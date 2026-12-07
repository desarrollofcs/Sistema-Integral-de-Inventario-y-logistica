/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  X,
  Building2,
  MapPin,
  Activity,
  Navigation,
  CheckCircle2,
  XCircle,
  User,
  Pencil,
  ChevronLeft,
  ChevronRight,
  History,
} from 'lucide-react';
import { CluesRecord, isEstatusOperativo } from '../../../types/clues';

interface ModalDetalleCluesProps {
  isOpen: boolean;
  onClose: () => void;
  record: CluesRecord | null;
  onEditar: (record: CluesRecord) => void;
}

type SeccionId = 'identificacion' | 'ubicacion' | 'clasificacion' | 'contacto' | 'geografia';

const SECCIONES: { id: SeccionId; label: string; icon: typeof Building2 }[] = [
  { id: 'identificacion', label: 'Identificación e institución', icon: Building2 },
  { id: 'ubicacion', label: 'Ubicación y domicilio', icon: MapPin },
  { id: 'clasificacion', label: 'Clasificación y operación', icon: Activity },
  { id: 'contacto', label: 'Contacto y responsable', icon: User },
  { id: 'geografia', label: 'Coordenadas', icon: Navigation },
];

/* ── Estilos compartidos con el formulario de alta/edición ── */
const leyenda = 'px-1.5 text-xs font-bold uppercase tracking-wider text-[#0B2340] dark:text-[#8FBFE3]';
const caja = 'rounded-2xl border border-slate-200 px-4 pb-5 pt-2 sm:px-5 dark:border-slate-700';
const rotulo = 'text-[13px] font-bold text-slate-500 dark:text-slate-400';
const valor = 'flex min-h-[46px] items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-[15px] text-slate-900 break-words dark:border-slate-700 dark:bg-[#143A5E] dark:text-white';
const vacio = 'text-slate-400 italic dark:text-slate-500';

const texto = (v: unknown) => (v === undefined || v === null ? '' : String(v).trim());

/** Dato de solo lectura con el mismo aspecto que un campo del formulario. */
const Dato: React.FC<{ label: string; v?: unknown; mono?: boolean; className?: string; children?: React.ReactNode }> = ({
  label,
  v,
  mono,
  className = '',
  children,
}) => {
  const t = texto(v);
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <span className={rotulo}>{label}</span>
      <div className={`${valor} ${mono ? 'font-mono' : ''}`}>
        {children ?? (t ? t : <span className={vacio}>Sin capturar</span>)}
      </div>
    </div>
  );
};

/** Par clave + nombre, igual que en el formulario. */
const Par: React.FC<{ label: string; clave?: unknown; nombre?: unknown; className?: string }> = ({ label, clave, nombre, className = '' }) => {
  const c = texto(clave);
  const n = texto(nombre);
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <span className={rotulo}>{label}</span>
      <div className="flex min-h-[46px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#143A5E]">
        <span className="flex min-w-[3.5rem] shrink-0 items-center justify-center border-r border-slate-200 bg-[#E8F2FA] px-3 text-sm font-semibold text-[#0B2340] dark:border-slate-700 dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
          {c || '—'}
        </span>
        <span className="flex min-w-0 flex-1 items-center px-3 text-[15px] text-slate-900 break-words dark:text-white">
          {n || <span className={vacio}>Sin capturar</span>}
        </span>
      </div>
    </div>
  );
};

export const ModalDetalleClues: React.FC<ModalDetalleCluesProps> = ({ isOpen, onClose, record, onEditar }) => {
  const [activa, setActiva] = useState<SeccionId>('identificacion');

  useEffect(() => {
    setActiva('identificacion');
  }, [record, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !record) return null;

  const esOperativo = isEstatusOperativo(record.estatusOperacion);
  const idx = SECCIONES.findIndex((s) => s.id === activa);
  const lat = Number(record.latitud);
  const lon = Number(record.longitud);
  const gpsValido = Number.isFinite(lat) && Number.isFinite(lon) && lat !== 0 && lon !== 0 && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const historial = record.historialContactos ?? [];

  const EstatusChip = () => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
        esOperativo
          ? 'bg-[#E3F4F1] text-[#00695F] dark:bg-emerald-950/50 dark:text-emerald-300'
          : 'bg-[#FDECEC] text-[#B42318] dark:bg-rose-950/50 dark:text-rose-300'
      }`}
    >
      {esOperativo ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <XCircle className="h-3.5 w-3.5" aria-hidden="true" />}
      {record.estatusOperacion || 'FUERA DE OPERACIÓN'}
    </span>
  );

  const editar = () => {
    onClose();
    onEditar(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clues-detalle-titulo"
        className="relative flex h-[90vh] w-full max-w-[1200px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#10304F]"
      >
        {/* Encabezado */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#0B2340] text-white">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-[240px] flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[13px] font-bold text-slate-500 dark:text-slate-400">{record.clues}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  record.activo
                    ? 'bg-[#E3F4F1] text-[#00695F] dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'bg-[#FFF4E0] text-[#8A5300] dark:bg-amber-950/50 dark:text-amber-300'
                }`}
              >
                {record.activo ? 'Habilitado' : 'Deshabilitado'}
              </span>
            </div>
            <h2 id="clues-detalle-titulo" className="siil-display text-xl text-slate-900 dark:text-white">
              {record.nombreUnidad}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle CLUES"
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 cursor-pointer dark:border-slate-600 dark:text-slate-300 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Secciones */}
          <nav
            aria-label="Secciones del registro"
            className="shrink-0 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3 md:w-60 md:overflow-y-auto md:border-b-0 md:border-r md:p-4 dark:border-slate-700 dark:bg-[#0D2A47]"
          >
            <ol className="flex gap-1 md:flex-col">
              {SECCIONES.map((s, i) => {
                const Icono = s.icon;
                const actual = activa === s.id;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setActiva(s.id)}
                      aria-current={actual ? 'step' : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors cursor-pointer ${
                        actual ? 'bg-white shadow-xs dark:bg-[#143A5E]' : 'hover:bg-white/70 dark:hover:bg-white/5'
                      }`}
                    >
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${
                          actual ? 'bg-[#0B2340] text-white' : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span
                        className={`flex items-center gap-1.5 whitespace-nowrap text-[13px] font-bold leading-tight md:whitespace-normal ${
                          actual ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <Icono className="hidden h-3.5 w-3.5 md:inline" aria-hidden="true" />
                        {s.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Contenido */}
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-6">
            {activa === 'identificacion' && (
              <div className="flex flex-col gap-5">
                <fieldset className={caja}>
                  <legend className={leyenda}>Clave CLUES</legend>
                  <Dato label="CLUES (clave única)" v={record.clues} mono className="lg:max-w-md" />
                </fieldset>
                <fieldset className={caja}>
                  <legend className={leyenda}>Institución</legend>
                  <Par label="Institución" clave={record.claveInstitucion} nombre={record.nombreInstitucion} />
                </fieldset>
                <fieldset className={caja}>
                  <legend className={leyenda}>Unidad médica</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                    <Dato label="Nombre oficial de la unidad" v={record.nombreUnidad} />
                    <Dato label="Nombre comercial / popular" v={record.nombreComercial} />
                  </div>
                </fieldset>
              </div>
            )}

            {activa === 'ubicacion' && (
              <div className="flex flex-col gap-5">
                <fieldset className={caja}>
                  <legend className={leyenda}>Entidad y municipio</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                    <Par label="Entidad federativa" clave={record.claveEntidad} nombre={record.entidad} />
                    <Par label="Municipio" clave={record.claveMunicipio} nombre={record.municipio} />
                  </div>
                </fieldset>
                <fieldset className={caja}>
                  <legend className={leyenda}>Localidad y jurisdicción</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                    <Par label="Localidad" clave={record.claveLocalidad} nombre={record.localidad} />
                    <Par label="Jurisdicción sanitaria" clave={record.claveJurisdiccion} nombre={record.jurisdiccion} />
                  </div>
                </fieldset>
                <fieldset className={caja}>
                  <legend className={leyenda}>Dirección y vialidad</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-6">
                    <Par label="Tipo de vialidad" clave={record.claveTipoVialidad} nombre={record.tipoVialidad} className="sm:col-span-6 lg:col-span-2" />
                    <Dato label="Nombre de la vialidad" v={record.vialidad} className="sm:col-span-6 lg:col-span-4" />
                    <Dato label="Número exterior" v={record.numeroExterior} className="sm:col-span-2" />
                    <Dato label="Número interior" v={record.numeroInterior} className="sm:col-span-2" />
                    <Dato label="Código postal" v={record.codigoPostal} mono className="sm:col-span-2" />
                    <Dato label="Tipo de asentamiento" v={record.tipoAsentamiento} className="sm:col-span-2" />
                    <Dato label="Nombre del asentamiento" v={record.asentamiento} className="sm:col-span-4" />
                    <Dato label="Referencias del domicilio" v={record.referenciasDomicilio} className="sm:col-span-6" />
                  </div>
                </fieldset>
              </div>
            )}

            {activa === 'clasificacion' && (
              <div className="flex flex-col gap-5">
                <fieldset className={caja}>
                  <legend className={leyenda}>Tipo de establecimiento y tipología</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                    <Par label="Tipo de establecimiento" clave={record.claveTipoEstablecimiento} nombre={record.nombreTipoEstablecimiento} className="lg:col-span-2" />
                    <Par label="Tipología" clave={record.claveTipologia} nombre={record.nombreTipologia} />
                    <Par label="Subtipología" clave={record.claveSubtipologia} nombre={record.nombreSubtipologia} />
                  </div>
                </fieldset>
                <fieldset className={caja}>
                  <legend className={leyenda}>Operación</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-3">
                    <Dato label="Estatus de operación">
                      <EstatusChip />
                    </Dato>
                    <Dato label="Nivel de atención" v={record.nivelAtencion} />
                    <Par label="Estrato de la unidad" clave={record.claveEstratoUnidad} nombre={record.estratoUnidad} />
                  </div>
                </fieldset>
                <fieldset className={caja}>
                  <legend className={leyenda}>Estado en el catálogo SIIL</legend>
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`relative h-6 w-11 shrink-0 rounded-full after:absolute after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white ${
                        record.activo ? 'bg-[#00695F] after:left-[22px]' : 'bg-slate-300 after:left-[2px] dark:bg-slate-600'
                      }`}
                    />
                    <span className="flex flex-col">
                      <span className="text-[15px] font-bold text-slate-900 dark:text-white">{record.activo ? 'Habilitado' : 'Deshabilitado'}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {record.activo ? 'La unidad aparece en el catálogo y puede recibir envíos.' : 'La unidad está inactiva y no se ofrece en nuevas operaciones.'}
                      </span>
                    </span>
                  </div>
                </fieldset>
              </div>
            )}

            {activa === 'contacto' && (
              <div className="flex flex-col gap-5">
                {!record.contactoNombre && (
                  <div className="flex items-start gap-3 rounded-2xl bg-[#E8F2FA] p-4 text-[13px] text-[#0B2340] dark:bg-white/10 dark:text-[#8FBFE3]">
                    <User className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <p>
                      <strong>Pendiente de llenado.</strong> Esta unidad aún no tiene responsable registrado. Usa «Editar registro» para capturarlo.
                    </p>
                  </div>
                )}
                <fieldset className={caja}>
                  <legend className={leyenda}>Responsable de la unidad</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                    <Dato label="Nombre completo" v={record.contactoNombre} />
                    <Dato label="Cargo" v={record.contactoCargo} />
                    <Dato label="Contacto desde" v={record.contactoFechaInicio} />
                  </div>
                </fieldset>
                <fieldset className={caja}>
                  <legend className={leyenda}>Medios de contacto</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Dato label="Teléfono de oficina" v={record.contactoTelefono} />
                    <Dato label="Celular" v={record.contactoCelular} />
                    <Dato label="Correo electrónico" className="sm:col-span-2 lg:col-span-1">
                      {record.contactoEmail ? (
                        <a href={`mailto:${record.contactoEmail}`} className="break-all font-semibold text-[#0B2340] hover:underline dark:text-[#8FBFE3]">
                          {record.contactoEmail}
                        </a>
                      ) : (
                        <span className={vacio}>Sin capturar</span>
                      )}
                    </Dato>
                  </div>
                </fieldset>
                {historial.length > 0 && (
                  <fieldset className={caja}>
                    <legend className={leyenda}>Responsables anteriores ({historial.length})</legend>
                    <ul className="flex flex-col gap-3">
                      {historial.map((hc) => (
                        <li key={hc.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-[#143A5E]">
                          <div className="flex flex-wrap items-center gap-2">
                            <History className="h-4 w-4 text-slate-400" aria-hidden="true" />
                            <span className="text-[15px] font-bold text-slate-900 dark:text-white">{hc.nombre}</span>
                            {hc.cargo && <span className="text-[13px] text-slate-500 dark:text-slate-400">· {hc.cargo}</span>}
                            <span className="flex-1" />
                            <span className="rounded-full bg-[#EEF3F8] px-3 py-1 text-xs font-bold text-[#3F5366] dark:bg-white/10 dark:text-slate-300">
                              {hc.fechaInicio || '—'} al {hc.fechaFin || 'actual'}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 gap-1 text-[13px] text-slate-600 sm:grid-cols-3 dark:text-slate-300">
                            <span>Tel. {hc.telefono || '—'}</span>
                            <span>Cel. {hc.celular || '—'}</span>
                            <span className="truncate">{hc.email || '—'}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </fieldset>
                )}
              </div>
            )}

            {activa === 'geografia' && (
              <div className="flex flex-col gap-5">
                <fieldset className={caja}>
                  <legend className={leyenda}>Coordenadas GPS</legend>
                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                    <Dato label="Latitud" v={record.latitud} mono />
                    <Dato label="Longitud" v={record.longitud} mono />
                  </div>
                </fieldset>
                <figure className="m-0 flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                  {gpsValido ? (
                    <iframe
                      title="Mapa de la ubicación de la unidad"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${[lon - 0.006, lat - 0.0042, lon + 0.006, lat + 0.0042].join(',')}&layer=mapnik&marker=${lat},${lon}`}
                      loading="lazy"
                      className="block h-[clamp(260px,42vh,460px)] w-full border-0 bg-slate-100"
                    />
                  ) : (
                    <div className="grid h-[clamp(220px,36vh,400px)] place-items-center bg-slate-50 p-6 text-center dark:bg-[#0D2A47]">
                      <div>
                        <Navigation className="mx-auto mb-2 h-7 w-7 text-slate-400" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Esta unidad no tiene coordenadas válidas</p>
                      </div>
                    </div>
                  )}
                  <figcaption className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-[#E8F2FA] px-4 py-3 dark:border-slate-700 dark:bg-[#0B2340]/10">
                    <Navigation className="h-4 w-4 text-[#0B2340] dark:text-[#8FBFE3]" aria-hidden="true" />
                    <span className="font-mono text-[13px] font-semibold text-slate-900 dark:text-white">GPS: {gpsValido ? `${lat}, ${lon}` : 'sin coordenadas'}</span>
                    <span className="flex-1" />
                    {gpsValido && (
                      <a
                        href={`https://www.google.com/maps?q=${lat},${lon}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[13px] font-bold text-[#0B2340] hover:underline dark:text-[#8FBFE3]"
                      >
                        Ver en Google Maps ↗
                      </a>
                    )}
                  </figcaption>
                </figure>
              </div>
            )}
          </div>

          {/* Resumen */}
          <aside aria-label="Resumen del registro" className="hidden w-72 shrink-0 flex-col gap-3 overflow-y-auto border-l border-slate-200 p-5 xl:flex dark:border-slate-700">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Resumen del registro</p>
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="bg-[#0B2340] p-4 text-white">
                <p className="font-mono text-xs text-white/75">{record.clues}</p>
                <p className="siil-display mt-1 text-base leading-tight">{record.nombreUnidad}</p>
              </div>
              <dl className="flex flex-col gap-2.5 p-4">
                {[
                  ['Institución', record.nombreInstitucion],
                  ['Entidad / municipio', [record.entidad, record.municipio].filter(Boolean).join(' · ')],
                  ['Tipo de establecimiento', record.nombreTipoEstablecimiento],
                  ['Nivel de atención', record.nivelAtencion],
                  ['Responsable', record.contactoNombre],
                ].map(([k, v]) => (
                  <div key={k as string} className="min-w-0">
                    <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                    <dd className="break-words text-[13px] font-semibold text-slate-900 dark:text-white">{texto(v) || '—'}</dd>
                  </div>
                ))}
                <div>
                  <dt className="mb-1 text-[11px] text-slate-500 dark:text-slate-400">Estatus de operación</dt>
                  <dd>
                    <EstatusChip />
                  </dd>
                </div>
              </dl>
            </div>
            <div className="rounded-2xl border border-slate-200 p-3.5 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <p>
                <span className="font-bold text-slate-700 dark:text-slate-200">Alta:</span> {record.fechaRegistro || 'Carga inicial'}
              </p>
              <p className="mt-1">
                <span className="font-bold text-slate-700 dark:text-slate-200">Última modificación:</span> {record.fechaActualizacion || '—'}
                {record.usuarioActualizacion ? ` · ${record.usuarioActualizacion}` : ''}
              </p>
            </div>
          </aside>
        </div>

        {/* Pie con navegación */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200 px-6 py-3.5 dark:border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer dark:border-slate-600 dark:text-white dark:hover:bg-white/10"
          >
            Cerrar
          </button>
          <span className="flex-1" />
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setActiva(SECCIONES[idx - 1].id)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200 px-4 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 cursor-pointer dark:border-slate-600 dark:text-white dark:hover:bg-white/10"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Sección anterior
          </button>
          <button
            type="button"
            disabled={idx === SECCIONES.length - 1}
            onClick={() => setActiva(SECCIONES[idx + 1].id)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200 px-4 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 cursor-pointer dark:border-slate-600 dark:text-white dark:hover:bg-white/10"
          >
            Sección siguiente <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={editar}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white transition-colors hover:bg-[#14365C] cursor-pointer"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Editar registro
          </button>
        </div>
      </div>
    </div>
  );
};
