/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../context/NavigationContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  LogOut,
  ChevronRight,
  User,
  ShieldCheck,
  Palette,
  Search,
  Bell,
  ChevronDown,
  CheckCheck,
  Info,
  Package,
} from 'lucide-react';
import { NotificationService, NotificacionSIIL, INVENTORY_ADMIN_NAME, INVENTORY_ADMIN_EMAIL } from '../../services/notificationService';

export const TopHeader: React.FC = () => {
  const { user, logout } = useAuth();
  const {
    sidebarCollapsed,
    toggleSidebar,
    setMobileMenuOpen,
    breadcrumbs,
    navigate,
  } = useNavigation();
  const { theme, toggleTheme } = useTheme();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const [notificaciones, setNotificaciones] = useState<NotificacionSIIL[]>(() =>
    NotificationService.getNotificaciones()
  );

  useEffect(() => {
    const unsubscribe = NotificationService.subscribe((actualizadas) => {
      setNotificaciones([...actualizadas]);
    });
    return () => unsubscribe();
  }, []);

  const unreadCount = notificaciones.filter((n) => !n.leida).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setNotifMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('home');
  };

  return (
    <header className="sticky top-0 z-30 bg-[var(--theme-header-bg)] backdrop-blur-md border-b border-[var(--theme-borde)] transition-colors">
      <div className="flex items-center justify-between gap-3 h-16 px-4 sm:px-6">
        {/* Left Side: Sidebar toggles & Breadcrumbs */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            aria-label="Abrir menú lateral"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop collapse toggle */}
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label={sidebarCollapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
            title={sidebarCollapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5" />
            ) : (
              <PanelLeftClose className="w-5 h-5" />
            )}
          </button>

          {/* Breadcrumbs */}
          <nav aria-label="Ruta de navegación" className="hidden sm:flex min-w-0 items-center gap-1.5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />}
                {crumb.route ? (
                  <button
                    onClick={() => navigate(crumb.route!)}
                    className="shrink-0 -my-1.5 -mx-1 rounded-md px-1 py-1.5 hover:text-[#0B2340] dark:hover:text-[#8FBFE3] font-medium transition-colors"
                  >
                    {crumb.label}
                  </button>
                ) : (
                  <span className="truncate font-semibold text-slate-800 dark:text-slate-200" title={crumb.label}>
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Center / Right: Global Search & Notifications & Profile */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Search bar matching mockup */}
          <div className="relative hidden md:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar en SIIL..."
              className="w-44 xl:w-72 pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2340] transition-all"
            />
          </div>

          {/* Notification bell with interactive dropdown */}
          <div className="relative" ref={notifMenuRef}>
            <button
              type="button"
              onClick={() => setNotifMenuOpen(!notifMenuOpen)}
              className="relative p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Notificaciones oficiales SIIL"
              aria-label={`Notificaciones (${unreadCount} sin leer)`}
              aria-expanded={notifMenuOpen}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-white dark:ring-slate-900 shadow-xs">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifMenuOpen && (
              <div className="absolute right-0 sm:right-auto sm:-left-36 md:-left-48 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden text-xs">
                {/* Header */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white text-xs">
                      <Bell className="w-3.5 h-3.5 text-[#0B2340] dark:text-[#8FBFE3]" />
                      <span>Notificaciones Administrativas</span>
                      {unreadCount > 0 && (
                        <span className="bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-mono text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                          {unreadCount} nuevas
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[240px]">
                      Destinatario: {INVENTORY_ADMIN_NAME} ({INVENTORY_ADMIN_EMAIL})
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => NotificationService.marcarTodasComoLeidas()}
                      className="inline-flex items-center gap-1 text-[11px] text-[#0B2340] hover:text-[#14365C] font-semibold hover:underline"
                      title="Marcar todas como leídas"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Leídas</span>
                    </button>
                  )}
                </div>

                {/* Body list */}
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notificaciones.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 dark:text-slate-500">
                      <Info className="w-6 h-6 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                      <p className="font-medium text-xs">Sin notificaciones</p>
                      <p className="text-[11px] mt-0.5">El sistema SIIL no tiene avisos pendientes.</p>
                    </div>
                  ) : (
                    notificaciones.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          if (!n.leida) NotificationService.marcarComoLeida(n.id);
                        }}
                        className={`p-3 transition-colors cursor-pointer text-left ${
                          !n.leida
                            ? 'bg-sky-50/40 dark:bg-sky-950/20 hover:bg-sky-50 dark:hover:bg-sky-950/30'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                n.tipo === 'Modificación de existencia' || n.tipo === 'Corrección de clasificación'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                  : n.tipo === 'Modificación de catálogo'
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                              }`}
                            >
                              {n.tipo}
                            </span>
                            {n.folio && (
                              <span className="font-mono text-[10px] text-slate-400">
                                {n.folio}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="text-[10px] text-slate-400">{n.fechaHora}</span>
                            {!n.leida && (
                              <span
                                className="w-2 h-2 rounded-full bg-rose-500"
                                title="No leída"
                              />
                            )}
                          </div>
                        </div>

                        <h4 className="font-semibold text-slate-800 dark:text-slate-200 mt-1 text-xs">
                          {n.titulo}
                        </h4>

                        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                          {n.mensaje}
                        </p>

                        {n.productoNombre && (
                          <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] text-slate-700 dark:text-slate-300 font-medium">
                            <Package className="w-3 h-3 text-[#0B2340]" />
                            <span>{n.productoNombre}</span>
                            {n.productoCodigo && (
                              <span className="font-mono text-slate-400">({n.productoCodigo})</span>
                            )}
                          </div>
                        )}

                        {n.detallesCambio && n.detallesCambio.length > 0 && (
                          <div className="mt-1.5 p-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-[10px] space-y-0.5">
                            {n.detallesCambio.map((det, i) => (
                              <div key={i} className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">{det.campo}:</span>
                                <span className="line-through text-rose-500 truncate max-w-[90px]">{String(det.anterior || 'N/A')}</span>
                                <span>&rarr;</span>
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium truncate max-w-[100px]">{String(det.nuevo || 'N/A')}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/60">
                          <span>Registrado por: <strong className="text-slate-600 dark:text-slate-300">{n.responsable}</strong></span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer link to validacion module */}
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 text-center flex items-center justify-between px-3 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifMenuOpen(false);
                      navigate('validacion');
                    }}
                    className="text-[#0B2340] hover:underline font-bold"
                  >
                    Ir a Módulo de Validación de Solicitudes &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifMenuOpen(false);
                      navigate('inventario');
                    }}
                    className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                  &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Direct one-click theme toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-xs font-medium"
            aria-label="Alternar tema entre Claro Institucional y Oscuro"
            title={`Cambiar a ${theme === 'original' ? 'modo Oscuro' : 'Claro Institucional FCS'}`}
          >
            {theme === 'dark' ? <Moon className="w-4 h-4 text-sky-400" /> : <Sun className="w-4 h-4 text-[#0B2340]" />}
          </button>

          {/* User profile dropdown matching mockup */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border border-slate-200/90 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-left bg-white dark:bg-slate-900 shadow-2xs"
              aria-label="Menú de usuario"
              aria-expanded={userMenuOpen}
            >
              <div className="w-8 h-8 rounded-full bg-[#0f2c59] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 overflow-hidden shadow-2xs">
                {user?.photoUrl ? (
                  <img src={user.photoUrl} alt={user?.name || 'Usuario'} className="w-full h-full object-cover" />
                ) : user?.avatarInitial ? (
                  <span>{user.avatarInitial}</span>
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>
              <div className="hidden xl:block leading-tight pr-1">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                  {user?.name || 'Enrique Juárez Mora'}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                  {user?.role || 'Administrador del Sistema SIIL'}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 py-3 px-4 z-50 text-xs space-y-3">
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <p className="font-semibold text-slate-900 dark:text-white text-sm">
                    {user?.name}
                  </p>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    {user?.email}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-mono text-[10px]">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Perfil Demo · Fundación Carlos Slim</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-slate-500">
                  <div className="flex justify-between items-center">
                    <span>Tema activo:</span>
                    <button
                      onClick={toggleTheme}
                      className="text-[#0B2340] font-medium hover:underline text-right"
                    >
                      {theme === 'original' ? 'Claro FCS' : 'Oscuro'}
                    </button>
                  </div>
                  <div className="flex justify-between">
                    <span>Área:</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Operaciones y Salud Digital
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      navigate('administracion');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors font-medium text-left"
                  >
                    <Palette className="w-4 h-4 text-[#0B2340]" />
                    <span>Configuración de Temas</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
