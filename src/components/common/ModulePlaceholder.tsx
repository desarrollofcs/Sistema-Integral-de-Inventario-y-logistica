/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { NavigationItem } from '../../types/navigation';
import { IconRenderer } from './IconRenderer';
import { useNavigation } from '../../context/NavigationContext';
import { EnviosPage } from '../../pages/envios/EnviosPage';
import { EntregasPage } from '../../pages/entregas/EntregasPage';
import { EnviosProvider } from '../../context/EnviosContext';
import {
  Clock,
  ArrowLeft,
  Layers,
  Sparkles,
  Info,
} from 'lucide-react';

interface ModulePlaceholderProps {
  item: NavigationItem;
}

export const ModulePlaceholder: React.FC<ModulePlaceholderProps> = ({ item }) => {
  const { navigate } = useNavigation();

  if (item.id === 'envios') {
    return <EnviosPage />;
  }

  if (item.id === 'entregas') {
    return (
      <EnviosProvider>
        <EntregasPage />
      </EnviosProvider>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-[#0B2340] dark:bg-sky-950/40 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
              <IconRenderer name={item.iconName} className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  {item.group}
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-xs font-mono text-slate-500">
                  {item.path}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-white tracking-tight">
                {item.name}
              </h1>
              <p className="mt-2 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                {item.description}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            Regresar al Dashboard
          </button>
        </div>

        {/* Status Notice */}
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80 space-y-4 bg-sky-50/60 dark:bg-sky-950/20 p-5 rounded-xl border border-sky-100 dark:border-sky-900/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#0B2340] dark:text-sky-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#0B2340] dark:text-sky-200">
                  Módulo en preparación
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Esta sección forma parte del flujo operativo previsto para SIIL y será habilitada conforme se definan las reglas de negocio, responsables y datos institucionales.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
                  Mientras tanto, puedes consultar el alcance funcional proyectado y los módulos actualmente disponibles.
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#0B2340] bg-sky-100 dark:bg-sky-900/60 px-3 py-1 rounded-lg self-start sm:self-auto flex-shrink-0">
              En preparación
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-sky-100 dark:border-sky-900/40">
            <button
              onClick={() => navigate('catalogo-maestro')}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 text-[#0B2340] dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-bold hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors cursor-pointer shadow-2xs"
            >
              Consultar catálogo maestro
            </button>
            <button
              onClick={() => navigate('inventario')}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 text-[#0B2340] dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-bold hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors cursor-pointer shadow-2xs"
            >
              Consultar inventario
            </button>
            <button
              onClick={() => navigate('solicitudes')}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 text-[#0B2340] dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-bold hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors cursor-pointer shadow-2xs"
            >
              Consultar solicitudes
            </button>
          </div>
        </div>
      </div>

      {/* Scope and Technical Specifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Scope Notes */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-[#0f172a] dark:text-white font-semibold">
            <Layers className="w-5 h-5 text-[#0B2340]" />
            <h2>Alcance funcional proyectado</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {item.summary}
          </p>

          <div className="space-y-2.5 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Capacidades clave del módulo:
            </h3>
            <ul className="space-y-2">
              {item.scopeNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0B2340] mt-2 flex-shrink-0" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Integration and Status Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#0f172a] dark:text-white font-semibold">
              <Sparkles className="w-5 h-5 text-[#0B2340]" />
              <h2>Integración SIIL</h2>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Módulo desacoplado listo para recibir especificaciones, reglas de negocio, esquemas de datos y endpoints institucionales.
            </p>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Estado:</span>
                <span className="font-medium text-amber-600 dark:text-amber-400">Estructurado</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Autenticación:</span>
                <span className="font-medium">Salud Inteligente (prep)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Base de datos:</span>
                <span className="font-medium">Sin datos operativos</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Versión:</span>
                <span className="font-mono">1.0.0</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
            <span>
              Conforme a las reglas de la versión 1.0.0, no se generan datos ficticios ni procesos operativos previos a la aprobación.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
