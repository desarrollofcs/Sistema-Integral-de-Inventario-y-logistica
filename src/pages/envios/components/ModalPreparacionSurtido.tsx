/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Boxes, Save, AlertTriangle, Info } from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { OrdenPreparacion, ItemOrdenPreparacion } from '../../../types/envios';

interface ModalPreparacionSurtidoProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud;
  orden: OrdenPreparacion;
  onGuardarSurtido: (ordenId: string, itemsActualizados: ItemOrdenPreparacion[], observaciones?: string) => void;
}

export const ModalPreparacionSurtido: React.FC<ModalPreparacionSurtidoProps> = ({
  isOpen,
  onClose,
  solicitud,
  orden,
  onGuardarSurtido,
}) => {
  if (!isOpen) return null;

  const [items, setItems] = useState<ItemOrdenPreparacion[]>(() =>
    JSON.parse(JSON.stringify(orden.items))
  );
  const [observacionesGenerales, setObservacionesGenerales] = useState(orden.observacionesGenerales || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCantidadChange = (index: number, val: number) => {
    setErrorMsg(null);
    const updated = [...items];
    const target = updated[index];
    const nVal = Math.max(0, val);

    if (nVal > target.cantidadAutorizada) {
      setErrorMsg(
        `La cantidad preparada no puede exceder la cantidad autorizada (${target.cantidadAutorizada} unids) para "${target.productoNombre}".`
      );
      return;
    }

    target.cantidadPreparada = nVal;
    target.cantidadPendiente = Math.max(0, target.cantidadAutorizada - nVal);

    // Ajustar arreglo de números de serie si aplica
    if (target.numerosSerie) {
      if (target.numerosSerie.length < nVal) {
        const diff = nVal - target.numerosSerie.length;
        for (let i = 0; i < diff; i++) {
          target.numerosSerie.push(`SER-FCS-${Date.now().toString().slice(-4)}-${Math.floor(1000 + Math.random() * 9000)}`);
        }
      } else {
        target.numerosSerie = target.numerosSerie.slice(0, nVal);
      }
    } else if (target.tipoProducto === 'Equipo' && nVal > 0) {
      target.numerosSerie = Array.from({ length: nVal }, (_, i) => `SER-FCS-${Date.now().toString().slice(-4)}-${1001 + i}`);
    }

    setItems(updated);
  };

  const handleSerieChange = (itemIdx: number, serieIdx: number, val: string) => {
    const updated = [...items];
    if (updated[itemIdx].numerosSerie) {
      updated[itemIdx].numerosSerie![serieIdx] = val;
      setItems(updated);
    }
  };

  const handleFieldChange = (itemIdx: number, field: keyof ItemOrdenPreparacion, val: any) => {
    const updated = [...items];
    (updated[itemIdx] as any)[field] = val;
    setItems(updated);
  };

  const handleGuardar = () => {
    // Validaciones finales
    for (const it of items) {
      if (it.cantidadPreparada > it.cantidadAutorizada) {
        setErrorMsg(`La cantidad preparada de "${it.productoNombre}" no puede superar la autorizada.`);
        return;
      }
    }

    onGuardarSurtido(orden.id, items, observacionesGenerales);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="siil-cat bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#0B2340] dark:bg-[#0B2340] text-white flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
                Preparación y Surtido de Productos
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Orden: <span className="font-bold text-[#0B2340]">{orden.id}</span> | Folio Solicitud:{' '}
                <span className="font-bold text-[#0E2A47] dark:text-white">{solicitud.folio}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Cerrar" className="h-10 w-10 shrink-0 grid place-items-center rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="p-3 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <strong className="block font-bold">Regla de Surtido Logístico (Sección 6):</strong>
              La cantidad preparada registra el conteo físico real surtido. No se permite ingresar cantidades superiores a las autorizadas. Registrar números de serie para equipos y lotes/caducidad para insumos cuando aplique.
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Partidas Table */}
          <div className="space-y-4">
            {items.map((it, idx) => (
              <div
                key={it.itemId}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/20 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700 pb-2.5">
                  <div>
                    <span className="font-mono font-bold text-xs text-[#0B2340]">{it.productoCodigo}</span>
                    <h4 className="text-sm font-extrabold text-[#0E2A47] dark:text-white">
                      {it.productoNombre}
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      Origen: <strong>{it.bodegaOrigen}</strong> {it.proveedorNombre ? `(${it.proveedorNombre})` : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Autorizado</span>
                      <span className="text-sm font-extrabold text-[#0E2A47] dark:text-white">
                        {it.cantidadAutorizada}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Pendiente</span>
                      <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {it.cantidadPendiente}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Cantidad preparada input */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                      Cantidad Preparada (Surtida)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={it.cantidadAutorizada}
                      value={it.cantidadPreparada}
                      onChange={(e) => handleCantidadChange(idx, parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-[#0E2A47] dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  {/* Lote (Insumos) */}
                  {it.tipoProducto !== 'Equipo' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                          Lote
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. LOT-2026-X89"
                          value={it.lote || ''}
                          onChange={(e) => handleFieldChange(idx, 'lote', e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                          Fecha Caducidad
                        </label>
                        <input
                          type="date"
                          value={it.fechaCaducidad || ''}
                          onChange={(e) => handleFieldChange(idx, 'fechaCaducidad', e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
                        />
                      </div>
                    </>
                  )}

                  {/* Responsable & Observaciones */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                      Responsable de Surtido
                    </label>
                    <input
                      type="text"
                      placeholder="Nombre del almacenista / preparador"
                      value={it.responsableSurtido || ''}
                      onChange={(e) => handleFieldChange(idx, 'responsableSurtido', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                      Observaciones / Incidencias de Surtido
                    </label>
                    <input
                      type="text"
                      placeholder="Cualquier nota respecto al producto o estado físico"
                      value={it.observaciones || ''}
                      onChange={(e) => handleFieldChange(idx, 'observaciones', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                {/* Serial numbers input for Actives/Equipments */}
                {it.tipoProducto === 'Equipo' && it.cantidadPreparada > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase block">
                      Números de Serie Asignados ({it.cantidadPreparada} unidades)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {it.numerosSerie?.map((s, sIdx) => (
                        <input
                          key={sIdx}
                          type="text"
                          value={s}
                          onChange={(e) => handleSerieChange(idx, sIdx, e.target.value)}
                          placeholder={`Serie ${sIdx + 1}`}
                          className="px-2.5 py-1 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
              Observaciones Generales del Proceso de Surtido
            </label>
            <textarea
              rows={2}
              value={observacionesGenerales}
              onChange={(e) => setObservacionesGenerales(e.target.value)}
              placeholder="Comentarios adicionales sobre el avance del surtido..."
              className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <button
            onClick={onClose}
            className="min-h-11 px-5 rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 text-sm font-bold hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleGuardar}
            className="min-h-11 px-6 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            Guardar Avance de Surtido
          </button>
        </div>
      </div>
    </div>
  );
};
