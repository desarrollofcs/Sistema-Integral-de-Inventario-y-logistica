/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, AlertTriangle, Save } from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { OrdenPreparacion, DespachoEnvio, IncidenciaEnvio, TipoIncidenciaEnvio } from '../../../types/envios';

interface ModalRegistrarIncidenciaProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud;
  orden?: OrdenPreparacion;
  envio?: DespachoEnvio;
  onGuardarIncidencia: (incidencia: Partial<IncidenciaEnvio>) => void;
}

export const ModalRegistrarIncidencia: React.FC<ModalRegistrarIncidenciaProps> = ({
  isOpen,
  onClose,
  solicitud,
  orden,
  envio,
  onGuardarIncidencia,
}) => {
  if (!isOpen) return null;

  const [tipo, setTipo] = useState<TipoIncidenciaEnvio>('Producto dañado');
  const [descripcion, setDescripcion] = useState('');
  const [productoCodigo, setProductoCodigo] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGuardar = () => {
    setErrorMsg(null);
    if (!descripcion.trim() || descripcion.trim().length < 5) {
      setErrorMsg('Debe detallar la descripción de la incidencia (mínimo 5 caracteres).');
      return;
    }

    onGuardarIncidencia({
      solicitudId: solicitud.id,
      folioSolicitud: solicitud.folio,
      ordenId: orden?.id,
      envioId: envio?.id,
      tipo,
      descripcion,
      productoCodigo: productoCodigo || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="siil-cat bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#0B2340] dark:bg-[#0B2340] text-white flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
                Registrar Incidencia Logística
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Folio: <span className="font-bold text-rose-600">{solicitud.folio}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Cerrar" className="h-10 w-10 shrink-0 grid place-items-center rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-700 dark:text-rose-300 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
              Tipo de Incidencia (Sección 11)
            </label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoIncidenciaEnvio)}
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200 font-semibold"
            >
              <option value="Producto faltante">Producto faltante</option>
              <option value="Cantidad incorrecta">Cantidad incorrecta</option>
              <option value="Producto dañado">Producto dañado</option>
              <option value="Número de serie incorrecto">Número de serie incorrecto</option>
              <option value="Problemas de empaquetado">Problemas de empaquetado</option>
              <option value="Diferencias documentales">Diferencias documentales</option>
              <option value="Incidencias de transporte">Incidencias de transporte</option>
              <option value="Otra observación logística">Otra observación logística</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
              Código de Producto Afectado (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ej. SIIL-P0001-0001"
              value={productoCodigo}
              onChange={(e) => setProductoCodigo(e.target.value)}
              className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
              Descripción Detallada de la Anomalía / Incidencia
            </label>
            <textarea
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describa el hallazgo u observación detectada durante la preparación o empaque..."
              className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <button
            onClick={onClose}
            className="min-h-11 px-5 rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 text-sm font-bold hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleGuardar}
            className="min-h-11 px-6 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            Registrar Incidencia
          </button>
        </div>
      </div>
    </div>
  );
};
