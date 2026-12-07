/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, Power, CheckCircle2, X } from 'lucide-react';
import { CluesRecord } from '../../../types/clues';

interface ModalConfirmacionCluesProps {
  isOpen: boolean;
  onClose: () => void;
  record: CluesRecord | null;
  onConfirmar: () => void;
}

export const ModalConfirmacionClues: React.FC<ModalConfirmacionCluesProps> = ({
  isOpen,
  onClose,
  record,
  onConfirmar,
}) => {
  if (!isOpen || !record) return null;

  const vaADesactivar = record.activo;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white ${
                vaADesactivar ? 'bg-amber-600' : 'bg-emerald-600'
              }`}
            >
              {vaADesactivar ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            </div>
            <h3 className="text-base font-extrabold text-[#0E2A47] dark:text-white">
              {vaADesactivar ? 'Desactivar Registro CLUES' : 'Reactivar Registro CLUES'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3 text-xs leading-relaxed">
          <p className="text-slate-700 dark:text-slate-300">
            ¿Confirmas que deseas {vaADesactivar ? 'desactivar' : 'reactivar'} el registro de la unidad de salud{' '}
            <strong className="font-bold text-[#0E2A47] dark:text-white">{record.nombreUnidad}</strong> con clave CLUES{' '}
            <span className="font-mono font-bold text-[#0B2340]">{record.clues}</span>?
          </p>

          <div
            className={`p-3 rounded-xl border text-[11px] font-medium ${
              vaADesactivar
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 text-amber-800 dark:text-amber-300'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-800 dark:text-emerald-300'
            }`}
          >
            {vaADesactivar
              ? 'El registro se marcará como inactivo pero no se eliminará físicamente. Podrás reactivarlo en cualquier momento.'
              : 'El registro volverá a estar disponible como unidad activa en el catálogo general.'}
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              onConfirmar();
              onClose();
            }}
            className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              vaADesactivar ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{vaADesactivar ? 'Desactivar Registro' : 'Reactivar Registro'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
