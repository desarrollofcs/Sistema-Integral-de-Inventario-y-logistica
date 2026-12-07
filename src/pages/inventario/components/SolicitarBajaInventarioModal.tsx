/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  AlertTriangle,
  Send,
  Info,
} from 'lucide-react';
import { ExistenciaInventario } from '../../../types/inventario';
import { normalizarNombreBodega } from '../../../data/inventarioInitialData';
import { useInventario } from '../../../context/InventarioContext';
import { useAuth } from '../../../context/AuthContext';

interface SolicitarBajaInventarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  existencias: ExistenciaInventario[];
  preselectedExistencia?: ExistenciaInventario | null;
}

const MOTIVOS_BAJA = [
  'Daño físico irreparable',
  'Obsolescencia técnica o funcional',
  'Pérdida / Extravío comprobado con acta',
  'Fin de vida útil programada',
  'Caducidad de insumo médico o biológico',
  'Desincorporación institucional autorizada',
  'Ajuste por merma física en inventario',
];

export const SolicitarBajaInventarioModal: React.FC<SolicitarBajaInventarioModalProps> = ({
  isOpen,
  onClose,
  existencias,
  preselectedExistencia,
}) => {
  const { solicitarBaja } = useInventario();
  const { user } = useAuth();

  const [existenciaSeleccionadaId, setExistenciaSeleccionadaId] = useState<string>('');
  const [cantidad, setCantidad] = useState<number>(1);
  const [motivo, setMotivo] = useState<string>(MOTIVOS_BAJA[0]);
  const [justificacion, setJustificacion] = useState<string>('');
  const [seriesSeleccionadas, setSeriesSeleccionadas] = useState<string[]>([]);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);
  const [pasoBaja, setPasoBaja] = useState<number>(1);

  // Available existencias with stock > 0
  const existenciasDisponibles = existencias.filter((e) => e.existenciaDisponible > 0);

  useEffect(() => {
    if (isOpen) {
      const inicialId = preselectedExistencia?.id || existenciasDisponibles[0]?.id || '';
      setExistenciaSeleccionadaId(inicialId);
      setCantidad(1);
      setMotivo(MOTIVOS_BAJA[0]);
      setJustificacion('');
      setSeriesSeleccionadas([]);
      setErrorValidacion(null);
    }
  }, [isOpen, preselectedExistencia, existencias]);

  const existenciaActual = existencias.find((e) => e.id === existenciaSeleccionadaId);

  // Available units that are not already pending baja or baja autorizada
  const unidadesDisponibles =
    existenciaActual?.unidadesActivo.filter((u) => u.estado === 'Disponible') || [];

  const handleToggleSerie = (idSiil: string) => {
    setSeriesSeleccionadas((prev) => {
      if (prev.includes(idSiil)) {
        return prev.filter((id) => id !== idSiil);
      } else {
        return [...prev, idSiil];
      }
    });
  };

  // Sync quantity if user selects series
  useEffect(() => {
    if (existenciaActual?.tipoProducto === 'Activo' && unidadesDisponibles.length > 0) {
      if (seriesSeleccionadas.length > 0) {
        setCantidad(seriesSeleccionadas.length);
      }
    }
  }, [seriesSeleccionadas, existenciaActual]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorValidacion(null);

    if (!existenciaActual) {
      setErrorValidacion('Debe seleccionar una existencia física válida.');
      return;
    }

    if (!cantidad || cantidad <= 0) {
      setErrorValidacion('La cantidad a dar de baja debe ser mayor a cero.');
      return;
    }

    if (cantidad > existenciaActual.existenciaDisponible) {
      setErrorValidacion(
        `La cantidad (${cantidad}) supera las unidades disponibles (${existenciaActual.existenciaDisponible}).`
      );
      return;
    }

    if (existenciaActual.tipoProducto === 'Activo' && unidadesDisponibles.length > 0) {
      if (seriesSeleccionadas.length !== cantidad) {
        setErrorValidacion(
          `Debe marcar exactamente ${cantidad} unidad(es) física(s) con ID SIIL de la lista.`
        );
        return;
      }
    }

    if (!justificacion.trim() || justificacion.trim().length < 8) {
      setErrorValidacion('La justificación técnica de la baja es obligatoria (mínimo 8 caracteres).');
      return;
    }

    const res = solicitarBaja({
      existenciaId: existenciaActual.id,
      cantidad,
      motivo,
      justificacion: justificacion.trim(),
      solicitante: user?.name || 'Coordinación de Inventario',
      idSiilAfectados: seriesSeleccionadas.length > 0 ? seriesSeleccionadas : undefined,
    });

    if (res.success) {
      onClose();
    } else {
      setErrorValidacion(res.error || 'Error al procesar la solicitud de baja.');
    }
  };

  const esActivoConUnidades =
    !!existenciaActual && existenciaActual.tipoProducto === 'Activo' && unidadesDisponibles.length > 0;
  const CAMPO =
    'w-full min-h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#143A5E] text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]';
  const ETIQUETA = 'block text-[13px] font-bold text-slate-800 dark:text-slate-100 mb-1.5';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-[1200px] h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3.5 shrink-0">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#0B2340] text-white dark:bg-[#0B2340]">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="siil-display text-xl font-extrabold text-slate-900 dark:text-white">Solicitar baja de existencia</h3>
              <span className="rounded-full bg-[#FFF4E0] px-2.5 py-0.5 text-xs font-bold text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]">
                Flujo 2 autorizado
              </span>
            </div>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Pasa a revisión del Administrador SIIL y Logística antes de aplicarse
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 min-h-0 flex-col">
          <div className="flex flex-1 min-h-0 flex-col md:flex-row">
            <nav aria-label="Pasos de la solicitud" className="flex md:w-60 shrink-0 gap-1 overflow-x-auto md:flex-col border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#0D2A47]">
              {([
                ['Existencia y unidades', 'Producto, bodega, IDs SIIL'],
                ['Motivo y justificación', 'Causa, acta o dictamen'],
              ] as const).map(([titulo, sub], i) => {
                const n = i + 1;
                const activo = pasoBaja === n;
                return (
                  <button
                    key={titulo}
                    type="button"
                    aria-current={activo ? 'step' : undefined}
                    onClick={() => setPasoBaja(n)}
                    className={`flex min-w-44 md:min-w-0 items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors cursor-pointer ${activo ? 'bg-white shadow-xs dark:bg-[#143A5E]' : 'hover:bg-white/70 dark:hover:bg-white/5'}`}
                  >
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${activo ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]' : 'bg-slate-200 text-slate-800 dark:bg-white/10 dark:text-slate-200'}`}>{n}</span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[13px] font-bold ${activo ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-slate-900 dark:text-white'}`}>{titulo}</span>
                      <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{sub}</span>
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="flex-1 min-w-0 overflow-y-auto p-6 space-y-5">
              {errorValidacion && (
                <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-sm text-rose-800 dark:text-rose-200">
                  {errorValidacion}
                </div>
              )}

              {/* PASO 1 */}
              <div className={pasoBaja === 1 ? 'space-y-5' : 'hidden'}>
                <h4 className="siil-display text-lg font-extrabold text-slate-900 dark:text-white">1. Existencia a afectar</h4>
                <div>
                  <label htmlFor="baja-existencia" className={ETIQUETA}>Producto y existencia *</label>
                  {existenciasDisponibles.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500">
                      No hay existencias físicas disponibles en el inventario para dar de baja.
                    </div>
                  ) : (
                    <select
                      id="baja-existencia"
                      value={existenciaSeleccionadaId}
                      onChange={(e) => {
                        setExistenciaSeleccionadaId(e.target.value);
                        setSeriesSeleccionadas([]);
                      }}
                      className={CAMPO}
                    >
                      {existenciasDisponibles.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.productoNombre} ({e.productoCodigo}) — {normalizarNombreBodega(e.almacen)}
                          {e.proveedorNombre ? ` (${e.proveedorNombre})` : ''} · {e.existenciaDisponible} disponibles
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {existenciaActual && (
                  <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {([
                        ['Bodega', normalizarNombreBodega(existenciaActual.almacen), existenciaActual.proveedorNombre ? `Proveedor: ${existenciaActual.proveedorNombre}` : ''],
                        ['Ubicación interna', existenciaActual.ubicacion || '—', ''],
                        ['Stock actual', `${existenciaActual.existenciaDisponible} unidad(es)`, ''],
                        ['Tipo de bien', existenciaActual.tipoProducto, ''],
                      ] as const).map(([k, v, n]) => (
                        <div key={k} className="rounded-2xl bg-slate-50 px-3.5 py-3 dark:bg-white/5">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{k}</div>
                          <div className="mt-1 truncate text-[15px] font-bold text-slate-900 dark:text-white">{v}</div>
                          {n && <div className="truncate text-xs text-slate-500 dark:text-slate-400">{n}</div>}
                        </div>
                      ))}
                    </div>

                    {esActivoConUnidades && (
                      <fieldset className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                        <legend className="px-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Unidades con ID SIIL * · {seriesSeleccionadas.length} de {existenciaActual.existenciaDisponible} seleccionadas
                        </legend>
                        <div className="max-h-52 overflow-y-auto space-y-1.5">
                          {unidadesDisponibles.map((u) => {
                            const isChecked = seriesSeleccionadas.includes(u.id);
                            return (
                              <label
                                key={u.id}
                                className={`flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3.5 py-2 text-sm cursor-pointer transition-colors ${
                                  isChecked
                                    ? 'border-[#0B2340] bg-[#E8F2FA] dark:border-[#8FBFE3] dark:bg-[#0B2340]/15'
                                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-white/5'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleToggleSerie(u.id)}
                                  className="h-4.5 w-4.5 accent-[#0B2340]"
                                />
                                <span className="font-mono font-bold text-[#0B2340] dark:text-[#8FBFE3]">{u.id}</span>
                                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">Serie {u.numeroSerie}</span>
                                <span className="flex-1" />
                                <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">{u.responsableAsignado}</span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}

                    <div>
                      <label htmlFor="baja-cantidad" className={ETIQUETA}>Cantidad a dar de baja *</label>
                      <input
                        id="baja-cantidad"
                        type="number"
                        min="1"
                        max={existenciaActual.existenciaDisponible}
                        value={cantidad}
                        disabled={esActivoConUnidades}
                        onChange={(e) => setCantidad(Math.max(1, parseInt(e.target.value, 10) || 1))}
                        className={`${CAMPO} font-mono font-bold sm:max-w-xs disabled:bg-slate-100 dark:disabled:bg-white/5`}
                      />
                      {esActivoConUnidades && (
                        <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">Definida por las unidades marcadas</span>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* PASO 2 */}
              {existenciaActual && (
                <div className={pasoBaja === 2 ? 'space-y-5' : 'hidden'}>
                  <h4 className="siil-display text-lg font-extrabold text-slate-900 dark:text-white">2. Motivo y justificación</h4>
                  <div>
                    <label htmlFor="baja-motivo" className={ETIQUETA}>Motivo de la baja *</label>
                    <select id="baja-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} className={`${CAMPO} sm:max-w-md`}>
                      {MOTIVOS_BAJA.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="baja-justificacion" className={ETIQUETA}>Justificación técnica y documental *</label>
                    <textarea
                      id="baja-justificacion"
                      rows={6}
                      required={pasoBaja === 2}
                      placeholder="Detalle las causas técnicas de la baja, número de acta administrativa, dictamen de daño o reporte que sustente la solicitud..."
                      value={justificacion}
                      onChange={(e) => setJustificacion(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#143A5E] text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                    <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                      Esta justificación será revisada y dictaminada por el Administrador SIIL y Logística.
                    </span>
                  </div>
                </div>
              )}
            </div>

            <aside className="hidden xl:flex w-72 shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-slate-200 p-5 dark:border-slate-800">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Resumen de la solicitud</div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="bg-[#0B2340] p-3.5 text-white dark:bg-[#0D2A47]">
                  <div className="font-mono text-xs opacity-80">
                    {existenciaActual ? `${existenciaActual.productoCodigo} · ${existenciaActual.tipoProducto}` : 'Sin existencia'}
                  </div>
                  <div className="siil-display mt-1 text-base font-extrabold leading-tight">
                    {existenciaActual?.productoNombre || 'Selecciona una existencia'}
                  </div>
                </div>
                <dl className="flex flex-col gap-2.5 bg-white px-3.5 py-3 dark:bg-[#10304F]">
                  {([
                    ['Bodega', existenciaActual ? normalizarNombreBodega(existenciaActual.almacen) : '—'],
                    ['Unidades', esActivoConUnidades ? (seriesSeleccionadas.length ? `${seriesSeleccionadas.length} · ${seriesSeleccionadas.join(', ')}` : 'Ninguna marcada') : `${cantidad}`],
                    ['Motivo', motivo],
                    ['Justificación', justificacion.trim() ? 'Capturada' : 'Pendiente'],
                  ] as const).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                      <dd className="break-words text-[13px] font-semibold text-slate-900 dark:text-white">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="flex gap-2 rounded-2xl bg-[#FFF4E0] px-3.5 py-3 text-xs leading-relaxed text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>Regla estricta:</strong> ningún registro se borra. La baja ajusta la existencia y conserva el historial de series e IDs SIIL en la bitácora.
                </span>
              </div>
            </aside>
          </div>

          {/* Footer */}
          <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-5 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <span className="flex-1" />
            <button
              type="button"
              onClick={() => setPasoBaja(1)}
              disabled={pasoBaja === 1}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              ← Paso anterior
            </button>
            {pasoBaja === 1 ? (
              <button
                type="button"
                onClick={() => setPasoBaja(2)}
                disabled={!existenciaActual}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Paso siguiente →
              </button>
            ) : (
              <button
                type="submit"
                disabled={!existenciaActual || existenciasDisponibles.length === 0}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#B42318] px-5 text-sm font-bold text-white hover:bg-[#912018] disabled:opacity-50 cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                Enviar a revisión
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
