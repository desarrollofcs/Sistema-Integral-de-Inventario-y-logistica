/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Search, Download, History, Info, X } from 'lucide-react';
import { MovimientoInventario } from '../../../types/inventario';
import { UBICACIONES_BODEGA_PERMITIDAS, normalizarNombreBodega } from '../../../data/inventarioInitialData';
import { KpiTile } from '../../../components/catalogo/CatalogUI';
import { PlusCircle, MinusCircle, RotateCcw, ShieldAlert } from 'lucide-react';

type Categoria = 'Entrada' | 'Salida' | 'Reingreso' | 'Baja' | 'Solicitud de baja' | 'Rechazo' | 'Ajuste' | 'Mantenimiento' | 'Otro';

const CATEGORIAS: Categoria[] = ['Entrada', 'Salida', 'Reingreso', 'Baja', 'Solicitud de baja', 'Rechazo', 'Ajuste', 'Mantenimiento'];

const CHIP: Record<Categoria, string> = {
  Entrada: 'bg-[#E8F2FA] text-[#0B2340] dark:bg-[#0B2340]/20 dark:text-sky-300',
  Salida: 'bg-[#E3F4F1] text-[#00695F] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]',
  Reingreso: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  Baja: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  'Solicitud de baja': 'bg-[#FFF4E0] text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]',
  Rechazo: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300',
  Ajuste: 'bg-orange-50 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300',
  Mantenimiento: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  Otro: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300',
};

const PUNTO: Record<Categoria, string> = {
  Entrada: 'bg-[#0B2340]', Salida: 'bg-[#14365C]', Reingreso: 'bg-violet-500', Baja: 'bg-rose-600',
  'Solicitud de baja': 'bg-amber-500', Rechazo: 'bg-slate-400', Ajuste: 'bg-orange-500', Mantenimiento: 'bg-amber-600', Otro: 'bg-slate-400',
};

interface MovNorm {
  raw: MovimientoInventario;
  id: string;
  tipoTexto: string;
  categoria: Categoria;
  signo: 1 | -1 | 0;
  folio: string;
  bodega: string;
  fecha: string;
  fechaMs: number;
  responsable: string;
  motivo: string;
}

const clasificar = (texto: string): Categoria => {
  const t = texto.toLowerCase();
  if (t.includes('solicitud')) return 'Solicitud de baja';
  if (t.includes('rechazo')) return 'Rechazo';
  if (t.includes('reingreso') && !t.includes('baja')) return 'Reingreso';
  if (t.includes('baja')) return 'Baja';
  if (t.includes('ajuste')) return 'Ajuste';
  if (t.includes('manten')) return 'Mantenimiento';
  if (t.includes('salida') || t.includes('envío') || t.includes('envio') || t.includes('despacho')) return 'Salida';
  if (t.includes('entrada') || t.includes('ingreso') || t.includes('compra')) return 'Entrada';
  return 'Otro';
};

const signoDe = (cat: Categoria, texto: string): 1 | -1 | 0 => {
  if (cat === 'Entrada' || cat === 'Reingreso') return 1;
  if (cat === 'Baja' || cat === 'Salida') return -1;
  if (cat === 'Ajuste') return texto.toLowerCase().includes('negativo') ? -1 : 1;
  return 0;
};

const normalizar = (m: MovimientoInventario): MovNorm => {
  const tipoTexto = m.tipo || m.tipoMovimiento || 'Movimiento';
  const categoria = clasificar(tipoTexto);
  const fecha = m.fechaHora || m.fecha || '';
  const ms = Date.parse(fecha.includes('T') ? fecha : fecha.replace(' ', 'T'));
  const bodegaFuente = m.almacen || m.bodega || m.tipoBodega || m.destino || m.origen || '';
  return {
    raw: m,
    id: m.id,
    tipoTexto,
    categoria,
    signo: signoDe(categoria, tipoTexto),
    folio: m.folio || m.folioRegistro || m.folioReferencia || m.id,
    bodega: bodegaFuente ? normalizarNombreBodega(bodegaFuente) : '—',
    fecha,
    fechaMs: Number.isNaN(ms) ? 0 : ms,
    responsable: m.responsable || m.usuario || '—',
    motivo: m.justificacion || m.observaciones || '',
  };
};

const formatoFecha = (mv: MovNorm) =>
  mv.fechaMs
    ? new Date(mv.fechaMs).toLocaleString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : mv.fecha || '—';

const PERIODOS = [
  { id: 'todo', label: 'Todo el historial', dias: 0 },
  { id: '7', label: 'Últimos 7 días', dias: 7 },
  { id: '30', label: 'Últimos 30 días', dias: 30 },
  { id: '90', label: 'Últimos 90 días', dias: 90 },
  { id: '365', label: 'Último año', dias: 365 },
];

const POR_PAGINA = 15;
const CAMPO =
  'min-h-11 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B2340] dark:border-slate-700 dark:bg-[#143A5E] dark:text-white';
const COLS = 'grid-cols-[150px_minmax(0,2fr)_110px_90px_110px_minmax(0,1.3fr)]';

export const MovimientosInventarioView: React.FC<{ movimientos: MovimientoInventario[] }> = ({ movimientos }) => {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState<'Todos' | Categoria>('Todos');
  const [bodega, setBodega] = useState('all');
  const [periodo, setPeriodo] = useState('todo');
  const [pagina, setPagina] = useState(1);
  const [seleccionId, setSeleccionId] = useState<string | null>(null);

  const todos = useMemo(
    () => movimientos.map(normalizar).sort((a, b) => b.fechaMs - a.fechaMs),
    [movimientos],
  );

  const enPeriodo = useMemo(() => {
    const p = PERIODOS.find((x) => x.id === periodo);
    if (!p || !p.dias) return todos;
    const limite = Date.now() - p.dias * 86400000;
    return todos.filter((m) => m.fechaMs >= limite);
  }, [todos, periodo]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return enPeriodo.filter((m) => {
      if (categoria !== 'Todos' && m.categoria !== categoria) return false;
      if (bodega !== 'all' && m.bodega.toLowerCase() !== bodega.toLowerCase()) return false;
      if (!q) return true;
      const r = m.raw;
      return [m.folio, r.productoNombre, r.productoCodigo, m.responsable, m.motivo, m.bodega, r.proveedorNombre, ...(r.identificadoresSiil || []), ...(r.numerosSerie || [])]
        .some((v) => (v || '').toLowerCase().includes(q));
    });
  }, [enPeriodo, categoria, bodega, busqueda]);

  const kpis = useMemo(() => {
    const suma = (cat: Categoria) => enPeriodo.filter((m) => m.categoria === cat).reduce((s, m) => s + (m.raw.cantidad || 0), 0);
    return {
      entradas: suma('Entrada'),
      salidas: suma('Salida'),
      reingresos: suma('Reingreso'),
      bajas: suma('Baja'),
      solicitudes: enPeriodo.filter((m) => m.categoria === 'Solicitud de baja').length,
    };
  }, [enPeriodo]);

  const conteoPorCategoria = useMemo(() => {
    const c: Record<string, number> = {};
    enPeriodo.forEach((m) => (c[m.categoria] = (c[m.categoria] || 0) + 1));
    return c;
  }, [enPeriodo]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  const seleccion = filtrados.find((m) => m.id === seleccionId) || visibles[0] || null;
  const historial = useMemo(
    () => (seleccion ? todos.filter((m) => m.raw.productoCodigo === seleccion.raw.productoCodigo).slice(0, 8) : []),
    [todos, seleccion],
  );

  const hayFiltros = busqueda || categoria !== 'Todos' || bodega !== 'all' || periodo !== 'todo';
  const reset = () => {
    setBusqueda('');
    setCategoria('Todos');
    setBodega('all');
    setPeriodo('todo');
    setPagina(1);
  };

  const exportarCsv = () => {
    const enc = ['Folio', 'Tipo', 'Fecha', 'Producto', 'Clave', 'Bodega', 'Cantidad', 'Stock anterior', 'Stock posterior', 'Responsable', 'Motivo / observaciones'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const filas = filtrados.map((m) => [
      m.folio, m.tipoTexto, m.fecha, m.raw.productoNombre, m.raw.productoCodigo, m.bodega,
      (m.signo < 0 ? '-' : '') + (m.raw.cantidad ?? ''), m.raw.existenciaAnterior ?? '', m.raw.existenciaPosterior ?? '', m.responsable, m.motivo,
    ].map(esc).join(','));
    const blob = new Blob(['﻿' + [enc.map(esc).join(','), ...filas].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `movimientos_inventario_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cantidadTexto = (m: MovNorm) => `${m.signo > 0 ? '+' : m.signo < 0 ? '−' : ''}${(m.raw.cantidad || 0).toLocaleString('es-MX')}`;
  const cantidadColor = (m: MovNorm) =>
    m.signo > 0 ? 'text-[#0B2340] dark:text-sky-300' : m.signo < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400';
  const stockTexto = (m: MovNorm) =>
    m.raw.existenciaAnterior != null && m.raw.existenciaPosterior != null ? `${m.raw.existenciaAnterior} → ${m.raw.existenciaPosterior}` : '—';

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile icon={PlusCircle} tono="blue" valor={`+${kpis.entradas.toLocaleString('es-MX')}`} label="Entradas" nota="Piezas ingresadas en el periodo" />
        <KpiTile icon={MinusCircle} tono="teal" valor={`−${kpis.salidas.toLocaleString('es-MX')}`} label="Salidas por envío" nota="Despachadas a unidades" />
        <KpiTile icon={RotateCcw} tono="violet" valor={`+${kpis.reingresos.toLocaleString('es-MX')}`} label="Reingresos" nota="Equipos devueltos" />
        <KpiTile icon={ShieldAlert} tono="red" valor={`−${kpis.bajas.toLocaleString('es-MX')}`} label="Bajas autorizadas" nota={`${kpis.solicitudes} solicitud(es) registradas`} />
      </div>

      <div className="flex min-w-0 flex-col gap-5 xl:flex-row xl:items-start">
        <section className="w-full min-w-0 max-w-full flex-1 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#10304F]">
          <div className="flex flex-wrap gap-2.5 border-b border-slate-200 p-4 dark:border-slate-700">
            <label className="relative min-w-[240px] flex-[1_1_280px]">
              <span className="sr-only">Buscar movimientos</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
                placeholder="Buscar folio, producto, ID SIIL, serie o responsable…"
                className={`${CAMPO} w-full pl-10 bg-slate-50`}
              />
            </label>
            <select aria-label="Bodega" value={bodega} onChange={(e) => { setBodega(e.target.value); setPagina(1); }} className={`${CAMPO} cursor-pointer`}>
              <option value="all">Todas las bodegas</option>
              {UBICACIONES_BODEGA_PERMITIDAS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            <select aria-label="Periodo" value={periodo} onChange={(e) => { setPeriodo(e.target.value); setPagina(1); }} className={`${CAMPO} cursor-pointer`}>
              {PERIODOS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <button type="button" onClick={exportarCsv} disabled={!filtrados.length} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-white/5 cursor-pointer">
              <Download className="h-4 w-4" aria-hidden="true" /> Exportar CSV
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 px-4 py-3 dark:border-slate-700" role="group" aria-label="Tipo de movimiento">
            {(['Todos', ...CATEGORIAS] as const).map((c) => {
              const n = c === 'Todos' ? enPeriodo.length : conteoPorCategoria[c] || 0;
              if (c !== 'Todos' && !n) return null;
              const activo = categoria === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => { setCategoria(c); setPagina(1); }}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold transition-colors cursor-pointer ${
                    activo ? 'border-2 border-[#0B2340] bg-[#E8F2FA] text-[#0B2340] dark:border-[#8FBFE3] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]' : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-white/5'
                  }`}
                >
                  {c}
                  <span className="text-[11px] font-semibold opacity-70">{n}</span>
                </button>
              );
            })}
            {hayFiltros && (
              <button type="button" onClick={reset} className="ml-auto inline-flex min-h-9 items-center gap-1 px-2 text-[13px] font-bold text-[#0B2340] hover:underline dark:text-[#8FBFE3] cursor-pointer">
                <X className="h-3.5 w-3.5" aria-hidden="true" /> Limpiar filtros
              </button>
            )}
          </div>

          {filtrados.length === 0 ? (
            <div className="px-6 py-16 text-center text-slate-500 dark:text-slate-400">
              <History className="mx-auto mb-2 h-10 w-10 text-slate-300 dark:text-slate-600" aria-hidden="true" />
              <p className="text-sm font-semibold">No hay movimientos con estos filtros.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div role="table" aria-label="Movimientos de inventario" className="min-w-[820px]">
                <div role="row" className={`grid ${COLS} gap-3 bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:bg-white/5 dark:text-slate-400`}>
                  <span role="columnheader">Movimiento</span>
                  <span role="columnheader">Producto</span>
                  <span role="columnheader">Bodega</span>
                  <span role="columnheader" className="text-right">Cantidad</span>
                  <span role="columnheader">Stock</span>
                  <span role="columnheader">Responsable · fecha</span>
                </div>
                {visibles.map((m) => {
                  const activo = seleccion?.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="row"
                      aria-selected={activo}
                      onClick={() => setSeleccionId(m.id)}
                      className={`grid w-full ${COLS} items-center gap-3 border-t border-slate-100 px-4 py-3 text-left transition-colors cursor-pointer dark:border-slate-700/60 ${
                        activo ? 'bg-[#F0F7FC] dark:bg-[#143A5E]' : 'hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <span role="cell" className="min-w-0">
                        <span className={`inline-block max-w-full truncate rounded-full px-2.5 py-0.5 text-xs font-bold ${CHIP[m.categoria]}`} title={m.tipoTexto}>{m.categoria === 'Otro' ? m.tipoTexto : m.categoria}</span>
                        <span className="mt-1 block truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">{m.folio}</span>
                      </span>
                      <span role="cell" className="min-w-0">
                        <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">{m.raw.productoNombre}</span>
                        <span className="block truncate font-mono text-[11px] text-[#0B2340] dark:text-sky-300">{m.raw.productoCodigo}</span>
                      </span>
                      <span role="cell" className="truncate text-[13px] text-slate-700 dark:text-slate-200">{m.bodega}</span>
                      <span role="cell" className={`text-right font-mono text-sm font-bold ${cantidadColor(m)}`}>{cantidadTexto(m)}</span>
                      <span role="cell" className="font-mono text-xs text-slate-500 dark:text-slate-400">{stockTexto(m)}</span>
                      <span role="cell" className="min-w-0 text-xs text-slate-500 dark:text-slate-400">
                        <span className="block truncate font-semibold text-slate-800 dark:text-slate-100">{m.responsable}</span>
                        {formatoFecha(m)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 text-[13px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
            <span>
              {filtrados.length
                ? `Mostrando ${(paginaActual - 1) * POR_PAGINA + 1}–${Math.min(paginaActual * POR_PAGINA, filtrados.length)} de ${filtrados.length} movimientos`
                : 'Sin resultados'}
            </span>
            <span className="flex gap-1.5">
              <button type="button" disabled={paginaActual <= 1} onClick={() => setPagina(paginaActual - 1)} className="min-h-9 rounded-full border border-slate-300 px-3.5 font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-white/5 cursor-pointer">Anterior</button>
              <button type="button" disabled={paginaActual >= totalPaginas} onClick={() => setPagina(paginaActual + 1)} className="min-h-9 rounded-full border border-slate-300 px-3.5 font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-white/5 cursor-pointer">Siguiente</button>
            </span>
          </div>
        </section>

        <aside className="flex w-full shrink-0 flex-col gap-3.5 xl:w-[360px]" aria-label="Detalle del movimiento">
          {seleccion ? (
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#10304F]">
              <div className="bg-[#0B2340] p-4.5 text-white dark:bg-[#0D2A47]">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs opacity-80">{seleccion.folio}</span>
                  <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold">{seleccion.categoria === 'Otro' ? seleccion.tipoTexto : seleccion.categoria}</span>
                </div>
                <div className="siil-display mt-2 text-lg font-extrabold leading-tight">{seleccion.raw.productoNombre}</div>
                <div className="font-mono text-xs opacity-80">{seleccion.raw.productoCodigo}</div>
              </div>
              <dl className="grid grid-cols-2 gap-3 px-4.5 py-4">
                {([
                  ['Tipo registrado', seleccion.tipoTexto],
                  ['Bodega', seleccion.bodega],
                  ['Ubicación interna', seleccion.raw.ubicacion || '—'],
                  ['Cantidad', `${cantidadTexto(seleccion)} pieza(s)`],
                  ['Stock', stockTexto(seleccion)],
                  ['Fecha', formatoFecha(seleccion)],
                  ['Responsable', seleccion.responsable],
                  ['Proveedor / origen', seleccion.raw.proveedorNombre || seleccion.raw.origen || '—'],
                  ...(seleccion.raw.destino ? [['Destino', seleccion.raw.destino] as const] : []),
                ] as const).map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                    <dd className="break-words text-[13px] font-semibold text-slate-900 dark:text-white">{v}</dd>
                  </div>
                ))}
              </dl>
              {seleccion.motivo && (
                <div className="mx-4.5 mb-4 rounded-2xl bg-slate-50 px-3.5 py-3 text-[13px] leading-relaxed text-slate-700 dark:bg-white/5 dark:text-slate-200">
                  <b className="block text-slate-900 dark:text-white">Motivo / observaciones</b>
                  {seleccion.motivo}
                </div>
              )}
              {!!seleccion.raw.identificadoresSiil?.length && (
                <div className="mx-4.5 mb-4 flex flex-wrap gap-1">
                  {seleccion.raw.identificadoresSiil.map((id) => (
                    <span key={id} className="rounded-md bg-[#E8F2FA] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0B2340] dark:bg-white/10 dark:text-sky-300">{id}</span>
                  ))}
                </div>
              )}
              <div className="px-4.5 pb-4.5">
                <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Historial de este producto</div>
                <ol className="flex flex-col gap-3">
                  {historial.map((h) => (
                    <li key={h.id}>
                      <button type="button" onClick={() => setSeleccionId(h.id)} className="flex w-full gap-2.5 text-left cursor-pointer">
                        <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${PUNTO[h.categoria]}`} aria-hidden="true" />
                        <span className="text-[13px] text-slate-800 dark:text-slate-100">
                          <b>{h.categoria === 'Otro' ? h.tipoTexto : h.categoria}</b> · {cantidadTexto(h)}
                          <span className="block text-xs text-slate-500 dark:text-slate-400">{formatoFecha(h)} · {h.bodega}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-600 dark:text-slate-400">
              Selecciona un movimiento para ver su detalle.
            </div>
          )}
          <div className="flex gap-2 rounded-2xl bg-[#FFF4E0] px-3.5 py-3 text-xs leading-relaxed text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Los movimientos no se editan ni se borran. Cada corrección queda registrada como un movimiento nuevo.</span>
          </div>
        </aside>
      </div>
    </div>
  );
};
