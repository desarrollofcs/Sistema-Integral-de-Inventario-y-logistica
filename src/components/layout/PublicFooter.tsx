/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LogoFundacion } from '../common/LogoFundacion';
import { Package, ShieldCheck, Info } from 'lucide-react';

const irA = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export const PublicFooter: React.FC = () => (
  <footer className="bg-[#0B2340] text-white/70 font-['Public_Sans',system-ui,sans-serif]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8 space-y-12">
      <div className="flex flex-wrap justify-between gap-10">
        <div className="flex-[1_1_320px] max-w-sm space-y-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0B2340] text-white">
              <Package className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="siil-display text-xl text-white">SIIL</span>
            <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs">v1.0.0</span>
          </div>
          <LogoFundacion variante="oscuro" className="h-10" />
          <p className="text-[15px] leading-relaxed">
            Sistema Integral de Inventario y Logística. Catálogo, inventario, solicitudes, logística y trazabilidad de
            insumos de Fundación Carlos Slim.
          </p>
        </div>

        <div className="flex-[0_1_200px] flex flex-col gap-3 text-[15px]">
          <p className="mb-1 font-bold text-white">Plataforma</p>
          <button onClick={() => irA('acerca-de')} className="py-1 text-left hover:text-white">Acerca del SIIL</button>
          <button onClick={() => irA('usuarios')} className="py-1 text-left hover:text-white">Usuarios</button>
          <button onClick={() => irA('procesos')} className="py-1 text-left hover:text-white">Procesos</button>
        </div>

        <div className="flex-[1_1_340px] max-w-md flex flex-col gap-3">
          <p className="mb-1 font-bold text-white">Avisos</p>
          <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-sm leading-normal">
            <ShieldCheck className="h-5 w-5 flex-none text-[#8FBFE3]" aria-hidden="true" />
            <p><strong className="text-white">Entorno seguro.</strong> El acceso es solo para personal autorizado de la Fundación.</p>
          </div>
          <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-sm leading-normal">
            <Info className="h-5 w-5 flex-none text-[#E0A43A]" aria-hidden="true" />
            <p><strong className="text-white">Versión 1.0.0.</strong> Preparado para integrarse con Salud Inteligente.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-white/55">
        <span>© {new Date().getFullYear()} Fundación Carlos Slim. Todos los derechos reservados.</span>
        <span>SIIL, Sistema Integral de Inventario y Logística</span>
      </div>
    </div>
  </footer>
);
