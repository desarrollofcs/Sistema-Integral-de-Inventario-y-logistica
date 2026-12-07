/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ProductoCatalogo } from '../../../types/catalogo';
import { useCatalogo } from '../../../context/CatalogoContext';
import {
  X,
  AlertTriangle,
  FileText,
  AlertCircle,
  ShieldAlert,
  Info,
  CheckCircle2,
  PackageX,
} from 'lucide-react';

interface SolicitarBajaModalProps {
  isOpen: boolean;
  onClose: () => void;
  producto: ProductoCatalogo | null;
}

export const SolicitarBajaModal: React.FC<SolicitarBajaModalProps> = ({
  isOpen,
  onClose,
  producto,
}) => {
  const { solicitarBaja, comprobarDependenciasBaja } = useCatalogo();

  const [justificacion, setJustificacion] = useState('');
  const [motivo, setMotivo] = useState('Obsolescencia tecnológica');
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [folioGenerado, setFolioGenerado] = useState<string | null>(null);

  if (!isOpen || !producto) return null;

  const depCheck = comprobarDependenciasBaja(producto.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!justificacion.trim() || justificacion.trim().length < 20) {
      setError('La justificación es obligatoria y debe contener al menos 20 caracteres explicando el motivo de la baja.');
      return;
    }

    const resultado = solicitarBaja({
      productoId: producto.id,
      motivoBaja: motivo,
      justificacion: justificacion.trim(),
      observaciones: observaciones.trim() || undefined,
    });

    if (resultado.success && resultado.folio) {
      setFolioGenerado(resultado.folio);
      setTimeout(() => {
        setFolioGenerado(null);
        setJustificacion('');
        setObservaciones('');
        onClose();
      }, 1800);
    } else {
      setError(resultado.error || 'No se pudo generar la solicitud de baja.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 bg-rose-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <PackageX className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Solicitar Baja del Catálogo</h3>
              <p className="text-xs text-slate-600">Proceso controlado de desactivación lógica de producto</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {folioGenerado ? (
          <div className="p-8 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-2">Solicitud de Baja Registrada</h4>
            <p className="text-sm font-semibold text-sky-700 font-mono mb-2">Folio: {folioGenerado}</p>
            <p className="text-sm text-slate-600 max-w-md">
              La solicitud ha quedado en estado <strong>Pendiente de autorización</strong>. El administrador SIIL revisará las justificaciones e impacto en almacenes.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Producto Resumen */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                  ID_CVP: {producto.id}
                </span>
                <span className="text-xs text-slate-500">
                  ID_Producto: <span className="font-mono font-semibold">{producto.codigoOriginal || 'N/A'}</span>
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900">{producto.nombreEstandarizado}</p>
              <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                <span><strong>Cat:</strong> {producto.categoria}</span>
                <span>•</span>
                <span><strong>Marca:</strong> {producto.marca || 'N/D'}</span>
                <span>•</span>
                <span><strong>Modelo:</strong> {producto.modelo || 'N/D'}</span>
              </div>
            </div>

            {/* Dependency Warning */}
            {!depCheck.puedeDesactivar ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex gap-3 text-amber-900">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold">Advertencia de dependencias de inventario:</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-amber-800">
                    {depCheck.detalles.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                  <p className="text-amber-700 pt-1">
                    La solicitud podrá ser enviada para evaluación, pero requerirá agotar o reubicar el stock antes de la aprobación definitiva por el Administrador SIIL.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 flex gap-2 text-sky-900 text-xs">
                <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span>
                  No se detectan existencias activas en almacenes ni solicitudes pendientes. El producto es apto para baja lógica inmediata al ser autorizado.
                </span>
              </div>
            )}

            {/* Motivo sugerido */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Causa o Motivo Principal
              </label>
              <select
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="Obsolescencia tecnológica">Obsolescencia tecnológica</option>
                <option value="Discontinuado por fabricante">Discontinuado por fabricante</option>
                <option value="Sustitución por nuevo modelo o versión">Sustitución por nuevo modelo o versión</option>
                <option value="Duplicidad o error de catalogación original">Duplicidad o error de catalogación original</option>
                <option value="Término de programa institucional">Término de programa institucional</option>
                <option value="Otro motivo justificado">Otro motivo justificado</option>
              </select>
            </div>

            {/* Justificación obligatoria */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-rose-600" />
                  Justificación Obligatoria <span className="text-rose-600">*</span>
                </label>
                <span className="text-xs text-slate-400">
                  {justificacion.trim().length} / 20 caracteres mín.
                </span>
              </div>
              <textarea
                value={justificacion}
                onChange={(e) => setJustificacion(e.target.value)}
                rows={4}
                placeholder="Explica detalladamente por qué se requiere dar de baja este producto del catálogo maestro oficial, antecedentes y sustituto si aplica..."
                className="w-full text-sm border border-slate-300 rounded-lg p-3 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <p className="text-xs text-slate-500 mt-1">
                La justificación quedará registrada permanentemente en la bitácora de auditoría del SIIL.
              </p>
            </div>

            {/* Observaciones complementarias */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Observaciones Complementarias (Opcional)
              </label>
              <input
                type="text"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Núm. de oficio, minuta de comité o acuerdo..."
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Aviso de borrado lógico */}
            <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                <strong>Regla de integridad SIIL:</strong> El Catálogo Maestro no realiza borrados físicos destructivos. Al aprobarse la baja, el producto cambiará a estado <em>Inactivo</em> y se conservará su historial de movimientos.
              </span>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Footer buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 shadow-sm transition-colors flex items-center gap-2"
              >
                <PackageX className="w-4 h-4" />
                Confirmar y Enviar Solicitud
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
