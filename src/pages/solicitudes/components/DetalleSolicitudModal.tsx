/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  FileText,
  Truck,
  MapPin,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Copy,
  Edit,
  History,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Paperclip,
  FileCheck,
} from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { useSolicitudes } from '../../../context/SolicitudesContext';
import { useAuth } from '../../../context/AuthContext';
import { useInventario } from '../../../context/InventarioContext';
import { useCatalogo } from '../../../context/CatalogoContext';
import { validarPartidaEnCatalogoMaestro } from '../../../services/solicitudesService';
import { ModalShell, ResumenAside, BTN } from '../../../components/siil/ui';
import { claseEstadoSolicitud, clasePrioridad } from '../../../components/siil/estados';

interface DetalleSolicitudModalProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud | null;
  onEditar?: (solicitud: Solicitud) => void;
  onDuplicar?: (solicitud: Solicitud) => void;
  onVerHistorial?: (solicitud: Solicitud) => void;
}

export const DetalleSolicitudModal: React.FC<DetalleSolicitudModalProps> = ({
  isOpen,
  onClose,
  solicitud,
  onEditar,
  onDuplicar,
  onVerHistorial,
}) => {
  const { user } = useAuth();
  const { existencias } = useInventario();
  const { productos: productosCatalogo } = useCatalogo();
  const { actualizarSolicitud } = useSolicitudes();

  const isAdmin = Boolean(user && (user.role === 'Administrador del Sistema SIIL' || user.role === 'Administrador'));
  const isLector = user?.role === 'Lector';
  const [activeTab, setActiveTab] = useState<'datos' | 'entrega' | 'productos' | 'distribucion' | 'revision'>('datos');

  if (!isOpen || !solicitud) return null;

  const getEstadoBadge = claseEstadoSolicitud;

  const getPrioridadBadge = clasePrioridad;

  const totalProductosSolicitados = solicitud.items.reduce((acc, curr) => acc + curr.cantidadSolicitada, 0);

  return (
    <ModalShell
      onClose={onClose}
      icon={FileText}
      titulo={
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono">{solicitud.folio}</span>
          <span className={`px-3 py-0.5 rounded-full text-xs font-bold border font-sans ${getEstadoBadge(solicitud.estado)}`}>{solicitud.estado}</span>
          <span className={`px-3 py-0.5 rounded-full text-xs font-bold font-sans ${getPrioridadBadge(solicitud.prioridad)}`}>Prioridad: {solicitud.prioridad}</span>
        </span>
      }
      subtitulo={`${solicitud.tipoSolicitud} · Creada el ${solicitud.fechaSolicitud} por ${solicitud.solicitanteNombre}`}
      acciones={
        <>
          {onEditar && user && !isLector && (
            <button onClick={() => onEditar(solicitud)} className={BTN.secundarioSm} title="Editar datos de la solicitud">
              <Edit className="w-4 h-4" />
              <span>Editar</span>
            </button>
          )}
          {onDuplicar && user && !isLector && (
            <button onClick={() => onDuplicar(solicitud)} className={BTN.secundarioSm} title="Crear una copia como borrador">
              <Copy className="w-4 h-4" />
              <span>Duplicar</span>
            </button>
          )}
          {onVerHistorial && (
            <button onClick={() => onVerHistorial(solicitud)} className={BTN.secundarioSm} title="Consultar historial de cambios">
              <History className="w-4 h-4" />
              <span>Historial</span>
            </button>
          )}
        </>
      }
      nav={{
        titulo: 'Expediente',
        activo: activeTab,
        onChange: (id) => setActiveTab(id as typeof activeTab),
        items: [
          { id: 'datos', label: 'Datos de la solicitud' },
          { id: 'entrega', label: 'Entrega logística' },
          { id: 'productos', label: `Productos (${solicitud.items.length})` },
          { id: 'distribucion', label: `Distribución destino (${solicitud.distribuciones.length})` },
          { id: 'revision', label: 'Trazabilidad y revisión' },
        ],
      }}
      aside={
        <ResumenAside
          etiqueta="Resumen de la solicitud"
          titulo={solicitud.estado}
          nota={`Prioridad ${solicitud.prioridad.toLowerCase()} · ${solicitud.tipoSolicitud}`}
          datos={[
            ['Institución', solicitud.institucion],
            ['Entidad', solicitud.entidadFederativa],
            ['Unidad principal', solicitud.unidadSalud],
            ['Productos', `${solicitud.items.length} (${totalProductosSolicitados} pzas.)`],
            ['Destinos', String(solicitud.distribuciones.length)],
          ]}
        />
      }
      footer={
        <button onClick={onClose} className={BTN.primario}>
          Cerrar Detalle
        </button>
      }
    >
          {/* TAB 1: DATOS DE LA SOLICITUD */}
          {activeTab === 'datos' && (
            <div className="space-y-4">
              {isAdmin && (
                <div className="p-4 rounded-2xl bg-[#E8F2FA] dark:bg-white/5 border border-transparent dark:border-slate-700 text-[13px] text-[#0E2A47] dark:text-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold block">Privilegios de Administrador Habilitados</span>
                      <span className="text-[11px] text-sky-700 dark:text-sky-300/80">
                        Puede editar los datos, productos y distribución de esta solicitud. El folio (<code className="font-mono">{solicitud.folio}</code>) se conserva inmutable por seguridad e integridad.
                      </span>
                    </div>
                  </div>
                  {onEditar && (
                    <button
                      onClick={() => onEditar(solicitud)}
                      className="px-3.5 py-2 rounded-xl bg-[#0B2340] hover:bg-[#0B2340]/90 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 shrink-0 self-end sm:self-auto"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Editar solicitud</span>
                    </button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Folio Identificador</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">{solicitud.folio}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Fecha de Solicitud</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{solicitud.fechaSolicitud}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Tipo de Solicitud</span>
                  <span className="font-bold text-[#0B2340] dark:text-sky-300">{solicitud.tipoSolicitud}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Prioridad</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{solicitud.prioridad}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Alianza Institucional</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{solicitud.alianza}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Institución</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{solicitud.institucion}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Entidad Federativa</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{solicitud.entidadFederativa}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Unidad de Salud Principal</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{solicitud.unidadSalud || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Consecutivo Interno</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">{solicitud.consecutivoInterno || 'N/A'}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  Motivo o Justificación de la Solicitud
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">
                  "{solicitud.motivoJustificacion || 'Sin justificación registrada.'}"
                </p>
              </div>

              {/* Datos del Solicitante (Salud Inteligente) */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-xs">
                    <User className="w-4 h-4 text-[#0B2340]" />
                    Datos del Solicitante
                  </h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-[#0B2340] dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                    Autenticado
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Nombre Completo</span>
                    <span className="font-bold text-slate-900 dark:text-white">{solicitud.solicitanteNombre}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Cargo / Puesto</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{solicitud.solicitanteCargo}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Correo Electrónico</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {solicitud.solicitanteEmail || 'N/D'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Ciudad / Municipio</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {solicitud.solicitanteCiudad || 'N/D'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Teléfono de Contacto</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {solicitud.solicitanteTelefono || 'N/D'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Usuario Captura</span>
                    <span className="font-mono text-slate-500 text-[11px]">{solicitud.usuarioCaptura}</span>
                  </div>
                </div>
              </div>

              {/* Evidencia de la Solicitud */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-xs">
                  <Paperclip className="w-4 h-4 text-[#0B2340]" />
                  Evidencia de la Solicitud (Correo, Oficio o Carta Recibida)
                </h4>

                <div className="space-y-2 text-xs">
                  {solicitud.evidenciaDescripcion && (
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                        Descripción o Resumen de la Petición
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                        {solicitud.evidenciaDescripcion}
                      </p>
                    </div>
                  )}

                  {solicitud.evidenciaNombreArchivo || solicitud.evidenciaImagen ? (
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Archivo o Documento Adjunto
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                          <FileCheck className="w-4 h-4 text-emerald-600" />
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                            {solicitud.evidenciaNombreArchivo || 'Evidencia_Adjunta_Peticion.pdf'}
                          </span>
                        </div>
                      </div>

                      {solicitud.evidenciaImagen && solicitud.evidenciaImagen.startsWith('data:image') && (
                        <div className="mt-2.5 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-xs">
                          <img
                            src={solicitud.evidenciaImagen}
                            alt="Evidencia cargada"
                            className="w-full h-auto max-h-48 object-contain rounded-xl"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-slate-400 italic text-[11px]">
                      No se adjuntó archivo digital de evidencia para esta solicitud.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ENTREGA LOGÍSTICA */}
          {activeTab === 'entrega' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200">
                <strong>Punto de Entrega Logística:</strong> Corresponde exclusivamente al lugar donde el equipo de Logística entregará físicamente los bienes. No se debe confundir con el destino final de cada producto.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#0B2340]" />
                    Modalidad y Punto Receptor
                  </h4>
                  <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Modalidad de Entrega</span>
                      <span className="font-bold text-[#0B2340]">{solicitud.tipoEntregaLogistica}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Punto / Sitio Receptor</span>
                      <span className="font-semibold">{solicitud.puntoEntrega || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Responsable Operativo General</span>
                      <span>{solicitud.responsableOperativoGeneral || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Entidad de Recepción</span>
                      <span>{solicitud.entidadRecepcion || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Referencia del Punto</span>
                      <span>{solicitud.referenciaPunto || 'Sin referencia adicional'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-[#0B2340]" />
                    Responsable Destinatario
                  </h4>
                  <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Nombre Completo</span>
                      <span className="font-bold">{solicitud.responsableDestinatario || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Cargo Institucional</span>
                      <span>{solicitud.cargoDestinatario || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Contacto</span>
                      <span>Tel: {solicitud.telefonoDestinatario || 'N/D'} · Email: {solicitud.emailDestinatario || 'N/D'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Domicilio de Entrega</span>
                      <span>{solicitud.domicilioEntrega || 'N/A'}, {solicitud.municipioAlcaldia}, C.P. {solicitud.codigoPostal}, {solicitud.entidadFederativaEntrega}</span>
                    </div>
                    {solicitud.referenciasIndicaciones && (
                      <div>
                        <span className="text-[10px] uppercase text-slate-400 font-bold block">Indicaciones Especiales</span>
                        <span className="italic">{solicitud.referenciasIndicaciones}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PRODUCTOS SOLICITADOS & CONCORDANCIA CON INVENTARIO */}
          {activeTab === 'productos' && (
            <div className="space-y-4">
              {/* Inventory Concordance Summary Banner */}
              {(() => {
                const itemsConStock = solicitud.items.map((item) => {
                  const stockTotal = existencias
                    .filter(
                      (e) =>
                        (e.productoId && e.productoId === item.productoId) ||
                        (e.productoCodigo && e.productoCodigo === item.productoCodigo) ||
                        (e.productoNombre && e.productoNombre.toLowerCase().includes(item.productoNombre.toLowerCase()))
                    )
                    .reduce((acc, curr) => acc + (curr.existenciaDisponible || 0), 0);
                  return { ...item, stockTotal, disponible: stockTotal >= item.cantidadSolicitada };
                });

                const hayInsuficiente = itemsConStock.some((i) => !i.disponible);

                return (
                  <div className={`p-4 rounded-2xl border text-xs space-y-2 ${
                    hayInsuficiente
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-900 dark:text-amber-200'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                  }`}>
                    <div className="flex items-center justify-between font-extrabold text-sm">
                      <span className="flex items-center gap-2">
                        {hayInsuficiente ? (
                          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        )}
                        <span>
                          {hayInsuficiente
                            ? 'Concordancia con Inventario: Faltante de Stock Detectado'
                            : 'Concordancia con Inventario: Existencias Suficientes Confirmadas'}
                        </span>
                      </span>
                    </div>

                    <p className="leading-relaxed">
                      {hayInsuficiente
                        ? 'Se identificaron productos solicitados sin existencia suficiente en Inventario. La solicitud se canaliza a REVISIÓN para determinar si se aprueba la COMPRA del producto o si se RECHAZA la solicitud.'
                        : 'Todos los productos solicitados cuentan con stock disponible en Inventario. La solicitud se envía a VALIDACIÓN para obtener el VoBo de Dirección (RTC / RMR / HGR).'}
                    </p>

                    {hayInsuficiente && solicitud.estado !== 'Rechazada' && (
                      <div className="pt-2 flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
                            actualizarSolicitud(
                              solicitud.id,
                              {
                                estado: 'En revisión',
                                historial: [
                                  ...(solicitud.historial || []),
                                  {
                                    id: `HIST-COMPRA-${Date.now()}`,
                                    fechaHora: nowStr,
                                    usuario: user?.name || 'Gestor Logístico',
                                    accion: 'Solicitud enviada a revisión de compra por falta de stock',
                                    estadoAnterior: solicitud.estado,
                                    estadoNuevo: 'En revisión',
                                    motivoCambio: 'Insuficiencia de existencias en Inventario',
                                    observaciones: 'Se canaliza a comité para decidir la adquisición/compra de los productos faltantes.',
                                  },
                                ],
                              },
                              false
                            );
                            alert('Solicitud canalizada a revisión de compra. Se notificará al comité para evaluar adquisición.');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Canalizar a Decisión de Compra</span>
                        </button>

                        <button
                          onClick={() => {
                            const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
                            actualizarSolicitud(
                              solicitud.id,
                              {
                                estado: 'Rechazada',
                                historial: [
                                  ...(solicitud.historial || []),
                                  {
                                    id: `HIST-RECHAZO-${Date.now()}`,
                                    fechaHora: nowStr,
                                    usuario: user?.name || 'Gestor Logístico',
                                    accion: 'Solicitud rechazada por falta de inventario',
                                    estadoAnterior: solicitud.estado,
                                    estadoNuevo: 'Rechazada',
                                    motivoCambio: 'No procedencia de compra por falta de stock',
                                    observaciones: 'Solicitud rechazada al no haber inventario disponible ni procedencia de compra.',
                                  },
                                ],
                              },
                              false
                            );
                            alert('Solicitud rechazada por falta de stock en inventario.');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Rechazar por Falta de Stock</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  Resumen de Productos, Catálogo Maestro y Existencia Real en Inventario
                </span>
                <span className="font-mono font-bold text-[#0B2340]">
                  Total unidades solicitadas: {totalProductosSolicitados}
                </span>
              </div>

              {(() => {
                const itemsNoCatalogados = solicitud.items.filter((i) => !validarPartidaEnCatalogoMaestro(i, productosCatalogo).activo);
                if (itemsNoCatalogados.length === 0) return null;
                return (
                  <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 text-xs space-y-1 animate-in fade-in">
                    <div className="font-extrabold flex items-center gap-2 text-sm text-rose-800 dark:text-rose-300">
                      <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                      <span>⚠️ ATENCIÓN: Contiene {itemsNoCatalogados.length} partida(s) NO catalogada(s) o inactiva(s) en Catálogo Maestro</span>
                    </div>
                    <p className="leading-relaxed">
                      Las partidas no catalogadas no coinciden con ningún registro activo del Catálogo Maestro oficial de Fundación Carlos Slim. Deberán darse de alta o activarse en el Catálogo Maestro antes de su validación y despacho logístico por Víctor Belmont Morales.
                    </p>
                  </div>
                );
              })()}

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-3.5 py-2.5">ID CVP / Producto</th>
                      <th className="px-3.5 py-2.5">Nombre estandarizado</th>
                      <th className="px-3.5 py-2.5">Estatus Catálogo</th>
                      <th className="px-3.5 py-2.5">Tipo</th>
                      <th className="px-3.5 py-2.5">Stock Inventario</th>
                      <th className="px-3.5 py-2.5 text-right">Cant. Solicitada</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium">
                    {solicitud.items.map((item) => {
                      const valCat = validarPartidaEnCatalogoMaestro(item, productosCatalogo);

                      const stockTotal = existencias
                        .filter(
                          (e) =>
                            (e.productoId && e.productoId === item.productoId) ||
                            (e.productoCodigo && e.productoCodigo === item.productoCodigo) ||
                            (e.productoNombre && e.productoNombre.toLowerCase().includes(item.productoNombre.toLowerCase()))
                        )
                        .reduce((acc, curr) => acc + (curr.existenciaDisponible || 0), 0);

                      const tieneStock = stockTotal >= item.cantidadSolicitada;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="px-3.5 py-2.5 font-mono text-[11px]">
                            <div className="font-bold text-sky-700 dark:text-sky-300">{item.idCvp}</div>
                            <div className="text-slate-400 text-[10px]">{item.productoCodigo}</div>
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-900 dark:text-white font-bold">
                            {item.productoNombre}
                            {item.varianteModelo && (
                              <span className="block text-[10px] text-slate-400 font-normal">
                                Var/Modelo: {item.varianteModelo}
                              </span>
                            )}
                            {item.observaciones && (
                              <span className="block text-[10px] text-amber-600 dark:text-amber-400 italic">
                                Obs: {item.observaciones}
                              </span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold border ${
                              valCat.activo
                                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300'
                                : valCat.catalogado
                                ? 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300'
                                : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300'
                            }`}>
                              {valCat.activo ? (
                                <>✓ Catalogado Activo</>
                              ) : valCat.catalogado ? (
                                <>⚠️ Inactivo en Catálogo</>
                              ) : (
                                <>⚠️ No Catalogado</>
                              )}
                            </span>
                          </td>
                          <td className="px-3.5 py-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.tipo === 'Equipo' ? 'bg-sky-100 text-sky-800' : 'bg-purple-100 text-purple-800'
                            }`}>
                              {item.tipo}
                            </span>
                          </td>
                          <td className="px-3.5 py-2.5">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold border ${
                              tieneStock
                                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300'
                                : stockTotal > 0
                                ? 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300'
                                : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300'
                            }`}>
                              {tieneStock ? (
                                <>✓ En Stock ({stockTotal} disp.)</>
                              ) : (
                                <>⚠️ Insuficiente ({stockTotal} disp.) — Requiere compra</>
                              )}
                            </span>
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono font-bold text-slate-900 dark:text-white text-sm">
                            {item.cantidadSolicitada}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DISTRIBUCIÓN A DESTINO FINAL */}
          {activeTab === 'distribucion' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 text-xs text-sky-900 dark:text-sky-200">
                <strong>Matriz de Asignación por Destino Final:</strong> Muestra la asignación específica de cada producto a unidades de salud receptoras finales.
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-3.5 py-2.5">Producto</th>
                      <th className="px-3.5 py-2.5">Unidad de Salud Destino</th>
                      <th className="px-3.5 py-2.5">CLUES</th>
                      <th className="px-3.5 py-2.5">Entidad</th>
                      <th className="px-3.5 py-2.5">Responsable Operativo</th>
                      <th className="px-3.5 py-2.5 text-right">Cant. Asignada</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {solicitud.distribuciones.map((dist) => (
                      <tr key={dist.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">
                          {dist.productoNombre}
                          <span className="block font-mono text-[10px] text-slate-400">{dist.productoCodigo}</span>
                        </td>
                        <td className="px-3.5 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                          {dist.unidadSaludDestino}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-xs font-bold text-slate-600 dark:text-slate-400">
                          {dist.cluesIdentificador || 'N/D'}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">{dist.entidadFederativaDestino}</td>
                        <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300">{dist.responsableOperativo || 'N/D'}</td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-bold text-slate-900 dark:text-white text-sm">
                          {dist.cantidadAsignada}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: TRAZABILIDAD Y REVISIÓN */}
          {activeTab === 'revision' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Solicitante Card */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-[#0B2340]" />
                    Datos del Solicitante y Sesión Salud Inteligente
                  </h4>
                  <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Solicitado por</span>
                      <span className="font-bold text-slate-900 dark:text-white">{solicitud.solicitanteNombre}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Área o Cargo</span>
                      <span>{solicitud.solicitanteCargo}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Correo Electrónico</span>
                      <span>{solicitud.solicitanteEmail || 'N/D'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Ciudad / Teléfono</span>
                      <span>{solicitud.solicitanteCiudad || 'N/D'} · Tel: {solicitud.solicitanteTelefono || 'N/D'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Fecha de Registro</span>
                      <span>{solicitud.solicitanteFecha}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Usuario de Captura</span>
                      <span className="font-mono text-slate-500">{solicitud.usuarioCaptura}</span>
                    </div>
                  </div>
                </div>

                {/* Revisión Logística (Campos preparados para futuro backend) */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Estado de Revisión Logística (Dictamen)
                  </h4>
                  {solicitud.revisionLogistica ? (
                    <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
                      <div>
                        <span className="text-[10px] uppercase text-slate-400 font-bold block">Dictaminado por</span>
                        <span className="font-bold text-slate-900 dark:text-white">{solicitud.revisionLogistica.revisadoPor}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-slate-400 font-bold block">Fecha de Revisión</span>
                        <span>{solicitud.revisionLogistica.fechaRevision}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-slate-400 font-bold block">Dictamen</span>
                        <span className="font-bold text-emerald-600">{solicitud.revisionLogistica.estadoRevision}</span>
                      </div>
                      {solicitud.revisionLogistica.observacionesRevision && (
                        <div>
                          <span className="text-[10px] uppercase text-slate-400 font-bold block">Observaciones</span>
                          <span className="italic">{solicitud.revisionLogistica.observacionesRevision}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400 text-xs text-center">
                      Pendiente de dictamen técnico en el módulo de Validación de Solicitudes.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
    </ModalShell>
  );
};