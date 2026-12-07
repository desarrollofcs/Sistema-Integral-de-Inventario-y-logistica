/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { X, ShieldCheck, Edit3, User, Calendar, MapPin, Save, Upload, FileCheck2 } from 'lucide-react';
import { RegistroRecepcion, DocumentoAcuse } from '../../../types/entregas';
import { DespachoEnvio } from '../../../types/envios';

interface ModalEditarRecepcionProps {
  isOpen: boolean;
  onClose: () => void;
  recepcion?: RegistroRecepcion;
  envio?: DespachoEnvio;
  onGuardarCambios: (recepcionId: string, datos: Partial<RegistroRecepcion>) => void;
}

export const ModalEditarRecepcion: React.FC<ModalEditarRecepcionProps> = ({
  isOpen,
  onClose,
  recepcion,
  envio,
  onGuardarCambios,
}) => {
  const [nombreReceptor, setNombreReceptor] = useState(
    recepcion?.receptor?.nombreReceptor || (recepcion as any)?.receptorNombre || envio?.destinatario || 'Enrique Juárez Mora'
  );
  const [cargoReceptor, setCargoReceptor] = useState(
    recepcion?.receptor?.cargo || (recepcion as any)?.receptorCargo || 'Administrador del Sistema SIIL'
  );
  const [institucionUnidad, setInstitucionUnidad] = useState(
    recepcion?.receptor?.institucionUnidad || (envio ? `${envio.institucion} - ${envio.unidadSalud}` : 'IMSS BIENESTAR - Satelite')
  );
  const [puntoFisicoRecepcion, setPuntoFisicoRecepcion] = useState(
    recepcion?.puntoFisicoRecepcion || envio?.unidadSalud || 'Satelite'
  );
  const [fechaHoraEfectiva, setFechaHoraEfectiva] = useState(
    recepcion?.fechaHoraEfectiva || new Date().toISOString().replace('T', ' ').substring(0, 16)
  );
  const [estadoRecepcion, setEstadoRecepcion] = useState(
    recepcion?.estadoRecepcion || 'Recepción conforme'
  );
  const [condicionesEmpaque, setCondicionesEmpaque] = useState<'Excelente' | 'Buen estado' | 'Empaque dañado' | 'Sellos violentados'>(
    (recepcion?.condicionesEmpaque as any) || 'Excelente'
  );
  const [observaciones, setObservaciones] = useState(
    recepcion?.receptor?.observaciones || 'Recepción y validación confirmada por Administrador SIIL.'
  );

  const [acuseDocumento, setAcuseDocumento] = useState<DocumentoAcuse | undefined>(
    recepcion?.documentoAcuseFirmado || (envio as any)?.documentoAcuseFirmado
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleAcuseFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAcuseDocumento({
        id: `ACU-DOC-${Date.now()}`,
        nombreArchivo: file.name,
        tipoArchivo: ext,
        tamanoFormateado: `${(file.size / 1024).toFixed(0)} KB`,
        fechaSubida: new Date().toISOString().replace('T', ' ').substring(0, 16),
        usuarioSubida: 'Administrador SIIL',
        urlOrBase64: reader.result as string,
        esPdf: ext === 'pdf',
        observaciones: 'Acuse adjuntado desde Edición de Administrador.',
      });
    };
    reader.readAsDataURL(file);
  };

  const targetId = recepcion?.id || `REC-${envio?.id || Date.now()}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isConforme = estadoRecepcion === 'Recepción conforme' || estadoRecepcion === 'Conforme';
    onGuardarCambios(targetId, {
      id: targetId,
      envioId: envio?.id || recepcion?.envioId || 'ENV-2026-004',
      solicitudId: envio?.solicitudId || recepcion?.solicitudId || '',
      folioOriginal: envio?.folioSolicitud || recepcion?.folioOriginal || '',
      numeroEnvio: envio?.id || recepcion?.numeroEnvio || '',
      puntoFisicoRecepcion,
      fechaHoraEfectiva,
      estadoRecepcion,
      condicionesEmpaque: condicionesEmpaque as any,
      esConforme: isConforme,
      ...(acuseDocumento ? { documentoAcuseFirmado: acuseDocumento } : {}),
      receptor: {
        nombreReceptor,
        cargo: cargoReceptor,
        institucionUnidad,
        fechaHoraCaptura: fechaHoraEfectiva,
        firmaDataUrl: recepcion?.receptor?.firmaDataUrl || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        observaciones,
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header con insignia de Administrador */}
        <div className="p-5 bg-gradient-to-r from-[#0B2340] to-emerald-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center border border-emerald-400/30">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-white tracking-tight">
                  Modificar Registro de Recepción y Entrega
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  <ShieldCheck className="w-3 h-3" />
                  Administrador SIIL
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Folio: <span className="font-mono font-bold text-emerald-300">{envio?.folioSolicitud || recepcion?.folioOriginal || 'SOL-CDMX-IMSS-11/11/2026'}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mensaje Informativo */}
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-100 dark:border-emerald-900/50 p-3.5 px-6 flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            Como <strong>Administrador del Sistema SIIL</strong>, puedes actualizar los datos de la entrega final, datos del receptor autorizado, condiciones del empaque y dictamen de recepción.
          </span>
        </div>

        {/* Formulario de Edición */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nombre del Receptor */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nombre del Receptor Autorizado
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={nombreReceptor}
                  onChange={(e) => setNombreReceptor(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  placeholder="Ej. Enrique Juárez Mora"
                  required
                />
              </div>
            </div>

            {/* Cargo del Receptor */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Cargo / Puesto del Receptor
              </label>
              <input
                type="text"
                value={cargoReceptor}
                onChange={(e) => setCargoReceptor(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                placeholder="Ej. Administrador del Sistema SIIL"
                required
              />
            </div>

            {/* Institución y Unidad */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Institución y Unidad de Recepción
              </label>
              <input
                type="text"
                value={institucionUnidad}
                onChange={(e) => setInstitucionUnidad(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                placeholder="Ej. IMSS BIENESTAR - Satelite"
                required
              />
            </div>

            {/* Punto Físico de Recepción */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Punto Físico de Entrega
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={puntoFisicoRecepcion}
                  onChange={(e) => setPuntoFisicoRecepcion(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  placeholder="Ej. Satelite / Almacén General"
                  required
                />
              </div>
            </div>

            {/* Fecha y Hora Efectiva */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Fecha y Hora Efectiva de Entrega
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={fechaHoraEfectiva}
                  onChange={(e) => setFechaHoraEfectiva(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  placeholder="YYYY-MM-DD HH:MM"
                  required
                />
              </div>
            </div>

            {/* Estado de Recepción */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Estado / Dictamen de Recepción
              </label>
              <select
                value={estadoRecepcion}
                onChange={(e) => setEstadoRecepcion(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-emerald-500 outline-hidden"
              >
                <option value="Recepción conforme">Recepción conforme</option>
                <option value="Con observaciones">Con observaciones</option>
                <option value="Con diferencias / Parcial">Con diferencias / Parcial</option>
                <option value="Recepción no conforme">Recepción no conforme</option>
              </select>
            </div>

            {/* Condiciones del Empaque */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Condiciones del Empaque e Inspección
              </label>
              <select
                value={condicionesEmpaque}
                onChange={(e) => setCondicionesEmpaque(e.target.value as any)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
              >
                <option value="Excelente">Excelente (Sellos intactos y sin abolladuras)</option>
                <option value="Buen estado">Buen estado (Empaque seguro)</option>
                <option value="Empaque dañado">Empaque dañado (Daños menores exteriores)</option>
                <option value="Sellos violentados">Sellos violentados / Alteración observada</option>
              </select>
            </div>
          </div>

          {/* Adjuntar o Modificar Acuse Firmado */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Adjuntar / Reemplazar Evidencia de Acuse Firmado (.PDF, .JPG, .PNG)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleAcuseFileSelect}
              className="hidden"
            />

            {acuseDocumento ? (
              <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <div className="flex items-center gap-2.5">
                  <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">{acuseDocumento.nombreArchivo}</span>
                    <span className="text-[10px] text-slate-500 font-mono">Subido el {acuseDocumento.fechaSubida}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cambiar archivo
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 px-4 border border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-xl bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>Seleccionar escaneo de Acuse Firmado (.pdf, .jpg, .png)</span>
              </button>
            )}
          </div>

          {/* Observaciones */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Observaciones de Recepción / Justificación de Ajuste Admin
            </label>
            <textarea
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden resize-none"
              placeholder="Detalles sobre el ajuste o confirmación de recepción..."
            />
          </div>

          {/* Botones de Acción */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-md inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Guardar Cambios de Entrega
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
