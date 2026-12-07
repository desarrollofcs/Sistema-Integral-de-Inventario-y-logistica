/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { OrdenPreparacion, VerificacionLogistica } from '../../../types/envios';

interface ModalVerificacionLogisticaProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud;
  orden: OrdenPreparacion;
  onConfirmarVerificacion: (ordenId: string, verificacion: VerificacionLogistica) => void;
}

export const ModalVerificacionLogistica: React.FC<ModalVerificacionLogisticaProps> = ({
  isOpen,
  onClose,
  solicitud,
  orden,
  onConfirmarVerificacion,
}) => {
  if (!isOpen) return null;

  const [productosCorrespondientes, setProductosCorrespondientes] = useState(true);
  const [cantidadesCorrectas, setCantidadesCorrectas] = useState(true);
  const [paquetesCompletos, setPaquetesCompletos] = useState(true);
  const [seriesYLotesCoinciden, setSeriesYLotesCoinciden] = useState(true);
  const [contenidoFisicoCoincide, setContenidoFisicoCoincide] = useState(true);
  const [incidenciasResueltasODocumentadas, setIncidenciasResueltasODocumentadas] = useState(true);
  const [datosDestinoCorrectos, setDatosDestinoCorrectos] = useState(true);

  const [responsableVerificacion, setResponsableVerificacion] = useState(
    'Coordinador Logístico SIIL'
  );
  const [observaciones, setObservaciones] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const todoConforme =
    productosCorrespondientes &&
    cantidadesCorrectas &&
    paquetesCompletos &&
    seriesYLotesCoinciden &&
    contenidoFisicoCoincide &&
    incidenciasResueltasODocumentadas &&
    datosDestinoCorrectos;

  const handleConfirmar = () => {
    setErrorMsg(null);
    if (!responsableVerificacion.trim()) {
      setErrorMsg('Debe especificar el responsable de la revisión logística.');
      return;
    }

    if (!todoConforme) {
      setErrorMsg('No se permite autorizar la revisión si existe algún punto de control inconforme.');
      return;
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const verificacion: VerificacionLogistica = {
      id: `VER-LOG-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ordenId: orden.id,
      solicitudId: solicitud.id,
      folioSolicitud: solicitud.folio,
      productosCorrespondientes,
      cantidadesCorrectas,
      paquetesCompletos,
      seriesYLotesCoinciden,
      contenidoFisicoCoincide,
      incidenciasResueltasODocumentadas,
      datosDestinoCorrectos,
      resultado: 'Conforme',
      responsableVerificacion,
      fechaVerificacion: nowStr,
      observaciones,
    };

    onConfirmarVerificacion(orden.id, verificacion);
    onClose();
  };

  const checklist = [
    {
      id: 'prod',
      label: 'Los productos corresponden exactamente a la solicitud autorizada.',
      checked: productosCorrespondientes,
      setChecked: setProductosCorrespondientes,
    },
    {
      id: 'cant',
      label: 'Las cantidades preparadas coinciden con lo dictaminado.',
      checked: cantidadesCorrectas,
      setChecked: setCantidadesCorrectas,
    },
    {
      id: 'pkg',
      label: 'Los paquetes están debidamente cerrados y etiquetados.',
      checked: paquetesCompletos,
      setChecked: setPaquetesCompletos,
    },
    {
      id: 'ser',
      label: 'Los números de serie y lotes físicos coinciden con la documentación.',
      checked: seriesYLotesCoinciden,
      setChecked: setSeriesYLotesCoinciden,
    },
    {
      id: 'fis',
      label: 'El contenido físico corresponde íntegramente a la guía y lista de empaque.',
      checked: contenidoFisicoCoincide,
      setChecked: setContenidoFisicoCoincide,
    },
    {
      id: 'inc',
      label: 'Cualquier diferencia o incidencia observada se encuentra resuelta o documentada.',
      checked: incidenciasResueltasODocumentadas,
      setChecked: setIncidenciasResueltasODocumentadas,
    },
    {
      id: 'dest',
      label: 'La información y domicilio del destinatario son correctos y verificados.',
      checked: datosDestinoCorrectos,
      setChecked: setDatosDestinoCorrectos,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="siil-cat bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#0B2340] dark:bg-[#0B2340] text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
                Verificación Logística de Salida
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Folio: <span className="font-bold text-[#0B2340]">{solicitud.folio}</span> | Orden:{' '}
                <span className="font-bold text-slate-700 dark:text-slate-200">{orden.id}</span>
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
        <div className="p-6 overflow-y-auto space-y-5">
          <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 rounded-2xl flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <span>
              <strong>Revisión de Seguridad Logística (Sección 8):</strong> Marcar los 7 puntos de cotejo obligatorio. El sistema no permitirá el despacho si existe inconformidad.
            </span>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-700 dark:text-rose-300 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Checklist */}
          <div className="space-y-2 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 bg-slate-50/40 dark:bg-slate-800/20">
            {checklist.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-3 p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer text-xs"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.setChecked(e.target.checked)}
                  className="mt-0.5 rounded text-[#0B2340] focus:ring-[#0B2340] w-4 h-4"
                />
                <span className="text-slate-800 dark:text-slate-200 font-medium">
                  {item.label}
                </span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Responsable de la Verificación
              </label>
              <input
                type="text"
                value={responsableVerificacion}
                onChange={(e) => setResponsableVerificacion(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200 font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Dictamen Técnico
              </label>
              <div className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200">
                {todoConforme ? '✓ CONFORME — APTO PARA DESPACHO' : 'INCONFORME (PUNTOS PENDIENTES)'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
              Observaciones del Dictamen de Verificación
            </label>
            <textarea
              rows={2}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Detalle cualquier hallazgo o nota de conformidad..."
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
            onClick={handleConfirmar}
            disabled={!todoConforme}
            className="min-h-11 px-6 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Aprobar Verificación Logística
          </button>
        </div>
      </div>
    </div>
  );
};
