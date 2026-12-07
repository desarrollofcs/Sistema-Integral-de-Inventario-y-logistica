/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import type { LucideIcon } from 'lucide-react';

export type Tono = 'blue' | 'violet' | 'teal' | 'amber' | 'red';

export const TONOS: Record<Tono, string> = {
  blue: 'bg-[#E8F2FA] text-[#0B2340] dark:bg-[#4FA0FF]/15 dark:text-[#8EC5FF]',
  violet: 'bg-[#F0EBFB] text-[#5B3FA8] dark:bg-[#A078FF]/15 dark:text-[#C4B0FF]',
  teal: 'bg-[#E3F4F1] text-[#00695F] dark:bg-[#0B2340]/18 dark:text-[#8FBFE3]',
  amber: 'bg-[#FFF4E0] text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]',
  red: 'bg-[#FDECEC] text-[#B42318] dark:bg-[#FF7878]/15 dark:text-[#FF9B9B]',
};

export const TARJETA =
  'rounded-[20px] border border-[#DDE5EC] bg-white dark:border-white/10 dark:bg-[#10304F]';

export const BTN_PRIMARIO =
  'inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white transition hover:bg-[#14365C] dark:bg-[#0B2340] dark:hover:bg-[#14365C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340] dark:focus-visible:outline-[#8FBFE3] cursor-pointer';

export const BTN_SECUNDARIO =
  'inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-[#DDE5EC] bg-white px-5 text-sm font-bold text-[#0E2A47] transition hover:bg-[#EEF3F8] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340] dark:focus-visible:outline-[#8FBFE3] cursor-pointer';

interface HeroProps {
  miga: string[];
  chip: { icon: LucideIcon; label: string };
  titulo: string;
  descripcion: React.ReactNode;
  extra?: React.ReactNode;
  acciones?: React.ReactNode;
}

export const CatalogHero: React.FC<HeroProps> = ({ miga, chip, titulo, descripcion, extra, acciones }) => {
  const ChipIcon = chip.icon;
  return (
    <section className="siil-hero siil-hero-main relative overflow-hidden rounded-3xl border border-[#DDE5EC] bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#0B2340]">
      <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0 max-w-3xl">
          <nav aria-label="Ruta" className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#4A5D70] dark:text-white/62">
            {miga.map((m, i) => (
              <React.Fragment key={m}>
                {i > 0 && <span aria-hidden="true">/</span>}
                <span className={i === miga.length - 1 ? 'font-semibold text-[#0E2A47] dark:text-white' : ''}>{m}</span>
              </React.Fragment>
            ))}
          </nav>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#C7DEF0] bg-[#E8F2FA] px-3 py-1.5 text-xs font-bold text-[#0B2340] dark:border-[#8FBFE3]/35 dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
            <ChipIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {chip.label}
          </span>
          <h1 className="siil-display mt-3 text-balance text-3xl leading-[1.05] text-[#0E2A47] sm:text-4xl dark:text-white">{titulo}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#3F5366] dark:text-white/75">{descripcion}</p>
          {extra && <div className="mt-4">{extra}</div>}
        </div>
        {acciones && <div className="flex flex-wrap items-center gap-2.5">{acciones}</div>}
      </div>
    </section>
  );
};

interface KpiProps {
  icon: LucideIcon;
  tono: Tono;
  valor: React.ReactNode;
  label: string;
  nota?: React.ReactNode;
  onClick?: () => void;
  activo?: boolean;
}

export const KpiTile: React.FC<KpiProps> = ({ icon: Icon, tono, valor, label, nota, onClick, activo }) => {
  const contenido = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${TONOS[tono]}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {nota && <span className="text-right text-xs font-bold text-[#4A5D70] dark:text-white/62">{nota}</span>}
      </div>
      <div className="siil-display mt-4 text-[32px] leading-none text-[#0E2A47] dark:text-white">{valor}</div>
      <div className="mt-2 text-[13px] text-[#4A5D70] dark:text-white/65">{label}</div>
    </>
  );
  const base = `${TARJETA} p-5 text-left transition ${activo ? 'ring-2 ring-[#0B2340] dark:ring-[#0B2340]' : ''}`;
  return onClick ? (
    <button type="button" onClick={onClick} className={`${base} cursor-pointer hover:border-[#0B2340]/50 hover:-translate-y-0.5 dark:hover:border-[#8FBFE3]/40`}>
      {contenido}
    </button>
  ) : (
    <div className={base}>{contenido}</div>
  );
};
