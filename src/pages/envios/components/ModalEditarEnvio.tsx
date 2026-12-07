/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, ShieldCheck, Edit3, Truck, FileText, Calendar, User, Save } from 'lucide-react';
import { DespachoEnvio, EtapaLineaTiempoEnvio } from '../../../types/envios';

interface ModalEditarEnvioProps {
  isOpen: boolean;
  onClose: () => void;
  envio: DespachoEnvio;
  onGuardarCambios: (envioId: string, datos: Partial<DespachoEnvio>) => void;
}

export const ModalEditarEnvio: React.FC<ModalEditarEnvioProps> = ({
  isOpen,
  onClose,
  envio,
  onGuardarCambios,
}) => {
  const [transportista, setTransportista] = useState(envio.transportista || '');
  const [numeroGuia, setNumeroGuia] = useState(envio.numeroGuia || '');
  const [tipoEntrega, setTipoEntrega] = useState(envio.tipoEntrega || 'Directa a Unidad de Salud');
  const [responsableDespacho, setResponsableDespacho] = useState(envio.responsableDespacho || '');
  const [fechaDespacho, setFechaDespacho] = useState(envio.fechaDespacho || '');
  const [etapaActual, setEtapaActual] = useState<EtapaLineaTiempoEnvio | string>(envio.etapaActual || envio.estado || 'En movimiento');
  const [observaciones, setObservaciones] = useState(envio.observaciones || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGuardarCambios(envio.id, {
      transportista,
      numeroGuia,
      tipoEntrega,
      responsableDespacho,
      fechaDespacho,
      etapaActual: etapaActual as any,
      estado: etapaActual === 'Entregado' ? 'Entregado' : 'Despachado',
      observaciones,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="siil-cat bg-white dark:bg-[#10304F] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header con insignia de Administrador */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#0B2340] dark:bg-[#0B2340] text-white flex items-center justify-center">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
                  Modificar Registro de Envío
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4E0] text-[#8A5300]">
                  <ShieldCheck className="w-3 h-3" />
                  Administrador SIIL
                </span>
              </div>
              <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
                Folio: <span className="font-mono font-semibold text-[#0B2340] dark:text-[#8FBFE3]">{envio.folioSolicitud}</span> · ID: {envio.id}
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

        {/* Mensaje Informativo */}
        <div className="bg-sky-50 dark:bg-sky-950/40 border-b border-sky-100 dark:border-sky-900/50 p-3.5 px-6 flex items-start gap-2 text-xs text-sky-800 dark:text-sky-300">
          <ShieldCheck className="w-4 h-4 text-[#0B2340] shrink-0 mt-0.5" />
          <span>
            Como <strong>Administrador del Sistema SIIL</strong>, puedes modificar los datos logísticos de este envío despachado. Los cambios se guardarán permanentemente en el sistema.
          </span>
        </div>

        {/* Formulario de Edición */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Transportista */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Transportista / Empresa Logística
              </label>
              <div className="relative">
                <Truck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={transportista}
                  onChange={(e) => setTransportista(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340] outline-hidden"
                  placeholder="Ej. Transportes Logísticos FCS Central"
                  required
                />
              </div>
            </div>

            {/* Número de Guía */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Número de Guía / Rastreo
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={numeroGuia}
                  onChange={(e) => setNumeroGuia(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold focus:ring-2 focus:ring-[#0B2340] outline-hidden"
                  placeholder="Ej. FCS-CDMX-889911"
                  required
                />
              </div>
            </div>

            {/* Tipo de Entrega */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Tipo de Entrega
              </label>
              <select
                value={tipoEntrega}
                onChange={(e) => setTipoEntrega(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340] outline-hidden"
              >
                <option value="Directa a Unidad de Salud">Directa a Unidad de Salud</option>
                <option value="Punto Concentrador Estatal">Punto Concentrador Estatal</option>
                <option value="Directa a Jurisdicción Sanitaria">Directa a Jurisdicción Sanitaria</option>
                <option value="Entrega Especial / Resguardo">Entrega Especial / Resguardo</option>
              </select>
            </div>

            {/* Responsable de Despacho */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Responsable de Despacho
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={responsableDespacho}
                  onChange={(e) => setResponsableDespacho(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340] outline-hidden"
                  placeholder="Nombre del responsable"
                  required
                />
              </div>
            </div>

            {/* Fecha y Hora de Despacho */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Fecha y Hora de Despacho
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={fechaDespacho}
                  onChange={(e) => setFechaDespacho(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-[#0B2340] outline-hidden"
                  placeholder="YYYY-MM-DD HH:MM"
                  required
                />
              </div>
            </div>

            {/* Etapa Logística */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Etapa Logística Actual
              </label>
              <select
                value={etapaActual}
                onChange={(e) => setEtapaActual(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-[#0B2340] outline-hidden"
              >
                <option value="Listo para despacho">Etapa 1: Listo para despacho</option>
                <option value="Revisado por Logística">Etapa 2: Revisado por Logística</option>
                <option value="En movimiento">Etapa 3: En movimiento</option>
                <option value="Entregado">Etapa 4: Entregado (Recepción Conforme)</option>
              </select>
            </div>
          </div>

          {/* Observaciones */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Observaciones Logísticas / Comentarios de Administrador
            </label>
            <textarea
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340] outline-hidden resize-none"
              placeholder="Notas de ajuste o justificación de modificación de envío..."
            />
          </div>

          {/* Botones de Acción */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold transition-colors cursor-pointer shadow-md inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Guardar Cambios de Envío
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
