/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useCatalogo } from '../../../context/CatalogoContext';
import { SolicitudCatalogo } from '../../../types/catalogo';
import {
  X,
  FileCheck2,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Mail,
  FileText,
  ShieldCheck,
  Search,
} from 'lucide-react';

interface SolicitudesModalProps {
  isOpen: boolean;
  onClose: () => void;
  filtroInicialTipo?: 'Alta de producto' | 'Baja de producto';
}

export const SolicitudesModal: React.FC<SolicitudesModalProps> = ({
  isOpen,
  onClose,
  filtroInicialTipo,
}) => {
  const {
    solicitudes,
    autorizarSolicitud,
    rechazarSolicitud,
    demoRole,
  } = useCatalogo();

  const [filtroTipo, setFiltroTipo] = useState<string>(filtroInicialTipo || 'TODAS');
  const [filtroEstado, setFiltroEstado] = useState<string>('TODAS');
  const [busqueda, setBusqueda] = useState('');
  const [expandedFolio, setExpandedFolio] = useState<string | null>(null);

  // Resolution modal state
  const [accionEnCurso, setAccionEnCurso] = useState<{
    solicitud: SolicitudCatalogo;
    tipoAccion: 'autorizar' | 'rechazar';
  } | null>(null);
  const [notasResolucion, setNotasResolucion] = useState('');
  const [errorResolucion, setErrorResolucion] = useState<string | null>(null);
  const [tabActual, setTabActual] = useState<'solicitudes' | 'notificaciones'>('solicitudes');

  if (!isOpen) return null;

  const esAdmin = demoRole === 'Administrador SIIL';

  const solicitudesFiltradas = solicitudes.filter((s) => {
    if (filtroTipo !== 'TODAS' && s.tipoSolicitud !== filtroTipo) return false;
    if (filtroEstado !== 'TODAS' && s.estado !== filtroEstado) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      const matchFolio = s.folio.toLowerCase().includes(q);
      const matchSolicitante = s.solicitante.nombre.toLowerCase().includes(q);
      const matchJust = s.justificacion.toLowerCase().includes(q);
      const matchProd = s.productoNombre.toLowerCase().includes(q);
      const matchId = s.productoId ? s.productoId.toLowerCase().includes(q) : false;
      return matchFolio || matchSolicitante || matchJust || matchProd || matchId;
    }
    return true;
  });

  const handleResolver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accionEnCurso) return;
    setErrorResolucion(null);

    if (accionEnCurso.tipoAccion === 'rechazar' && (!notasResolucion.trim() || notasResolucion.trim().length < 10)) {
      setErrorResolucion('Para rechazar una solicitud debes indicar el motivo detallado (mínimo 10 caracteres).');
      return;
    }

    if (accionEnCurso.tipoAccion === 'autorizar') {
      const res = autorizarSolicitud(accionEnCurso.solicitud.folio, notasResolucion);
      if (!res.success) {
        setErrorResolucion(res.error || 'Error al autorizar la solicitud');
        return;
      }
    } else {
      const res = rechazarSolicitud(accionEnCurso.solicitud.folio, notasResolucion);
      if (!res.success) {
        setErrorResolucion(res.error || 'Error al rechazar la solicitud');
        return;
      }
    }

    setAccionEnCurso(null);
    setNotasResolucion('');
  };

  const seleccionada =
    solicitudesFiltradas.find((s) => s.folio === expandedFolio) || solicitudesFiltradas[0] || null;

  const badgeEstado = (sol: SolicitudCatalogo) => {
    const esPend = sol.estado === 'Pendiente' || sol.estado === 'En revisión';
    if (esPend)
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4E0] px-2 py-0.5 text-[11px] font-bold text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]">
          <Clock className="h-3 w-3" aria-hidden="true" /> Pendiente de autorización
        </span>
      );
    if (sol.estado === 'Autorizada')
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F4F1] px-2 py-0.5 text-[11px] font-bold text-[#00695F] dark:bg-[#0B2340]/18 dark:text-[#8FBFE3]">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Autorizada
        </span>
      );
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2 py-0.5 text-[11px] font-bold text-[#B42318] dark:bg-[#FF7878]/15 dark:text-[#FF9B9B]">
        <XCircle className="h-3 w-3" aria-hidden="true" /> {sol.estado}
      </span>
    );
  };

  const badgeTipo = (sol: SolicitudCatalogo) =>
    sol.tipoSolicitud === 'Alta de producto' ? (
      <span className="rounded-full bg-[#E8F2FA] px-2 py-0.5 text-[11px] font-bold text-[#0B2340] dark:bg-[#4FA0FF]/15 dark:text-[#8EC5FF]">{sol.tipoSolicitud}</span>
    ) : (
      <span className="rounded-full bg-[#FDECEC] px-2 py-0.5 text-[11px] font-bold text-[#B42318] dark:bg-[#FF7878]/15 dark:text-[#FF9B9B]">{sol.tipoSolicitud}</span>
    );

  const Dato: React.FC<{ k: string; v?: React.ReactNode; ancho?: boolean }> = ({ k, v, ancho }) => (
    <div className={`rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 ${ancho ? 'sm:col-span-2' : ''}`}>
      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{k}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-slate-900 break-words">{v || '—'}</dd>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="siil-solicitudes relative w-full max-w-[1200px] bg-white dark:bg-[#10304F] rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[90vh]">
        {/* Encabezado */}
        <div className="flex flex-wrap items-center gap-3 px-6 py-4 border-b border-slate-200">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#E8F2FA] text-[#0B2340] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
            <FileCheck2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-[240px] flex-1">
            <h3 className="siil-display text-xl text-slate-900">Solicitudes del Catálogo Maestro</h3>
            <p className="text-[13px] text-slate-500">
              Flujo de control oficial de propuestas de alta y desactivación de productos · {solicitudes.length} registradas
            </p>
          </div>
          {esAdmin ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F4F1] px-3 py-1.5 text-xs font-bold text-[#00695F] dark:bg-[#0B2340]/18 dark:text-[#8FBFE3]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Administrador SIIL · habilitado para autorizar
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E0] px-3 py-1.5 text-xs font-bold text-[#8A5300]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {demoRole} · autorizaciones reservadas a Administrador SIIL
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar solicitudes"
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pestañas, búsqueda y filtros en una sola barra */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-200 bg-slate-50 px-6 py-3">
          <div role="tablist" className="flex gap-1 rounded-full bg-slate-100 p-1">
            <button
              type="button"
              role="tab"
              aria-selected={tabActual === 'solicitudes'}
              onClick={() => setTabActual('solicitudes')}
              className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-bold transition-colors ${
                tabActual === 'solicitudes' ? 'bg-white text-slate-900 shadow-xs dark:bg-[#143A5E]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Solicitudes
              <span className="rounded-full bg-[#FFF4E0] px-2 text-[11px] text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]">
                {solicitudes.filter((s) => s.estado === 'Pendiente' || s.estado === 'En revisión').length} pendientes
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tabActual === 'notificaciones'}
              onClick={() => setTabActual('notificaciones')}
              className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-bold transition-colors ${
                tabActual === 'notificaciones' ? 'bg-white text-slate-900 shadow-xs dark:bg-[#143A5E]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Buzón de notificaciones
              <span className="rounded-full bg-sky-100 px-2 text-[11px] text-sky-800">
                {solicitudes.filter((s) => s.notificacion).length}
              </span>
            </button>
          </div>

          {tabActual === 'solicitudes' && (
            <>
              <div className="relative min-w-[220px] flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Buscar solicitudes"
                  placeholder="Buscar por folio, solicitante, producto o justificación..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <select
                aria-label="Filtrar por tipo"
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="TODAS">Todos los tipos</option>
                <option value="Alta de producto">Alta de producto</option>
                <option value="Baja de producto">Baja de producto</option>
              </select>
              <select
                aria-label="Filtrar por estado"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="TODAS">Todos los estados</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Autorizada">Autorizada</option>
                <option value="Rechazada">Rechazada</option>
              </select>
            </>
          )}
        </div>

        {/* Cuerpo */}
        <div className="flex min-h-0 flex-1">
          {tabActual === 'notificaciones' ? (
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-sm flex items-start gap-3">
                <Mail className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">Buzón Institucional de Notificaciones SIIL</p>
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">
                      Notificación interna
                    </span>
                  </div>
                  <p className="text-slate-600 text-[13px]">
                    Las solicitudes y resoluciones generan avisos institucionales dirigidos al Administrador del SIIL, <strong>Enrique Juárez Mora</strong> (<code>ejmora@fundacioncarlosslim.org</code>), y a las cuentas operativas solicitantes sin ejecutar envíos SMTP externos en esta maqueta.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {solicitudes.map((sol) => (
                  <div key={sol.folio} className="p-4 rounded-2xl bg-white border border-slate-200">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-mono text-xs font-bold text-slate-500">{sol.folio}</span>
                      <span className="text-xs text-slate-500">
                        Para: <strong className="text-slate-800">{sol.notificacion.destinatario}</strong>
                      </span>
                      <span className="ml-auto text-xs text-slate-400 font-mono">{sol.notificacion.fechaEnvio || sol.fecha}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mb-1.5">{sol.notificacion.asunto}</h4>
                    <div className="p-3 bg-slate-50 rounded-xl text-xs font-mono text-slate-700 whitespace-pre-wrap border border-slate-200 max-h-48 overflow-y-auto">
                      {sol.notificacion.cuerpo}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : solicitudesFiltradas.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
              <FileText className="w-10 h-10 mb-2 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-700">No se encontraron solicitudes</p>
              <p className="text-[13px] text-slate-500 mt-1">Ajusta los filtros de búsqueda</p>
            </div>
          ) : (
            <>
              {/* Lista compacta */}
              <ul className="w-full shrink-0 overflow-y-auto border-r border-slate-200 md:w-[380px] lg:w-[420px]" aria-label="Lista de solicitudes">
                {solicitudesFiltradas.map((sol) => {
                  const activa = seleccionada?.folio === sol.folio;
                  return (
                    <li key={sol.folio}>
                      <button
                        type="button"
                        onClick={() => setExpandedFolio(sol.folio)}
                        aria-current={activa ? 'true' : undefined}
                        className={`block w-full border-b border-slate-200 px-5 py-3.5 text-left transition-colors ${
                          activa ? 'bg-[#E8F2FA] dark:bg-[#143A5E]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-slate-500">{sol.folio}</span>
                          {badgeTipo(sol)}
                          <span className="ml-auto text-xs text-slate-500">{sol.fecha}</span>
                        </div>
                        <p className="mt-1.5 text-[15px] font-bold leading-snug text-slate-900">
                          {sol.productoNombre} {sol.productoId ? `[${sol.productoId}]` : ''}
                        </p>
                        <p className="mt-0.5 text-[13px] text-slate-500">
                          {sol.solicitante.nombre} · {sol.solicitante.rol}
                        </p>
                        <div className="mt-2">{badgeEstado(sol)}</div>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Detalle de la solicitud seleccionada */}
              {seleccionada && (
                <section aria-label="Detalle de la solicitud" className="hidden min-w-0 flex-1 overflow-y-auto p-6 md:block space-y-4">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-[240px] flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-slate-500">{seleccionada.folio}</span>
                        {badgeTipo(seleccionada)}
                        {badgeEstado(seleccionada)}
                      </div>
                      <h4 className="siil-display mt-2 text-2xl leading-tight text-slate-900">
                        {seleccionada.productoNombre} {seleccionada.productoId ? `[${seleccionada.productoId}]` : ''}
                      </h4>
                    </div>
                    {(seleccionada.estado === 'Pendiente' || seleccionada.estado === 'En revisión') && esAdmin && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setAccionEnCurso({ solicitud: seleccionada, tipoAccion: 'rechazar' })}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-rose-300 px-4 text-sm font-bold text-rose-700 hover:bg-rose-50 transition-colors"
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" /> Rechazar
                        </button>
                        <button
                          type="button"
                          onClick={() => setAccionEnCurso({ solicitud: seleccionada, tipoAccion: 'autorizar' })}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] dark:bg-[#0B2340] transition-colors"
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Autorizar
                        </button>
                      </div>
                    )}
                  </div>

                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Dato k="Solicitante" v={<>{seleccionada.solicitante.nombre}<span className="block text-xs font-normal text-slate-500">{seleccionada.solicitante.rol}</span></>} />
                    <Dato k="Fecha" v={seleccionada.fecha} />
                    <Dato k="Categoría" v={seleccionada.categoria} />
                  </dl>

                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Justificación registrada</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{seleccionada.justificacion}</p>
                    {seleccionada.motivoBaja && (
                      <p className="mt-2 text-sm text-slate-600">
                        <strong>Motivo específico de baja:</strong> {seleccionada.motivoBaja}
                      </p>
                    )}
                    {seleccionada.justificacionDiferenciacion && (
                      <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
                        <strong className="block text-[11px] uppercase tracking-wider text-amber-900 mb-0.5">
                          Diferenciación técnica y operativa (coincidencia acreditada)
                        </strong>
                        <p className="text-sm">{seleccionada.justificacionDiferenciacion}</p>
                      </div>
                    )}
                  </div>

                  {seleccionada.tipoSolicitud === 'Alta de producto' && (
                    <>
                      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
                        <Dato k="Subcategoría" v={seleccionada.subcategoria} />
                        <Dato k="Familia" v={seleccionada.familia} />
                        <Dato k="Tipo de control" v={seleccionada.tipoControl} />
                        <Dato k="Unidad de medida" v={seleccionada.unidadMedida} />
                        <Dato k="Presentación" v={seleccionada.presentacion} />
                        <Dato k="Marca" v={seleccionada.marca} />
                        <Dato k="Modelo / versión" v={seleccionada.modelo} />
                        {seleccionada.registroSanitario && <Dato k="Registro sanitario" v={<span className="font-mono">{seleccionada.registroSanitario}</span>} />}
                        {seleccionada.programaArea && <Dato k="Programa / área solicitante" v={seleccionada.programaArea} ancho />}
                        {seleccionada.descripcion && <Dato k="Descripción" v={<span className="font-normal">{seleccionada.descripcion}</span>} ancho />}
                      </dl>

                      {seleccionada.variantesPropuestas && seleccionada.variantesPropuestas.length > 0 && (
                        <div className="rounded-2xl border border-slate-200 p-4">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Variantes comerciales propuestas ({seleccionada.variantesPropuestas.length})
                          </p>
                          <ul className="mt-2 divide-y divide-slate-100">
                            {seleccionada.variantesPropuestas.map((v, vi) => (
                              <li key={vi} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                                <span className="flex items-center gap-2">
                                  <span className="font-mono text-[11px] bg-sky-50 text-[#0B2340] px-1.5 py-0.5 rounded font-bold">
                                    {v.codigoVariante || `VAR-${vi + 1}`}
                                  </span>
                                  <span className="font-semibold text-slate-900">{v.nombreVariante}</span>
                                </span>
                                <span className="text-[13px] text-slate-500">{v.unidad} · {v.presentacion}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}

                  {seleccionada.administradorResponsable && seleccionada.estado === 'Autorizada' && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold flex items-center gap-1.5 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                          Autorizada por: {seleccionada.administradorResponsable}
                        </span>
                        <span className="font-mono text-xs">{seleccionada.fechaResolucion}</span>
                      </div>
                      {seleccionada.observacionesResolucion && (
                        <p className="text-sm text-emerald-800"><strong>Notas:</strong> {seleccionada.observacionesResolucion}</p>
                      )}
                    </div>
                  )}

                  {seleccionada.estado === 'Rechazada' && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold flex items-center gap-1.5 text-sm">
                          <XCircle className="w-4 h-4 text-rose-600" aria-hidden="true" />
                          Rechazada por: {seleccionada.administradorResponsable || 'Administrador SIIL'}
                        </span>
                        <span className="font-mono text-xs">{seleccionada.fechaResolucion}</span>
                      </div>
                      {seleccionada.observacionesResolucion && (
                        <p className="text-sm text-rose-800"><strong>Causa del rechazo:</strong> {seleccionada.observacionesResolucion}</p>
                      )}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>

        {/* Resolution Dialog Modal */}
        {accionEnCurso && (
          <div className="fixed inset-0 z-60 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    accionEnCurso.tipoAccion === 'autorizar'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {accionEnCurso.tipoAccion === 'autorizar' ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    {accionEnCurso.tipoAccion === 'autorizar'
                      ? 'Confirmar Autorización Oficial'
                      : 'Rechazar Solicitud de Catálogo'}
                  </h4>
                  <p className="text-xs text-slate-600">
                    Folio: <span className="font-mono font-bold">{accionEnCurso.solicitud.folio}</span>
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                <p>
                  <strong>Tipo:</strong> {accionEnCurso.solicitud.tipoSolicitud}
                </p>
                <p>
                  <strong>Producto:</strong> {accionEnCurso.solicitud.productoNombre}
                </p>
                <p>
                  <strong>Solicitante:</strong> {accionEnCurso.solicitud.solicitante.nombre}
                </p>
                <p>
                  <strong>Justificación:</strong> {accionEnCurso.solicitud.justificacion}
                </p>
                {accionEnCurso.solicitud.justificacionDiferenciacion && (
                  <div className="mt-2 p-2 rounded bg-amber-50 border border-amber-300 text-amber-950">
                    <strong className="block text-[11px] text-amber-900 mb-0.5">
                      Diferenciación Técnica (Duplicado Acreditado):
                    </strong>
                    <p className="italic font-medium">&ldquo;{accionEnCurso.solicitud.justificacionDiferenciacion}&rdquo;</p>
                  </div>
                )}
              </div>

              <form onSubmit={handleResolver} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {accionEnCurso.tipoAccion === 'autorizar'
                      ? 'Notas u Observaciones de Aprobación (Opcional)'
                      : 'Motivo y Justificación de Rechazo (Obligatorio) *'}
                  </label>
                  <textarea
                    value={notasResolucion}
                    onChange={(e) => setNotasResolucion(e.target.value)}
                    rows={3}
                    placeholder={
                      accionEnCurso.tipoAccion === 'autorizar'
                        ? 'Indica cualquier instrucción o clave interna asignada...'
                        : 'Explica los motivos del rechazo para informar al solicitante...'
                    }
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                {errorResolucion && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{errorResolucion}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setAccionEnCurso(null);
                      setNotasResolucion('');
                      setErrorResolucion(null);
                    }}
                    className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={`px-4 py-2 text-xs font-bold rounded-lg text-white shadow-xs transition-colors ${
                      accionEnCurso.tipoAccion === 'autorizar'
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-rose-600 hover:bg-rose-700'
                    }`}
                  >
                    {accionEnCurso.tipoAccion === 'autorizar'
                      ? 'Autorizar y Publicar en Catálogo'
                      : 'Confirmar Rechazo'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
