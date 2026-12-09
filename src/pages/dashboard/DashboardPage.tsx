/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useNavigation } from '../../context/NavigationContext';
import { useCatalogo } from '../../context/CatalogoContext';
import { useInventario } from '../../context/InventarioContext';
import { useSolicitudes } from '../../context/SolicitudesContext';
import { useEnvios } from '../../context/EnviosContext';
import { obtenerEntregasElegibles } from '../../services/entregasService';
import { NAVIGATION_ITEMS } from '../../data/navigationData';
import { seccionActiva } from '../../modules/secciones.config';
import { IconRenderer } from '../../components/common/IconRenderer';
import {
  Boxes,
  FileText,
  CheckCircle2,
  Truck,
  PackageCheck,
  AlertTriangle,
  ArrowRight,
  Clock,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

type Tono = 'blue' | 'violet' | 'teal' | 'amber' | 'red';

/** Fondo + texto de cada tono, en tema claro y oscuro. */
const TONOS: Record<Tono, string> = {
  blue: 'bg-[#E8F2FA] text-[#0B2340] dark:bg-[#8CC8F2]/14 dark:text-[#8CC8F2]',
  violet: 'bg-[#EFEBFD] text-[#5B3FC4] dark:bg-[#C7B8FF]/14 dark:text-[#C7B8FF]',
  teal: 'bg-[#E3F4F1] text-[#00796D] dark:bg-[#8FBFE3]/14 dark:text-[#8FBFE3]',
  amber: 'bg-[#FBEFD9] text-[#8A5A12] dark:bg-[#E0A43A]/14 dark:text-[#F3C77A]',
  red: 'bg-[#FEF3F2] text-[#B42318] dark:bg-[#FF9B9B]/12 dark:text-[#FF9B9B]',
};

const TARJETA = 'rounded-3xl border border-[#DDE5EC] bg-white dark:border-white/10 dark:bg-[#10304F]';
const TITULO = 'siil-display text-xl text-[#0E2A47] dark:text-white';
const TEXTO = 'text-[#3F5366] dark:text-white/75';
const TENUE = 'text-[#4A5D70] dark:text-white/62';

const perfiles: { rol: string; texto: string; icon: LucideIcon }[] = [
  { rol: 'Solicitantes', texto: 'Registran requerimientos de insumos y consultan el avance de sus solicitudes.', icon: FileText },
  { rol: 'Responsables de almacén', texto: 'Controlan existencias, entradas, salidas, lotes, ubicaciones y niveles mínimos.', icon: Boxes },
  { rol: 'Coordinadores y validadores', texto: 'Revisan, autorizan o rechazan solicitudes conforme a disponibilidad y visto bueno de Dirección.', icon: CheckCircle2 },
  { rol: 'Responsables de logística', texto: 'Preparan envíos, registran guías de paquetería, monitorean entregas y documentan acuses.', icon: Truck },
  { rol: 'Administradores SIIL', texto: 'Gestionan catálogos, usuarios, permisos, sedes, almacenes y parámetros del sistema.', icon: ShieldCheck },
];

export const DashboardPage: React.FC = () => {
  const { navigate } = useNavigation();
  const { productos } = useCatalogo();
  const { existencias } = useInventario();
  const { solicitudes } = useSolicitudes();
  const { envios, ordenesPreparacion } = useEnvios();

  // Entregas elegibles desde envíos despachados
  const entregasElegibles = useMemo(() => obtenerEntregasElegibles(envios), [envios]);

  // Cálculos de métricas
  const totalStockUnidades = useMemo(
    () => existencias.reduce((acc, curr) => acc + (curr.existenciaDisponible || 0), 0),
    [existencias]
  );

  const solicitudesPendientesCount = useMemo(
    () =>
      solicitudes.filter(
        (s) => s.estado === 'Pendiente de validación' || s.estado === 'En revisión' || s.estado === 'Borrador'
      ).length,
    [solicitudes]
  );

  const validacionesPendientesCount = useMemo(
    () => solicitudes.filter((s) => s.estado === 'Pendiente de validación' || s.estado === 'En revisión').length,
    [solicitudes]
  );

  const enviosActivosCount = useMemo(
    () =>
      envios.filter(
        (e) =>
          e.etapaActual === 'En movimiento' ||
          e.etapaActual === 'Listo para despacho' ||
          Boolean(e.fechaDespacho) ||
          (e as any).estado === 'Despachado' ||
          (e as any).estado === 'Despachada'
      ).length,
    [envios]
  );

  const entregasPendientesCount = useMemo(
    () => entregasElegibles.filter((e) => e.etapaActual !== 'Entregado' && (e as any).estado !== 'Cerrado').length,
    [entregasElegibles]
  );

  const stockBajoCount = useMemo(
    () => existencias.filter((e) => (e.existenciaDisponible || 0) <= (e.stockMinimo || 1)).length,
    [existencias]
  );

  const solicitudesAjusteCount = useMemo(
    () => solicitudes.filter((s) => s.estado === 'Requiere ajuste').length,
    [solicitudes]
  );

  const totalIncidenciasAlertas = stockBajoCount + solicitudesAjusteCount;

  const tasaAutorizacion = useMemo(() => {
    if (solicitudes.length === 0) return 100;
    const autorizadas = solicitudes.filter((s) => s.estado === 'Autorizada' || s.estado === 'Autorizada parcialmente').length;
    return Math.round((autorizadas / solicitudes.length) * 100);
  }, [solicitudes]);

  const tasaDespacho = useMemo(() => {
    if (envios.length === 0) return 100;
    const despachados = envios.filter((e) => e.estado === 'Despachado').length;
    return Math.round((despachados / envios.length) * 100);
  }, [envios]);

  // Tarjetas de estado general
  const summaryCards: {
    title: string;
    valor: number;
    unidad: string;
    subtitle: string;
    badge: string;
    icon: LucideIcon;
    tono: Tono;
    route: 'inventario' | 'solicitudes' | 'validacion' | 'envios' | 'entregas';
  }[] = [
    {
      title: 'Productos en inventario',
      valor: existencias.length,
      unidad: 'registros',
      subtitle: `${totalStockUnidades} unidades físicas disponibles`,
      badge: `${productos.filter((p) => p.estado === 'Activo').length} activos en catálogo`,
      icon: Boxes,
      tono: 'blue',
      route: 'inventario',
    },
    {
      title: 'Solicitudes',
      valor: solicitudes.length,
      unidad: 'solicitudes',
      subtitle: `${solicitudesPendientesCount} pendientes de atención`,
      badge: `${solicitudes.filter((s) => s.estado === 'Borrador').length} borradores`,
      icon: FileText,
      tono: 'violet',
      route: 'solicitudes',
    },
    {
      title: 'Validaciones pendientes',
      valor: validacionesPendientesCount,
      unidad: 'por dictaminar',
      subtitle: `${solicitudes.filter((s) => s.estado === 'Autorizada').length} autorizadas para surtido`,
      badge: 'VoBo Dirección RTC/RMR/HGR',
      icon: CheckCircle2,
      tono: 'teal',
      route: 'validacion',
    },
    {
      title: 'Envíos logísticos',
      valor: envios.length,
      unidad: 'envíos registrados',
      subtitle: `${enviosActivosCount} activos / despachados`,
      badge: `${(ordenesPreparacion || []).length} en preparación`,
      icon: Truck,
      tono: 'blue',
      route: 'envios',
    },
    {
      title: 'Entregas y recepción',
      valor: entregasElegibles.length,
      unidad: 'en seguimiento',
      subtitle: `${entregasPendientesCount} pendientes de recepción`,
      badge: 'Acuse y recepción física',
      icon: PackageCheck,
      tono: 'teal',
      route: 'entregas',
    },
    {
      title: 'Alertas e incidencias',
      valor: totalIncidenciasAlertas,
      unidad: 'activas',
      subtitle: `${stockBajoCount} en stock mínimo / ${solicitudesAjusteCount} en ajuste`,
      badge: 'Requieren atención',
      icon: AlertTriangle,
      tono: 'amber',
      route: 'inventario',
    },
  ];

  // Actividad reciente a partir de los datos
  const actividadReciente = useMemo(() => {
    const list: Array<{ id: string; fecha: string; modulo: string; titulo: string; detalle: string; icon: LucideIcon; tono: Tono }> = [];

    existencias.slice(0, 3).forEach((ex) => {
      list.push({
        id: `exist-${ex.id}`,
        fecha: ex.ultimaActualizacion || ex.fechaIngreso || '2026-11-11',
        modulo: 'Inventario',
        titulo: `Stock físico: ${ex.productoNombre}`,
        detalle: `${ex.existenciaDisponible} unidad(es) en ${ex.almacen || ex.tipoBodega || 'Bodega 1'} (${ex.ubicacion})`,
        icon: Boxes,
        tono: 'blue',
      });
    });

    solicitudes.slice(0, 3).forEach((s) => {
      list.push({
        id: `sol-${s.id}`,
        fecha: s.fechaSolicitud,
        modulo: 'Solicitudes',
        titulo: `${s.folio}: ${s.institucion}`,
        detalle: `${s.entidadFederativa} · ${s.items?.length || 0} partida(s) · ${s.estado}`,
        icon: FileText,
        tono: s.estado === 'Requiere ajuste' ? 'amber' : 'violet',
      });
    });

    envios.slice(0, 3).forEach((e) => {
      const destino = [e.entidadFederativa, e.unidadSalud ? `(${e.unidadSalud})` : ''].filter(Boolean).join(' ');
      list.push({
        id: `env-${e.id}`,
        fecha: e.fechaDespacho || '2026-11-11',
        modulo: 'Envíos y entregas',
        titulo: `Despacho ${e.folioSolicitud || e.id}`,
        detalle: `${e.transportista} · Guía ${e.numeroGuia || 'N/A'} · ${destino}`,
        icon: Truck,
        tono: 'teal',
      });
    });

    return list.slice(0, 8);
  }, [existencias, solicitudes, envios]);

  const quickAccessModules = NAVIGATION_ITEMS.filter((item) => item.id !== 'dashboard' && seccionActiva(item.id));

  const indicadores = [
    { label: 'Tasa de autorización', valor: `${tasaAutorizacion}%`, barra: tasaAutorizacion, color: 'bg-[#00796D] dark:bg-[#8FBFE3]' },
    { label: 'Efectividad de despacho', valor: `${tasaDespacho}%`, barra: tasaDespacho, color: 'bg-[#0B2340] dark:bg-[#0B2340]' },
    { label: 'Existencias físicas', valor: `${totalStockUnidades}`, barra: null, color: '' },
  ];

  return (
    <div className="siil-home max-w-7xl mx-auto flex flex-col gap-7 pb-12 text-[#0E2A47] dark:text-white font-['Public_Sans',system-ui,sans-serif]">
      {/* 1. Encabezado con indicadores clave */}
      <section className="siil-hero siil-hero-main relative overflow-hidden rounded-[28px] border border-[#DDE5EC] bg-white px-6 py-8 sm:px-10 sm:py-9 dark:border-white/12 dark:bg-[#0B2340]">
        <div className="relative flex flex-wrap items-end justify-between gap-8">
          <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-3.5">
            <span className="self-start inline-flex items-center gap-2 rounded-full border border-[#C7DEF0] bg-[#E8F2FA] px-3 py-1.5 text-[13px] font-semibold text-[#0B2340] dark:border-white/20 dark:bg-white/[0.06] dark:text-white/85">
              <span className="h-2 w-2 rounded-full bg-[#14365C] dark:bg-[#8FBFE3]" />
              Fundación Carlos Slim · SIIL v1.0.0
            </span>
            <h1 className="siil-display text-balance text-[1.75rem] leading-[1.08] sm:text-[42px]">Consola Ejecutiva de Operaciones y Abasto</h1>
            <p className={`max-w-[62ch] text-[15px] sm:text-base leading-relaxed ${TEXTO}`}>
              Monitoreo en tiempo real de existencias por bodega, dictamen técnico con visto bueno de Dirección (RTC / RMR / HGR),
              despachos con guía de paquetería y recepción física institucional.
            </p>
          </div>
          <div className="grid min-w-0 flex-[0_1_400px] grid-cols-3 gap-2.5">
            {indicadores.map((k) => (
              <div key={k.label} className="flex flex-col gap-2 rounded-[18px] border border-[#DDE5EC] bg-[#F7FAFC] p-3.5 dark:border-white/12 dark:bg-white/[0.06]">
                <span className={`text-xs leading-tight ${TEXTO}`}>{k.label}</span>
                <span className="siil-display text-2xl sm:text-[28px] leading-none">{k.valor}</span>
                {k.barra !== null ? (
                  <span className="h-1.5 overflow-hidden rounded-full bg-[#E3EAF1] dark:bg-white/14">
                    <span className={`block h-full rounded-full ${k.color}`} style={{ width: `${Math.min(k.barra, 100)}%` }} />
                  </span>
                ) : (
                  <span className={`text-xs ${TEXTO}`}>unidades</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Estado general de operaciones */}
      <section className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="siil-display text-[22px]">Estado general de operaciones</h2>
          <span className={`text-[13px] ${TENUE}`}>Métricas en vivo · 6 módulos</span>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                onClick={() => navigate(card.route)}
                className={`${TARJETA} group flex flex-col gap-3.5 p-5 text-left transition hover:-translate-y-0.5 hover:border-[#0B2340] hover:shadow-[0_20px_40px_-24px_rgba(14,42,71,.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340] dark:hover:border-[#8FBFE3] dark:focus-visible:outline-[#8FBFE3]`}
              >
                <div className="flex items-center gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${TONOS[card.tono]}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className={`flex-1 text-sm font-semibold ${TENUE}`}>{card.title}</span>
                  <ArrowRight className="h-[18px] w-[18px] text-[#4A5D70] transition group-hover:translate-x-0.5 group-hover:text-[#0B2340] dark:text-white/60 dark:group-hover:text-[#8FBFE3]" aria-hidden="true" />
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="siil-display text-[40px] leading-none">{card.valor}</span>
                  <span className="text-[15px] font-semibold">{card.unidad}</span>
                </div>
                <span className={`text-sm ${TEXTO}`}>{card.subtitle}</span>
                <span className={`self-start rounded-full px-3 py-1 text-xs font-bold ${TONOS[card.tono]}`}>{card.badge}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Actividad reciente + alertas y perfiles */}
      <div className="flex flex-wrap items-start gap-5">
        <section className={`${TARJETA} flex min-w-0 flex-[999_1_560px] flex-col px-6 py-5`}>
          <div className="flex items-center justify-between pb-3">
            <h2 className={TITULO}>Actividad reciente</h2>
            <span className={`rounded-full bg-[#EEF3F8] px-3 py-1 text-xs font-bold dark:bg-white/[0.08] ${TENUE}`}>
              {actividadReciente.length} eventos
            </span>
          </div>
          <ul>
            {actividadReciente.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id} className="flex gap-3.5 border-t border-[#DDE5EC] py-3 dark:border-white/10">
                  <span className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] ${TONOS[item.tono]}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold">{item.titulo}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${TONOS[item.tono]}`}>{item.modulo}</span>
                    </div>
                    <span className={`text-[13px] ${TEXTO}`}>{item.detalle}</span>
                  </div>
                  <span className={`shrink-0 whitespace-nowrap text-xs ${TENUE}`}>{item.fecha}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
          <section className={`${TARJETA} flex flex-col gap-3 p-5`}>
            <div className="flex items-center justify-between">
              <h2 className={TITULO}>Alertas del sistema</h2>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${TONOS.amber}`}>{totalIncidenciasAlertas} activas</span>
            </div>
            {stockBajoCount > 0 ? (
              <div className="flex gap-3 rounded-2xl bg-[#FBEFD9] p-3.5 dark:bg-[#E0A43A]/14">
                <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-white text-[#8A5A12] dark:bg-[#10304F] dark:text-[#F3C77A]">
                  <AlertTriangle className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">Nivel de stock mínimo alcanzado</span>
                  <span className={`text-[13px] ${TEXTO}`}>{stockBajoCount} existencia(s) están en o por debajo del umbral de stock mínimo.</span>
                </div>
              </div>
            ) : (
              <div className="flex gap-3 rounded-2xl bg-[#E3F4F1] p-3.5 dark:bg-[#8FBFE3]/14">
                <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-white text-[#00796D] dark:bg-[#10304F] dark:text-[#8FBFE3]">
                  <CheckCircle2 className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="self-center text-sm font-bold">Stock de inventario óptimo</span>
              </div>
            )}
            {solicitudesAjusteCount > 0 && (
              <div className="flex gap-3 rounded-2xl bg-[#FEF3F2] p-3.5 dark:bg-[#FF9B9B]/12">
                <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-white text-[#B42318] dark:bg-[#10304F] dark:text-[#FF9B9B]">
                  <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">Solicitudes en ajuste / revisión</span>
                  <span className={`text-[13px] ${TEXTO}`}>{solicitudesAjusteCount} solicitud(es) requieren atención o decisión de compra por insuficiencia.</span>
                </div>
              </div>
            )}
          </section>

          <section className={`${TARJETA} flex flex-col gap-3.5 p-5`}>
            <h2 className={TITULO}>¿Quién utiliza SIIL?</h2>
            {perfiles.map(({ rol, texto, icon: Icon }) => (
              <div key={rol} className="flex items-start gap-3">
                <span className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] ${TONOS.teal}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">{rol}</span>
                  <span className={`text-[13px] leading-snug ${TEXTO}`}>{texto}</span>
                </div>
              </div>
            ))}
          </section>
        </aside>
      </div>

      {/* 4. Accesos rápidos */}
      <section className={`${TARJETA} flex flex-col gap-4 p-6`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className={TITULO}>Accesos rápidos</h2>
          <span className={`text-[13px] ${TENUE}`}>Acceso directo a cada módulo del sistema</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {quickAccessModules.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className="group flex items-center gap-3 rounded-2xl border border-[#DDE5EC] bg-[#F7FAFC] p-3 text-left transition hover:border-[#0B2340] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0B2340] dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-[#8FBFE3] dark:hover:bg-white/[0.08] dark:focus-visible:outline-[#8FBFE3]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] border border-[#DDE5EC] bg-white text-[#0B2340] dark:border-white/10 dark:bg-[#10304F] dark:text-[#8FBFE3]">
                <IconRenderer name={item.iconName} className="h-[17px] w-[17px]" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-bold">{item.name}</span>
                <span className={`truncate text-xs ${TENUE}`}>{item.group}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
