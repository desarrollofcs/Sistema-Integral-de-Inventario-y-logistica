/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { useNavigation } from '../../context/NavigationContext';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { sidebarCollapsed } = useNavigation();

  return (
    <div className="min-h-screen bg-[var(--theme-fondo)] text-[var(--theme-texto-principal)] flex flex-col transition-colors duration-200">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Container */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'
        }`}
      >
        <TopHeader />

        <main className="siil-cat flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>

        {/* Dashboard Footer */}
        <footer className="py-4 px-6 border-t border-[var(--theme-borde)] text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 transition-colors">
          <div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">SIIL</span> — Sistema Integral de Inventario y Logística · Fundación Carlos Slim
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
            <span>Versión 1.0.0</span>
          </div>
        </footer>
      </div>
    </div>
  );
};
