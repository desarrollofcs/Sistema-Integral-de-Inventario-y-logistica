/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Search,
  RotateCcw,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Edit,
  History,
  Building,
  MapPin,
  Warehouse,
  Users,
} from 'lucide-react';
import { useSolicitudes } from '../../context/SolicitudesContext';
import { Solicitud } from '../../types/solicitudes';
import { NuevaSolicitudModal } from './components/NuevaSolicitudModal';
import { DetalleSolicitudModal } from './components/DetalleSolicitudModal';
import { HistorialSolicitudModal } from './components/HistorialSolicitudModal';
import { CatalogHero, BTN_PRIMARIO } from '../../components/catalogo/CatalogUI';

export const SolicitudesPage: React.FC = () => {
  const { solicitudes } = useSolicitudes();

  // Modal States
  const [isNuevaModalOpen, setIsNuevaModalOpen] = useState(false);
  const [solicitudEnEdicion, setSolicitudEnEdicion] = useState<Solicitud | null>(null);
  const [solicitudEnDetalle, setSolicitudEnDetalle] = useState<Solicitud | null>(null);
  const [solicitudEnHistorial, setSolicitudEnHistorial] = useState<Solicitud | null>(null);

  // Filters State
  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('');
  const [prioridadFiltro, setPrioridadFiltro] = useState<string>('');
  const [tipoFiltro, setTipoFiltro] = useState<string>('');
  const [entidadFiltro, setEntidadFiltro] = useState<string>('');

  const handleLimpiarFiltros = () => {
    setBusqueda('');
    setEstadoFiltro('');
    setPrioridadFiltro('');
    setTipoFiltro('');
    setEntidadFiltro('');
  };

  // KPI Calculations
  const totalSolicitudes = solicitudes.length;
  const borradoresCount = solicitudes.filter((s) => s.estado === 'Borrador').length;
  const pendientesCount = solicitudes.filter(
    (s) => s.estado === 'Pendiente de validación' || s.estado === 'En revisión'
  ).length;
  const autorizadasCount = solicitudes.filter(
    (s) => s.estado === 'Autorizada' || s.estado === 'Autorizada parcialmente'
  ).length;
  const rechazadasCount = solicitudes.filter((s) => s.estado === 'Rechazada').length;

  // Filtered List
  const solicitudesFiltradas = useMemo(() => {
    return solicitudes.filter((sol) => {
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const matchFolio = (sol.folio || '').toLowerCase().includes(q);
        const matchInst = (sol.institucion || '').toLowerCase().includes(q);
        const matchUnidad = (sol.unidadSalud || '').toLowerCase().includes(q);
        const matchEnt = (sol.entidadFederativa || '').toLowerCase().includes(q);
        const matchSol = (sol.solicitanteNombre || '').toLowerCase().includes(q);

        if (!matchFolio && !matchInst && !matchUnidad && !matchEnt && !matchSol) {
          return false;
        }
      }

      if (estadoFiltro && sol.estado !== estadoFiltro) return false;
      if (prioridadFiltro && sol.prioridad !== prioridadFiltro) return false;
      if (tipoFiltro && sol.tipoSolicitud !== tipoFiltro) return false;
      if (entidadFiltro && !sol.entidadFederativa.toLowerCase().includes(entidadFiltro.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [solicitudes, busqueda, estadoFiltro, prioridadFiltro, tipoFiltro, entidadFiltro]);

  const kpis = [
    { filtro: '', label: 'Solicitudes activas', valor: totalSolicitudes, nota: 'Registradas', icon: FileText, tile: 'bg-[#E8F2FA] text-[#0B2340] dark:bg-[#0B2340]/20 dark:text-sky-300' },
    { filtro: 'Borrador', label: 'Borradores', valor: borradoresCount, nota: 'Sin enviar', icon: Edit, tile: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200' },
    { filtro: 'Pendiente de validación', label: 'En validación', valor: pendientesCount, nota: 'Revisión Dirección', icon: Clock, tile: 'bg-[#FFF4E0] text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]' },
    { filtro: 'Autorizada', label: 'Autorizadas', valor: autorizadasCount, nota: 'Para surtido', icon: CheckCircle2, tile: 'bg-[#E3F4F1] text-[#00695F] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]' },
    { filtro: 'Rechazada', label: 'Rechazadas', valor: rechazadasCount, nota: 'No procedentes', icon: AlertTriangle, tile: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  ];
  const CAMPO =
    'w-full min-h-11 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B2340] dark:border-slate-700 dark:bg-[#143A5E] dark:text-white';
  const ETQ = 'flex flex-col gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400';
  const COLS = 'grid-cols-[170px_minmax(0,1.8fr)_130px_120px_minmax(0,1fr)_minmax(0,1fr)_160px_130px]';
  const BTN_ICONO =
    'grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-transparent dark:text-slate-200 dark:hover:bg-white/5 cursor-pointer transition-colors';

  return (
    <div className="siil-cat flex flex-col gap-6 pb-12">
      <CatalogHero
        miga={['Gestión de solicitudes', 'Solicitudes']}
        chip={{ icon: FileText, label: 'Fundación Carlos Slim · Sección 2: Gestión de Solicitudes' }}
        titulo="Solicitudes de insumos y equipos"
        descripcion="Levantamiento estructurado, justificación y seguimiento del ciclo de vida de los requerimientos de insumos por sedes institucionales."
        acciones={
          <button
            type="button"
            onClick={() => {
              setSolicitudEnEdicion(null);
              setIsNuevaModalOpen(true);
            }}
            className={BTN_PRIMARIO}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nueva solicitud
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((k) => {
          const activo = estadoFiltro === k.filtro;
          const Icono = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              aria-pressed={activo}
              onClick={() => setEstadoFiltro(k.filtro)}
              className={`rounded-3xl p-4.5 text-left transition-colors cursor-pointer ${
                activo
                  ? 'border-2 border-[#0B2340] bg-[#F0F7FC] dark:border-[#8FBFE3] dark:bg-[#143A5E]'
                  : 'border border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-[#10304F]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${k.tile}`}>
                  <Icono className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-bold text-slate-600 dark:text-slate-300">{k.label}</span>
              </div>
              <div className="siil-display mt-2.5 text-3xl font-extrabold text-slate-900 dark:text-white">{k.valor}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{k.nota}</div>
            </button>
          );
        })}
      </div>

      {/* Listado */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#10304F]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
          <h2 className="siil-display text-lg font-extrabold text-slate-900 dark:text-white">Listado general de solicitudes registradas</h2>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
              {solicitudesFiltradas.length} de {solicitudes.length} solicitudes
            </span>
            {(busqueda || estadoFiltro || prioridadFiltro || tipoFiltro || entidadFiltro) && (
              <button
                type="button"
                onClick={handleLimpiarFiltros}
                className="inline-flex min-h-9 items-center gap-1 rounded-full bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Limpiar
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/60 px-5 py-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-700 dark:bg-white/[0.02]">
          <label className="relative sm:col-span-2 lg:col-span-4">
            <span className="sr-only">Buscar solicitudes</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar por folio, institución, unidad de salud o solicitante..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className={`${CAMPO} pl-10`}
            />
          </label>
          <label className={ETQ}>
            Estado
            <select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)} className={`${CAMPO} cursor-pointer`}>
              <option value="">Todos los Estados</option>
              <option value="Borrador">Borrador</option>
              <option value="Pendiente de validación">Pendiente de validación</option>
              <option value="En revisión">En revisión</option>
              <option value="Autorizada">Autorizada</option>
              <option value="Autorizada parcialmente">Autorizada parcialmente</option>
              <option value="Rechazada">Rechazada</option>
            </select>
          </label>
          <label className={ETQ}>
            Prioridad
            <select value={prioridadFiltro} onChange={(e) => setPrioridadFiltro(e.target.value)} className={`${CAMPO} cursor-pointer`}>
              <option value="">Todas las Prioridades</option>
              <option value="Normal">Normal</option>
              <option value="Alta">Alta</option>
              <option value="Urgente">Urgente</option>
            </select>
          </label>
          <label className={ETQ}>
            Tipo de solicitud
            <select value={tipoFiltro} onChange={(e) => setTipoFiltro(e.target.value)} className={`${CAMPO} cursor-pointer`}>
              <option value="">Todos los Tipos</option>
              <option value="Primera entrega">Primera entrega</option>
              <option value="Resurtimiento">Resurtimiento</option>
              <option value="Reposición">Reposición</option>
              <option value="Otro">Otro</option>
            </select>
          </label>
          <label className={ETQ}>
            Entidad federativa
            <input type="text" placeholder="Ej. Chiapas, Oaxaca..." value={entidadFiltro} onChange={(e) => setEntidadFiltro(e.target.value)} className={CAMPO} />
          </label>
        </div>

        <div className="overflow-x-auto">
          <div role="table" aria-label="Solicitudes registradas" className="min-w-[1300px]">
            <div role="row" className={`grid ${COLS} gap-3.5 bg-slate-50 px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:bg-white/5 dark:text-slate-400`}>
              <span role="columnheader">Folio · fecha</span>
              <span role="columnheader">Institución y destino</span>
              <span role="columnheader">Prioridad y tipo</span>
              <span role="columnheader">Partidas</span>
              <span role="columnheader">Solicitante</span>
              <span role="columnheader">Proveedor · Bodega</span>
              <span role="columnheader">Estado</span>
              <span role="columnheader" className="text-right">Acciones</span>
            </div>
            {solicitudesFiltradas.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No se encontraron solicitudes que coincidan con los filtros aplicados.
              </div>
            ) : (
              solicitudesFiltradas.map((sol) => (
                <div key={sol.id} role="row" className={`grid ${COLS} items-center gap-3.5 border-t border-slate-100 px-5 py-3.5 hover:bg-slate-50/70 dark:border-slate-700/60 dark:hover:bg-white/5`}>
                  <div role="cell" className="min-w-0">
                    <div className="break-all font-mono text-xs font-semibold text-[#0B2340] dark:text-sky-300">{sol.folio}</div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sol.fechaSolicitud}</div>
                  </div>
                  <div role="cell" className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      <Building className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                      <span className="truncate">{sol.institucion}</span>
                    </div>
                    <div className="mt-0.5 flex items-start gap-1.5 text-[13px] text-slate-500 dark:text-slate-400">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                      <span>{sol.entidadFederativa} — {sol.unidadSalud}</span>
                    </div>
                  </div>
                  <div role="cell">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        sol.prioridad === 'Urgente'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                          : sol.prioridad === 'Alta'
                          ? 'bg-[#FFF4E0] text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]'
                          : 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      {sol.prioridad}
                    </span>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sol.tipoSolicitud}</div>
                  </div>
                  <div role="cell" className="text-[13px]">
                    <div className="font-bold text-slate-800 dark:text-slate-100">{sol.items?.length || 0} partidas</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{sol.distribuciones?.length || 0} distribuciones</div>
                  </div>
                  <div role="cell" className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{sol.solicitanteNombre}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{sol.solicitanteCargo}</div>
                  </div>
                  <div role="cell" className="min-w-0">
                    {sol.proveedorNombre ? (
                      <div className="flex items-center gap-1 text-xs text-slate-700 dark:text-slate-300">
                        <Users className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate font-semibold">{sol.proveedorNombre}</span>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400">Sin proveedor</div>
                    )}
                    {sol.bodegaOrigenNombre ? (
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-700 dark:text-slate-300">
                        <Warehouse className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">{sol.bodegaOrigenNombre}</span>
                      </div>
                    ) : (
                      <div className="mt-0.5 text-xs text-slate-400">Sin bodega</div>
                    )}
                  </div>
                  <div role="cell">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                        sol.estado === 'Autorizada' || sol.estado === 'Autorizada parcialmente'
                          ? 'bg-[#E3F4F1] text-[#00695F] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]'
                          : sol.estado === 'Rechazada'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                          : sol.estado === 'Borrador'
                          ? 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300'
                          : 'bg-[#FFF4E0] text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]'
                      }`}
                    >
                      {sol.estado}
                    </span>
                  </div>
                  <div role="cell" className="flex items-center justify-end gap-1.5">
                    <button type="button" onClick={() => setSolicitudEnDetalle(sol)} title="Ver Detalle" aria-label="Ver detalle" className={BTN_ICONO}>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {(sol.estado === 'Borrador' || sol.estado === 'Requiere ajuste') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSolicitudEnEdicion(sol);
                          setIsNuevaModalOpen(true);
                        }}
                        title="Editar Solicitud"
                        aria-label="Editar solicitud"
                        className="grid h-9 w-9 place-items-center rounded-full bg-[#E8F2FA] text-[#0B2340] hover:bg-[#D6E8F6] dark:bg-[#0B2340]/20 dark:text-sky-300 cursor-pointer transition-colors"
                      >
                        <Edit className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                    <button type="button" onClick={() => setSolicitudEnHistorial(sol)} title="Historial de Auditoría" aria-label="Historial de auditoría" className={BTN_ICONO}>
                      <History className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Modals */}
      {isNuevaModalOpen && (
        <NuevaSolicitudModal
          isOpen={isNuevaModalOpen}
          onClose={() => {
            setIsNuevaModalOpen(false);
            setSolicitudEnEdicion(null);
          }}
          solicitudAEditar={solicitudEnEdicion}
        />
      )}

      {solicitudEnDetalle && (
        <DetalleSolicitudModal
          isOpen={Boolean(solicitudEnDetalle)}
          onClose={() => setSolicitudEnDetalle(null)}
          solicitud={solicitudEnDetalle}
          onVerHistorial={(s) => {
            setSolicitudEnDetalle(null);
            setSolicitudEnHistorial(s);
          }}
        />
      )}

      {solicitudEnHistorial && (
        <HistorialSolicitudModal
          isOpen={Boolean(solicitudEnHistorial)}
          onClose={() => setSolicitudEnHistorial(null)}
          solicitud={solicitudEnHistorial}
        />
      )}
    </div>
  );
};
