/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ProductoCatalogo } from '../../../types/catalogo';
import {
  Monitor,
  HeartPulse,
  Package,
  FileSpreadsheet,
} from 'lucide-react';

interface ProductVisualProps {
  producto: ProductoCatalogo;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  producto,
  className = '',
  size = 'md',
}) => {
  const normNombre = producto.nombreEstandarizado.toLowerCase();
  const normCat = producto.categoria.toLowerCase();
  const normSub = producto.subcategoria.toLowerCase();

  // Dimensión
  const dimensions = {
    sm: 'w-12 h-12',
    md: 'w-full h-44',
    lg: 'w-full h-56',
  }[size];

  // Si el producto tiene imagen propia cargada (data URL base64, path o URL web)
  if (
    producto.evidenciaImagen &&
    (producto.evidenciaImagen.startsWith('data:') ||
      producto.evidenciaImagen.startsWith('http') ||
      producto.evidenciaImagen.startsWith('/') ||
      producto.evidenciaImagen.startsWith('blob:'))
  ) {
    return (
      <div
        className={`relative rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 flex items-center justify-center p-3 shadow-inner ${dimensions} ${className}`}
      >
        <img
          src={producto.evidenciaImagen}
          alt={producto.nombreEstandarizado}
          className="w-full h-full object-contain rounded-xl select-none"
        />
      </div>
    );
  }

  // 1. Laptop / Computadora portátil
  if (normNombre.includes('laptop') || normSub.includes('portátil') || normNombre.includes('pro 14') || normNombre.includes('hp 240')) {
    return (
      <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/90 dark:from-slate-800 dark:to-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center p-4 shadow-inner ${dimensions} ${className}`}>
        <div className="relative w-44 h-32 flex flex-col items-center justify-center">
          {/* Pantalla con wallpaper azul moderno */}
          <div className="w-32 h-22 rounded-t-lg bg-slate-900 border-2 border-slate-700 shadow-md p-1 flex flex-col justify-between overflow-hidden">
            <div className="w-full h-full rounded-xs bg-gradient-to-tr from-sky-600 via-sky-400 to-indigo-500 relative flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-sky-700/80 to-transparent" />
              <div className="w-16 h-10 rounded-full bg-white/20 blur-md absolute -bottom-2" />
              <div className="text-[9px] font-mono font-bold text-white/90 z-10 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                SIIL OS
              </div>
            </div>
          </div>
          {/* Base del teclado */}
          <div className="w-40 h-3 rounded-b-lg bg-gradient-to-b from-slate-300 to-slate-400 shadow-lg border-t border-slate-200 flex items-center justify-center">
            <div className="w-8 h-1 rounded-full bg-slate-500/60" />
          </div>
          {/* Sombra proyectada */}
          <div className="w-36 h-2 rounded-full bg-slate-400/20 blur-xs mt-1" />
        </div>
      </div>
    );
  }

  // 2. Monitor de Signos Vitales / Equipo Médico
  if (normNombre.includes('signos vitales') || normNombre.includes('umec10') || (normCat.includes('médico') && normNombre.includes('monitor'))) {
    return (
      <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/90 dark:from-slate-800 dark:to-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center p-4 shadow-inner ${dimensions} ${className}`}>
        <div className="relative w-40 h-32 flex flex-col items-center justify-center">
          {/* Pantalla de monitor clínico con onda ECG */}
          <div className="w-32 h-24 rounded-lg bg-slate-900 border-2 border-slate-700 shadow-md p-1.5 flex flex-col justify-between">
            <div className="flex items-center justify-between px-1 text-[8px] text-emerald-400 font-mono">
              <span>ECG · HR 72</span>
              <span>SpO2 98%</span>
            </div>
            {/* Waveform */}
            <svg viewBox="0 0 100 24" className="w-full h-8 text-emerald-400 stroke-current fill-none stroke-[1.5]">
              <path d="M0 12 L20 12 L25 4 L30 20 L35 12 L55 12 L60 2 L65 22 L70 12 L100 12" />
            </svg>
            <div className="flex items-center justify-between px-1 text-[8px] text-sky-400 font-mono">
              <span>NIBP 120/80</span>
              <span className="text-amber-400">MIDO FCS</span>
            </div>
          </div>
          <div className="w-12 h-3 rounded-b-md bg-slate-400 border-t border-slate-300 shadow-sm" />
          <div className="w-20 h-1.5 rounded-full bg-slate-400/20 blur-xs mt-1" />
        </div>
      </div>
    );
  }

  // 3. Báscula digital
  if (normNombre.includes('báscula') || normNombre.includes('seca') || normNombre.includes('med-095')) {
    return (
      <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/90 dark:from-slate-800 dark:to-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center p-4 shadow-inner ${dimensions} ${className}`}>
        <div className="relative w-36 h-28 flex flex-col items-center justify-center">
          <div className="w-28 h-20 rounded-xl bg-gradient-to-b from-white to-slate-200 dark:from-slate-800 dark:to-slate-900 border-2 border-slate-300 dark:border-slate-700 shadow-md p-2 flex flex-col items-center justify-between">
            <div className="w-14 h-6 rounded bg-slate-900 border border-slate-700 flex items-center justify-center text-[10px] font-mono font-bold text-emerald-400">
              0.00 kg
            </div>
            <div className="w-20 h-8 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-[8px] font-semibold text-slate-400">
              PLATAFORMA FCS
            </div>
          </div>
          <div className="w-24 h-2 rounded-full bg-slate-400/20 blur-xs mt-1" />
        </div>
      </div>
    );
  }

  // 4. Glucómetro / Medidor / Termómetro
  if (normNombre.includes('glucómetro') || normNombre.includes('optium') || normNombre.includes('termómetro') || normNombre.includes('hemoc')) {
    return (
      <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/90 dark:from-slate-800 dark:to-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center p-4 shadow-inner ${dimensions} ${className}`}>
        <div className="relative w-28 h-32 flex flex-col items-center justify-center">
          <div className="w-16 h-26 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-slate-700 shadow-lg p-2 flex flex-col items-center justify-between">
            <div className="w-12 h-10 rounded-lg bg-sky-950 border border-sky-800 flex flex-col items-center justify-center">
              <span className="text-[7px] text-sky-400 font-mono">GLUCOSA</span>
              <span className="text-xs font-mono font-bold text-sky-300">95</span>
              <span className="text-[6px] text-sky-400 font-mono">mg/dL</span>
            </div>
            <div className="w-3 h-3 rounded-full bg-[#0B2340] border border-sky-300 shadow-xs" />
            <div className="w-6 h-1 rounded-full bg-amber-400" />
          </div>
          <div className="w-14 h-2 rounded-full bg-slate-400/20 blur-xs mt-1" />
        </div>
      </div>
    );
  }

  // 5. Insumos Médicos / Lancetas / Cintas / Materiales
  return (
    <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/90 dark:from-slate-800 dark:to-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center p-4 shadow-inner ${dimensions} ${className}`}>
      <div className="relative w-36 h-28 flex flex-col items-center justify-center">
        <div className="w-24 h-20 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex flex-col items-center justify-center text-center space-y-1">
          <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950 text-[#0B2340] dark:text-sky-300 flex items-center justify-center">
            {normCat.includes('médic') ? (
              <HeartPulse className="w-5 h-5" />
            ) : normCat.includes('tecnolog') ? (
              <Monitor className="w-5 h-5" />
            ) : normCat.includes('impres') || normNombre.includes('formato') ? (
              <FileSpreadsheet className="w-5 h-5" />
            ) : (
              <Package className="w-5 h-5" />
            )}
          </div>
          <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 uppercase tracking-tight truncate max-w-[85px]">
            {producto.marca || producto.categoria}
          </span>
        </div>
        <div className="w-20 h-2 rounded-full bg-slate-400/20 blur-xs mt-1" />
      </div>
    </div>
  );
};
