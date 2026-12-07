/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RefreshCw, UserCheck, AlertCircle } from 'lucide-react';
import { useAuth, isSystemAdmin } from '../../../context/AuthContext';
import { AuthService, CuentaSiil, RolSiil, EstadoCuenta } from '../../../services/authService';
import { StatusChip, Tono } from '../../../components/siil/ui';

const ROLES: { id: RolSiil; descripcion: string }[] = [
  { id: 'Administrador', descripcion: 'Acceso total y aprobación de cuentas' },
  { id: 'Colaborador', descripcion: 'Opera inventario, solicitudes y envíos' },
  { id: 'Lector', descripcion: 'Solo consulta' },
];

const TONO_ESTADO: Record<EstadoCuenta, Tono> = { Pendiente: 'ambar', Aprobada: 'verde', Rechazada: 'rojo' };
const FILTROS: (EstadoCuenta | 'Todas')[] = ['Pendiente', 'Aprobada', 'Rechazada', 'Todas'];

const fecha = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export const CuentasAccesoPanel: React.FC = () => {
  const { user } = useAuth();
  const token = user?.token;
  const [cuentas, setCuentas] = useState<CuentaSiil[]>([]);
  const [filtro, setFiltro] = useState<EstadoCuenta | 'Todas'>('Pendiente');
  const [rolElegido, setRolElegido] = useState<Record<string, RolSiil>>({});
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    setError(null);
    try {
      setCuentas(await AuthService.listarCuentas(token));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const resolver = async (cuenta: CuentaSiil, accion: 'aprobar' | 'rechazar') => {
    if (!token) return;
    setError(null);
    try {
      const rol = rolElegido[cuenta.email] || cuenta.rol || 'Lector';
      const actualizada = await AuthService.resolverCuenta(token, accion, { email: cuenta.email, rol });
      setCuentas((prev) => prev.map((c) => (c.email === actualizada.email ? actualizada : c)));
      setAviso(
        accion === 'aprobar'
          ? `${actualizada.nombre} fue aprobada como ${actualizada.rol}.`
          : `Se rechazó el acceso de ${actualizada.nombre}.`
      );
    } catch (e: any) {
      setError(e.message);
    }
  };

  const visibles = useMemo(
    () => (filtro === 'Todas' ? cuentas : cuentas.filter((c) => c.estado === filtro)),
    [cuentas, filtro]
  );
  const pendientes = cuentas.filter((c) => c.estado === 'Pendiente').length;

  if (!token) {
    return (
      <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
        La aprobación de cuentas requiere una sesión iniciada con Salud Inteligente.
      </p>
    );
  }
  if (!isSystemAdmin(user)) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        Solo un Administrador puede aprobar cuentas de acceso.
      </p>
    );
  }

  return (
    <section className="space-y-5 rounded-2xl border border-[var(--theme-borde)] bg-[var(--theme-superficie)] p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <UserCheck className="h-5 w-5 text-[#0B2340] dark:text-[#8FBFE3]" aria-hidden="true" />
            Cuentas de acceso
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Las personas que inician sesión por primera vez esperan aquí hasta que apruebes su cuenta y les asignes un rol.
          </p>
        </div>
        <button
          type="button"
          onClick={cargar}
          disabled={cargando}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw className={`h-4 w-4 ${cargando ? 'animate-spin' : ''}`} aria-hidden="true" />
          Actualizar
        </button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
        {FILTROS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filtro === f}
            onClick={() => setFiltro(f)}
            className={`h-9 rounded-full px-4 text-sm font-semibold transition ${
              filtro === f
                ? 'bg-[#0B2340] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {f === 'Pendiente' ? `Pendientes (${pendientes})` : f === 'Todas' ? 'Todas' : `${f}s`}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}
      {aviso && !error && (
        <p role="status" className="rounded-2xl bg-[#E3F4F1] p-3 text-sm font-semibold text-[#00695F]">
          {aviso}
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Persona</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Solicitada</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {visibles.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                  {cargando ? 'Cargando cuentas…' : 'No hay cuentas en este estado.'}
                </td>
              </tr>
            )}
            {visibles.map((c) => {
              const esPropia = c.email === user?.email;
              return (
                <tr key={c.email} className="align-middle">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">{c.nombre}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{c.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusChip tono={TONO_ESTADO[c.estado]}>{c.estado}</StatusChip>
                    {c.resueltaPor && c.estado !== 'Pendiente' && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">por {c.resueltaPor}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">{fecha(c.solicitadaEn)}</td>
                  <td className="px-4 py-3">
                    <label className="sr-only" htmlFor={`rol-${c.email}`}>Rol para {c.nombre}</label>
                    <select
                      id={`rol-${c.email}`}
                      value={rolElegido[c.email] || c.rol || 'Lector'}
                      disabled={esPropia}
                      onChange={(e) => setRolElegido((p) => ({ ...p, [c.email]: e.target.value as RolSiil }))}
                      className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#143A5E] dark:text-white"
                    >
                      {ROLES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.id} — {r.descripcion}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {esPropia ? (
                        <span className="text-xs text-slate-500">Tu cuenta</span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => resolver(c, 'aprobar')}
                            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0B2340] px-4 text-sm font-bold text-white hover:bg-[#14365C]"
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            {c.estado === 'Aprobada' ? 'Cambiar rol' : 'Aprobar'}
                          </button>
                          {c.estado !== 'Rechazada' && (
                            <button
                              type="button"
                              onClick={() => resolver(c, 'rechazar')}
                              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#F3B4B0] bg-[#FDECEC] px-4 text-sm font-bold text-[#B42318] hover:bg-[#FBDADA]"
                            >
                              <XCircle className="h-4 w-4" aria-hidden="true" />
                              {c.estado === 'Aprobada' ? 'Revocar' : 'Rechazar'}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
