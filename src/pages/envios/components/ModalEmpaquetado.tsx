/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Package, Plus, Trash2, CheckCircle2, AlertTriangle, Box } from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { OrdenPreparacion, PaqueteEnvio, ItemContenidoPaquete } from '../../../types/envios';
import { EnviosService } from '../../../services/enviosService';

interface ModalEmpaquetadoProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud;
  orden: OrdenPreparacion;
  onAgregarPaquete: (ordenId: string, paquete: PaqueteEnvio) => void;
  onEliminarPaquete: (ordenId: string, paqueteId: string) => void;
}

export const ModalEmpaquetado: React.FC<ModalEmpaquetadoProps> = ({
  isOpen,
  onClose,
  solicitud,
  orden,
  onAgregarPaquete,
  onEliminarPaquete,
}) => {
  if (!isOpen) return null;

  // Form para crear un nuevo paquete
  const [itemsNuevoPaquete, setItemsNuevoPaquete] = useState<{
    productoCodigo: string;
    cantidad: number;
  }[]>(() =>
    orden.items
      .filter((it) => it.cantidadPreparada > 0)
      .map((it) => ({ productoCodigo: it.productoCodigo, cantidad: 0 }))
  );

  const [pesoKg, setPesoKg] = useState<number>(5.0);
  const [dimensionesCm, setDimensionesCm] = useState<string>('40x30x30 cm');
  const [responsableEmpaque, setResponsableEmpaque] = useState<string>('Operador de Empaque SIIL');
  const [observaciones, setObservaciones] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cuadre = EnviosService.validarCuadreEmpaquetado(orden);

  const handleCantidadNuevoPaquete = (productoCodigo: string, val: number) => {
    setErrorMsg(null);
    setItemsNuevoPaquete((prev) =>
      prev.map((i) => (i.productoCodigo === productoCodigo ? { ...i, cantidad: Math.max(0, val) } : i))
    );
  };

  const handleCrearPaquete = () => {
    setErrorMsg(null);
    const itemsPaquete: ItemContenidoPaquete[] = [];

    itemsNuevoPaquete.forEach((inp) => {
      if (inp.cantidad <= 0) return;
      const refItem = orden.items.find((it) => it.productoCodigo === inp.productoCodigo);
      if (!refItem) return;

      itemsPaquete.push({
        itemId: refItem.itemId,
        productoId: refItem.productoId,
        productoCodigo: refItem.productoCodigo,
        productoNombre: refItem.productoNombre,
        cantidad: inp.cantidad,
        numerosSerie: refItem.numerosSerie?.slice(0, inp.cantidad),
        lote: refItem.lote,
        fechaCaducidad: refItem.fechaCaducidad,
      });
    });

    if (itemsPaquete.length === 0) {
      setErrorMsg('Debe agregar al menos un producto con cantidad mayor a cero en el paquete.');
      return;
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const pkgId = `PKG-FCS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const nuevoPaquete: PaqueteEnvio = {
      id: pkgId,
      codigoEtiqueta: `ETQ-${pkgId}`,
      ordenId: orden.id,
      solicitudId: solicitud.id,
      folioSolicitud: solicitud.folio,
      items: itemsPaquete,
      pesoKg,
      dimensionesCm,
      responsableEmpaque,
      fechaEmpaque: nowStr,
      observaciones,
    };

    onAgregarPaquete(orden.id, nuevoPaquete);

    // Resetear formulario
    setItemsNuevoPaquete((prev) => prev.map((i) => ({ ...i, cantidad: 0 })));
    setObservaciones('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="siil-cat bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#0B2340] dark:bg-[#0B2340] text-white flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
                Organización y Empaquetado Logístico
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Orden: <span className="font-bold text-purple-600">{orden.id}</span> | Folio:{' '}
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
          {/* Status of reconciliation */}
          {cuadre.cuadrado ? (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div>
                <strong className="block font-bold">Empaquetado Cuadrado Correctamente:</strong>
                La suma de los productos dentro de los paquetes coincide exactamente con las cantidades preparadas. Listo para verificación logística.
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <strong className="block font-bold">Diferencia de Empaquetado Pendiente (Sección 7):</strong>
                {cuadre.diferencias.map((d, idx) => (
                  <div key={idx}>• {d}</div>
                ))}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-700 dark:text-rose-300 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form para agregar paquete */}
          <div className="p-4 rounded-2xl border border-purple-200 dark:border-purple-900/40 bg-purple-50/40 dark:bg-purple-950/10 space-y-4">
            <h3 className="text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Formar Nuevo Paquete / Caja
            </h3>

            <div className="space-y-3">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">
                Seleccionar Cantidades para este Paquete:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {orden.items
                  .filter((it) => it.cantidadPreparada > 0)
                  .map((it) => {
                    const inp = itemsNuevoPaquete.find((i) => i.productoCodigo === it.productoCodigo);
                    return (
                      <div
                        key={it.itemId}
                        className="p-2.5 bg-white dark:bg-[#10304F] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-mono font-bold text-[11px] text-[#0B2340]">
                            {it.productoCodigo}
                          </span>
                          <span className="block font-medium text-slate-800 dark:text-slate-200 truncate max-w-[180px]">
                            {it.productoNombre}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Prep: {it.cantidadPreparada} unids
                          </span>
                        </div>

                        <input
                          type="number"
                          min={0}
                          max={it.cantidadPreparada}
                          value={inp?.cantidad || 0}
                          onChange={(e) =>
                            handleCantidadNuevoPaquete(it.productoCodigo, parseInt(e.target.value) || 0)
                          }
                          className="w-16 px-2 py-1 text-xs font-bold text-center rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                      </div>
                    );
                  })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Peso Estimado (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={pesoKg}
                    onChange={(e) => setPesoKg(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Dimensiones (L x A x H)
                  </label>
                  <input
                    type="text"
                    value={dimensionesCm}
                    onChange={(e) => setDimensionesCm(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Responsable Empaque
                  </label>
                  <input
                    type="text"
                    value={responsableEmpaque}
                    onChange={(e) => setResponsableEmpaque(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <button
                onClick={handleCrearPaquete}
                className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Box className="w-4 h-4" />
                Registrar Paquete / Caja
              </button>
            </div>
          </div>

          {/* Lista de Paquetes creados */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Paquetes Registrados ({orden.paquetes.length})
            </h3>

            {orden.paquetes.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-center text-xs text-slate-400">
                Aún no se han armado paquetes para esta orden.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {orden.paquetes.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10304F] space-y-2 relative"
                  >
                    <div className="flex items-center justify-between font-mono font-bold text-purple-600">
                      <span>{pkg.id}</span>
                      <button
                        onClick={() => onEliminarPaquete(orden.id, pkg.id)}
                        className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                        title="Eliminar paquete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1 text-slate-600 dark:text-slate-300">
                      {(pkg.items || []).map((pi, pIdx) => (
                        <div key={pIdx} className="flex justify-between">
                          <span className="truncate max-w-[200px]">
                            • {pi.productoNombre} ({pi.productoCodigo})
                          </span>
                          <span className="font-bold text-[#0E2A47] dark:text-white">
                            x{pi.cantidad}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="text-[10.5px] text-slate-400 border-t border-slate-100 dark:border-slate-700 pt-1 flex justify-between">
                      <span>Peso: {pkg.pesoKg} kg</span>
                      <span>{(pkg.fechaEmpaque || '').substring(0, 10)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <button
            onClick={onClose}
            className="min-h-11 px-5 rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 text-sm font-bold hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
