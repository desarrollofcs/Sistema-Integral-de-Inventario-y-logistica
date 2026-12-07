/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Boxes,
  Package,
  ShieldCheck,
  Truck,
  Eye,
  AlertTriangle,
  Building,
  MapPin,
  Clock,
  Edit3,
} from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { OrdenPreparacion, DespachoEnvio, IncidenciaEnvio } from '../../../types/envios';
import { EnviosService } from '../../../services/enviosService';
import { UserProfile } from '../../../types/auth';
import { isSystemAdmin } from '../../../context/AuthContext';

interface EnviosTablaProps {
  solicitudesAutorizadas: Solicitud[];
  ordenes: OrdenPreparacion[];
  envios: DespachoEnvio[];
  incidencias: IncidenciaEnvio[];
  user: UserProfile | null;
  onIniciarPreparacion: (solicitud: Solicitud) => void;
  onSurtirProductos: (solicitud: Solicitud, orden: OrdenPreparacion) => void;
  onEmpaquetar: (solicitud: Solicitud, orden: OrdenPreparacion) => void;
  onVerificacionLogistica: (solicitud: Solicitud, orden: OrdenPreparacion) => void;
  onConfirmarDespacho: (solicitud: Solicitud, orden: OrdenPreparacion) => void;
  onVerDetalle: (solicitud: Solicitud, orden?: OrdenPreparacion, envio?: DespachoEnvio) => void;
  onReportarIncidencia: (solicitud: Solicitud, orden?: OrdenPreparacion, envio?: DespachoEnvio) => void;
  onEditarEnvio?: (envio: DespachoEnvio) => void;
}

export const EnviosTabla: React.FC<EnviosTablaProps> = ({
  solicitudesAutorizadas,
  ordenes,
  envios,
  incidencias,
  user,
  onIniciarPreparacion,
  onSurtirProductos,
  onEmpaquetar,
  onVerificacionLogistica,
  onConfirmarDespacho,
  onVerDetalle,
  onReportarIncidencia,
  onEditarEnvio,
}) => {
  const permisos = EnviosService.puedeOperarEnvios(user);

  if (solicitudesAutorizadas.length === 0) {
    return (
      <div className="bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
          <Truck className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-[#0B2340] dark:text-white">
          No hay solicitudes autorizadas pendientes de preparación
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          Las solicitudes deben contar con la dictaminación de Dirección y autorización de surtido en la Sección 3 (Validación) para figurar en esta bandeja logística.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2">
          <Boxes className="w-5 h-5 mt-0.5 shrink-0 text-[#0B2340]" />
          <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
            Bandeja Principal de Preparación y Envíos Logísticos
          </h2>
        </div>
        <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {solicitudesAutorizadas.length} registros autorizados
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-[#0D2A47] border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-3.5 px-5">Folio Solicitud</th>
              <th className="py-3.5 px-5">Institución y Destino</th>
              <th className="py-3.5 px-5">Productos Autorizados</th>
              <th className="py-3.5 px-5">Estado Preparación</th>
              <th className="py-3.5 px-5">Etapa Logística (4 Etapas)</th>
              <th className="py-3.5 px-5 text-right">Acciones Disponibles</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {solicitudesAutorizadas.map((sol) => {
              const orden = ordenes.find(
                (o) => (o.solicitudId === sol.id || o.solicitudId === sol.folio || o.id === sol.id) && o.estado !== 'Cancelada'
              );
              const envio = envios.find(
                (e) => e.solicitudId === sol.id || e.folioSolicitud === sol.folio || e.solicitudId === sol.folio || e.id === sol.id
              );
              const incidenciasSolicitud = incidencias.filter(
                (i) => i.solicitudId === sol.id || i.folioSolicitud === sol.folio
              );

              // Cantidad autorizada sumada de dictamen
              const itemsDictamen = sol.revisionLogistica?.itemsDictamen || [];
              const totalAutorizado = itemsDictamen.reduce((acc, curr) => acc + (curr.cantidadAutorizada || 0), 0);

              // Badge de estado de orden
              let estadoBadge = (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  <Clock className="w-3 h-3" />
                  Pendiente Iniciar
                </span>
              );

              // Un solo estado manda en toda la fila: si ya existe envío (o la orden/solicitud
              // figura como despachada), la preparación terminó y no se ofrecen sus pasos.
              const despachado = Boolean(envio) || orden?.estado === 'Despachada' || (sol.estado as string) === 'Despachada';
              const entregado = envio?.etapaActual === 'Entregado';
              const puedePreparar = permisos.puedeOperar && !despachado;

              if (despachado) {
                estadoBadge = entregado ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck className="w-3 h-3" />
                    Entregado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    <Truck className="w-3 h-3" />
                    {envio && envio.etapaActual !== 'Listo para despacho' ? 'En movimiento' : 'Despachada'}
                  </span>
                );
              } else if (orden) {
                if (orden.estado === 'En preparación') {
                  estadoBadge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                      <Boxes className="w-3 h-3" />
                      En Surtido
                    </span>
                  );
                } else if (orden.estado === 'Preparada') {
                  estadoBadge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      <Package className="w-3 h-3" />
                      Surtida (Pendiente Empaque)
                    </span>
                  );
                } else if (orden.estado === 'Empaquetada') {
                  estadoBadge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                      <Package className="w-3 h-3" />
                      Empaquetada
                    </span>
                  );
                } else if (orden.estado === 'Revisada') {
                  estadoBadge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      <ShieldCheck className="w-3 h-3" />
                      Listo para Despacho
                    </span>
                  );
                } else if (orden.estado === 'Despachada') {
                  estadoBadge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      <Truck className="w-3 h-3" />
                      Despachada
                    </span>
                  );
                }
              }


              return (
                <tr
                  key={sol.id}
                  className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                >
                  {/* Folio */}
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-[#0B2340] dark:text-[#8FBFE3]">
                    <div>{sol.folio}</div>
                    <div className="text-[10px] font-normal text-slate-400 mt-0.5">
                      {sol.fechaSolicitud}
                    </div>
                  </td>

                  {/* Institución y Entidad */}
                  <td className="py-4 px-5">
                    <div className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{sol.institucion}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span>
                        {sol.entidadFederativa} — {sol.unidadSalud}
                      </span>
                    </div>
                  </td>

                  {/* Cantidades y Partidas */}
                  <td className="py-4 px-5">
                    <div className="font-bold text-slate-700 dark:text-slate-200">
                      {totalAutorizado} unidades autorizadas
                    </div>
                    <div className="text-[10.5px] text-slate-500 truncate max-w-xs">
                      {itemsDictamen.length} partidas en dictamen
                    </div>
                  </td>

                  {/* Estado de Preparación */}
                  <td className="py-4 px-5 space-y-1">
                    {estadoBadge}
                    {incidenciasSolicitud.length > 0 && (
                      <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1 mt-1">
                        <AlertTriangle className="w-3 h-3" />
                        {incidenciasSolicitud.length} incidencia(s) activa(s)
                      </div>
                    )}
                  </td>

                  {/* 4 Etapas Visuales */}
                  <td className="py-4 px-5">
                    <ol className="grid min-w-[260px] grid-cols-4 gap-2">
                      {([
                        ['1. Listo', Boolean(orden?.estado === 'Revisada' || orden?.estado === 'Despachada' || envio), 'bg-[#0B2340]'],
                        ['2. Revisado', Boolean(orden?.estado === 'Revisada' || orden?.estado === 'Despachada' || envio), 'bg-[#0B2340]'],
                        ['3. En movimiento', Boolean(orden?.estado === 'Despachada' || (envio && envio.etapaActual !== 'Listo para despacho')), 'bg-[#0B2340]'],
                        ['4. Entregado (Recepción)', envio?.etapaActual === 'Entregado', 'bg-[#0B2340]'],
                      ] as const).map(([label, hecho, color]) => (
                        <li key={label} className="flex flex-col gap-1.5">
                          <span className={`h-1.5 rounded-full ${hecho ? color : 'bg-slate-200 dark:bg-white/10'}`} />
                          <span className={`text-[11px] font-bold leading-tight ${hecho ? 'text-[#0E2A47] dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>{label}</span>
                        </li>
                      ))}
                    </ol>
                  </td>

                  {/* Acciones */}
                  <td className="py-4 px-5 text-right">
                    <div className="flex flex-col items-stretch gap-1.5 min-w-[170px] [&>button]:justify-center [&>button]:whitespace-nowrap">
                      {/* Paso 1: Iniciar Orden */}
                      {!orden && puedePreparar && (
                        <button
                          onClick={() => onIniciarPreparacion(sol)}
                          className="h-10 px-4 rounded-full bg-[#0B2340] hover:bg-[#14365C] dark:bg-[#0B2340] text-white text-[13px] font-bold transition-colors cursor-pointer shadow-2xs inline-flex items-center gap-1"
                        >
                          <Boxes className="w-3 h-3" />
                          Iniciar Preparación
                        </button>
                      )}

                      {/* Paso 2: Surtir / Preparar */}
                      {orden && (orden.estado === 'Pendiente' || orden.estado === 'En preparación') && puedePreparar && (
                        <button
                          onClick={() => onSurtirProductos(sol, orden)}
                          className="h-10 px-4 rounded-full bg-[#0B2340] hover:bg-[#14365C] text-white text-[13px] font-bold transition-colors cursor-pointer shadow-2xs inline-flex items-center gap-1"
                        >
                          <Boxes className="w-3 h-3" />
                          Surtir Partidas
                        </button>
                      )}

                      {/* Paso 3: Empaquetar */}
                      {orden && (orden.estado === 'En preparación' || orden.estado === 'Preparada') && puedePreparar && (
                        <button
                          onClick={() => onEmpaquetar(sol, orden)}
                          className="h-10 px-4 rounded-full bg-[#0B2340] hover:bg-[#14365C] text-white text-[13px] font-bold transition-colors cursor-pointer shadow-2xs inline-flex items-center gap-1"
                        >
                          <Package className="w-3 h-3" />
                          Empaquetar
                        </button>
                      )}

                      {/* Paso 4: Verificación Logística */}
                      {orden && orden.estado === 'Empaquetada' && puedePreparar && (
                        <button
                          onClick={() => onVerificacionLogistica(sol, orden)}
                          className="h-10 px-4 rounded-full bg-[#00695F] hover:bg-[#00564E] text-white text-[13px] font-bold transition-colors cursor-pointer shadow-2xs inline-flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3 h-3" />
                          Verificación Logística
                        </button>
                      )}

                      {/* Paso 5: Confirmar Despacho */}
                      {orden && orden.estado === 'Revisada' && puedePreparar && (
                        <button
                          onClick={() => onConfirmarDespacho(sol, orden)}
                          className="h-10 px-4 rounded-full bg-[#0B2340] hover:bg-[#0E2A47] text-white text-[13px] font-bold transition-colors cursor-pointer shadow-2xs inline-flex items-center gap-1"
                        >
                          <Truck className="w-3 h-3" />
                          Confirmar Despacho
                        </button>
                      )}

                      {/* Detalle y Rastreo */}
                      <button
                        onClick={() => onVerDetalle(sol, orden, envio)}
                        className="h-10 px-3.5 rounded-full border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 text-[#0E2A47] dark:text-slate-200 text-[13px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        Detalle
                      </button>

                      {/* Editar Envío (Administrador y Operador Logístico) */}
                      {(envio || (sol.estado as string) === 'Despachada' || orden?.estado === 'Despachada') && !entregado && (isSystemAdmin(user) || permisos.puedeOperar) && (
                        <button
                          onClick={() => {
                            if (!onEditarEnvio) return;
                            if (envio) {
                              onEditarEnvio(envio);
                            } else {
                              onEditarEnvio({
                                id: `ENV-${sol.folio || sol.id}`,
                                solicitudId: sol.id,
                                folioSolicitud: sol.folio,
                                ordenId: orden?.id || '',
                                institucion: sol.institucion,
                                entidadFederativa: sol.entidadFederativa,
                                unidadSalud: sol.unidadSalud,
                                destino: `${sol.unidadSalud || sol.institucion} (${sol.entidadFederativa})`,
                                fechaDespacho: sol.fechaSolicitud || new Date().toISOString().substring(0, 10),
                                transportista: 'Transportes Logísticos FCS',
                                numeroGuia: 'GUIA-FCS-PENDIENTE',
                                tipoEntrega: 'Directa a Unidad de Salud',
                                responsableDespacho: user?.name || 'Administrador del Sistema SIIL',
                                estado: 'Despachado',
                                etapaActual: 'En movimiento',
                                paquetes: [],
                                observaciones: 'Despacho registrado en sistema.',
                              });
                            }
                          }}
                          title="Modificar datos de envío y logística"
                          className="h-10 px-3.5 rounded-full border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 text-[#0E2A47] dark:text-slate-200 text-[13px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          <span>Editar</span>
                        </button>
                      )}

                      {/* Incidencia */}
                      {!(entregado && incidenciasSolicitud.length === 0) && (
                      <button
                        onClick={() => onReportarIncidencia(sol, orden, envio)}
                        title="Reportar Incidencia"
                        aria-label="Reportar incidencia"
                        className="h-10 px-3.5 inline-flex items-center gap-1 rounded-full border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-[13px] font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        Incidencia
                      </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
