import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const KeystaticApp = lazy(() => import('./keystatic-app'));

const isKeystatic = window.location.pathname.startsWith('/keystatic');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isKeystatic ? (
      <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>Cargando Keystatic…</div>}>
        <KeystaticApp />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>
);
