/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Protector de errores. Si una sección falla al mostrarse, solo esa sección
 * muestra un aviso con opción de reintentar; el resto de SIIL sigue funcionando.
 */

import React from 'react';
import { AlertTriangle, RotateCcw, LayoutDashboard } from 'lucide-react';

interface Props {
  /** Nombre visible de la sección (p. ej. "Envíos"). */
  nombre: string;
  /** 'seccion' = aviso dentro de la página; 'global' = pantalla completa. */
  variante?: 'seccion' | 'global';
  /** Al cambiar (p. ej. la ruta), se limpia el error para volver a intentar. */
  resetKey?: unknown;
  onIrAlTablero?: () => void;
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

export class SectionErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[SIIL] Falla en la sección "${this.props.nombre}":`, error, info.componentStack);
  }

  componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  private reintentar = () => {
    if (this.props.variante === 'global') {
      window.location.reload();
    } else {
      this.setState({ error: null });
    }
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const global = this.props.variante === 'global';
    const tarjeta = (
      <div
        role="alert"
        className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#10304F]"
      >
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#FDECEC] text-[#B42318] dark:bg-rose-950/50 dark:text-rose-300">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1.5">
          <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
            {global ? 'SIIL no pudo iniciar' : `La sección «${this.props.nombre}» tuvo un problema`}
          </h2>
          <p className="text-[15px] text-slate-600 dark:text-slate-300">
            {global
              ? `Falló la carga de datos de: ${this.props.nombre}. Recarga la página; si el problema sigue, avisa a soporte.`
              : 'El resto del sistema sigue funcionando. Puedes reintentar o ir a otra sección.'}
          </p>
        </div>
        <details className="w-full rounded-xl bg-slate-50 p-3 text-left text-xs text-slate-500 dark:bg-[#0D2A47] dark:text-slate-400">
          <summary className="cursor-pointer font-bold">Detalle técnico</summary>
          <pre className="mt-2 whitespace-pre-wrap break-words font-mono">{error.message}</pre>
        </details>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={this.reintentar}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white transition-colors hover:bg-[#14365C] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {global ? 'Recargar SIIL' : 'Reintentar'}
          </button>
          {!global && this.props.onIrAlTablero && (
            <button
              type="button"
              onClick={() => {
                this.setState({ error: null });
                this.props.onIrAlTablero?.();
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-bold text-[#0E2A47] transition-colors hover:bg-slate-50 cursor-pointer dark:border-slate-600 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Ir al Dashboard
            </button>
          )}
        </div>
      </div>
    );

    return global ? <div className="grid min-h-screen place-items-center bg-slate-50 p-6 dark:bg-[#0B2340]">{tarjeta}</div> : <div className="py-10">{tarjeta}</div>;
  }
}
