/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Wrench,
  Search,
  Filter,
  CheckCircle2,
  ShieldAlert,
  Building2,
  MapPin,
  User,
  History,
  X,
  Check,
  Eye,
} from 'lucide-react';
import { EquipoMantenimiento, EstatusMantenimiento } from '../../../types/inventario';
import { useInventario } from '../../../context/InventarioContext';
import { useAuth } from '../../../context/AuthContext';

const ESTATUS_BADGE_STYLES: Record<string, string> = {
  'En diagnóstico': 'bg-sky-50 dark:bg-sky-950/60 text-[#0B2340] dark:text-sky-400 border-sky-200 dark:border-sky-800',
  'En reparación': 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  'En espera de refacciones': 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800',
  'Pruebas técnicas': 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  'Reparado / Listo para entrega': 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  'Dictaminado para baja': 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
};

interface BandejaMantenimientoProps {
  equipos: EquipoMantenimiento[];
}

export const BandejaMantenimiento: React.FC<BandejaMantenimientoProps> = ({ equipos }) => {
  const {
    reincorporarMantenimientoAInventario,
    dictaminarBajaMantenimiento,
    actualizarEstatusMantenimiento,
    almacenes,
  } = useInventario();

  const { user } = useAuth();
  const usuarioActual = user?.name || 'Ing. Enrique Juárez Mora (Administrador SIIL)';

  // Search and Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEstatus, setSelectedEstatus] = useState<string>('all');
  const [selectedAlmacen, setSelectedAlmacen] = useState<string>('all');

  // Modal dialog states
  const [equipoModalVisualizar, setEquipoModalVisualizar] = useState<EquipoMantenimiento | null>(null);
  const [equipoModalActualizar, setEquipoModalActualizar] = useState<EquipoMantenimiento | null>(null);
  const [equipoModalReincorporar, setEquipoModalReincorporar] = useState<EquipoMantenimiento | null>(null);
  const [equipoModalBaja, setEquipoModalBaja] = useState<EquipoMantenimiento | null>(null);

  // Form states for updating status
  const [nuevoEstatus, setNuevoEstatus] = useState<EstatusMantenimiento>('En reparación');
  const [notaProgreso, setNotaProgreso] = useState<string>('');
  const [diagnosticoNuevo, setDiagnosticoNuevo] = useState<string>('');
  const [tecnicoAsignado, setTecnicoAsignado] = useState<string>('');
  const [justificacionBaja, setJustificacionBaja] = useState<string>('');
  const [observacionesReincorporacion, setObservacionesReincorporacion] = useState<string>('');
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  // Filtered List
  const equiposFiltrados = useMemo(() => {
    return equipos.filter((item) => {
      const matchSearch =
        !searchTerm.trim() ||
        item.numeroSerie.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.idSiil && item.idSiil.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.productoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.productoCodigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.origenRetorno.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.folioEnvioOriginal && item.folioEnvioOriginal.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.tecnicoAsignado && item.tecnicoAsignado.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchEstatus = selectedEstatus === 'all' || item.estatusMantenimiento === selectedEstatus;
      const matchAlmacen = selectedAlmacen === 'all' || item.almacen === selectedAlmacen;

      return matchSearch && matchEstatus && matchAlmacen;
    });
  }, [equipos, searchTerm, selectedEstatus, selectedAlmacen]);

  const handleAbrirActualizar = (equipo: EquipoMantenimiento) => {
    setEquipoModalActualizar(equipo);
    setNuevoEstatus(equipo.estatusMantenimiento);
    setDiagnosticoNuevo(equipo.diagnosticoActualizado || equipo.diagnosticoInicial || '');
    setTecnicoAsignado(equipo.tecnicoAsignado || usuarioActual);
    setNotaProgreso('');
  };

  const handleGuardarActualizacion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipoModalActualizar) return;

    if (!notaProgreso.trim()) {
      alert('Debe ingresar una nota de avance o descripción de la actividad realizada.');
      return;
    }

    const res = actualizarEstatusMantenimiento(
      equipoModalActualizar.id,
      usuarioActual,
      nuevoEstatus,
      notaProgreso.trim(),
      diagnosticoNuevo.trim(),
      tecnicoAsignado.trim()
    );

    if (res.success) {
      setMensajeExito(`Estatus actualizado a "${nuevoEstatus}" para S/N ${equipoModalActualizar.numeroSerie}`);
      setTimeout(() => setMensajeExito(null), 6000);
      setEquipoModalActualizar(null);
    } else {
      alert(res.error || 'Error al actualizar el estatus de mantenimiento.');
    }
  };

  const handleConfirmarReincorporar = () => {
    if (!equipoModalReincorporar) return;

    const res = reincorporarMantenimientoAInventario(
      equipoModalReincorporar.id,
      usuarioActual,
      observacionesReincorporacion.trim()
    );

    if (res.success) {
      setMensajeExito(`El equipo S/N ${equipoModalReincorporar.numeroSerie} fue reincorporado al inventario disponible.`);
      setTimeout(() => setMensajeExito(null), 6000);
      setEquipoModalReincorporar(null);
      setObservacionesReincorporacion('');
    } else {
      alert(res.error || 'Error al reincorporar equipo.');
    }
  };

  const handleConfirmarDictamenBaja = () => {
    if (!equipoModalBaja) return;

    if (!justificacionBaja.trim() || justificacionBaja.trim().length < 8) {
      alert('Debe ingresar la justificación o dictamen técnico formal de baja (mínimo 8 caracteres).');
      return;
    }

    const res = dictaminarBajaMantenimiento(
      equipoModalBaja.id,
      usuarioActual,
      justificacionBaja.trim()
    );

    if (res.success) {
      setMensajeExito(`Baja dictaminada para equipo S/N ${equipoModalBaja.numeroSerie}. Registrada en Bandeja de Bajas.`);
      setTimeout(() => setMensajeExito(null), 6000);
      setEquipoModalBaja(null);
      setJustificacionBaja('');
    } else {
      alert(res.error || 'Error al dictaminar la baja.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notificación */}
      {mensajeExito && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{mensajeExito}</span>
          </div>
          <button
            onClick={() => setMensajeExito(null)}
            className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 font-bold p-1 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Contenedor Principal con Filtros y Tabla */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Header de Filtros */}
        <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por S/N, ID SIIL, equipo, hospital de retorno o técnico..."
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filtro Estatus */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedEstatus}
                onChange={(e) => setSelectedEstatus(e.target.value)}
                className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
              >
                <option value="all">Todos los Estatus</option>
                <option value="En diagnóstico">En diagnóstico</option>
                <option value="En reparación">En reparación</option>
                <option value="En espera de refacciones">En espera de refacciones</option>
                <option value="Pruebas técnicas">Pruebas técnicas</option>
                <option value="Reparado / Listo para entrega">Reparado / Listo</option>
                <option value="Dictaminado para baja">Dictaminado para baja</option>
              </select>
            </div>

            {/* Filtro Almacén */}
            <select
              value={selectedAlmacen}
              onChange={(e) => setSelectedAlmacen(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
            >
              <option value="all">Todas las Bodegas</option>
              {almacenes.map((alm) => (
                <option key={alm} value={alm}>
                  {alm}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tabla Lista Uno por Uno (Limpia y Compacta) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold uppercase text-slate-600 dark:text-slate-300 tracking-wider">
                <th className="py-3.5 px-4">Identificación / Serie</th>
                <th className="py-3.5 px-4">Producto y Código</th>
                <th className="py-3.5 px-4">Procedencia (Retorno)</th>
                <th className="py-3.5 px-4">Estatus y Técnico</th>
                <th className="py-3.5 px-4 text-right">Acciones Disponibles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {equiposFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Wrench className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                      <p className="font-bold text-sm">No hay equipos en mantenimiento que coincidan con la búsqueda.</p>
                      <p className="text-xs">Los equipos en reparación ingresan desde la opción "Registrar Reingreso".</p>
                    </div>
                  </td>
                </tr>
              ) : (
                equiposFiltrados.map((item) => {
                  const badgeStyle = ESTATUS_BADGE_STYLES[item.estatusMantenimiento] || ESTATUS_BADGE_STYLES['En diagnóstico'];
                  const esDictaminado = item.estatusMantenimiento === 'Dictaminado para baja';

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* 1. Serie / ID SIIL */}
                      <td className="py-3.5 px-4 align-middle">
                        <div className="space-y-1">
                          <div className="font-mono font-bold text-xs text-[#0B2340] dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md inline-block border border-slate-200 dark:border-slate-700">
                            {item.numeroSerie}
                          </div>
                          {item.idSiil && (
                            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              ID: {item.idSiil}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* 2. Producto */}
                      <td className="py-3.5 px-4 align-middle">
                        <div className="space-y-0.5 max-w-xs">
                          <div className="font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                            {item.productoNombre}
                          </div>
                          <div className="font-mono text-[10.5px] text-sky-600 dark:text-sky-400">
                            {item.productoCodigo}
                          </div>
                        </div>
                      </td>

                      {/* 3. Procedencia */}
                      <td className="py-3.5 px-4 align-middle">
                        <div className="space-y-0.5 max-w-xs">
                          <div className="font-semibold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{item.origenRetorno}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Bodega: {item.almacen}
                          </div>
                        </div>
                      </td>

                      {/* 4. Estatus y Técnico */}
                      <td className="py-3.5 px-4 align-middle">
                        <div className="space-y-1.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border inline-flex items-center gap-1.5 ${badgeStyle}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            <span>{item.estatusMantenimiento}</span>
                          </span>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{item.tecnicoAsignado || 'Sin técnico asignado'}</span>
                          </div>
                        </div>
                      </td>

                      {/* 5. Acciones */}
                      <td className="py-3.5 px-4 align-middle text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Botón Visualizar Detalle */}
                          <button
                            type="button"
                            onClick={() => setEquipoModalVisualizar(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-[#0B2340] dark:text-sky-400 border border-sky-200 dark:border-sky-800 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                            title="Visualizar detalle completo del equipo en mantenimiento"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visualizar</span>
                          </button>

                          {/* Botón Actualizar Estatus / Avance */}
                          <button
                            type="button"
                            onClick={() => handleAbrirActualizar(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                          >
                            <Wrench className="w-3.5 h-3.5 text-sky-400" />
                            <span>Actualizar</span>
                          </button>

                          {/* Decisiones finales */}
                          {!esDictaminado && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEquipoModalReincorporar(item)}
                                className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-all cursor-pointer"
                                title="Reincorporar a Inventario Disponible"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setEquipoModalBaja(item)}
                                className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-2xs transition-all cursor-pointer"
                                title="Dictaminar Baja Definitiva"
                              >
                                <ShieldAlert className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 0: VISUALIZAR DETALLE COMPLETO DEL EQUIPO EN MANTENIMIENTO */}
      {equipoModalVisualizar && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 animate-in fade-in zoom-in duration-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0B2340] to-[#0B2340] text-white flex items-center justify-center shadow-sm">
                  <Wrench className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      Taller Biomédico
                    </span>
                    <span className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400">
                      {equipoModalVisualizar.id}
                    </span>
                  </div>
                  <h3 className="font-black text-slate-900 dark:text-white text-lg">
                    {equipoModalVisualizar.productoNombre}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setEquipoModalVisualizar(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-xs">
              {/* Identificación y Serie */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <div>
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">Número de Serie (S/N)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white text-sm block mt-0.5">
                    {equipoModalVisualizar.numeroSerie}
                  </span>
                </div>
                <div>
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">ID Activo SIIL</span>
                  <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 text-sm block mt-0.5">
                    {equipoModalVisualizar.idSiil || 'N/D'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">Código de Producto</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 text-sm block mt-0.5">
                    {equipoModalVisualizar.productoCodigo}
                  </span>
                </div>
              </div>

              {/* Procedencia y Ubicación */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <div className="space-y-1">
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">Unidad de Salud / Procedencia</span>
                  <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{equipoModalVisualizar.origenRetorno}</span>
                  </div>
                  {equipoModalVisualizar.folioEnvioOriginal && (
                    <div className="text-[11px] font-mono text-slate-500">
                      Folio Envío: {equipoModalVisualizar.folioEnvioOriginal}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="block text-[10.5px] font-bold uppercase text-slate-400">Ubicación Actual en Taller</span>
                  <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{equipoModalVisualizar.almacen} — {equipoModalVisualizar.ubicacionFisica}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Técnico asignado: <strong>{equipoModalVisualizar.tecnicoAsignado || 'Sin asignar'}</strong>
                  </div>
                </div>
              </div>

              {/* Motivo, Condición y Diagnósticos */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase text-slate-400">Motivo de Reingreso</span>
                    <span className="font-bold text-amber-700 dark:text-amber-400 block mt-0.5">
                      {equipoModalVisualizar.motivoReingreso}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase text-slate-400">Condición del Equipo</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300 block mt-0.5">
                      {equipoModalVisualizar.condicionEquipo}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-2">
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase text-slate-400">Diagnóstico Inicial de Ingreso</span>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700">
                      {equipoModalVisualizar.diagnosticoInicial}
                    </p>
                  </div>

                  {equipoModalVisualizar.diagnosticoActualizado && (
                    <div>
                      <span className="block text-[10.5px] font-bold uppercase text-slate-400">Diagnóstico Técnico Actualizado</span>
                      <p className="text-slate-700 dark:text-slate-300 mt-0.5 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700">
                        {equipoModalVisualizar.diagnosticoActualizado}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Historial de Bitácora */}
              {equipoModalVisualizar.historialNotas && equipoModalVisualizar.historialNotas.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                    <History className="w-4 h-4 text-sky-500" />
                    Bitácora de Taller ({equipoModalVisualizar.historialNotas.length} registros)
                  </span>
                  <div className="max-h-48 overflow-y-auto space-y-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                    {equipoModalVisualizar.historialNotas.map((n) => (
                      <div key={n.id} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{n.usuario}</span>
                          <span className="font-mono text-slate-400">{n.fecha}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400">{n.nota}</p>
                        {n.estatusNuevo && (
                          <div className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold pt-0.5">
                            Estatus: {n.estatusNuevo}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEquipoModalVisualizar(null)}
                className="px-5 py-2.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold shadow-md cursor-pointer transition-all"
              >
                Cerrar Detalle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ACTUALIZAR ESTATUS Y NOTAS DE MANTENIMIENTO */}
      {equipoModalActualizar && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950 text-[#0B2340] flex items-center justify-center font-bold">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                    Actualizar Estatus de Mantenimiento
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    S/N: {equipoModalActualizar.numeroSerie}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEquipoModalActualizar(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGuardarActualizacion} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nuevo Estatus Técnico
                </label>
                <select
                  value={nuevoEstatus}
                  onChange={(e) => setNuevoEstatus(e.target.value as EstatusMantenimiento)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                >
                  <option value="En diagnóstico">En diagnóstico</option>
                  <option value="En reparación">En reparación</option>
                  <option value="En espera de refacciones">En espera de refacciones</option>
                  <option value="Pruebas técnicas">Pruebas técnicas</option>
                  <option value="Reparado / Listo para entrega">Reparado / Listo para entrega</option>
                  <option value="Dictaminado para baja">Dictaminado para baja</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Técnico o Especialista Asignado
                </label>
                <input
                  type="text"
                  value={tecnicoAsignado}
                  onChange={(e) => setTecnicoAsignado(e.target.value)}
                  placeholder="Ej. Ing. Carlos Mendoza (Servicio Biomédico)"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Diagnóstico Técnico Actualizado
                </label>
                <textarea
                  rows={2}
                  value={diagnosticoNuevo}
                  onChange={(e) => setDiagnosticoNuevo(e.target.value)}
                  placeholder="Detalle el diagnóstico actual o trabajos realizados..."
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nota de Avance / Registro de Actividad *
                </label>
                <textarea
                  rows={3}
                  required
                  value={notaProgreso}
                  onChange={(e) => setNotaProgreso(e.target.value)}
                  placeholder="Describe las pruebas, piezas sustituidas o estado actual..."
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
                />
              </div>

              {/* Bitácora / Historial previo */}
              {equipoModalActualizar.historialNotas && equipoModalActualizar.historialNotas.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                  <span className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1">
                    <History className="w-3.5 h-3.5 text-sky-500" />
                    Historial de Notas Previas ({equipoModalActualizar.historialNotas.length})
                  </span>
                  <div className="max-h-28 overflow-y-auto space-y-1.5 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-[11px]">
                    {equipoModalActualizar.historialNotas.map((n) => (
                      <div key={n.id} className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60">
                        <div className="flex items-center justify-between font-bold text-slate-700 dark:text-slate-300">
                          <span>{n.usuario}</span>
                          <span className="text-[10px] font-normal text-slate-400">{n.fecha}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 mt-0.5">{n.nota}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEquipoModalActualizar(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Guardar Cambios</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REINCORPORAR A INVENTARIO DISPONIBLE */}
      {equipoModalReincorporar && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Reincorporar a Inventario Disponible
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  S/N: {equipoModalReincorporar.numeroSerie}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              El equipo <strong>{equipoModalReincorporar.productoNombre}</strong> será marcado como <strong className="text-emerald-600">Reparado / Disponible</strong> y se sumará al stock utilizable para surtir solicitudes.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Observaciones de liberación técnica (Opcional)
              </label>
              <textarea
                rows={2}
                value={observacionesReincorporacion}
                onChange={(e) => setObservacionesReincorporacion(e.target.value)}
                placeholder="Ej. Pruebas de calibración superadas. Equipo limpio y empaquetado para despacho."
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEquipoModalReincorporar(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarReincorporar}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar Reincorporación</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DICTAMINAR BAJA DEFINITIVA DESDE MANTENIMIENTO */}
      {equipoModalBaja && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950 flex items-center justify-center font-bold">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Dictaminar Baja Definitiva
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  S/N: {equipoModalBaja.numeroSerie}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Esta acción declarará el equipo <strong>{equipoModalBaja.productoNombre}</strong> como irreparable o antieconómico de reparar. Se registrará en la <strong>Bandeja de Bajas del Inventario</strong>.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Dictamen Técnico Formal de Baja *
              </label>
              <textarea
                rows={3}
                required
                value={justificacionBaja}
                onChange={(e) => setJustificacionBaja(e.target.value)}
                placeholder="Detalle la causa técnica insalvable (ej. Daño severo en tarjeta madre sin sustituto de fabricante)..."
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEquipoModalBaja(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarDictamenBaja}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Confirmar Dictamen de Baja</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
