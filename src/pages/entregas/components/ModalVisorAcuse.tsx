/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Download, CheckCircle2, FileCheck } from 'lucide-react';
import { DocumentoAcuse } from '../../../types/entregas';

interface ModalVisorAcuseProps {
  isOpen: boolean;
  onClose: () => void;
  documento?: DocumentoAcuse | null;
  folioSolicitud?: string;
  institucion?: string;
}

export const ModalVisorAcuse: React.FC<ModalVisorAcuseProps> = ({
  isOpen,
  onClose,
  documento,
  folioSolicitud,
  institucion,
}) => {
  if (!isOpen || !documento) return null;

  const isPdf = documento.esPdf || documento.tipoArchivo?.toLowerCase().includes('pdf') || documento.nombreArchivo?.toLowerCase().endsWith('.pdf');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 px-6 bg-gradient-to-r from-[#0B2340] to-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center border border-emerald-400/30">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white tracking-tight">
                  Evidencia Oficial de Acuse de Recepción Firmado
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Verificado SIIL
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {folioSolicitud && <span className="font-mono font-bold text-sky-300">{folioSolicitud}</span>}
                {institucion && <span> · {institucion}</span>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={documento.urlOrBase64}
              download={documento.nombreArchivo}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
              title="Descargar Acuse Oficial"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar</span>
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Informative metadata banner */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-3 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-slate-400 font-bold uppercase text-[10px]">Archivo: </span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">{documento.nombreArchivo}</span>
            </div>
            {documento.tamanoFormateado && (
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">Tamaño: </span>
                <span className="font-mono">{documento.tamanoFormateado}</span>
              </div>
            )}
            <div>
              <span className="text-slate-400 font-bold uppercase text-[10px]">Registrado el: </span>
              <span className="font-mono">{documento.fechaSubida}</span>
            </div>
          </div>
          <div className="text-slate-400 text-[11px]">
            Subido por: <strong className="text-slate-700 dark:text-slate-300">{documento.usuarioSubida || 'Sistema SIIL'}</strong>
          </div>
        </div>

        {/* Document Content Viewport */}
        <div className="flex-1 bg-slate-900/90 overflow-auto p-4 flex items-center justify-center min-h-[400px]">
          {isPdf ? (
            <iframe
              src={documento.urlOrBase64}
              title="Acuse de entrega firmado PDF"
              className="w-full h-[550px] rounded-xl border border-slate-700 bg-white"
            />
          ) : (
            <div className="relative max-w-full max-h-[550px] overflow-auto flex items-center justify-center p-2 bg-slate-950/40 rounded-2xl border border-slate-800">
              <img
                src={documento.urlOrBase64}
                alt={`Acuse de recepción ${documento.nombreArchivo}`}
                className="max-w-full max-h-[520px] object-contain rounded-xl shadow-2xl"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          {documento.observaciones && (
            <p className="text-xs text-slate-500 italic max-w-2xl truncate">
              Nota: {documento.observaciones}
            </p>
          )}
          <button
            onClick={onClose}
            className="ml-auto px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold text-xs hover:opacity-90 transition-opacity cursor-pointer"
          >
            Cerrar Vista Previa
          </button>
        </div>
      </div>
    </div>
  );
};
