/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Eye,
  ClipboardCheck,
  History,
  FileText,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  CheckCheck,
  Clock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { ValidacionService } from '../../../services/validacionService';
import { useAuth } from '../../../context/AuthContext';
import { claseEstadoSolicitud, clasePrioridad } from '../../../components/siil/estados';

interface ValidacionTablaProps {
  solicitudes: Solicitud[];
  onIniciarRevision: (solicitud: Solicitud) => void;
  onVerDetalle: (solicitud: Solicitud) => void;
  onVerHistorial: (solicitud: Solicitud) => void;
}

export const ValidacionTabla: React.FC<ValidacionTablaProps> = ({
  solicitudes,
  onIniciarRevision,
  onVerDetalle,
  onVerHistorial,
}) => {
  const { user } = useAuth();
  const puedeValidar = ValidacionService.puedeValidarSolicitudes(user);

  // Pagination state
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 10;

  const totalPaginas = Math.ceil(solicitudes.length / elementosPorPagina) || 1;
  const indiceInicio = (paginaActual - 1) * elementosPorPagina;
  const solicitudesPagina = solicitudes.slice(indiceInicio, indiceInicio + elementosPorPagina);

  const getEstadoBadge = claseEstadoSolicitud;

  const getPrioridadBadge = clasePrioridad;

  if (solicitudes.length === 0) {
    return (
      <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-[#E8F2FA] dark:bg-white/10 text-[#0B2340] flex items-center justify-center mx-auto">
          <FileText className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1">
            No hay solicitudes pendientes de validación.
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            No hay registros de solicitudes enviadas a revisión que coincidan con los filtros seleccionados. Las solicitudes completadas desde la Sección 2 aparecerán en este panel para dictamen técnico.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-slate-50 dark:bg-[#0D2A47] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700 text-[11px]">
            <tr>
              <th className="px-5 py-3.5">Folio Identificador</th>
              <th className="px-5 py-3.5">Fecha</th>
              <th className="px-5 py-3.5">Solicitante</th>
              <th className="px-5 py-3.5">Institución / Entidad</th>
              <th className="px-5 py-3.5">Tipo / Prioridad</th>
              <th className="px-5 py-3.5">Resumen de Productos</th>
              <th className="px-5 py-3.5">Estado Dictamen</th>
              <th className="px-5 py-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700 font-medium">
            {solicitudesPagina.map((s) => {
              const totalUnidades = s.items.reduce((acc, curr) => acc + curr.cantidadSolicitada, 0);

              return (
                <tr
                  key={s.id}
                  className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                >
                  {/* Folio */}
                  <td className="px-5 py-4">
                    <button
                      onClick={() => onVerDetalle(s)}
                      className="font-mono font-semibold text-[#0B2340] dark:text-[#8FBFE3] hover:underline cursor-pointer block text-xs text-left"
                    >
                      {s.folio}
                    </button>
                    {s.consecutivoInterno && (
                      <span className="text-[10px] text-slate-400 font-mono block">
                        {s.consecutivoInterno}
                      </span>
                    )}
                  </td>

                  {/* Fecha */}
                  <td className="px-5 py-4 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                    {s.fechaSolicitud}
                  </td>

                  {/* Solicitante */}
                  <td className="px-5 py-4">
                    <div className="font-bold text-slate-900 dark:text-white">{s.solicitanteNombre}</div>
                    <div className="text-[10.5px] text-slate-500 truncate max-w-[180px]">
                      {s.solicitanteCargo}
                    </div>
                  </td>

                  {/* Institución / Entidad */}
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{s.institucion}</div>
                    <div className="text-[10.5px] text-slate-500 font-medium">{s.entidadFederativa}</div>
                  </td>

                  {/* Tipo / Prioridad */}
                  <td className="px-5 py-4">
                    <div className="text-slate-800 dark:text-slate-200 font-semibold">{s.tipoSolicitud}</div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] mt-1 ${getPrioridadBadge(
                        s.prioridad
                      )}`}
                    >
                      {s.prioridad}
                    </span>
                  </td>

                  {/* Resumen de Productos */}
                  <td className="px-5 py-4">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {s.items.length} producto(s)
                    </span>
                    <span className="block text-[10.5px] text-slate-500 font-mono">
                      {totalUnidades} unidad(es) sol.
                    </span>
                  </td>

                  {/* Estado Badge */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getEstadoBadge(
                        s.estado
                      )}`}
                    >
                      {s.estado === 'Pendiente de validación' && <Clock className="w-3.5 h-3.5" />}
                      {s.estado === 'En revisión' && <Eye className="w-3.5 h-3.5 text-sky-600" />}
                      {s.estado === 'Autorizada' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      {s.estado === 'Autorizada parcialmente' && <CheckCheck className="w-3.5 h-3.5 text-teal-600" />}
                      {s.estado === 'Requiere ajuste' && <RotateCcw className="w-3.5 h-3.5 text-orange-600" />}
                      {s.estado === 'Rechazada' && <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                      <span>{s.estado}</span>
                    </span>
                  </td>

                  {/* Acciones */}
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Botón Dictaminar / Revisar */}
                      {puedeValidar && (s.estado === 'Pendiente de validación' || s.estado === 'En revisión') && (
                        <button
                          onClick={() => onIniciarRevision(s)}
                          className="inline-flex h-10 items-center gap-1.5 px-4 rounded-full bg-[#0B2340] hover:bg-[#14365C] dark:bg-[#0B2340] text-white font-bold text-[13px] transition-all cursor-pointer"
                          title="Iniciar o continuar dictamen técnico de validación"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>{s.estado === 'En revisión' ? 'Continuar' : 'Dictaminar'}</span>
                        </button>
                      )}

                      {/* Ver dictamen final de validación (o ver detalle) */}
                      <button
                        onClick={() => onVerDetalle(s)}
                        className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-transparent hover:bg-slate-50 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                        title="Ver detalle de la solicitud y dictamen registrado" aria-label="Ver detalle"
                      >
                        <Eye className="w-4 h-4 text-slate-500" />
                      </button>

                      {/* Ver Historial */}
                      <button
                        onClick={() => onVerHistorial(s)}
                        className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-transparent hover:bg-slate-50 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                        aria-label="Historial" title="Consultar historial de cambios y bitácora de dictamen"
                      >
                        <History className="w-4 h-4 text-slate-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <span className="text-xs text-slate-500 font-medium">
          Página <strong className="text-slate-900 dark:text-white font-mono">{paginaActual}</strong> de {totalPaginas}
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
            aria-label="Página anterior"
            disabled={paginaActual === 1}
            className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-transparent text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPaginaActual((prev) => Math.min(totalPaginas, prev + 1))}
            aria-label="Página siguiente"
            disabled={paginaActual === totalPaginas}
            className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-transparent text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
