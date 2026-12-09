/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect } from 'react';
import { Loader2, PowerOff } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { ThemeProvider } from './context/ThemeContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/public/LoginPage';
import { ModulePlaceholder } from './components/common/ModulePlaceholder';
import { SectionErrorBoundary } from './components/common/SectionErrorBoundary';
import { getNavigationItem } from './data/navigationData';
import { getSeccion, ProveedoresDeDatos, nombresFuentesCargadas } from './modules/registry';
import { seccionActiva } from './modules/secciones.config';
import type { RouteId } from './types/navigation';

const Cargando: React.FC<{ nombre: string }> = ({ nombre }) => (
  <div role="status" className="flex items-center justify-center gap-3 py-24 text-[15px] font-semibold text-slate-500 dark:text-slate-300">
    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
    Cargando {nombre}…
  </div>
);

const SeccionDesactivada: React.FC<{ nombre: string; onVolver: () => void }> = ({ nombre, onVolver }) => (
  <div className="mx-auto my-10 flex max-w-xl flex-col items-center gap-4 rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#10304F]">
    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#EEF3F8] text-[#3F5366] dark:bg-white/10 dark:text-slate-300">
      <PowerOff className="h-7 w-7" aria-hidden="true" />
    </span>
    <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">La sección «{nombre}» está desactivada</h2>
    <p className="text-[15px] text-slate-600 dark:text-slate-300">Un administrador la desactivó en la configuración de SIIL.</p>
    <button type="button" onClick={onVolver} className="inline-flex min-h-11 items-center rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] cursor-pointer">
      Ir al Dashboard
    </button>
  </div>
);

/** Muestra una sección privada aislada: si falla, solo falla ella. */
const VistaSeccion: React.FC<{ ruta: RouteId }> = ({ ruta }) => {
  const { navigate } = useNavigation();
  const seccion = getSeccion(ruta);
  const item = getNavigationItem(ruta);
  const nombre = seccion?.nombre || item?.name || 'Sección';
  const irAlTablero = () => navigate('dashboard');

  if (!seccionActiva(ruta)) {
    return <SeccionDesactivada nombre={nombre} onVolver={irAlTablero} />;
  }

  return (
    <SectionErrorBoundary key={ruta} nombre={nombre} resetKey={ruta} onIrAlTablero={ruta === 'dashboard' ? undefined : irAlTablero}>
      {seccion ? (
        <Suspense fallback={<Cargando nombre={nombre} />}>
          <seccion.Pagina />
        </Suspense>
      ) : item ? (
        <ModulePlaceholder item={item} />
      ) : (
        <VistaSeccion ruta="dashboard" />
      )}
    </SectionErrorBoundary>
  );
};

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

  // Secciones privadas: cada una aislada dentro del marco de la app
  return (
    <AppLayout>
      <VistaSeccion ruta={currentRoute} />
    </AppLayout>
  );
};

export default function App() {
  return (
    <SectionErrorBoundary nombre="Configuración general" variante="global">
      <ThemeProvider>
        <AuthProvider>
          <NavigationProvider>
            {/* Si un módulo de datos falla al iniciar, se muestra una pantalla de recuperación en lugar de la página en blanco */}
            <SectionErrorBoundary nombre={nombresFuentesCargadas()} variante="global">
              <ProveedoresDeDatos>
                <MainRouter />
              </ProveedoresDeDatos>
            </SectionErrorBoundary>
          </NavigationProvider>
        </AuthProvider>
      </ThemeProvider>
    </SectionErrorBoundary>
  );
}
