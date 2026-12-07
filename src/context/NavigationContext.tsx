/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { RouteId, NavigationItem } from '../types/navigation';
import { getNavigationItem, NAVIGATION_ITEMS } from '../data/navigationData';

interface NavigationContextType {
  currentRoute: RouteId;
  currentPath: string;
  activeItem: NavigationItem | null;
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  navigate: (route: RouteId) => void;
  toggleSidebar: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  breadcrumbs: { label: string; route?: RouteId }[];
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Sync with window.location.hash for shareable / reload-friendly routing
  const getInitialRoute = (): RouteId => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (!hash || hash === '') return 'home';
    const found = NAVIGATION_ITEMS.find((item) => item.id === hash || item.path.replace(/^\//, '') === hash);
    if (found) return found.id;
    if (hash === 'login') return 'login';
    if (hash === 'home') return 'home';
    return 'home';
  };

  const [currentRoute, setCurrentRoute] = useState<RouteId>(getInitialRoute);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash || hash === '') {
        setCurrentRoute('home');
      } else if (hash === 'login') {
        setCurrentRoute('login');
      } else {
        const found = NAVIGATION_ITEMS.find((item) => item.id === hash || item.path.replace(/^\//, '') === hash);
        if (found) {
          setCurrentRoute(found.id);
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (route: RouteId) => {
    setCurrentRoute(route);
    setMobileMenuOpen(false);
    window.location.hash = route === 'home' ? '' : `#/${route}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  const activeItem = currentRoute === 'home' || currentRoute === 'login'
    ? null
    : getNavigationItem(currentRoute) || null;

  // Compute breadcrumbs
  const breadcrumbs: { label: string; route?: RouteId }[] = [
    { label: 'SIIL', route: 'dashboard' },
  ];

  if (activeItem) {
    if (activeItem.id !== 'dashboard') {
      breadcrumbs.push({ label: activeItem.group });
      breadcrumbs.push({ label: activeItem.name });
    } else {
      breadcrumbs.push({ label: 'Dashboard General' });
    }
  }

  const currentPath = activeItem ? activeItem.path : currentRoute === 'login' ? '/login' : '/';

  return (
    <NavigationContext.Provider
      value={{
        currentRoute,
        currentPath,
        activeItem,
        sidebarCollapsed,
        mobileMenuOpen,
        navigate,
        toggleSidebar,
        setMobileMenuOpen,
        breadcrumbs,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
