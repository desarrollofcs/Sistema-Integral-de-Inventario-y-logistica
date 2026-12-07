/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AlertTriangle, X, ShieldAlert, RotateCcw } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

interface ConfirmarReinicioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmar: () => void;
}

export const ConfirmarReinicioModal: React.FC<ConfirmarReinicioModalProps> = ({
  isOpen,
  onClose,
  onConfirmar,
}) => {
  const { user } = useAuth();
  const [textoConfirmacion, setTextoConfirmacion] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const esAdmin = user?.role === 'Administrador del Sistema SIIL';

  const handleEjecutar = () => {
    if (!esAdmin) {
      setError('Acción restringida: Solo el Administrador del Sistema SIIL puede autorizar el reinicio de datos.');
      return;
    }
    if (textoConfirmacion.trim().toUpperCase() !== 'REINICIAR') {
      setError('Debes escribir la palabra REINICIAR exactamente para confirmar.');
      return;
    }
    onConfirmar();
    onClose();
    setTextoConfirmacion('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Reinicio de inventario
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Esta acción eliminará las existencias y movimientos temporales registrados en el módulo de Inventario en este navegador. El <strong>Catálogo Maestro oficial y las identidades permanecen intactos</strong>.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1.5 pt-1">
          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
            Escribe <span className="font-mono text-rose-600 font-extrabold">REINICIAR</span> para autorizar:
          </label>
          <input
            type="text"
            value={textoConfirmacion}
            onChange={(e) => {
              setTextoConfirmacion(e.target.value);
              setError(null);
            }}
            placeholder="REINICIAR"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold tracking-widest text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleEjecutar}
            disabled={textoConfirmacion.trim().toUpperCase() !== 'REINICIAR'}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Confirmar Reinicio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
