/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, ShieldCheck, UserCheck, XCircle, ArrowLeft } from 'lucide-react';
import { CuentaPendienteInfo } from '../services/authService';

interface CuentaPendientePanelProps {
  info: CuentaPendienteInfo;
  onVolver: () => void;
}

const pasos = [
  { icon: ShieldCheck, titulo: 'Identidad verificada', texto: 'Tus credenciales de Salud Inteligente son correctas.' },
  { icon: UserCheck, titulo: 'Revisión del Administrador', texto: 'Un Administrador de SIIL aprueba tu cuenta y te asigna un rol.' },
  { icon: Clock, titulo: 'Acceso a los módulos', texto: 'Cuando tu cuenta esté aprobada, inicia sesión de nuevo para entrar.' },
];

const formatoFecha = (iso: string) => {
  try {
    return new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
};

export const CuentaPendientePanel: React.FC<CuentaPendientePanelProps> = ({ info, onVolver }) => {
  const rechazada = info.estado === 'Rechazada';

  return (
    <section
      aria-live="polite"
      className="w-full flex flex-col gap-5 rounded-[28px] border border-[#DDE5EC] bg-white p-7 sm:p-10 text-[#0E2A47] shadow-[0_30px_60px_-30px_rgba(14,42,71,.35)] dark:border-white/12 dark:bg-[#10304F] dark:text-white font-['Public_Sans',system-ui,sans-serif]"
    >
      <div className="flex flex-col gap-2">
        <span
          className={`grid h-12 w-12 place-items-center rounded-[14px] ${
            rechazada
              ? 'bg-[#FDECEC] text-[#B42318] dark:bg-rose-950/40 dark:text-rose-300'
              : 'bg-[#FFF4E0] text-[#8A5300] dark:bg-amber-950/40 dark:text-amber-300'
          }`}
        >
          {rechazada ? <XCircle className="h-6 w-6" aria-hidden="true" /> : <Clock className="h-6 w-6" aria-hidden="true" />}
        </span>
        <h2 className="siil-display mt-2 text-[26px]">
          {rechazada ? 'Solicitud de acceso rechazada' : 'Tu cuenta está en revisión'}
        </h2>
        <p className="text-[15px] text-[#3F5366] dark:text-white/75">
          {rechazada
            ? 'Un Administrador de SIIL revisó tu solicitud y no autorizó el acceso. Si crees que es un error, comunícate con la Dirección de Operaciones y Logística.'
            : 'Iniciaste sesión correctamente, pero todavía no puedes entrar a SIIL. Un Administrador debe aprobar tu cuenta y asignarte un rol.'}
        </p>
      </div>

      <dl className="grid gap-3 rounded-2xl bg-[#F4F7FA] p-4 text-sm dark:bg-[#0D2A47]">
        <div className="flex justify-between gap-3">
          <dt className="text-[#4A5D70] dark:text-white/60">Cuenta</dt>
          <dd className="font-semibold text-right break-all">{info.nombre !== info.email ? `${info.nombre} · ${info.email}` : info.email}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#4A5D70] dark:text-white/60">Estado</dt>
          <dd>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                rechazada ? 'bg-[#FDECEC] text-[#B42318]' : 'bg-[#FFF4E0] text-[#8A5300]'
              }`}
            >
              {rechazada ? 'Rechazada' : 'Pendiente de aprobación'}
            </span>
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#4A5D70] dark:text-white/60">Solicitada</dt>
          <dd className="font-semibold">{formatoFecha(info.solicitadaEn)}</dd>
        </div>
        {rechazada && info.motivo && (
          <div className="flex justify-between gap-3">
            <dt className="text-[#4A5D70] dark:text-white/60">Motivo</dt>
            <dd className="font-semibold text-right">{info.motivo}</dd>
          </div>
        )}
      </dl>

      {!rechazada && (
        <ol className="flex flex-col gap-3">
          {pasos.map(({ icon: Icon, titulo, texto }, i) => (
            <li key={titulo} className="flex gap-3">
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                  i === 0 ? 'bg-[#E3F4F1] text-[#00695F]' : i === 1 ? 'bg-[#0B2340] text-[#8FBFE3]' : 'bg-[#EEF3F8] text-[#3F5366] dark:bg-white/10 dark:text-white/70'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold">{titulo}</p>
                <p className="text-sm text-[#3F5366] dark:text-white/70">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <button
        type="button"
        onClick={onVolver}
        className="flex h-[52px] items-center justify-center gap-2 rounded-full border border-[#C9D5E0] bg-white text-base font-bold text-[#0B2340] transition hover:bg-[#F4F7FA] dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340]"
      >
        <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
        Volver al inicio de sesión
      </button>
    </section>
  );
};
