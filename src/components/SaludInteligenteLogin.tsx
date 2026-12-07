/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { AuthService, UserSessionData, CuentaPendienteError, CuentaPendienteInfo } from '../services/authService';

interface SaludInteligenteLoginProps {
  onSuccess: (session: UserSessionData) => void;
  onCuentaPendiente?: (info: CuentaPendienteInfo) => void;
  title?: string;
  subtitle?: string;
}

const campo =
  'w-full h-[50px] rounded-2xl border border-[#C9D5E0] bg-[#F7FAFC] text-[#0E2A47] placeholder:text-[#6B7D8F] ' +
  'dark:border-white/20 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-white/45 ' +
  'pl-11 text-[15px] outline-none transition focus:border-[#0B2340] focus:ring-2 focus:ring-[#0B2340]/25 ' +
  'dark:focus:border-[#8FBFE3] dark:focus:ring-[#8FBFE3]/25';

export const SaludInteligenteLogin: React.FC<SaludInteligenteLoginProps> = ({
  onSuccess,
  onCuentaPendiente,
  title = 'Inicio de sesión',
  subtitle = 'Usa tu cuenta de Salud Inteligente.',
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const session = await AuthService.login(email, password);
      onSuccess(session);
    } catch (err: any) {
      if (err instanceof CuentaPendienteError && onCuentaPendiente) {
        setPassword('');
        onCuentaPendiente(err.info);
        return;
      }
      setErrorMessage(err.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full flex flex-col gap-5 rounded-[28px] border border-[#DDE5EC] bg-white p-7 sm:p-10 text-[#0E2A47] shadow-[0_30px_60px_-30px_rgba(14,42,71,.35)] dark:border-white/12 dark:bg-[#10304F] dark:text-white dark:shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] font-['Public_Sans',system-ui,sans-serif]"
    >
      <div className="flex flex-col gap-2">
        <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-[#E8F2FA] text-[#0B2340] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="siil-display mt-2 text-[26px]">{title}</h2>
        <p className="text-[15px] text-[#3F5366] dark:text-white/75">{subtitle}</p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="si-correo" className="text-sm font-semibold">Correo electrónico</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7D8F] dark:text-white/50" aria-hidden="true" />
          <input
            id="si-correo"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@fundacioncarlosslim.org"
            className={`${campo} pr-4`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="si-clave" className="text-sm font-semibold">Contraseña</label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7D8F] dark:text-white/50" aria-hidden="true" />
          <input
            id="si-clave"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={`${campo} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
            className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-[#6B7D8F] hover:text-[#0E2A47] dark:text-white/55 dark:hover:text-white"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-semibold leading-tight">{errorMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#0B2340] text-base font-bold text-white transition hover:bg-[#14365C] dark:bg-[#0B2340] dark:hover:bg-[#00bfa9] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340] dark:focus-visible:outline-white"
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Autenticando…
          </>
        ) : (
          <>
            Iniciar sesión
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="border-t border-[#DDE5EC] pt-4 text-center text-sm text-[#3F5366] dark:border-white/12 dark:text-white/75">
        ¿Olvidaste tu contraseña?{' '}
        <a
          href="https://saludinteligente.mx/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#0B2340] underline underline-offset-2 hover:text-[#14365C] dark:text-[#8FBFE3] dark:hover:text-white"
        >
          Recupérala en Salud Inteligente
        </a>
      </p>
    </form>
  );
};
