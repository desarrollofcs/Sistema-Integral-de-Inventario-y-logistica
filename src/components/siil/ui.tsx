/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Componentes compartidos del diseño institucional SIIL (azul #0B2340).
 * Encabezado de página, indicadores, etiquetas de estado, botones y ventana modal.
 */

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/* ───────────── Tonos ───────────── */

export type Tono = 'azul' | 'ambar' | 'rojo' | 'verde' | 'neutro';

/** Fondo + texto para mosaicos de ícono y etiquetas. */
export const TONO: Record<Tono, string> = {
  azul: 'bg-[#E8F2FA] text-[#0B2340] dark:bg-white/10 dark:text-[#8FBFE3]',
  ambar: 'bg-[#FFF4E0] text-[#8A5300] dark:bg-amber-950/50 dark:text-amber-300',
  rojo: 'bg-[#FDECEC] text-[#B42318] dark:bg-rose-950/50 dark:text-rose-300',
  verde: 'bg-[#E3F4F1] text-[#00695F] dark:bg-emerald-950/50 dark:text-emerald-300',
  neutro: 'bg-[#EEF3F8] text-[#3F5366] dark:bg-white/10 dark:text-slate-300',
};

/** Color de número grande en indicadores. */
const TONO_NUM: Record<Tono, string> = {
  azul: 'text-[#0B2340] dark:text-white',
  ambar: 'text-[#8A5300] dark:text-amber-300',
  rojo: 'text-[#B42318] dark:text-rose-300',
  verde: 'text-[#00695F] dark:text-emerald-300',
  neutro: 'text-[#3F5366] dark:text-slate-200',
};

/* ───────────── Botones ───────────── */

const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340] dark:focus-visible:outline-[#8FBFE3]';

export const BTN = {
  primario: `inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white transition-colors hover:bg-[#14365C] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${FOCO}`,
  secundario: `inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-5 text-sm font-bold text-[#0E2A47] transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-transparent dark:text-white dark:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${FOCO}`,
  /** Variante compacta (h-10) para tablas y encabezados. */
  primarioSm: `inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#0B2340] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[#14365C] disabled:opacity-50 cursor-pointer ${FOCO}`,
  secundarioSm: `inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 text-[13px] font-bold text-[#0E2A47] transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-transparent dark:text-white dark:hover:bg-white/10 disabled:opacity-50 cursor-pointer ${FOCO}`,
  icono: `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-white/10 cursor-pointer ${FOCO}`,
};

/** Tarjeta blanca estándar. */
export const TARJETA = 'rounded-[18px] border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#10304F]';

/** Etiqueta pequeña en mayúsculas. */
export const ETIQUETA = 'text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400';

/* ───────────── Etiqueta de estado ───────────── */

export const StatusChip: React.FC<{ tono?: Tono; children: React.ReactNode; className?: string }> = ({
  tono = 'azul',
  children,
  className = '',
}) => (
  <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${TONO[tono]} ${className}`}>
    {children}
  </span>
);

/* ───────────── Encabezado de página ───────────── */

interface PageHeaderProps {
  /** Ruta de navegación; el último elemento se resalta. */
  miga: string[];
  chip?: { icon?: LucideIcon; label: React.ReactNode; mono?: boolean };
  titulo: React.ReactNode;
  descripcion?: React.ReactNode;
  /** Contenido extra bajo la descripción (texto, botones…). */
  children?: React.ReactNode;
  /** Tarjeta azul a la derecha (ver <SideCard/>). */
  aside?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ miga, chip, titulo, descripcion, children, aside }) => {
  const ChipIcon = chip?.icon;
  return (
    <section className="flex flex-wrap items-center gap-6 rounded-3xl border border-slate-200 bg-white p-7 dark:border-slate-700 dark:bg-[#10304F]">
      <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-2.5">
        <nav aria-label="Ruta" className="text-[13px] text-slate-500 dark:text-slate-400">
          {miga.map((m, i) => (
            <React.Fragment key={`${m}-${i}`}>
              {i > 0 && <span aria-hidden="true"> › </span>}
              {i === miga.length - 1 ? <strong className="text-[#0E2A47] dark:text-white">{m}</strong> : <span>{m}</span>}
            </React.Fragment>
          ))}
        </nav>
        {chip && (
          <span
            className={`inline-flex items-center gap-2 self-start rounded-full bg-[#E8F2FA] px-3 py-1 text-xs text-[#0B2340] dark:bg-white/10 dark:text-[#8FBFE3] ${
              chip.mono ? 'font-mono font-semibold' : 'font-bold'
            }`}
          >
            {ChipIcon && <ChipIcon className="h-3.5 w-3.5" aria-hidden="true" />}
            {chip.label}
          </span>
        )}
        <h1 className="siil-display text-balance text-3xl sm:text-4xl font-extrabold leading-tight text-[#0E2A47] dark:text-white">{titulo}</h1>
        {descripcion && <p className="max-w-3xl text-[15px] text-slate-600 dark:text-slate-300">{descripcion}</p>}
        {children}
      </div>
      {aside}
    </section>
  );
};

/** Tarjeta azul institucional (sesión, modo de acceso, origen de datos…). */
export const SideCard: React.FC<{
  etiqueta: React.ReactNode;
  titulo: React.ReactNode;
  icon?: LucideIcon;
  children?: React.ReactNode;
  className?: string;
}> = ({ etiqueta, titulo, icon: Icon, children, className = 'flex-[1_1_260px]' }) => (
  <div className={`flex flex-col gap-1.5 rounded-2xl bg-[#0B2340] px-5 py-4 text-white dark:bg-[#0D2A47] ${className}`}>
    <div className="text-[11px] uppercase tracking-wider opacity-70">{etiqueta}</div>
    <div className="siil-display flex items-center gap-2 text-[17px] font-extrabold">
      {Icon && <Icon className="h-4 w-4 text-[#8FBFE3]" aria-hidden="true" />}
      {titulo}
    </div>
    {children}
  </div>
);

/* ───────────── Indicadores ───────────── */

export interface KpiItem {
  key: string;
  titulo: React.ReactNode;
  valor: React.ReactNode;
  nota?: React.ReactNode;
  icon: LucideIcon;
  tono?: Tono;
  activo?: boolean;
  onClick?: () => void;
}

export const KpiCard: React.FC<Omit<KpiItem, 'key'>> = ({ titulo, valor, nota, icon: Icon, tono = 'azul', activo, onClick }) => {
  const clase = `flex flex-col gap-2.5 rounded-[18px] border bg-white p-4 text-left transition-all dark:bg-[#10304F] ${
    activo
      ? 'border-[#0B2340] ring-2 ring-[#0B2340]/25 dark:border-[#8FBFE3] dark:ring-[#8FBFE3]/30'
      : 'border-slate-200 dark:border-slate-700'
  } ${onClick ? `cursor-pointer hover:border-slate-300 ${FOCO}` : ''}`;
  const contenido = (
    <>
      <span className="flex w-full items-center justify-between">
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${TONO[tono]}`}>
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <span className={`siil-display text-3xl font-extrabold ${TONO_NUM[tono]}`}>{valor}</span>
      </span>
      <span className="text-sm font-bold text-[#0E2A47] dark:text-white">{titulo}</span>
      {nota && <span className="text-xs text-slate-500 dark:text-slate-400">{nota}</span>}
    </>
  );
  return onClick ? (
    <button type="button" aria-pressed={Boolean(activo)} onClick={onClick} className={clase}>
      {contenido}
    </button>
  ) : (
    <div className={clase}>{contenido}</div>
  );
};

const KPI_COLS: Record<3 | 4 | 5 | 7, string> = {
  3: 'grid-cols-1 sm:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5',
  7: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7',
};

export const KpiGrid: React.FC<{ items: KpiItem[]; columnas?: 3 | 4 | 5 | 7 }> = ({ items, columnas = 4 }) => (
  <div className={`grid gap-3 ${KPI_COLS[columnas]}`}>
    {items.map(({ key, ...k }) => (
      <KpiCard key={key} {...k} />
    ))}
  </div>
);

/* ───────────── Ventana modal ───────────── */

export interface ModalNavItem {
  id: string;
  label: React.ReactNode;
  disabled?: boolean;
}

interface ModalShellProps {
  onClose: () => void;
  icon: LucideIcon;
  titulo: React.ReactNode;
  subtitulo?: React.ReactNode;
  /** Etiquetas o botones junto al título (estado, historial…). */
  acciones?: React.ReactNode;
  /** Menú lateral numerado (opcional). */
  nav?: { items: ModalNavItem[]; activo: string; onChange: (id: string) => void; titulo?: string };
  /** Panel resumen a la derecha, visible en pantallas anchas. */
  aside?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  ancho?: string;
  /** Envuelve cuerpo y pie en un <form>. */
  onSubmit?: (e: React.FormEvent) => void;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  onClose,
  icon: Icon,
  titulo,
  subtitulo,
  acciones,
  nav,
  aside,
  footer,
  children,
  ancho = 'max-w-[1200px]',
  onSubmit,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const cuerpo = (
    <>
      <div className="flex flex-1 min-h-0 flex-col md:flex-row">
        {nav && (
          <nav
            aria-label={nav.titulo || 'Secciones'}
            className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3 md:w-60 md:flex-col md:border-b-0 md:border-r md:py-5 dark:border-slate-700 dark:bg-[#0D2A47]"
          >
            {nav.titulo && <div className={`hidden px-3 pb-2 md:block ${ETIQUETA}`}>{nav.titulo}</div>}
            {nav.items.map((it, i) => {
              const activo = nav.activo === it.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  disabled={it.disabled}
                  aria-current={activo ? 'step' : undefined}
                  onClick={() => nav.onChange(it.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${
                    activo
                      ? 'bg-white text-[#0B2340] ring-[1.5px] ring-inset ring-[#0B2340] dark:bg-[#10304F] dark:text-white dark:ring-[#8FBFE3]'
                      : 'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/5'
                  }`}
                >
                  <span
                    className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      activo ? 'bg-[#0B2340] text-white dark:bg-[#8FBFE3] dark:text-[#0B2340]' : 'bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {i + 1}
                  </span>
                  {it.label}
                </button>
              );
            })}
          </nav>
        )}
        <div className="flex-1 min-w-0 space-y-4 overflow-y-auto bg-slate-50 p-6 text-sm dark:bg-[#0D2A47]">{children}</div>
        {aside && (
          <aside className="hidden w-72 shrink-0 flex-col gap-4 overflow-y-auto border-l border-slate-200 p-5 xl:flex dark:border-slate-700">
            {aside}
          </aside>
        )}
      </div>
      {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-700">{footer}</div>}
    </>
  );

  return (
    <div className="siil-cat fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" className={`relative flex h-[90vh] w-full ${ancho} flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#10304F]`}>
        <div className="flex items-center gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B2340] text-white">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">{titulo}</h2>
            {subtitulo && <p className="truncate text-[13px] text-slate-500 dark:text-slate-400">{subtitulo}</p>}
          </div>
          {acciones && <div className="flex shrink-0 items-center gap-2">{acciones}</div>}
          <button type="button" onClick={onClose} aria-label="Cerrar" className={BTN.icono}>
            <X className="h-5 w-5" />
          </button>
        </div>
        {onSubmit ? (
          <form onSubmit={onSubmit} className="flex flex-1 min-h-0 flex-col">
            {cuerpo}
          </form>
        ) : (
          cuerpo
        )}
      </div>
    </div>
  );
};

/** Panel resumen estándar para el lateral derecho de un modal. */
export const ResumenAside: React.FC<{
  etiqueta: React.ReactNode;
  titulo: React.ReactNode;
  nota?: React.ReactNode;
  datos: [React.ReactNode, React.ReactNode][];
}> = ({ etiqueta, titulo, nota, datos }) => (
  <>
    <div className="flex flex-col gap-1.5 rounded-2xl bg-[#0B2340] px-5 py-4 text-white dark:bg-[#0D2A47]">
      <div className="text-[11px] uppercase tracking-wider opacity-70">{etiqueta}</div>
      <div className="siil-display text-lg font-extrabold">{titulo}</div>
      {nota && <div className="text-[13px] font-bold text-[#8FBFE3]">{nota}</div>}
    </div>
    <dl className="flex flex-col gap-3 text-sm">
      {datos.map(([k, v], i) => (
        <div key={i}>
          <dt className={ETIQUETA}>{k}</dt>
          <dd className="font-semibold text-[#0E2A47] dark:text-white">{v || '—'}</dd>
        </div>
      ))}
    </dl>
  </>
);
