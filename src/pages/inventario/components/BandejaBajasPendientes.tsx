/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  ChevronDown,
  ChevronUp,
  Eye,
  X,
  History,
} from 'lucide-react';
import { SolicitudBajaInventario } from '../../../types/inventario';
import { normalizarNombreBodega } from '../../../data/inventarioInitialData';
import { useInventario } from '../../../context/InventarioContext';
import { useAuth } from '../../../context/AuthContext';

interface BandejaBajasPendientesProps {
  solicitudes: SolicitudBajaInventario[];
}

export const BandejaBajasPendientes: React.FC<BandejaBajasPendientesProps> = ({ solicitudes }) => {
  const { autorizarBaja, rechazarBaja } = useInventario();
  const { user } = useAuth();

  const [tab, setTab] = useState<'pendientes' | 'resueltas'>('pendientes');
  const [modalAccion, setModalAccion] = useState<{
    tipo: 'autorizar' | 'rechazar';
    solicitud: SolicitudBajaInventario;
  } | null>(null);
  const [solicitudVisualizar, setSolicitudVisualizar] = useState<SolicitudBajaInventario | null>(null);
  const [observaciones, setObservaciones] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pendientes = solicitudes.filter((s) => s.estado === 'Pendiente de autorización');
  const resueltas = solicitudes.filter((s) => s.estado !== 'Pendiente de autorización');

  const listaActual = tab === 'pendientes' ? pendientes : resueltas;

  const handleConfirmarAccion = () => {
    if (!modalAccion) return;
    const resolutor = user?.name || 'Ing. Enrique Juárez Mora (Administrador SIIL)';

    if (modalAccion.tipo === 'autorizar') {
      autorizarBaja(modalAccion.solicitud.id, resolutor, observaciones.trim());
    } else {
      rechazarBaja(modalAccion.solicitud.id, resolutor, observaciones.trim());
    }

    setModalAccion(null);
    setObservaciones('');
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs overflow-hidden">
      {/* Header with Title and Tabs */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Bandeja de Autorización de Bajas
              </h2>
              {pendientes.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white animate-pulse">
                  {pendientes.length} por dictaminar
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Revisión técnica de solicitudes de baja por Administrador SIIL y Logística (Flujo 2).
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex rounded-xl p-1 bg-slate-200/80 dark:bg-slate-800 self-start sm:self-auto">
          <button
            onClick={() => setTab('pendientes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              tab === 'pendientes'
                ? 'bg-white dark:bg-slate-900 text-[#0B2340] shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Pendientes ({pendientes.length})
          </button>
          <button
            onClick={() => setTab('resueltas')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              tab === 'resueltas'
                ? 'bg-white dark:bg-slate-900 text-[#0B2340] shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Dictaminadas ({resueltas.length})
          </button>
        </div>
      </div>

      {/* Body content */}
      <div className="p-4 sm:p-5">
        {listaActual.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {tab === 'pendientes'
                ? 'No hay solicitudes de baja pendientes de autorización'
                : 'Aún no se han dictaminado solicitudes de baja'}
            </h3>
            <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
              {tab === 'pendientes'
                ? 'Cuando un usuario solicite dar de baja una existencia o activo físico, aparecerá en esta bandeja para su dictaminación.'
                : 'El historial de autorizaciones y rechazos de bajas permanecerá registrado aquí con fines de auditoría.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {listaActual.map((sol) => {
              const isExpanded = expandedId === sol.id;
              const isPendiente = sol.estado === 'Pendiente de autorización';
              const isAutorizada = sol.estado === 'Autorizada';

              return (
                <div
                  key={sol.id}
                  className={`rounded-2xl border transition-all ${
                    isPendiente
                      ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50/20 dark:bg-amber-950/20'
                      : isAutorizada
                      ? 'border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/20 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20'
                  }`}
                >
                  <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                          {sol.folio}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isPendiente
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                              : isAutorizada
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                              : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                          }`}
                        >
                          {sol.estado}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">
                          {sol.fechaSolicitud}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{sol.productoNombre}</span>
                        <span className="font-mono text-slate-500 font-normal">
                          ({sol.productoCodigo})
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                        <span>Ubicación en Bodega: {normalizarNombreBodega(sol.almacen)}</span>
                        <span>•</span>
                        <span>Ubicación física interna: {sol.ubicacion}</span>
                        <span>•</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          Cantidad a dar de baja: {sol.cantidad} unidad(es)
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {isPendiente ? (
                        <>
                          <button
                            onClick={() =>
                              setModalAccion({ tipo: 'autorizar', solicitud: sol })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Autorizar baja</span>
                          </button>
                          <button
                            onClick={() =>
                              setModalAccion({ tipo: 'rechazar', solicitud: sol })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950 text-xs font-bold cursor-pointer transition-all"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Rechazar</span>
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSolicitudVisualizar(sol)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-[#0B2340] dark:text-sky-400 border border-sky-200 dark:border-sky-800 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                            title="Visualizar detalle completo e historial de reingresos y periodos de uso"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visualizar</span>
                          </button>
                          <div className="text-[11px] text-right text-slate-400 hidden sm:block">
                            <div>Dictaminó: {sol.resolutor || 'Administrador SIIL'}</div>
                            <div>Fecha: {sol.fechaResolucion}</div>
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => setExpandedId(isExpanded ? null : sol.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        aria-label="Ver detalles"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-1 text-xs border-t border-slate-200/60 dark:border-slate-800 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Motivo Declarado
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {sol.motivo}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Solicitante
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">
                            {sol.solicitante}
                          </span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Justificación Técnica
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 italic bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                          "{sol.justificacion}"
                        </p>
                      </div>

                      {sol.idSiilAfectados && sol.idSiilAfectados.length > 0 && (
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                            Identificadores SIIL Afectados
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {sol.idSiilAfectados.map((id) => (
                              <span
                                key={id}
                                className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300"
                              >
                                {id}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {sol.observacionesResolucion && (
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Dictamen y Observaciones del Administrador SIIL
                          </span>
                          <p className="text-slate-700 dark:text-slate-300 font-medium">
                            {sol.observacionesResolucion}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Modal for Authorize / Reject */}
      {modalAccion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  modalAccion.tipo === 'autorizar'
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600'
                    : 'bg-rose-100 dark:bg-rose-950/70 text-rose-600'
                }`}
              >
                {modalAccion.tipo === 'autorizar' ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <XCircle className="w-5 h-5" />
                )}
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {modalAccion.tipo === 'autorizar'
                    ? '¿Autorizar baja definitiva de existencia?'
                    : '¿Rechazar solicitud de baja?'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {modalAccion.tipo === 'autorizar'
                    ? `Se reducirá la existencia física disponible en ${modalAccion.solicitud.cantidad} unidad(es) y se marcarán los registros con estado "Baja autorizada". Ningún dato histórico será eliminado.`
                    : 'La existencia física conservará su estado Disponible inalterado y se registrará el dictamen de rechazo en la bitácora.'}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Observaciones del dictamen
              </label>
              <textarea
                rows={3}
                placeholder={
                  modalAccion.tipo === 'autorizar'
                    ? 'Nota técnica de autorización institucional...'
                    : 'Motivo técnico por el cual no procede la baja...'
                }
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setModalAccion(null)}
                className="px-3.5 py-2 rounded-xl text-slate-500 hover:text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarAccion}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow-md cursor-pointer transition-all ${
                  modalAccion.tipo === 'autorizar'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {modalAccion.tipo === 'autorizar'
                  ? 'Confirmar Autorización'
                  : 'Confirmar Rechazo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL VISUALIZAR BAJA E HISTORIAL DE REINGRESOS */}
      {solicitudVisualizar && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 animate-in fade-in zoom-in duration-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-900 text-white flex items-center justify-center shadow-sm">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                      Baja Definitiva Registrada
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      {solicitudVisualizar.folio}
                    </span>
                  </div>
                  <h3 className="font-black text-slate-900 dark:text-white text-lg">
                    {solicitudVisualizar.productoNombre}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSolicitudVisualizar(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-xs">
              {/* Identificación y Serie */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <div>
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">Marca / Modelo</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-sm block mt-0.5">
                    {solicitudVisualizar.marca || 'N/D'} {solicitudVisualizar.modelo ? `- ${solicitudVisualizar.modelo}` : ''}
                  </span>
                </div>
                <div>
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">Número de Serie (S/N)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white text-sm block mt-0.5">
                    {solicitudVisualizar.seriesAfectadas?.join(', ') || 'N/D'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">ID Activo SIIL</span>
                  <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 text-sm block mt-0.5">
                    {solicitudVisualizar.idSiilAfectados?.join(', ') || 'N/D'}
                  </span>
                </div>
              </div>

              {/* Justificación y Motivo de Baja */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase text-slate-400">Motivo de Baja</span>
                    <span className="font-bold text-rose-700 dark:text-rose-400 block mt-0.5">
                      {solicitudVisualizar.motivo}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase text-slate-400">Dictaminó</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300 block mt-0.5">
                      {solicitudVisualizar.resolutor || 'Administrador SIIL'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1">
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">Justificación Técnica Formal</span>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700">
                    "{solicitudVisualizar.justificacion}"
                  </p>
                </div>

                {solicitudVisualizar.observacionesResolucion && (
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1">
                    <span className="block text-[10.5px] font-bold uppercase text-slate-400">Observaciones de Resolución</span>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">
                      {solicitudVisualizar.observacionesResolucion}
                    </p>
                  </div>
                )}
              </div>

              {/* Historial de Reingresos y Periodos de Uso en Distintas Unidades */}
              <div className="space-y-3">
                <span className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 tracking-wider flex items-center gap-1.5">
                  <History className="w-4 h-4 text-sky-500" />
                  Historial de Reingresos y Unidades de Uso Previo ({solicitudVisualizar.historialReingresos?.length || 0})
                </span>

                {(!solicitudVisualizar.historialReingresos || solicitudVisualizar.historialReingresos.length === 0) ? (
                  <p className="text-xs text-slate-400 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    Este equipo no registró reingresos previos antes de su baja.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {solicitudVisualizar.historialReingresos.map((reingreso, idx) => (
                      <div key={reingreso.id || idx} className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 shadow-2xs">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-sky-600 dark:text-sky-400 flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5" />
                            Ciclo #{idx + 1}: {reingreso.unidadSalud}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                            {reingreso.periodoUso}
                          </span>
                        </div>
                        <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                          <div><strong className="text-slate-400 uppercase text-[10px]">Motivo de Reingreso:</strong> {reingreso.motivoReingreso}</div>
                          <div><strong className="text-slate-400 uppercase text-[10px]">Diagnóstico Técnico:</strong> {reingreso.diagnostico}</div>
                          <div className="text-[11px] text-slate-500">Técnico responsable: <strong>{reingreso.tecnico}</strong></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSolicitudVisualizar(null)}
                className="px-5 py-2.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold shadow-md cursor-pointer transition-all"
              >
                Cerrar Detalle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
