/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, History, Clock, User, ArrowRight } from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';

interface HistorialSolicitudModalProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud | null;
}

export const HistorialSolicitudModal: React.FC<HistorialSolicitudModalProps> = ({
  isOpen,
  onClose,
  solicitud,
}) => {
  if (!isOpen || !solicitud) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-100 dark:bg-sky-950/70 text-[#0B2340] flex items-center justify-center font-bold">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                Historial de Cambios y Trazabilidad
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950 text-[#0B2340] border border-sky-200 dark:border-sky-800">
                  {solicitud.folio}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bitácora inmutable de eventos, modificaciones y estados de la solicitud.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-4">
          {solicitud.historial.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No hay eventos registrados en el historial de esta solicitud.
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-6">
              {solicitud.historial.map((item, idx) => (
                <div key={item.id || idx} className="relative pl-6">
                  {/* Circle dot on timeline */}
                  <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-[#0B2340] flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#0B2340]" />
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {item.accion}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {item.fechaHora}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.usuario}</span>
                    </div>

                    {(item.estadoAnterior || item.estadoNuevo) && (
                      <div className="flex items-center gap-2 pt-1 text-xs">
                        {item.estadoAnterior && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px]">
                            {item.estadoAnterior}
                          </span>
                        )}
                        {item.estadoAnterior && item.estadoNuevo && (
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        {item.estadoNuevo && (
                          <span className="px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950 text-[#0B2340] dark:text-sky-300 font-bold text-[11px]">
                            {item.estadoNuevo}
                          </span>
                        )}
                      </div>
                    )}

                    {item.observaciones && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 italic pt-1">
                        "{item.observaciones}"
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer"
          >
            Cerrar Historial
          </button>
        </div>
      </div>
    </div>
  );
};
