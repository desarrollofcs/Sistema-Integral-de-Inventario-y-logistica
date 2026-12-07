/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useNavigation } from '../../context/NavigationContext';
import { useAuth } from '../../context/AuthContext';
import {
  Package,
  FileText,
  CheckCircle2,
  Truck,
  PackageCheck,
  Activity,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  Check,
  MapPin,
  type LucideIcon,
} from 'lucide-react';

const perfiles: { rol: string; texto: string; icon: LucideIcon; destacado?: boolean }[] = [
  { rol: 'Solicitantes', texto: 'Registran requerimientos de insumos y consultan el avance de sus solicitudes.', icon: FileText },
  { rol: 'Responsables de almacén', texto: 'Controlan existencias, entradas, salidas, lotes, ubicaciones y niveles mínimos.', icon: Package },
  { rol: 'Coordinadores y validadores', texto: 'Revisan, autorizan o rechazan solicitudes conforme a disponibilidad, prioridad y reglas institucionales.', icon: CheckCircle2 },
  { rol: 'Responsables de logística', texto: 'Preparan envíos, registran guías, monitorean entregas y documentan incidencias.', icon: Truck },
  { rol: 'Administradores SIIL', texto: 'Gestionan catálogos, usuarios, permisos, sedes, almacenes y parámetros del sistema.', icon: ShieldCheck, destacado: true },
];

const pilares = [
  { titulo: 'Control institucional', texto: 'Claves, descripciones técnicas y existencias físicas estandarizadas para evitar duplicidades o pérdidas de material.', color: '#8FBFE3' },
  { titulo: 'Trazabilidad total', texto: 'Historial detallado de movimientos, responsables de custodia y firmas de recepción en destino.', color: '#8FBFE3' },
  { titulo: 'Evolución modular', texto: 'Módulos independientes que permiten incorporar reglas de negocio e integraciones de forma progresiva.', color: '#E0A43A' },
];

const procesos: { titulo: string; texto: string; icon: LucideIcon; alerta?: boolean }[] = [
  { titulo: 'Inventario', texto: 'Identificación, control de existencias, catalogación de insumos y ubicación física en almacenes.', icon: Package },
  { titulo: 'Solicitudes', texto: 'Levantamiento de pedidos y requerimientos de insumos por sedes, programas operativos y unidades de campo.', icon: FileText },
  { titulo: 'Validación', texto: 'Revisión institucional, flujos de autorización por niveles y aprobación de abasto.', icon: CheckCircle2 },
  { titulo: 'Envíos', texto: 'Preparación, empaque, despacho y asignación de transportes y guías de rastreo.', icon: Truck },
  { titulo: 'Entregas', texto: 'Recepción en sitio, verificación física de mercancías y cotejo contra órdenes autorizadas.', icon: PackageCheck },
  { titulo: 'Seguimiento operativo', texto: 'Monitoreo del ciclo de vida y trazabilidad de los movimientos logísticos.', icon: Activity },
  { titulo: 'Incidencias', texto: 'Registro, seguimiento y resolución de averías, faltantes, retrasos o discrepancias.', icon: AlertTriangle, alerta: true },
  { titulo: 'Recolección y diagnóstico', texto: 'Logística inversa, retorno de equipos, diagnóstico técnico, reacondicionamiento y disposición final.', icon: RotateCcw },
];

const kpis: { label: string; valor: string; estado: string; icon: LucideIcon; tono: string }[] = [
  { label: 'Inventario', valor: '1,256', estado: 'Activos', icon: Package, tono: 'bg-[#E3F4F1] text-[#00796D] dark:bg-[#8FBFE3]/14 dark:text-[#8FBFE3]' },
  { label: 'Solicitudes', valor: '42', estado: 'En validación', icon: FileText, tono: 'bg-[#FBEFD9] text-[#8A5A12] dark:bg-[#E0A43A]/16 dark:text-[#F3C77A]' },
  { label: 'Envíos', valor: '18', estado: 'En tránsito', icon: Truck, tono: 'bg-[#E8F2FA] text-[#0B2340] dark:bg-[#8CC8F2]/14 dark:text-[#8CC8F2]' },
];

const etapas: { nombre: string; estado: 'hecho' | 'actual' | 'pendiente' }[] = [
  { nombre: 'Almacén', estado: 'hecho' },
  { nombre: 'Validación', estado: 'hecho' },
  { nombre: 'En ruta', estado: 'actual' },
  { nombre: 'Sede', estado: 'pendiente' },
];

const SectionHead: React.FC<{ etiqueta: string; titulo: string; texto: string }> = ({ etiqueta, titulo, texto }) => (
  <div className="flex flex-wrap items-end justify-between gap-6">
    <div className="max-w-2xl space-y-3.5">
      <p className="text-3xl sm:text-5xl font-extrabold tracking-[-.01em] text-[#00866F] dark:text-[#8FBFE3]">{etiqueta}</p>
      <h2 className="siil-display text-3xl sm:text-[44px] leading-[1.05]">{titulo}</h2>
    </div>
    <p className="max-w-[46ch] text-[17px] leading-relaxed text-[var(--slate)]">{texto}</p>
  </div>
);

export const HomePage: React.FC = () => {
  const { navigate } = useNavigation();
  const { isAuthenticated } = useAuth();
  const entrar = () => navigate(isAuthenticated ? 'dashboard' : 'login');
  const textoEntrar = isAuthenticated ? 'Ir al tablero' : 'Iniciar sesión';
  const irA = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="siil-home text-[var(--ink)]">
      {/* BANNER */}
      <section className="siil-hero siil-hero-main relative overflow-hidden bg-[#F4F7FA] text-[#0E2A47] dark:bg-[#0B2340] dark:text-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 sm:pt-20 sm:pb-28 flex flex-wrap items-center gap-16">
          <div className="flex-[1_1_460px] flex flex-col gap-6">
            <span className="self-start inline-flex items-center gap-2 rounded-full border border-[#C7DEF0] bg-[#E8F2FA] font-semibold text-[#0B2340] dark:font-normal dark:border-white/20 dark:bg-white/[0.06] dark:text-white/85 px-3.5 py-1.5 text-sm">
              <span className="h-2 w-2 rounded-full bg-[#14365C] dark:bg-[#8FBFE3]" />
              Plataforma oficial de Fundación Carlos Slim
            </span>
            <h1 className="siil-display text-balance text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.05]">
              Sistema Integral de Inventario y Logística
            </h1>
            <p className="max-w-[50ch] text-lg sm:text-[19px] leading-relaxed text-[#3F5366] dark:text-white/78">
              Coordina existencias, requerimientos, autorizaciones, envíos, entregas e incidencias desde un mismo lugar.
            </p>
            <div className="mt-1 flex flex-wrap gap-3">
              <button
                onClick={entrar}
                className="rounded-full bg-[#0B2340] shadow-[0_10px_24px_-10px_rgba(11,35,64,.6)] hover:bg-[#14365C] dark:bg-[#0B2340] dark:shadow-[0_10px_30px_-10px_rgba(143,191,227,.8)] dark:hover:bg-[#00bfa9] px-7 py-4 text-[15px] font-bold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340] dark:focus-visible:outline-white"
              >
                {textoEntrar}
              </button>
              <button
                onClick={() => irA('acerca-de')}
                className="rounded-full border border-[#C9D5E0] bg-white hover:bg-[#EEF3F8] dark:bg-transparent dark:border-white/30 dark:hover:bg-white/10 px-7 py-4 text-[15px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340] dark:focus-visible:outline-white"
              >
                Conocer SIIL
              </button>
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#3F5366] dark:text-white/70">
              {['Catálogo y control', 'Trazabilidad integral', 'Gobernanza institucional'].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#14365C] dark:text-[#8FBFE3]" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Panel SIIL */}
          <div className="flex-[1_1_440px] min-w-0 relative py-8" aria-hidden="true">
            <div className="siil-float-in overflow-hidden rounded-[28px] border border-[#DDE5EC] bg-white text-[#0E2A47] shadow-[0_30px_60px_-30px_rgba(14,42,71,.4)] dark:border-white/12 dark:bg-[#10304F] dark:text-white dark:shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)]">
              <div className="flex items-center justify-between gap-3 bg-[#0E2A47] px-5 py-4 sm:px-6 dark:bg-[#081A30]">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#0B2340] text-white dark:bg-[#0B2340]">
                    <Package className="h-[18px] w-[18px]" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[17px] font-bold text-white">Panel SIIL</span>
                    <span className="text-xs text-white/70">Fundación Carlos Slim</span>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-[#E0A43A]/45 bg-[#E0A43A]/18 px-3 py-1.5 text-xs font-semibold text-[#F3C77A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F3C77A]" />
                  Versión 1.0.0
                </span>
              </div>

              <div className="flex flex-col gap-3.5 p-4 sm:p-5">
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  {kpis.map(({ label, valor, estado, icon: Icon, tono }) => (
                    <div key={label} className="flex flex-col gap-2.5 rounded-[18px] border border-[#DDE5EC] bg-[#F7FAFC] p-3 sm:p-4 dark:border-white/12 dark:bg-[#143A5E]">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs sm:text-[13px] text-[#4A5D70] dark:text-white/70">{label}</span>
                        <span className={`hidden sm:grid h-[30px] w-[30px] place-items-center rounded-[9px] ${tono}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <span className="siil-display text-2xl sm:text-[34px] leading-none">{valor}</span>
                      <span className={`self-start rounded-full px-2 py-0.5 text-[11px] sm:text-xs font-bold ${tono}`}>{estado}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-4 rounded-[18px] border border-[#DDE5EC] bg-[#F7FAFC] px-4 pb-4 pt-4 sm:px-5 dark:border-white/12 dark:bg-[#143A5E]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold">Recorrido de un envío</span>
                    <span className="rounded-full bg-[#E8F2FA] px-2.5 py-1 text-xs font-bold text-[#0B2340] dark:bg-[#8CC8F2]/14 dark:text-[#8CC8F2]">3 de 4 etapas</span>
                  </div>
                  <div className="relative grid grid-cols-4">
                    <span className="absolute left-[12.5%] right-[12.5%] top-[19px] h-1 rounded bg-[#E3EAF1] dark:bg-white/14" />
                    <span className="siil-route-line absolute left-[12.5%] w-1/2 top-[19px] h-1 rounded bg-[#0B2340] dark:bg-[#0B2340]" />
                    {etapas.map(({ nombre, estado }, i) => (
                      <div key={nombre} className="siil-stop relative flex flex-col items-center gap-2" style={{ animationDelay: `${0.4 + i * 0.25}s` }}>
                        {estado === 'hecho' && (
                          <span className="grid h-[42px] w-[42px] place-items-center rounded-full bg-[#0B2340] text-white dark:bg-[#0B2340]">
                            <Check className="h-[18px] w-[18px]" strokeWidth={2.5} />
                          </span>
                        )}
                        {estado === 'actual' && (
                          <span className="grid h-[42px] w-[42px] place-items-center rounded-full border-[3px] border-[#0B2340] bg-[#F7FAFC] text-[#0B2340] shadow-[0_0_0_6px_rgba(11,35,64,.14)] dark:border-[#0B2340] dark:bg-[#143A5E] dark:text-[#8FBFE3] dark:shadow-[0_0_0_6px_rgba(143,191,227,.22)]">
                            <Truck className="h-[18px] w-[18px]" />
                          </span>
                        )}
                        {estado === 'pendiente' && (
                          <span className="grid h-[42px] w-[42px] place-items-center rounded-full border-2 border-dashed border-[#B6C4D1] bg-[#F7FAFC] text-[#4A5D70] dark:border-white/30 dark:bg-[#143A5E] dark:text-white/70">
                            <MapPin className="h-[18px] w-[18px]" />
                          </span>
                        )}
                        <span
                          className={`text-xs sm:text-[13px] ${
                            estado === 'actual'
                              ? 'font-bold text-[#0B2340] dark:text-[#8FBFE3]'
                              : estado === 'hecho'
                                ? 'font-semibold'
                                : 'text-[#4A5D70] dark:text-white/70'
                          }`}
                        >
                          {nombre}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="siil-chip absolute -left-2 sm:-left-5 -top-9 flex items-center gap-2.5 rounded-2xl border border-[#DDE5EC] bg-white py-2.5 pl-2.5 pr-4 text-[#0E2A47] shadow-[0_16px_36px_-14px_rgba(14,42,71,.45)] dark:border-white/12 dark:bg-[#143A5E] dark:text-white dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,.6)]" style={{ animationDelay: '.5s' }}>
              <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-[#E3F4F1] text-[#00796D] dark:bg-[#8FBFE3]/14 dark:text-[#8FBFE3]"><CheckCircle2 className="h-[18px] w-[18px]" /></span>
              <span className="text-sm font-semibold">Solicitud autorizada</span>
            </div>
            <div className="siil-chip absolute -right-2 sm:-right-4 bottom-0 flex items-center gap-2.5 rounded-2xl border border-[#DDE5EC] bg-white py-2.5 pl-2.5 pr-4 text-[#0E2A47] shadow-[0_16px_36px_-14px_rgba(14,42,71,.45)] dark:border-white/12 dark:bg-[#143A5E] dark:text-white dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,.6)]" style={{ animationDelay: '.8s' }}>
              <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-[#FBEFD9] text-[#8A5A12] dark:bg-[#E0A43A]/16 dark:text-[#F3C77A]"><MapPin className="h-[18px] w-[18px]" /></span>
              <span className="text-sm font-semibold">Envío en ruta a sede</span>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-24 sm:gap-28 py-24 sm:py-28">
        {/* QUÉ ES SIIL */}
        <section id="acerca-de" className="max-w-[880px] mx-auto px-4 sm:px-6 text-center flex flex-col items-center gap-5 scroll-mt-24">
          <p className="text-3xl sm:text-5xl font-extrabold tracking-[-.01em] text-[#00866F] dark:text-[#8FBFE3]">¿Qué es SIIL?</p>
          <p className="siil-display text-[28px] sm:text-[40px] leading-[1.12]">
            Una sola plataforma para saber qué insumos hay, dónde están y quién los tiene.
          </p>
          <p className="max-w-[62ch] text-lg leading-relaxed text-[var(--slate)]">
            Con SIIL, Fundación Carlos Slim reúne el inventario de sus almacenes, las solicitudes de las sedes, su
            autorización y el envío hasta la entrega. Cada movimiento queda registrado con su responsable y su fecha.
          </p>
        </section>

        {/* QUIÉN UTILIZA SIIL */}
        <section id="usuarios" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10 scroll-mt-24">
          <SectionHead
            etiqueta="Perfiles y funciones"
            titulo="¿Quién utiliza SIIL?"
            texto="Cada usuario cumple un rol para asegurar la trazabilidad y la eficiencia en la cadena de insumos."
          />
          <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">
            {perfiles.map(({ rol, texto, icon: Icon, destacado }) => (
              <div
                key={rol}
                className={`flex flex-col gap-3.5 rounded-3xl p-7 ${
                  destacado
                    ? 'bg-[#0B2340] text-white dark:bg-[#13355A]'
                    : 'bg-white border border-[#0E2A47]/10 dark:bg-white/5 dark:border-white/10'
                }`}
              >
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${destacado ? 'bg-white/10 text-[#8FBFE3]' : 'bg-[#E6F6F4] text-[#00866F] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]'}`}>
                  <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold leading-snug">{rol}</h3>
                <p className={`text-[15px] leading-relaxed ${destacado ? 'text-white/75' : 'text-[var(--slate)]'}`}>{texto}</p>
              </div>
            ))}
          </div>
        </section>

        {/* OBJETIVO INSTITUCIONAL */}
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="siil-hero relative overflow-hidden rounded-[32px] bg-[#0B2340] px-6 py-14 sm:px-16 sm:py-[72px] text-white flex flex-col gap-14">
            <div className="relative flex flex-wrap gap-x-16 gap-y-10">
              <div className="flex-[1_1_360px] space-y-3.5">
                <p className="text-[15px] font-semibold text-[#8FBFE3]">Objetivo institucional</p>
                <h2 className="siil-display text-balance text-[1.75rem] sm:text-[40px] leading-[1.1]">Centralización, control y trazabilidad operativa</h2>
              </div>
              <p className="flex-[1_1_420px] text-lg leading-relaxed text-white/80">
                SIIL articula de manera transparente y eficiente todas las etapas por las que transita un producto o
                activo: desde su catalogación y resguardo en almacén, hasta su solicitud, aprobación, envío y entrega
                final en las sedes operativas de Fundación Carlos Slim.
              </p>
            </div>
            <div className="relative grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
              {pilares.map((p) => (
                <div key={p.titulo} className="flex flex-col gap-2.5 rounded-[20px] border border-white/12 bg-white/[0.06] p-7">
                  <span className="h-1 w-8 rounded-sm" style={{ background: p.color }} />
                  <h3 className="mt-2 text-[19px] font-semibold">{p.titulo}</h3>
                  <p className="text-[15px] leading-relaxed text-white/72">{p.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PROCESOS CLAVE */}
        <section id="procesos" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10 scroll-mt-24">
          <SectionHead
            etiqueta="Ciclo operativo"
            titulo="Procesos clave de la plataforma"
            texto="La operación se divide en 8 procesos que mantienen el flujo continuo de suministros."
          />
          <ol className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4">
            {procesos.map(({ titulo, texto, icon: Icon, alerta }, i) => (
              <li key={titulo} className="flex flex-col gap-3 rounded-3xl border border-[#0E2A47]/10 bg-white p-7 dark:bg-white/5 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${alerta ? 'bg-[#FBF0DD] text-[#9A6514]' : 'bg-[#E6F6F4] text-[#00866F] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]'}`}>
                    <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                  </span>
                  <span className="siil-display text-[28px] text-[var(--ink)]/15" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-1.5 text-lg font-semibold leading-snug">{titulo}</h3>
                <p className="flex-1 text-[15px] leading-relaxed text-[var(--slate)]">{texto}</p>
                <span className="mt-1.5 self-start rounded-full bg-[#EEF2EF] px-3 py-1.5 text-[13px] font-semibold text-[#0E2A47] dark:bg-white/10 dark:text-white">Proyectado</span>
              </li>
            ))}
          </ol>
        </section>

        {/* CIERRE */}
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-[#0B2340] bg-[radial-gradient(500px_300px_at_90%_0%,rgba(255,255,255,.22),transparent_70%)] px-6 py-12 sm:px-16 sm:py-14 text-white flex flex-wrap items-center justify-between gap-7">
            <div className="max-w-[620px] space-y-2.5">
              <h2 className="siil-display text-balance text-[1.75rem] sm:text-[38px] leading-[1.1]">Entra con tu cuenta institucional</h2>
              <p className="text-[17px] leading-relaxed text-white/90">Consulta el tablero general y los módulos de SIIL.</p>
            </div>
            <button
              onClick={entrar}
              className="rounded-full bg-[#0B2340] px-8 py-4 text-[15px] font-bold text-white transition hover:bg-[#13355A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {textoEntrar}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
