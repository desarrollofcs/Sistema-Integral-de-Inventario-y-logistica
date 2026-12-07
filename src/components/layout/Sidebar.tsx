/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LogoFundacion } from '../common/LogoFundacion';
import { NAVIGATION_SECTIONS } from '../../data/navigationData';
import { useNavigation } from '../../context/NavigationContext';
import { useAuth } from '../../context/AuthContext';
import { IconRenderer } from '../common/IconRenderer';
import {
  LogOut,
  X,
  Package,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    currentRoute,
    sidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    navigate,
  } = useNavigation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('home');
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white text-[#0E2A47] dark:bg-[#0B2340] dark:text-white select-none transition-colors duration-200 font-['Public_Sans',system-ui,sans-serif]">
      {/* Encabezado con marca */}
      <div className={`h-[72px] shrink-0 flex items-center gap-3 border-b border-[#DDE5EC] dark:border-white/10 ${sidebarCollapsed ? 'justify-center px-2' : 'px-4'}`}>
        <button
          onClick={() => navigate('dashboard')}
          className="flex min-w-0 flex-1 items-center gap-3 text-left rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340] dark:focus-visible:outline-[#8FBFE3]"
          aria-label="Ir al tablero"
        >
          <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl bg-[#0B2340] text-white dark:bg-[#0B2340]">
            <Package className="h-5 w-5" aria-hidden="true" />
          </span>
          {!sidebarCollapsed && (
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-2">
                <span className="siil-display text-[21px] leading-none">SIIL</span>
                <span className="rounded-full border border-[#DDE5EC] px-2 py-px text-[11px] font-semibold text-[#4A5D70] dark:border-white/15 dark:text-white/70">v1.0.0</span>
              </span>
              <span className="mt-1.5 flex"><LogoFundacion className="h-7 max-w-full" /></span>
            </span>
          )}
        </button>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden grid h-10 w-10 place-items-center rounded-xl text-[#4A5D70] hover:bg-[#EEF3F8] dark:text-white/70 dark:hover:bg-white/10"
          aria-label="Cerrar menú lateral"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Secciones */}
      <nav aria-label="Menú del sistema" className="flex-1 overflow-y-auto px-3 py-4 space-y-[18px]">
        {NAVIGATION_SECTIONS.map((section) => (
          <div key={section.group} className="flex flex-col gap-0.5">
            {!sidebarCollapsed && (
              <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[.08em] text-[#5B6B7A] dark:text-white/55">
                {section.group}
              </div>
            )}
            {section.items.map((item) => {
              const isActive = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  title={sidebarCollapsed ? `${item.name} (${item.group})` : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group w-full flex items-center gap-3 rounded-[14px] py-[7px] text-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0B2340] dark:focus-visible:outline-[#8FBFE3] ${
                    sidebarCollapsed ? 'justify-center px-1' : 'pl-[7px] pr-2.5'
                  } ${
                    isActive
                      ? 'bg-[#0B2340] text-white font-bold shadow-[0_10px_22px_-12px_rgba(11,35,64,.8)] dark:bg-[#0B2340] dark:shadow-[0_10px_22px_-12px_rgba(143,191,227,.9)]'
                      : 'text-[#34495E] font-medium hover:bg-[#EEF3F8] hover:text-[#0E2A47] dark:text-white/85 dark:hover:bg-white/[0.07] dark:hover:text-white'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-[10px] transition-colors ${
                      isActive
                        ? 'bg-white/20'
                        : 'bg-[#EEF3F8] group-hover:bg-white dark:bg-white/[0.06] dark:group-hover:bg-white/10'
                    }`}
                  >
                    <IconRenderer name={item.iconName} className="h-[17px] w-[17px]" />
                  </span>
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1 truncate text-left">{item.name}</span>
                      {item.isProvisional && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[#EEF3F8] text-[#4A5D70] dark:bg-white/[0.08] dark:text-white/68'
                          }`}
                        >
                          Pronto
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}

        {/* Almacén central */}
        {!sidebarCollapsed && (
          <div className="mx-1 flex items-center gap-3 rounded-[18px] border border-[#DDE5EC] bg-[#F7FAFC] p-3.5 dark:border-white/10 dark:bg-white/[0.05]">
            <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] bg-[#E3F4F1] text-[#00796D] dark:bg-[#8FBFE3]/14 dark:text-[#8FBFE3]">
              <Package className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[13px] font-bold">Almacén central</span>
              <span className="truncate text-xs text-[#4A5D70] dark:text-white/68">Logística · SIIL · FCS</span>
            </span>
            <span className="h-[9px] w-[9px] shrink-0 rounded-full bg-[#00796D] shadow-[0_0_0_4px_#E3F4F1] dark:bg-[#8FBFE3] dark:shadow-[0_0_0_4px_rgba(143,191,227,.14)]" aria-label="Activo" />
          </div>
        )}
      </nav>

      {/* Usuario y cierre de sesión */}
      <div className="relative z-10 shrink-0 border-t border-[#DDE5EC] p-3.5 shadow-[0_-10px_16px_-12px_rgba(14,42,71,.35)] dark:border-white/10 dark:shadow-[0_-10px_16px_-12px_rgba(0,0,0,.6)]">
        {!sidebarCollapsed ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 rounded-2xl border border-[#DDE5EC] bg-[#F7FAFC] p-3 dark:border-white/10 dark:bg-white/[0.05]">
              <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#0B2340] text-sm font-bold text-white dark:bg-[#0B2340]">
                {user?.photoUrl ? (
                  <img src={user.photoUrl} alt={user?.name || 'Usuario'} className="h-full w-full object-cover" />
                ) : (
                  user?.avatarInitial || 'EJ'
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold leading-tight">{user?.name || 'Enrique Juárez Mora'}</p>
                <p className="mt-0.5 truncate text-xs leading-tight text-[#4A5D70] dark:text-white/68">
                  {user?.role || 'Administrador del Sistema SIIL'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#DDE5EC] text-sm font-semibold text-[#B42318] transition hover:border-[#F5C2BC] hover:bg-[#FEF3F2] dark:border-white/10 dark:text-[#FF9B9B] dark:hover:border-[#FF9B9B]/40 dark:hover:bg-[#FF9B9B]/10"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="grid h-11 w-full place-items-center rounded-full text-[#B42318] hover:bg-[#FEF3F2] dark:text-[#FF9B9B] dark:hover:bg-[#FF9B9B]/10"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-40 transition-all duration-300 border-r border-[#DDE5EC] dark:border-white/10 ${
          sidebarCollapsed ? 'w-20' : 'w-72'
        }`}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="fixed inset-y-0 left-0 w-72 max-w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
