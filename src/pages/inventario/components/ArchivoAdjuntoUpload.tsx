/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Eye,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ArchivoAdjuntoInventario } from '../../../types/inventario';
import { StorageService } from '../../../services/storageService';

interface ArchivoAdjuntoUploadProps {
  archivo: ArchivoAdjuntoInventario | null;
  onChange?: (archivo: ArchivoAdjuntoInventario | null) => void;
  onArchivoChange?: (archivo: ArchivoAdjuntoInventario | null) => void;
  onVerArchivo?: (archivo: ArchivoAdjuntoInventario) => void;
  onVisualizar?: (archivo: ArchivoAdjuntoInventario) => void;
  label: string;
  subtitulo?: string;
  ayuda?: string;
  placeholder?: string;
  accept?: string;
  maxSizeMB?: number;
  requerido?: boolean;
}

export const ArchivoAdjuntoUpload: React.FC<ArchivoAdjuntoUploadProps> = ({
  archivo,
  onChange,
  onArchivoChange,
  onVerArchivo,
  onVisualizar,
  label,
  subtitulo,
  ayuda,
  placeholder = 'Haga clic o arrastre el archivo aquí...',
  accept = '.pdf,image/png,image/jpeg,image/jpg,image/webp',
  maxSizeMB = 10,
  requerido = false,
}) => {
  const triggerChange = onArchivoChange || onChange || (() => {});
  const triggerVer = onVisualizar || onVerArchivo;
  const textoSubtitulo = ayuda || subtitulo || 'PDF, JPG, PNG o WEBP (máx. 10 MB)';
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  const formatearTamano = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const procesarArchivo = async (file: File) => {
    setErrorLocal(null);
    try {
      const nuevo = await StorageService.subirArchivo(file, { maxSizeMB });
      triggerChange(nuevo);
    } catch (err: any) {
      setErrorLocal(err?.message || 'Error al procesar el archivo seleccionado.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      procesarArchivo(file);
    }
    // Reset file input so user can re-select the same file name if needed
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      procesarArchivo(file);
    }
  };

  const esPdf = archivo?.tipo === 'application/pdf' || archivo?.nombre.toLowerCase().endsWith('.pdf');
  const esImagen = Boolean(archivo?.tipo?.startsWith('image/'));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
          {label} {requerido && <span className="text-rose-500">*</span>}
        </label>
        {subtitulo && (
          <span className="text-[10.5px] text-slate-400 dark:text-slate-500">
            {subtitulo}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {errorLocal && (
        <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-[11px] text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorLocal}</span>
        </div>
      )}

      {!archivo ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-3.5 sm:p-4 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#0B2340] bg-sky-50 dark:bg-sky-950/40'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#0B2340] hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <div className="flex items-center justify-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950 text-[#0B2340] flex items-center justify-center shrink-0 shadow-2xs">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {placeholder}
              </p>
              <p className="text-[11px] text-slate-400">
                Haga clic para examinar archivos o arrastre y suelte aquí
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            {/* Thumbnail or Icon */}
            {esImagen && archivo.dataUrl ? (
              <div
                onClick={() => triggerVer?.(archivo)}
                className="w-11 h-11 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer bg-slate-100 dark:bg-slate-800 flex items-center justify-center group relative"
                title="Haga clic para previsualizar imagen"
              >
                <img
                  src={archivo.dataUrl}
                  alt={archivo.nombre}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate block max-w-[220px] sm:max-w-xs" title={archivo.nombre}>
                  {archivo.nombre}
                </span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9.5px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Adjunto
                </span>
              </div>
              <div className="text-[10.5px] text-slate-400 font-mono mt-0.5">
                {formatearTamano(Number(archivo.tamano) || 0)} · {esPdf ? 'PDF' : 'Imagen'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {triggerVer && (
              <button
                type="button"
                onClick={() => triggerVer(archivo)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-[#0B2340] hover:bg-sky-50 dark:hover:bg-sky-950 cursor-pointer transition-colors"
                title="Previsualizar archivo"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ver</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              title="Reemplazar archivo"
            >
              Reemplazar
            </button>
            <button
              type="button"
              onClick={() => triggerChange(null)}
              className="p-1.5 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer transition-colors"
              title="Eliminar archivo adjunto"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
