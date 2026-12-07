/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sun, Moon, Check, Palette, Layers, Eye } from 'lucide-react';
import { useTheme, ThemeId } from '../context/ThemeContext';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  bgPreview: string;
  cardPreview: string;
  accentPreview: string;
  textPreview: string;
  borderPreview: string;
  description: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'original',
    name: 'Claro Institucional',
    subtitle: 'Estilo clásico FCS',
    icon: Sun,
    bgPreview: '#f8fafc',
    cardPreview: '#ffffff',
    accentPreview: '#0B2340',
    textPreview: '#0f172a',
    borderPreview: '#e2e8f0',
    description: 'Aspecto limpio y diáfano con azul institucional FCS, fondos blancos nítidos y lectura equilibrada.',
  },
  {
    id: 'dark',
    name: 'Oscuro Operativo',
    subtitle: 'Contraste nocturno',
    icon: Moon,
    bgPreview: '#0b1329',
    cardPreview: '#111e38',
    accentPreview: '#8FBFE3',
    textPreview: '#f8fafc',
    borderPreview: '#1e293b',
    description: 'Paleta nocturna de alta concentración para entornos con iluminación reducida.',
  },
];

// Color token summary specification
export const COLOR_TOKENS = [
  {
    prop: 'Fondo Principal',
    variable: '--theme-fondo',
    hex: '#ffffff',
    role: 'Fondo de la vista y cuerpo general',
    badgeClass: 'bg-white border border-slate-300 text-slate-800',
  },
  {
    prop: 'Fondo Secundario',
    variable: '--theme-fondo-secundario',
    hex: '#f1f5f9',
    role: 'Tarjetas KPI, cabeceras de tabla, paneles de filtros',
    badgeClass: 'bg-slate-100 border border-slate-300 text-slate-800',
  },
  {
    prop: 'Color Institucional',
    variable: '--theme-principal',
    hex: '#0B2340',
    role: 'Botones de acción, enlaces activos, badges primarios',
    badgeClass: 'bg-[#0B2340] text-white',
  },
  {
    prop: 'Texto Primario',
    variable: '--theme-texto-principal',
    hex: '#0f172a',
    role: 'Encabezados, títulos de tickets e IDs',
    badgeClass: 'bg-slate-900 text-white',
  },
  {
    prop: 'Texto Secundario',
    variable: '--theme-texto-secundario',
    hex: '#334155',
    role: 'Descripciones, fechas, subtítulos y contadores',
    badgeClass: 'bg-slate-700 text-white',
  },
  {
    prop: 'Bordes',
    variable: '--theme-borde',
    hex: '#cbd5e1',
    role: 'Separadores de filas, recuadros y bordes de inputs',
    badgeClass: 'bg-slate-200 border border-slate-300 text-slate-800',
  },
  {
    prop: 'Selección',
    variable: '::selection',
    hex: '#bae6fd',
    role: 'Resaltado de texto seleccionado',
    badgeClass: 'bg-[#bae6fd] text-slate-950 font-bold',
  },
];

interface ThemeSelectorProps {
  className?: string;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  className = '',
}) => {
  const { theme, setTheme } = useTheme();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#0B2340]" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Sistema de Temas y Apariencia
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Selecciona el tema institucional para aplicar los cambios de inmediato en toda la plataforma.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
          <Eye className="w-4 h-4 text-[#0B2340]" />
          <span>Tema en DOM:</span>
          <span className="font-mono font-semibold text-[#0B2340]">
            [data-theme="{theme}"]
          </span>
        </div>
      </div>

      {/* Theme Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {THEME_OPTIONS.map((opt) => {
          const isSelected = theme === opt.id;
          const Icon = opt.icon;

          return (
            <div
              key={opt.id}
              onClick={() => setTheme(opt.id)}
              className={`relative cursor-pointer p-5 rounded-2xl border transition-all text-left flex flex-col justify-between ${
                isSelected
                  ? 'border-[#0B2340] bg-sky-50/40 dark:bg-sky-950/20 shadow-xs ring-2 ring-[#0B2340]'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
              }`}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setTheme(opt.id);
                }
              }}
              aria-label={`Activar tema ${opt.name}`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-sm shadow-xs"
                      style={{ backgroundColor: opt.bgPreview, color: opt.accentPreview }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {opt.name}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">
                        {opt.subtitle}
                      </p>
                    </div>
                  </div>

                  {isSelected ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B2340] text-white text-[11px] font-semibold">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Activo</span>
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                      Hacer clic para activar
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {opt.description}
                </p>
              </div>

              {/* Color swatch preview bar */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[11px]">Muestras:</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-4 h-4 rounded-full border border-slate-300 shadow-xs"
                    style={{ backgroundColor: opt.cardPreview }}
                    title="Fondo (#ffffff)"
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-slate-300 shadow-xs"
                    style={{ backgroundColor: opt.bgPreview }}
                    title="Fondo Secundario"
                  />
                  <span
                    className="w-4 h-4 rounded-full shadow-xs"
                    style={{ backgroundColor: opt.accentPreview }}
                    title="Azul Institucional FCS (#0B2340)"
                  />
                  <span
                    className="w-4 h-4 rounded-full shadow-xs"
                    style={{ backgroundColor: opt.textPreview }}
                    title="Texto Primario"
                  />
                  <span
                    className="w-4 h-4 rounded-full shadow-xs"
                    style={{ backgroundColor: opt.borderPreview }}
                    title="Bordes"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabla Resumen de Colores (Claro Institucional) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#0B2340]" />
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Tabla Resumen de Colores · Claro Institucional
          </h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-3">Propiedad</th>
                <th className="py-2.5 px-3">Variable CSS</th>
                <th className="py-2.5 px-3">Código Hex / Muestra</th>
                <th className="py-2.5 px-3">Rol en la Interfaz</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {COLOR_TOKENS.map((token) => (
                <tr key={token.variable} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                    {token.prop}
                  </td>
                  <td className="py-3 px-3 font-mono text-[#0B2340]">
                    {token.variable}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono ${token.badgeClass}`}>
                      <span className="w-2 h-2 rounded-full border border-black/10" style={{ backgroundColor: token.hex }} />
                      {token.hex}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                    {token.role}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
