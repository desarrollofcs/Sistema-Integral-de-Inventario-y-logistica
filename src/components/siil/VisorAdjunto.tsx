/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Visor propio de adjuntos: imagen, video, PDF, Excel y Word, con descarga.
 */

import React, { useEffect, useState } from 'react';
import { Download, X, ZoomIn, ZoomOut, Loader2, AlertCircle, FileText, Image as ImageIcon, Film, Sheet, FileType2, File } from 'lucide-react';
import { Adjunto, TipoAdjunto, tipoDeAdjunto, ETIQUETA_TIPO, obtenerBlob, descargarAdjunto } from './adjuntos';

const ICONO: Record<TipoAdjunto, React.ElementType> = {
  image: ImageIcon, pdf: FileText, video: Film, excel: Sheet, word: FileType2, otro: File,
};

export const IconoAdjunto: React.FC<{ tipo: TipoAdjunto; className?: string }> = ({ tipo, className = '' }) => (
  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[10px] font-extrabold uppercase ${ETIQUETA_TIPO[tipo].clase} ${className}`}>
    {ETIQUETA_TIPO[tipo].corta}
  </span>
);

type Hoja = { nombre: string; filas: (string | number)[][]; total: number };
const MAX_FILAS = 500;

const PlantillaWord = (html: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
body{font-family:'Public Sans',system-ui,sans-serif;color:#0E2A47;margin:0;padding:40px 48px;line-height:1.6;font-size:14px;background:#fff}
h1,h2,h3{color:#0B2340;line-height:1.25}table{border-collapse:collapse;margin:12px 0}td,th{border:1px solid #DDE5EC;padding:6px 10px}
img{max-width:100%}p{margin:0 0 10px}</style></head><body>${html}</body></html>`;

export const VisorAdjunto: React.FC<{ adjunto: Adjunto; onCerrar: () => void }> = ({ adjunto, onCerrar }) => {
  const tipo = tipoDeAdjunto(adjunto);
  const Icono = ICONO[tipo];
  const [cargando, setCargando] = useState(tipo !== 'image' && tipo !== 'video');
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [hojas, setHojas] = useState<Hoja[]>([]);
  const [hojaActiva, setHojaActiva] = useState(0);
  const [wordHtml, setWordHtml] = useState<string | null>(null);
  const [zoom, setZoom] = useState(false);
  const [descargando, setDescargando] = useState(false);

  useEffect(() => {
    let vivo = true;
    let objUrl: string | null = null;
    const cargar = async () => {
      try {
        if (tipo === 'pdf') {
          const blob = await obtenerBlob(adjunto);
          objUrl = URL.createObjectURL(blob);
          if (vivo) setPdfUrl(objUrl);
        } else if (tipo === 'excel') {
          const XLSX = await import('xlsx');
          const buf = await (await obtenerBlob(adjunto)).arrayBuffer();
          const libro = XLSX.read(buf, { type: 'array' });
          const res: Hoja[] = libro.SheetNames.map((n) => {
            const filas = XLSX.utils.sheet_to_json<(string | number)[]>(libro.Sheets[n], { header: 1, defval: '' });
            return { nombre: n, filas: filas.slice(0, MAX_FILAS + 1), total: filas.length };
          });
          if (vivo) setHojas(res);
        } else if (tipo === 'word') {
          const mammoth = await import('mammoth');
          const buf = await (await obtenerBlob(adjunto)).arrayBuffer();
          const { value } = await mammoth.convertToHtml({ arrayBuffer: buf });
          if (vivo) setWordHtml(value || '<p><em>El documento no tiene contenido visible.</em></p>');
        }
      } catch (e: any) {
        if (vivo) setError(tipo === 'word' && /\.doc$/i.test(adjunto.name)
          ? 'El formato .doc antiguo no se puede previsualizar. Descárgalo para abrirlo en Word.'
          : e?.message || 'No se pudo abrir el archivo.');
      } finally {
        if (vivo) setCargando(false);
      }
    };
    cargar();
    return () => {
      vivo = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [adjunto, tipo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCerrar]);

  const descargar = async () => {
    setDescargando(true);
    await descargarAdjunto(adjunto);
    setDescargando(false);
  };

  const hoja = hojas[hojaActiva];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0B2340]/70 p-3 backdrop-blur-sm sm:p-6" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Visor de ${adjunto.name}`}
        className="flex h-full max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] border border-[#DDE5EC] bg-white shadow-2xl dark:border-white/10 dark:bg-[#10304F]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center gap-3 border-b border-[#DDE5EC] px-5 py-4 dark:border-white/10 sm:px-6">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] ${ETIQUETA_TIPO[tipo].clase}`}>
            <Icono className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-mono text-sm font-bold text-[#0E2A47] dark:text-white sm:text-base" title={adjunto.name}>{adjunto.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{ETIQUETA_TIPO[tipo].larga} · Visor SIIL</p>
          </div>
          {tipo === 'image' && (
            <button
              type="button"
              onClick={() => setZoom((z) => !z)}
              aria-label={zoom ? 'Ajustar a la ventana' : 'Ver a tamaño real'}
              className="hidden h-10 w-10 place-items-center rounded-full border border-slate-200 text-[#0E2A47] hover:bg-slate-100 dark:border-white/15 dark:text-white dark:hover:bg-white/10 sm:grid"
            >
              {zoom ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={descargar}
            disabled={descargando}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0B2340] px-4 text-[13px] font-bold text-white hover:bg-[#14365C] disabled:opacity-60"
          >
            {descargando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span className="hidden sm:inline">Descargar</span>
          </button>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar visor"
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-[#0E2A47] hover:bg-slate-100 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="relative min-h-0 flex-1 overflow-auto bg-[#F4F7FA] dark:bg-[#0B2340]">
          {cargando && (
            <div className="absolute inset-0 grid place-items-center text-sm font-semibold text-slate-500">
              <span className="inline-flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Abriendo archivo…</span>
            </div>
          )}
          {error && (
            <div className="grid h-full place-items-center p-8">
              <div className="max-w-md space-y-4 text-center">
                <AlertCircle className="mx-auto h-10 w-10 text-amber-500" />
                <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
                <button type="button" onClick={descargar} className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0B2340] px-4 text-[13px] font-bold text-white">
                  <Download className="h-4 w-4" /> Descargar archivo
                </button>
              </div>
            </div>
          )}

          {!error && tipo === 'image' && (
            <div className={`flex min-h-full p-4 ${zoom ? 'items-start justify-start' : 'items-center justify-center'}`}>
              <img
                src={adjunto.url}
                alt={adjunto.name}
                onClick={() => setZoom((z) => !z)}
                onError={() => setError('No se pudo cargar la imagen.')}
                className={`rounded-xl bg-white shadow-lg ${zoom ? 'max-w-none cursor-zoom-out' : 'max-h-[75vh] max-w-full cursor-zoom-in object-contain'}`}
              />
            </div>
          )}

          {!error && tipo === 'video' && (
            <div className="flex h-full items-center justify-center bg-black p-2">
              <video src={adjunto.url} controls autoPlay={false} className="max-h-full max-w-full" onError={() => setError('El navegador no puede reproducir este video. Descárgalo para verlo.')}>
                Tu navegador no puede reproducir este video.
              </video>
            </div>
          )}

          {!error && tipo === 'pdf' && pdfUrl && (
            <iframe title={adjunto.name} src={pdfUrl} className="h-full min-h-[70vh] w-full border-0 bg-white" />
          )}

          {!error && tipo === 'word' && wordHtml && (
            <div className="flex justify-center p-4 sm:p-6">
              <iframe
                title={adjunto.name}
                sandbox=""
                srcDoc={PlantillaWord(wordHtml)}
                className="h-[70vh] w-full max-w-[820px] rounded-xl border border-[#DDE5EC] bg-white shadow-lg"
              />
            </div>
          )}

          {!error && tipo === 'excel' && hoja && (
            <div className="flex h-full flex-col">
              {hojas.length > 1 && (
                <div role="tablist" aria-label="Hojas" className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-[#DDE5EC] bg-white px-4 py-2 dark:border-white/10 dark:bg-[#10304F]">
                  {hojas.map((h, i) => (
                    <button
                      key={h.nombre}
                      role="tab"
                      aria-selected={i === hojaActiva}
                      onClick={() => setHojaActiva(i)}
                      className={`h-9 shrink-0 whitespace-nowrap rounded-full px-4 text-[13px] font-bold ${i === hojaActiva ? 'bg-[#00695F] text-white' : 'text-[#0E2A47] hover:bg-slate-100 dark:text-white dark:hover:bg-white/10'}`}
                    >
                      {h.nombre}
                    </button>
                  ))}
                </div>
              )}
              <div className="min-h-0 flex-1 overflow-auto p-4">
                <table className="border-collapse bg-white text-[13px] text-[#0E2A47] shadow-sm">
                  <tbody>
                    {hoja.filas.map((fila, r) => (
                      <tr key={r} className={r === 0 ? 'bg-[#E3F4F1] font-bold' : ''}>
                        <th className="sticky left-0 border border-[#DDE5EC] bg-[#F4F7FA] px-2 py-1 text-right font-mono text-[11px] font-normal text-slate-400">{r + 1}</th>
                        {fila.map((c, ci) => (
                          <td key={ci} className="whitespace-nowrap border border-[#DDE5EC] px-3 py-1.5">{String(c)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {hoja.total > MAX_FILAS + 1 && (
                  <p className="mt-3 text-xs text-slate-500">Se muestran las primeras {MAX_FILAS} filas de {hoja.total - 1}. Descarga el archivo para verlo completo.</p>
                )}
                {hoja.total === 0 && <p className="text-sm text-slate-500">Esta hoja está vacía.</p>}
              </div>
            </div>
          )}

          {!error && tipo === 'otro' && (
            <div className="grid h-full place-items-center p-8 text-center">
              <div className="space-y-4">
                <File className="mx-auto h-10 w-10 text-slate-400" />
                <p className="text-sm text-slate-600 dark:text-slate-300">Este tipo de archivo no tiene vista previa. Descárgalo para abrirlo.</p>
                <button type="button" onClick={descargar} className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0B2340] px-4 text-[13px] font-bold text-white">
                  <Download className="h-4 w-4" /> Descargar archivo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
