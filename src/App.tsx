/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { ThemeProvider } from './context/ThemeContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/public/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { AdminPage } from './pages/modules/AdminPage';
import { CatalogoMaestroPage } from './pages/catalogo/CatalogoMaestroPage';
import { CatalogoProvider } from './context/CatalogoContext';
import { CluesPage } from './pages/clues/CluesPage';
import { CluesProvider } from './context/CluesContext';
import { ProveedoresPage } from './pages/proveedores/ProveedoresPage';
import { BodegasPage } from './pages/bodegas/BodegasPage';
import { InventarioPage } from './pages/inventario/InventarioPage';
import { InventarioProvider } from './context/InventarioContext';
import { SolicitudesPage } from './pages/solicitudes/SolicitudesPage';
import { SolicitudesProvider } from './context/SolicitudesContext';
import { ValidacionPage } from './pages/validacion/ValidacionPage';
import { EnviosPage } from './pages/envios/EnviosPage';
import { EntregasPage } from './pages/entregas/EntregasPage';
import { EnviosProvider } from './context/EnviosContext';
import { EntregasProvider } from './context/EntregasContext';
import { TicketsMesaPage } from './pages/tickets/TicketsMesaPage';
import { ModulePlaceholder } from './components/common/ModulePlaceholder';
import { getNavigationItem } from './data/navigationData';

const MainRouter: React.FC = () => {
  const { currentRoute, navigate } = useNavigation();
  const { isAuthenticated, loginDemo } = useAuth();

  // Testability support: ?autostart=1 skips directly to dashboard in demo mode
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (import.meta.env.DEV && params.get('autostart') === '1') {
      if (!isAuthenticated) {
        loginDemo();
      }
      navigate('dashboard');
    }
  }, []);

  // Public views
  if (currentRoute === 'home') {
    return (
      <PublicLayout>
        <HomePage />
      </PublicLayout>
    );
  }

  if (currentRoute === 'login') {
    return (
      <PublicLayout>
        <LoginPage />
      </PublicLayout>
    );
  }

  // If user is trying to view private modules without logging in, show login
  if (!isAuthenticated) {
    return (
      <PublicLayout>
        <LoginPage />
      </PublicLayout>
    );
  }

  // Authenticated views wrapped in AppLayout
  if (currentRoute === 'dashboard') {
    return (
      <AppLayout>
        <DashboardPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'administracion') {
    return (
      <AppLayout>
        <AdminPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'catalogo-maestro') {
    return (
      <AppLayout>
        <CatalogoMaestroPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'catalogo-clues') {
    return (
      <AppLayout>
        <CluesPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'catalogo-proveedores') {
    return (
      <AppLayout>
        <ProveedoresPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'catalogo-bodegas') {
    return (
      <AppLayout>
        <BodegasPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'inventario') {
    return (
      <AppLayout>
        <InventarioPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'solicitudes') {
    return (
      <AppLayout>
        <SolicitudesPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'validacion') {
    return (
      <AppLayout>
        <ValidacionPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'envios') {
    return (
      <AppLayout>
        <EnviosPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'entregas') {
    return (
      <AppLayout>
        <EntregasPage />
      </AppLayout>
    );
  }

  if (currentRoute === 'tickets-mesa') {
    return (
      <AppLayout>
        <TicketsMesaPage />
      </AppLayout>
    );
  }

  // Any other module renders its dedicated provisional screen
  const activeModuleItem = getNavigationItem(currentRoute);

  return (
    <AppLayout>
      {activeModuleItem ? (
        <ModulePlaceholder item={activeModuleItem} />
      ) : (
        <DashboardPage />
      )}
    </AppLayout>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NavigationProvider>
          <CatalogoProvider>
            <CluesProvider>
              <InventarioProvider>
                <SolicitudesProvider>
                  <EnviosProvider>
                    <EntregasProvider>
                      <MainRouter />
                    </EntregasProvider>
                  </EnviosProvider>
                </SolicitudesProvider>
              </InventarioProvider>
            </CluesProvider>
          </CatalogoProvider>
        </NavigationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
