/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, Boxes, History } from 'lucide-react';
import { ModalShell, ResumenAside, BTN } from '../../../components/siil/ui';
import { Solicitud } from '../../../types/solicitudes';
import { claseEstadoSolicitud } from '../../../components/siil/estados';

interface ModalDetalleValidacionProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud | null;
  onVerHistorial?: (solicitud: Solicitud) => void;
}

export const ModalDetalleValidacion: React.FC<ModalDetalleValidacionProps> = ({
  isOpen,
  onClose,
  solicitud,
  onVerHistorial,
}) => {
  const [activeTab, setActiveTab] = useState<'dictamen' | 'productos' | 'destinos' | 'solicitud'>('dictamen');

  if (!isOpen || !solicitud) return null;

  const rev = solicitud.revisionLogistica;

  const getEstadoBadge = claseEstadoSolicitud;

  return (
    <ModalShell
      onClose={onClose}
      icon={ShieldCheck}
      titulo={
        <span className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono">{solicitud.folio}</span>
          <span className={`px-3 py-0.5 rounded-full text-xs font-bold border font-sans ${getEstadoBadge(solicitud.estado)}`}>{solicitud.estado}</span>
        </span>
      }
      subtitulo={`Consulta de Dictamen de Validación · ${solicitud.institucion} · ${solicitud.entidadFederativa}`}
      acciones={
        onVerHistorial && (
          <button onClick={() => onVerHistorial(solicitud)} className={BTN.secundarioSm}>
            <History className="w-4 h-4" />
            <span>Historial</span>
          </button>
        )
      }
      nav={{
        titulo: 'Consulta',
        activo: activeTab,
        onChange: (id) => setActiveTab(id as typeof activeTab),
        items: [
          { id: 'dictamen', label: 'Resultado de Dictamen Técnico' },
          { id: 'productos', label: `Detalle por Producto (${solicitud.items.length})` },
          { id: 'destinos', label: `Distribución Autorizada (${solicitud.distribuciones.length})` },
          { id: 'solicitud', label: 'Datos de Solicitud Original' },
        ],
      }}
      aside={
        <ResumenAside
          etiqueta="Resumen de la solicitud"
          titulo={solicitud.solicitanteNombre}
          nota={`${solicitud.tipoSolicitud} · ${solicitud.prioridad}`}
          datos={[
            ['Cargo', solicitud.solicitanteCargo],
            ['Productos', `${solicitud.items.length} producto(s) · ${solicitud.items.reduce((a, it) => a + it.cantidadSolicitada, 0)} unidad(es)`],
            ['Distribuciones', String(solicitud.distribuciones.length)],
            ['Fecha', solicitud.fechaSolicitud],
          ]}
        />
      }
      footer={
        <button onClick={onClose} className={BTN.primario}>
          Cerrar Consulta
        </button>
      }
    >
          {/* TAB 1: RESULTADO DE DICTAMEN TÉCNICO Y CONTROL 1 / 2 */}
          {activeTab === 'dictamen' && (
            <div className="space-y-4">
              {rev ? (
                <div className="space-y-4">
                  {/* Control 1: Dirección Validation Evidence */}
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-[#0B2340]" />
                        Control 1: Vistos Buenos de los 3 Directores (Fundación Carlos Slim)
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        rev.resultadoDireccionGeneral === 'Validada' || rev.tieneAprobacionDireccion
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : rev.resultadoDireccionGeneral === 'No validada'
                          ? 'bg-rose-100 text-rose-800 border-rose-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}>
                        {rev.resultadoDireccionGeneral || (rev.tieneAprobacionDireccion ? '✓ 3 Directores Validados' : 'Pendiente de Vistos Buenos')}
                      </span>
                    </h4>

                    {rev.validacionesDireccion && rev.validacionesDireccion.length > 0 ? (
                      <div className="space-y-2 pt-1">
                        {rev.validacionesDireccion.map((ev) => (
                          <div key={ev.id} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {ev.autoridad === 'RTC'
                                  ? 'RTC — Director General'
                                  : ev.autoridad === 'RMR'
                                  ? 'RMR — Director Ejecutivo'
                                  : 'HGR — Director de Soluciones Operativas'} — {ev.resultado}
                              </span>
                              <span className="font-mono text-[10px] text-slate-400">{ev.fechaHora}</span>
                            </div>
                            <div className="text-slate-700 dark:text-slate-300">
                              <strong>Decisión de:</strong> {ev.usuarioDecision} · <strong>Evidencia ({ev.tipoEvidencia}):</strong> <span className="font-mono font-bold text-[#0B2340]">{ev.referenciaDocumento}</span>
                            </div>

                            {ev.imagenEvidenciaUrl && (
                              <div className="pt-1 flex items-center gap-2">
                                <img
                                  src={ev.imagenEvidenciaUrl}
                                  alt="Fotografía de evidencia"
                                  className="w-16 h-16 object-cover rounded-xl border border-slate-300"
                                />
                                <span className="text-[11px] text-sky-700 dark:text-sky-300 font-bold">
                                  📷 Evidencia fotográfica adjuntada
                                </span>
                              </div>
                            )}

                            {ev.observaciones && <p className="italic text-slate-600 dark:text-slate-400">"{ev.observaciones}"</p>}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 italic">Sin evidencias adjuntas de Dirección.</p>
                    )}
                  </div>

                  {/* Control 2: General Inventory Availability Result */}
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                    <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Boxes className="w-5 h-5 text-emerald-600" />
                        Control 2: Evaluación de Disponibilidad en Inventario
                      </span>
                      {rev.resultadoGeneralDisponibilidad && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#E8F2FA] text-[#0B2340] border border-[#E8F2FA]">
                          Resultado General: {rev.resultadoGeneralDisponibilidad}
                        </span>
                      )}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700 dark:text-slate-300 pt-1">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Dictaminado por</span>
                        <span className="font-bold text-slate-900 dark:text-white">{rev.revisadoPor} ({rev.rolRevisor})</span>
                      </div>
                      <div>
                        <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Fecha y Hora de Revisión</span>
                        <span className="font-semibold">{rev.fechaRevision}</span>
                      </div>
                      <div>
                        <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Estado de Dictamen</span>
                        <span className="font-bold text-emerald-600">{rev.estadoRevision}</span>
                      </div>
                      <div>
                        <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Bodega de Origen Propuesta</span>
                        <span className="font-bold text-[#0B2340]">
                          {rev.bodegaOrigenPropuestaGeneral}
                          {rev.proveedorSeleccionadoGeneral ? ` (${rev.proveedorSeleccionadoGeneral})` : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {rev.motivoDevolucionORechazo && (
                    <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 space-y-1">
                      <span className="font-bold text-rose-900 dark:text-rose-200 block">
                        Motivo de Devolución para Ajuste / Rechazo
                      </span>
                      <p className="text-rose-800 dark:text-rose-300 italic">
                        "{rev.motivoDevolucionORechazo}"
                      </p>
                    </div>
                  )}

                  {rev.observacionesRevision && (
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">
                        Observaciones Generales de Dictamen
                      </span>
                      <p className="text-slate-600 dark:text-slate-300">
                        {rev.observacionesRevision}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 text-center rounded-2xl border border-dashed border-[#9FC3E0] bg-[#F4F9FD] text-[#0B2340] dark:border-slate-600 dark:bg-white/5 dark:text-slate-300 text-sm">
                  La solicitud se encuentra pendiente de dictamen técnico en la Sección 3: Validación de Solicitudes.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DETALLE POR PRODUCTO */}
          {activeTab === 'productos' && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-slate-50 dark:bg-[#0D2A47] text-slate-500 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-3 py-2.5">ID CVP / Código</th>
                      <th className="px-3 py-2.5">Nombre estandarizado</th>
                      <th className="px-3 py-2.5 text-right">Cant. Solicitada</th>
                      <th className="px-3 py-2.5 text-right">Cant. Autorizada</th>
                      <th className="px-3 py-2.5 text-right">Cant. No Autorizada</th>
                      <th className="px-3 py-2.5">Bodega Propuesta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium">
                    {solicitud.items.map((item) => {
                      const itemDict = rev?.itemsDictamen?.find((i) => i.itemId === item.id);
                      const cantAuth = itemDict ? itemDict.cantidadAutorizada : item.cantidadSolicitada;
                      const cantNoAuth = itemDict ? itemDict.cantidadNoAutorizada : 0;
                      const bodega = itemDict?.bodegaOrigenPropuesta || 'Bodega 1';

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="px-3 py-2.5 font-mono text-[11px]">
                            <div className="font-bold text-sky-700 dark:text-sky-300">{item.idCvp}</div>
                            <div className="text-slate-400 text-[10px]">{item.productoCodigo}</div>
                          </td>
                          <td className="px-3 py-2.5 text-slate-900 dark:text-white font-bold">
                            {item.productoNombre}
                            {itemDict?.justificacionDiferencia && (
                              <span className="block text-[10px] text-amber-600 italic">
                                Nota: {itemDict.justificacionDiferencia}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                            {item.cantidadSolicitada}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-600">
                            {cantAuth}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-rose-600">
                            {cantNoAuth}
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-slate-700 dark:text-slate-300">
                            {bodega}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: DISTRIBUCIÓN AUTORIZADA */}
          {activeTab === 'destinos' && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-slate-50 dark:bg-[#0D2A47] text-slate-500 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-3 py-2.5">Producto</th>
                      <th className="px-3 py-2.5">Unidad de Salud Destino</th>
                      <th className="px-3 py-2.5">CLUES</th>
                      <th className="px-3 py-2.5 text-right">Cant. Solicitada</th>
                      <th className="px-3 py-2.5 text-right">Cant. Autorizada</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium">
                    {solicitud.distribuciones.map((dist) => {
                      const distDict = rev?.distribucionesDictamen?.find((d) => d.distribucionId === dist.id);
                      const cantAuthDist = distDict ? distDict.cantidadAutorizada : dist.cantidadAsignada;

                      return (
                        <tr key={dist.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">
                            {dist.productoNombre}
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                            {dist.unidadSaludDestino}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-slate-600 dark:text-slate-400">
                            {dist.cluesIdentificador || 'N/D'}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-700 dark:text-slate-300">
                            {dist.cantidadAsignada}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-600">
                            {cantAuthDist}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DATOS DE LA SOLICITUD ORIGINAL */}
          {activeTab === 'solicitud' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Folio</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{solicitud.folio}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Fecha Solicitud</span>
                  <span className="font-semibold">{solicitud.fechaSolicitud}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Prioridad</span>
                  <span className="font-semibold">{solicitud.prioridad}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Institución</span>
                  <span className="font-semibold">{solicitud.institucion}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Entidad Federativa</span>
                  <span className="font-semibold">{solicitud.entidadFederativa}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block">Solicitante</span>
                  <span className="font-semibold">{solicitud.solicitanteNombre}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-700 dark:text-slate-300 block">Punto de Entrega Logística</span>
                <p className="text-slate-600 dark:text-slate-300">
                  {solicitud.puntoEntrega} · Domicilio: {solicitud.domicilioEntrega}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-700 dark:text-slate-300 block">Justificación</span>
                <p className="italic text-slate-600 dark:text-slate-300">"{solicitud.motivoJustificacion}"</p>
              </div>
            </div>
          )}
    </ModalShell>
  );
};