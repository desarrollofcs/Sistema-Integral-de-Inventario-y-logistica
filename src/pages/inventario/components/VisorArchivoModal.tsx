/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Download, FileText, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { ArchivoAdjuntoInventario } from '../../../types/inventario';

interface VisorArchivoModalProps {
  archivo: ArchivoAdjuntoInventario | null;
  isOpen?: boolean;
  onClose: () => void;
  titulo?: string;
}

export const VisorArchivoModal: React.FC<VisorArchivoModalProps> = ({
  archivo,
  isOpen = true,
  onClose,
  titulo = 'Visualizador de Documento',
}) => {
  if (isOpen === false || !archivo) return null;

  const tipo = archivo.tipo || '';
  const esImagen = tipo.startsWith('image/');
  const esPdf = tipo === 'application/pdf' || (archivo.nombre || '').toLowerCase().endsWith('.pdf');

  const formatearTamano = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const handleDescargar = () => {
    if (!archivo.dataUrl) return;
    const link = document.createElement('a');
    link.href = archivo.dataUrl;
    link.download = archivo.nombre;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAbrirEnNuevaVentana = () => {
    if (!archivo.dataUrl) return;
    try {
      const nuevaVentana = window.open('', '_blank', 'noopener,noreferrer');
      if (nuevaVentana && nuevaVentana.document) {
        const doc = nuevaVentana.document;
        doc.title = archivo.nombre;
        doc.body.style.margin = '0';

        if (esImagen) {
          doc.body.style.backgroundColor = '#0f172a';
          doc.body.style.display = 'flex';
          doc.body.style.alignItems = 'center';
          doc.body.style.justifyContent = 'center';
          doc.body.style.height = '100vh';

          const img = doc.createElement('img');
          img.src = archivo.dataUrl;
          img.alt = archivo.nombre;
          img.style.maxWidth = '95vw';
          img.style.maxHeight = '95vh';
          img.style.objectFit = 'contain';
          img.style.borderRadius = '8px';
          doc.body.appendChild(img);
        } else {
          doc.body.style.height = '100vh';
          const iframe = doc.createElement('iframe');
          iframe.src = archivo.dataUrl;
          iframe.title = archivo.nombre;
          iframe.style.width = '100%';
          iframe.style.height = '100%';
          iframe.style.border = 'none';
          doc.body.appendChild(iframe);
        }
      }
    } catch {
      // Fallback seguro sin manipulación de DOM
      const link = document.createElement('a');
      link.href = archivo.dataUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/80 dark:bg-slate-800/50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-sky-50 dark:bg-sky-950 text-[#0B2340] flex items-center justify-center shrink-0">
              {esImagen ? <ImageIcon className="w-5 h-5" /> : <FileText className="w-5 h-5 text-rose-600" />}
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                {titulo}
              </span>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate" title={archivo.nombre}>
                {archivo.nombre}
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">
                {formatearTamano(typeof archivo.tamano === 'number' ? archivo.tamano : 0)} · {esPdf ? 'Documento PDF' : 'Imagen'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAbrirEnNuevaVentana}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer transition-colors"
              title="Abrir en ventana independiente"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleDescargar}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/70 text-[#0B2340] hover:bg-sky-100 dark:hover:bg-sky-900 border border-sky-200 dark:border-sky-800 text-xs font-bold cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex items-center justify-center bg-slate-950/5 dark:bg-slate-950/50 min-h-[350px]">
          {esImagen && archivo.dataUrl && (
            <div className="max-w-full max-h-[70vh] flex items-center justify-center overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-xs">
              <img
                src={archivo.dataUrl}
                alt={archivo.nombre}
                className="max-h-[65vh] max-w-full object-contain rounded-lg"
              />
            </div>
          )}

          {esPdf && archivo.dataUrl && (
            <div className="w-full h-[65vh] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col">
              <iframe
                src={archivo.dataUrl}
                title={archivo.nombre}
                className="w-full h-full border-none"
              />
            </div>
          )}

          {!archivo.dataUrl && (
            <div className="text-center py-12 space-y-2">
              <FileText className="w-12 h-12 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Vista previa no disponible en este entorno para este archivo.
              </p>
              <button
                type="button"
                onClick={handleDescargar}
                className="text-xs text-[#0B2340] font-bold hover:underline"
              >
                Descargar archivo
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 flex justify-between items-center text-xs text-slate-500">
          <span>Subido el: {archivo.fechaSubida ? new Date(archivo.fechaSubida).toLocaleString() : 'Fecha no especificada'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
