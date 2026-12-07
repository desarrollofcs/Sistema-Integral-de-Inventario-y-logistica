/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Boxes, ArrowRight, Info } from 'lucide-react';
import { ModalShell } from '../../../components/siil/ui';
import { Solicitud } from '../../../types/solicitudes';
import { ExistenciaInventario } from '../../../types/inventario';
import { OrdenPreparacion } from '../../../types/envios';
import { EnviosService } from '../../../services/enviosService';

interface ModalCrearOrdenPreparacionProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud;
  existencias: ExistenciaInventario[];
  ordenesExistentes: OrdenPreparacion[];
  onConfirmarCreacion: (solicitud: Solicitud) => void;
}

export const ModalCrearOrdenPreparacion: React.FC<ModalCrearOrdenPreparacionProps> = ({
  isOpen,
  onClose,
  solicitud,
  existencias,
  ordenesExistentes,
  onConfirmarCreacion,
}) => {
  if (!isOpen) return null;

  const validacionElegibilidad = EnviosService.validarElegibilidadSolicitud(solicitud);
  const comprobacionInventario = EnviosService.comprobarDisponibilidadYReservas(
    solicitud,
    existencias,
    ordenesExistentes
  );

  const [loading, setLoading] = useState(false);

  const handleCrear = () => {
    if (!validacionElegibilidad.elegible || !comprobacionInventario.valido) {
      return;
    }
    setLoading(true);
    setTimeout(() => {
      onConfirmarCreacion(solicitud);
      setLoading(false);
      onClose();
    }, 400);
  };

  return (
    <ModalShell
      onClose={onClose}
      icon={Boxes}
      titulo="Iniciar Orden de Preparación"
      subtitulo={
        <>
          Folio Solicitud: <span className="font-mono font-semibold text-[#0B2340] dark:text-[#8FBFE3]">{solicitud.folio}</span>
        </>
      }
      aside={
        <>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Antes de confirmar</div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="bg-[#0B2340] p-3.5 text-white dark:bg-[#0D2A47]">
              <div className="font-mono text-xs opacity-80">Controles previos</div>
              <div className="siil-display mt-1 text-base font-extrabold leading-tight">
                {validacionElegibilidad.elegible && comprobacionInventario.valido ? 'Listo para iniciar' : 'Requiere atención'}
              </div>
            </div>
            <dl className="flex flex-col gap-2.5 bg-white px-3.5 py-3 dark:bg-[#10304F]">
              {([
                ['Elegibilidad', validacionElegibilidad.elegible ? 'Conforme' : 'No elegible'],
                ['Existencias', comprobacionInventario.valido ? 'Suficientes' : 'Insuficientes'],
                ['Partidas evaluadas', String(comprobacionInventario.evaluacionPartidas.length)],
              ] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="text-[13px] font-semibold text-slate-900 dark:text-white">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl bg-[#E8F2FA] px-3.5 py-3 text-xs leading-relaxed text-[#0B2340] dark:bg-white/5 dark:text-slate-300 flex items-start gap-2">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              <strong>Regla Institucional:</strong> Al crear la orden de preparación, la cantidad preparada de cada partida iniciará estrictamente en <strong>CERO (0)</strong> y no se descontará inventario físico de bodega en esta etapa.
            </span>
          </div>
        </>
      }
      footer={
        <>
          <button
            onClick={onClose}
            className="min-h-11 px-5 rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 text-sm font-bold hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleCrear}
            disabled={!validacionElegibilidad.elegible || !comprobacionInventario.valido || loading}
            className="min-h-11 px-6 text-sm font-bold text-white bg-[#0B2340] hover:bg-[#14365C] dark:bg-[#0B2340] disabled:bg-slate-300 disabled:text-slate-600 dark:disabled:bg-white/10 dark:disabled:text-slate-400 disabled:cursor-not-allowed rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            {loading ? 'Generando Orden...' : 'Confirmar e Iniciar Orden de Preparación'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </>
      }
    >
          {/* Validation Checks */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Controles de Validación Previa (Sección 4 & 5)
            </h3>

            {/* Visto bueno Dirección */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#00695F] dark:text-[#8FBFE3] mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-sm font-bold text-[#0E2A47] dark:text-white block">
                  1. Aprobación Operativa de Dirección & Dictamen Favorable
                </span>
                <span className="text-[13px] text-slate-600 dark:text-slate-300">
                  La solicitud cuenta con los vistos buenos institucionales requeridos para proceder a la fase logística.
                </span>
              </div>
            </div>

            {/* Elegibilidad */}
            {!validacionElegibilidad.elegible && (
              <div className="p-4 rounded-2xl bg-[#FEF4F3] dark:bg-rose-950/30 border border-[#F4C7C3] dark:border-rose-800/50 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-sm font-bold text-[#8F1D14] dark:text-rose-200 block">
                    No se puede iniciar preparación
                  </span>
                  <span className="text-[13px] text-[#8F1D14] dark:text-rose-300">
                    {validacionElegibilidad.motivo}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Desglose de existencias por las 4 bodegas institucionales */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Comprobación de Existencias Reales & Reservas por Bodega
              </h3>
              <span className="text-[11px] text-slate-400">4 Clasificaciones Institucionales</span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-700 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden text-[13px]">
              {comprobacionInventario.evaluacionPartidas.map((partida, idx) => (
                <div key={idx} className="p-4 space-y-2">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-slate-800 dark:text-slate-100 font-mono">
                      {partida.productoCodigo} — {partida.productoNombre}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                        partida.suficiente
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {partida.suficiente ? 'Stock Disponible' : 'Insuficiente'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Bodega Origen:</span>
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {partida.bodega} {partida.proveedor ? `(${partida.proveedor})` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Cant. Autorizada:</span>
                      <span className="font-bold text-[#0B2340] dark:text-white">
                        {partida.cantidadAutorizada}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Stock Real en Bodega:</span>
                      <span className="font-medium">{partida.existenciaReal}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Disponible con Reservas:</span>
                      <span
                        className={`font-bold ${
                          partida.existenciaEfectivaDisponible >= partida.cantidadAutorizada
                            ? 'text-emerald-600'
                            : 'text-rose-600'
                        }`}
                      >
                        {partida.existenciaEfectivaDisponible}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

    </ModalShell>
  );
};