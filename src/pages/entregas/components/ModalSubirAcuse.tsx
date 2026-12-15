/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { X, Upload, FileText, CheckCircle2, Image as ImageIcon, ShieldCheck, FileCheck2, AlertCircle, Camera, Smartphone } from 'lucide-react';
import { DocumentoAcuse } from '../../../types/entregas';
import { DespachoEnvio } from '../../../types/envios';
import { DocumentScanner, type ScannedDocument } from '../../../components/scanner/DocumentScanner';

interface ModalSubirAcuseProps {
  isOpen: boolean;
  onClose: () => void;
  envio: DespachoEnvio;
  usuario: string;
  onConfirmarSubida: (envioId: string, acuse: DocumentoAcuse) => void;
}

export const ModalSubirAcuse: React.FC<ModalSubirAcuseProps> = ({
  isOpen,
  onClose,
  envio,
  usuario,
  onConfirmarSubida,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [observaciones, setObservaciones] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<'choose' | 'scan' | 'file'>('choose');
  const [scannedPreview, setScannedPreview] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleScanCapture = (doc: ScannedDocument) => {
    setIsScannerOpen(false);
    const file = new File([doc.blob], doc.fileName, { type: 'image/jpeg' });
    setSelectedFile(file);
    setPreviewDataUrl(doc.dataUrl);
    setScannedPreview(doc.dataUrl);
    setUploadMode('scan');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const extension = file.name.split('.').pop()?.toLowerCase() || '';

    if (!['pdf', 'jpg', 'jpeg', 'png'].includes(extension)) {
      setErrorMsg('Por favor selecciona un archivo escaneado en formato PDF (.pdf) o imagen (.jpg, .jpeg, .png).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('El archivo excede el tamaño máximo permitido de 15MB.');
      return;
    }

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewDataUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const extension = file.name.split('.').pop()?.toLowerCase() || '';

      if (!['pdf', 'jpg', 'jpeg', 'png'].includes(extension)) {
        setErrorMsg('Por favor selecciona un archivo escaneado en formato PDF (.pdf) o imagen (.jpg, .jpeg, .png).');
        return;
      }

      setSelectedFile(file);

      const reader = new FileReader();
      reader.onload = () => {
        setPreviewDataUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !previewDataUrl) {
      setErrorMsg('Selecciona un archivo escaneado de acuse firmado antes de continuar.');
      return;
    }

    setIsProcessing(true);
    const extension = selectedFile.name.split('.').pop()?.toLowerCase() || '';
    const esPdf = extension === 'pdf';

    const nuevoAcuse: DocumentoAcuse = {
      id: `ACU-DOC-${Date.now()}`,
      nombreArchivo: selectedFile.name,
      tipoArchivo: extension,
      tamanoBytes: selectedFile.size,
      tamanoFormateado: formatFileSize(selectedFile.size),
      fechaSubida: new Date().toISOString().replace('T', ' ').substring(0, 16),
      usuarioSubida: usuario || 'Administrador SIIL',
      urlOrBase64: previewDataUrl,
      esPdf,
      observaciones: observaciones || 'Acuse oficial de recepción escaneado y firmado adjunto.',
    };

    onConfirmarSubida(envio.id, nuevoAcuse);
    setIsProcessing(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#0B2340] via-slate-800 to-sky-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/20 text-sky-300 flex items-center justify-center border border-sky-400/30">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white tracking-tight">
                Subir Acuse de Entrega Firmado
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Folio: <span className="font-mono font-bold text-sky-300">{envio.folioSolicitud}</span> · ID: {envio.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Informative Banner */}
        <div className="bg-sky-50 dark:bg-sky-950/40 border-b border-sky-100 dark:border-sky-900/50 p-3.5 px-6 flex items-start gap-2.5 text-xs text-sky-900 dark:text-sky-300">
          <ShieldCheck className="w-4 h-4 text-[#0B2340] shrink-0 mt-0.5" />
          <span>
            Adjunta la evidencia escaneada del acuse o remisión firmada en el punto de recepción ({envio.unidadSalud || envio.destino}). Acepta documentos <strong>.pdf</strong> e imágenes <strong>.jpg, .png</strong>.
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-2xl flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Selection mode: scan or upload */}
          {!selectedFile ? (
            <div className="space-y-3">
              {/* Primary: Scan with camera */}
              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="w-full border-2 border-dashed border-[#0B2340]/30 dark:border-sky-700 hover:border-[#0B2340] dark:hover:border-sky-500 rounded-3xl p-6 text-center cursor-pointer transition-all bg-sky-50/50 dark:bg-sky-950/20 hover:bg-sky-100/50 group"
              >
                <div className="space-y-3 py-2">
                  <div className="w-16 h-16 rounded-2xl bg-[#0B2340] text-white flex items-center justify-center mx-auto shadow-lg group-hover:scale-105 transition-transform">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0B2340] dark:text-white">
                      📸 Escanear Acuse con Cámara
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Toma una foto del documento — se optimiza automáticamente como CamScanner
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 mt-3">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B2340]/10 dark:bg-sky-900/40 text-[#0B2340] dark:text-sky-300 font-medium">
                        Detección automática
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B2340]/10 dark:bg-sky-900/40 text-[#0B2340] dark:text-sky-300 font-medium">
                        Mejora de contraste
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B2340]/10 dark:bg-sky-900/40 text-[#0B2340] dark:text-sky-300 font-medium">
                        Formato optimizado
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <Smartphone className="w-3.5 h-3.5" />
                    Compatible con celular y tableta
                  </div>
                </div>
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 px-4">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                <span className="text-[11px] font-bold text-slate-400 uppercase">o bien</span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
              </div>

              {/* Secondary: Upload file */}
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-3xl p-5 text-center cursor-pointer transition-all border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="flex items-center justify-center gap-3 py-1">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      Subir archivo existente
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Arrastra o selecciona PDF, JPG, PNG (hasta 15MB)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* File selected preview */
            <div className="space-y-3">
              {scannedPreview ? (
                <div className="rounded-2xl overflow-hidden border border-emerald-200 dark:border-emerald-800 shadow-2xs">
                  <div className="bg-emerald-50 dark:bg-emerald-950/30 p-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5" />
                      Documento escaneado con cámara
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Listo
                    </span>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-3 flex justify-center">
                    <img
                      src={scannedPreview}
                      alt="Documento escaneado"
                      className="max-h-48 rounded-lg shadow-md object-contain"
                    />
                  </div>
                  <div className="bg-white dark:bg-slate-900 px-4 pb-3 flex items-center justify-between">
                    <p className="text-[11px] text-slate-500 font-mono">{selectedFile.name} · {formatFileSize(selectedFile.size)}</p>
                    <button
                      type="button"
                      onClick={() => { setSelectedFile(null); setPreviewDataUrl(null); setScannedPreview(null); }}
                      className="text-xs text-slate-500 hover:text-rose-600 font-medium cursor-pointer"
                    >
                      Cambiar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-2xl border border-emerald-200 dark:border-emerald-800 shadow-2xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
                      {selectedFile.name.endsWith('.pdf') ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-xs">
                        {selectedFile.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                        {formatFileSize(selectedFile.size)} · {selectedFile.type || 'Documento de acuse'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => { setSelectedFile(null); setPreviewDataUrl(null); setScannedPreview(null); }}
                      className="text-xs text-slate-500 hover:text-rose-600 font-medium cursor-pointer"
                    >
                      Cambiar
                    </button>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Listo
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Observations */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Observaciones o Notas del Acuse (Opcional)
            </label>
            <textarea
              rows={2}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              className="w-full p-3 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340] outline-hidden resize-none"
              placeholder="Ej. Acuse escaneado firmado por la enfermera jefa de almacén Satélite el 11/11/2026."
            />
          </div>

          {/* Footer actions */}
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
              disabled={!selectedFile || isProcessing}
              className="px-5 py-2 rounded-xl bg-[#0B2340] hover:bg-[#14365C] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shadow-md inline-flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>Guardar Acuse Firmado</span>
            </button>
          </div>
        </form>
      </div>

      {isScannerOpen && (
        <DocumentScanner
          onCapture={handleScanCapture}
          onCancel={() => setIsScannerOpen(false)}
        />
      )}
    </div>
  );
};
