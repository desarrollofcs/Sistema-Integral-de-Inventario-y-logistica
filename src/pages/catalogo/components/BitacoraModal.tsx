/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useCatalogo } from '../../../context/CatalogoContext';
import {
  X,
  History,
  Shield,
  Search,
  Filter,
  PlusCircle,
  FileSpreadsheet,
  Clock,
  ArrowDownCircle,
} from 'lucide-react';

interface BitacoraModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BitacoraModal: React.FC<BitacoraModalProps> = ({ isOpen, onClose }) => {
  const { bitacora } = useCatalogo();
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<string>('TODOS');

  if (!isOpen) return null;

  const bitacoraFiltrada = bitacora.filter((b) => {
    if (filtroTipo !== 'TODOS' && b.tipoMovimiento !== filtroTipo) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      const matchUsuario = b.usuario.toLowerCase().includes(q);
      const matchProducto = b.productoNombre.toLowerCase().includes(q);
      const matchEntidad = b.productoId.toLowerCase().includes(q);
      const matchFolio = b.folioOperacion.toLowerCase().includes(q);
      const matchJust = b.justificacion ? b.justificacion.toLowerCase().includes(q) : false;
      return matchUsuario || matchProducto || matchEntidad || matchFolio || matchJust;
    }
    return true;
  });

  const getIconEvento = (tipo: string) => {
    switch (tipo) {
      case 'Alta de producto':
        return <PlusCircle className="w-4 h-4 text-emerald-600" />;
      case 'Baja de producto':
        return <ArrowDownCircle className="w-4 h-4 text-rose-600" />;
      case 'Importación masiva':
        return <FileSpreadsheet className="w-4 h-4 text-indigo-600" />;
      default:
        return <Clock className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">Bitácora Oficial de Auditoría</h3>
                <span className="text-xs px-2 py-0.5 rounded-full font-mono bg-slate-200 text-slate-800">
                  {bitacora.length} eventos auditados
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Registro inmutable de trazabilidad, aprobaciones, justificaciones y movimientos en Catálogo Maestro
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 bg-white border-b border-slate-200 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por usuario, folio, ID o texto de justificación..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="TODOS">Todos los movimientos</option>
              <option value="Alta de producto">Altas de producto</option>
              <option value="Baja de producto">Bajas de producto</option>
              <option value="Importación masiva">Importaciones masivas</option>
              <option value="Modificación">Modificaciones</option>
            </select>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {bitacoraFiltrada.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
              <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No se encontraron eventos con los filtros seleccionados.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bitacoraFiltrada.map((b) => (
                <div
                  key={b.id}
                  className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-colors space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                        {getIconEvento(b.tipoMovimiento)}
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                        {b.folioOperacion}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {b.tipoMovimiento}: <span className="font-semibold text-slate-800">{b.productoNombre}</span>
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      {b.fechaHora}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pl-9 text-xs text-slate-600">
                    <span>
                      ID Bien: <strong className="font-mono text-sky-700">{b.productoId}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Resultado: <strong className="text-slate-800">{b.resultadoEjecucion}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Estado autorización: <strong className="text-slate-800">{b.estadoAutorizacion}</strong>
                    </span>
                  </div>

                  {b.justificacion && (
                    <div className="ml-9 p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600">
                      <strong className="text-slate-700">Justificación auditada:</strong> &ldquo;{b.justificacion}&rdquo;
                    </div>
                  )}

                  <div className="flex items-center justify-between pl-9 pt-1 text-[11px] text-slate-400">
                    <span>
                      Registrado por: <strong className="text-slate-600">{b.usuario}</strong> | Administrador: <strong className="text-slate-600">{b.administrador}</strong>
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">ID: {b.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-slate-400" />
            <span>Los registros de bitácora no pueden ser alterados ni eliminados.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-200 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
