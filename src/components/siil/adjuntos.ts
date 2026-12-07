/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Utilidades para adjuntos: detección de tipo, descarga y generación de PDF simple.
 */

export type TipoAdjunto = 'image' | 'pdf' | 'video' | 'excel' | 'word' | 'otro';

export interface Adjunto {
  name: string;
  url: string;
  type?: TipoAdjunto | string;
  /** Texto con el que se genera el PDF cuando el origen no trae un archivo real (url 'pdf-viewer'). */
  contenido?: string[];
}

const EXT: Record<string, TipoAdjunto> = {
  png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image', bmp: 'image', svg: 'image',
  pdf: 'pdf',
  mp4: 'video', webm: 'video', mov: 'video', m4v: 'video', ogg: 'video',
  xlsx: 'excel', xls: 'excel', xlsm: 'excel', csv: 'excel', ods: 'excel',
  docx: 'word', doc: 'word',
};

export const tipoDeAdjunto = (a: Adjunto): TipoAdjunto => {
  const ext = a.name.split('.').pop()?.toLowerCase() || '';
  if (EXT[ext]) return EXT[ext];
  if (a.type && ['image', 'pdf', 'video', 'excel', 'word'].includes(a.type)) return a.type as TipoAdjunto;
  return 'otro';
};

export const ETIQUETA_TIPO: Record<TipoAdjunto, { corta: string; larga: string; clase: string }> = {
  pdf: { corta: 'PDF', larga: 'Documento PDF', clase: 'bg-[#FDECEC] text-[#B42318]' },
  image: { corta: 'IMG', larga: 'Imagen', clase: 'bg-[#E8F2FA] text-[#0B2340]' },
  video: { corta: 'VID', larga: 'Video', clase: 'bg-[#F1ECFB] text-[#5B3AA6]' },
  excel: { corta: 'XLS', larga: 'Hoja de cálculo', clase: 'bg-[#E3F4F1] text-[#00695F]' },
  word: { corta: 'DOC', larga: 'Documento de Word', clase: 'bg-[#E6EEFB] text-[#1F4E9C]' },
  otro: { corta: 'ARCH', larga: 'Archivo', clase: 'bg-slate-100 text-slate-600' },
};

/** Adjunto simulado (sin archivo real): se genera el PDF a partir de su contenido. */
export const esPdfGenerado = (a: Adjunto) => a.url === 'pdf-viewer' || a.url === '';

// ---------- PDF mínimo (texto, Helvetica, WinAnsi) ----------
const aWinAnsi = (s: string) =>
  [...s]
    .map((ch) => {
      const c = ch.charCodeAt(0);
      if (ch === '(' || ch === ')' || ch === '\\') return '\\' + ch;
      if (ch === '•') return '\\225';
      if (ch === '—' || ch === '–') return '-';
      if (c < 128) return ch;
      if (c < 256) return '\\' + c.toString(8).padStart(3, '0');
      return '?';
    })
    .join('');

const partirLinea = (texto: string, max = 92): string[] => {
  const out: string[] = [];
  for (const parrafo of texto.split('\n')) {
    let linea = '';
    for (const palabra of parrafo.split(' ')) {
      if ((linea + ' ' + palabra).trim().length > max) {
        out.push(linea);
        linea = palabra;
      } else linea = (linea + ' ' + palabra).trim();
    }
    out.push(linea);
  }
  return out;
};

export const generarPdfTexto = (titulo: string, lineas: string[]): Blob => {
  const todas = [...partirLinea(titulo, 70).map((l) => ({ t: l, b: true })), { t: '', b: false }, ...lineas.flatMap((l) => partirLinea(l).map((t) => ({ t, b: false })))];
  const porPagina = 48;
  const paginas: { t: string; b: boolean }[][] = [];
  for (let i = 0; i < todas.length; i += porPagina) paginas.push(todas.slice(i, i + porPagina));

  const objs: string[] = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  const kids: string[] = [];
  paginas.forEach((pag, i) => {
    const pageId = 5 + i * 2;
    const contId = pageId + 1;
    let y = 780;
    const stream = pag
      .map(({ t, b }) => {
        const s = `BT /${b ? 'F2 14' : 'F1 10'} Tf 50 ${y} Td (${aWinAnsi(t)}) Tj ET`;
        y -= b ? 20 : 15;
        return s;
      })
      .join('\n');
    objs[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contId} 0 R >>`;
    objs[contId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    kids.push(`${pageId} 0 R`);
  });
  objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let i = 1; i < objs.length; i++) {
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++) pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  // Todos los caracteres ya son ASCII (los acentos van como escapes octales).
  return new Blob([pdf], { type: 'application/pdf' });
};

/** Obtiene el archivo del adjunto como Blob (genera el PDF si es simulado). */
export const obtenerBlob = async (a: Adjunto): Promise<Blob> => {
  if (esPdfGenerado(a)) {
    return generarPdfTexto(
      a.name.replace(/\.pdf$/i, '').replace(/_/g, ' ').toUpperCase(),
      a.contenido && a.contenido.length ? a.contenido : ['Documento adjunto del ticket.']
    );
  }
  const r = await fetch(a.url);
  if (!r.ok) throw new Error(`No se pudo obtener el archivo (${r.status}).`);
  return r.blob();
};

export const descargarAdjunto = async (a: Adjunto) => {
  try {
    const blob = await obtenerBlob(a);
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    // Si el contenido real es SVG pero el nombre dice otra cosa, se corrige la extensión.
    el.download = blob.type === 'image/svg+xml' && !/\.svg$/i.test(a.name) ? a.name.replace(/\.[^.]+$/, '') + '.svg' : a.name;
    document.body.appendChild(el);
    el.click();
    el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    // Origen sin CORS: se abre el archivo para que el navegador lo descargue.
    window.open(a.url, '_blank', 'noopener');
  }
};
