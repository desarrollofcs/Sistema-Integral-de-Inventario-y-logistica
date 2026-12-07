/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LogoFundacion } from '../../components/common/LogoFundacion';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../context/NavigationContext';
import { SaludInteligenteLogin } from '../../components/SaludInteligenteLogin';
import { UserSessionData, CuentaPendienteInfo } from '../../services/authService';
import { CuentaPendientePanel } from '../../components/CuentaPendientePanel';
import { ArrowLeft, Check } from 'lucide-react';

const puntos = [
  'Un solo usuario para todos los módulos',
  'Permisos según tu rol institucional',
  'Cada movimiento queda registrado',
];

export const LoginPage: React.FC = () => {
  const { loginSaludInteligente } = useAuth();
  const { navigate } = useNavigation();
  const [pendiente, setPendiente] = useState<CuentaPendienteInfo | null>(null);

  const handleSaludInteligenteSuccess = (session: UserSessionData) => {
    loginSaludInteligente(session);
    navigate('dashboard');
  };

  return (
    <div className="siil-home siil-hero siil-hero-main relative overflow-hidden bg-[#F4F7FA] text-[#0E2A47] dark:bg-[#0B2340] dark:text-white">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 flex flex-wrap items-center gap-14">
        <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-6">
          <button
            onClick={() => navigate('home')}
            className="self-start inline-flex items-center gap-2 text-[15px] font-semibold text-[#34495E] hover:text-[#0E2A47] dark:text-white/80 dark:hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2340] dark:focus-visible:outline-[#8FBFE3] rounded"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Regresar al inicio
          </button>
          <LogoFundacion className="h-12 self-start" />
          <span className="self-start inline-flex items-center gap-2 rounded-full border border-[#C7DEF0] bg-[#E8F2FA] font-semibold text-[#0B2340] dark:border-white/20 dark:bg-white/[0.06] dark:text-white/85 px-3.5 py-1.5 text-sm">
            <span className="h-2 w-2 rounded-full bg-[#14365C] dark:bg-[#8FBFE3]" />
            Acceso institucional
          </span>
          <h1 className="siil-display text-[2.5rem] leading-[1.04] sm:text-[52px]">Bienvenido a SIIL</h1>
          <p className="max-w-[46ch] text-lg leading-relaxed text-[#3F5366] dark:text-white/78">
            Ingresa con tu cuenta de Salud Inteligente para consultar inventario, solicitudes, envíos y entregas.
          </p>
          <ul className="flex flex-col gap-2.5 text-[15px] text-[#3F5366] dark:text-white/78">
            {puntos.map((p) => (
              <li key={p} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-[#14365C] dark:text-[#8FBFE3]" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex-[1_1_400px] max-w-[460px] min-w-0">
          {pendiente ? (
            <CuentaPendientePanel info={pendiente} onVolver={() => setPendiente(null)} />
          ) : (
            <SaludInteligenteLogin
              onSuccess={handleSaludInteligenteSuccess}
              onCuentaPendiente={setPendiente}
              title="Inicio de sesión"
              subtitle="Usa tu cuenta de Salud Inteligente."
            />
          )}
        </div>
      </div>
      <p className="relative pb-6 text-center text-[13px] text-[#4A5D70] dark:text-white/60">
        Fundación Carlos Slim · SIIL v1.0.0 · Conectado a Salud Inteligente
      </p>
    </div>
  );
};
