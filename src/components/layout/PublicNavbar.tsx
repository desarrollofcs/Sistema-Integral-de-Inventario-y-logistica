/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LogoFundacion } from '../common/LogoFundacion';
import { useNavigation } from '../../context/NavigationContext';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, Sun, Moon, Package } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const enlaces = [
  { id: 'top', label: 'Inicio' },
  { id: 'acerca-de', label: 'Acerca del SIIL' },
  { id: 'usuarios', label: 'Usuarios' },
  { id: 'procesos', label: 'Procesos' },
];

export const PublicNavbar: React.FC = () => {
  const { navigate, currentRoute } = useNavigation();
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const irA = (id: string) => {
    setOpen(false);
    const fuera = currentRoute !== 'home';
    if (fuera) navigate('home');
    setTimeout(() => {
      if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, fuera ? 120 : 0);
  };

  const entrar = () => {
    setOpen(false);
    navigate(isAuthenticated ? 'dashboard' : 'login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 text-[#0E2A47] border-b border-[#DDE5EC] dark:bg-[#0B2340]/95 dark:text-white dark:border-white/10 backdrop-blur-md font-['Public_Sans',system-ui,sans-serif]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
        <button onClick={() => irA('top')} className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2340] dark:focus-visible:outline-[#8FBFE3] rounded-lg">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0B2340] text-white dark:bg-[#0B2340]">
            <Package className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="siil-display text-xl leading-none">SIIL</span>
            <LogoFundacion className="mt-1.5 h-7" />
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1 rounded-full border border-[#DDE5EC] bg-[#EEF3F8] dark:border-white/12 dark:bg-white/[0.07] p-1.5" aria-label="Principal">
          {enlaces.map((e) => (
            <button
              key={e.id}
              onClick={() => irA(e.id)}
              className="rounded-full px-4 py-2 text-sm font-medium text-[#34495E] hover:bg-white hover:text-[#0E2A47] dark:text-white/80 dark:hover:bg-white/10 dark:hover:text-white transition focus-visible:outline-2 focus-visible:outline-[#0B2340] dark:focus-visible:outline-[#8FBFE3]"
            >
              {e.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            className="grid h-11 w-11 place-items-center rounded-full border border-[#DDE5EC] bg-white hover:bg-[#EEF3F8] dark:bg-transparent dark:border-white/20 dark:hover:bg-white/10 transition focus-visible:outline-2 focus-visible:outline-[#8FBFE3]"
          >
            {theme === 'dark' ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
          </button>
          <button
            onClick={entrar}
            className="hidden sm:inline-flex rounded-full bg-[#0B2340] text-white hover:bg-[#14365C] dark:bg-white dark:text-[#0B2340] dark:hover:bg-[#E6F7F5] px-5 py-3 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FBFE3]"
          >
            {isAuthenticated ? 'Ir al tablero' : 'Iniciar sesión'}
          </button>
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menú principal"
            aria-expanded={open}
            className="md:hidden grid h-11 w-11 place-items-center rounded-full hover:bg-[#EEF3F8] dark:hover:bg-white/10"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#DDE5EC] dark:border-white/10 px-4 pb-5 pt-3 space-y-1">
          {enlaces.map((e) => (
            <button key={e.id} onClick={() => irA(e.id)} className="block w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-[#34495E] hover:bg-[#EEF3F8] dark:text-white/85 dark:hover:bg-white/10">
              {e.label}
            </button>
          ))}
          <button onClick={entrar} className="mt-2 w-full rounded-full bg-[#0B2340] text-white dark:bg-white dark:text-[#0B2340] px-5 py-3 text-sm font-bold">
            {isAuthenticated ? 'Ir al tablero' : 'Iniciar sesión'}
          </button>
        </div>
      )}
    </header>
  );
};
