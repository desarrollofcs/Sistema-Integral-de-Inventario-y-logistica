/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Truck,
  ShieldCheck,
  Building,
  User,
  AlertTriangle,
  Lock,
  Edit3,
  Upload,
  FileCheck2,
  Eye,
  FileText,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';
import { DespachoEnvio, OrdenPreparacion } from '../../../types/envios';
import { DocumentoAcuse } from '../../../types/entregas';
import { useAuth, isSystemAdmin } from '../../../context/AuthContext';
import { useEntregas } from '../../../context/EntregasContext';
import { useEnvios } from '../../../context/EnviosContext';
import { ModalSubirAcuse } from './ModalSubirAcuse';
import { ModalVisorAcuse } from './ModalVisorAcuse';
import { ModalShell, ResumenAside, StatusChip, BTN } from '../../../components/siil/ui';

interface ModalDetalleEntregaProps {
  isOpen: boolean;
  onClose: () => void;
  envio?: DespachoEnvio;
  orden?: OrdenPreparacion;
  onEditarRecepcion?: (envio: DespachoEnvio) => void;
}

export const ModalDetalleEntrega: React.FC<ModalDetalleEntregaProps> = ({
  isOpen,
  onClose,
  envio,
  orden,
  onEditarRecepcion,
}) => {
  const { user } = useAuth();
  const { recepciones, actualizarRecepcion } = useEntregas();
  const { actualizarDespachoEnvio } = useEnvios();

  const [isSubirAcuseModalOpen, setIsSubirAcuseModalOpen] = useState(false);
  const [isVisorAcuseModalOpen, setIsVisorAcuseModalOpen] = useState(false);
  if (!isOpen || !envio) return null;

  const etapas = [
    { numero: 1, titulo: '1. Listo para despacho', alcanzada: true },
    { numero: 2, titulo: '2. Revisado por Logística', alcanzada: true },
    { numero: 3, titulo: '3. En movimiento', alcanzada: true, activa: envio.etapaActual === 'En movimiento' },
    { numero: 4, titulo: '4. Entregado', alcanzada: envio.etapaActual === 'Entregado', activa: envio.etapaActual === 'Entregado', bloqueada: true },
  ];

  return (
    <>
      <ModalShell
        onClose={onClose}
        icon={Truck}
        titulo="Expediente de Despacho Logístico (Consulta Solo Lectura)"
        subtitulo={
          <>
            <span className="font-mono">{envio.folioSolicitud}</span> · ID Envío:{' '}
            <span className="font-mono font-bold text-[#0E2A47] dark:text-white">{envio.id}</span>
          </>
        }
        acciones={
          <StatusChip tono={envio.etapaActual === 'Entregado' ? 'verde' : 'azul'} className="hidden sm:inline-flex">
            {envio.etapaActual === 'Entregado' ? 'Confirmado' : 'En tránsito'}
          </StatusChip>
        }
        aside={
          <ResumenAside
            etiqueta="Etapa actual"
            titulo={envio.etapaActual}
            nota={envio.etapaActual === 'Entregado' ? 'Requisito de recepción cumplido' : 'Pendiente de recepción en destino'}
            datos={[
              ['Destino', envio.unidadSalud],
              ['Paquetes', String(envio.paquetes?.length || 0)],
              ['Guía', <span className="font-mono">{envio.numeroGuia || 'Entrega directa'}</span>],
              ['Acuse', (recepciones.find((r) => r.envioId === envio.id || r.solicitudId === envio.solicitudId)?.documentoAcuseFirmado || (envio as any)?.documentoAcuseFirmado) ? 'Firmado' : 'Pendiente'],
            ]}
          />
        }
        footer={
          <>
            <button onClick={onClose} className={BTN.secundario}>
              Cerrar Consulta
            </button>
            {isSystemAdmin(user) && (
              <button
                onClick={() => {
                  onClose();
                  onEditarRecepcion && onEditarRecepcion(envio);
                }}
                className={BTN.primario}
              >
                <Edit3 className="w-4 h-4" />
                <span>Modificar Datos de Entrega (Admin)</span>
              </button>
            )}
          </>
        }
      >
          {/* LÍNEA DE TIEMPO DE 4 ETAPAS */}
          <div className="p-5 rounded-[18px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10304F] space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Estado de Trazabilidad Logística (4 Etapas Institucionales)
            </h3>
            <ol className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {etapas.map((et) => (
                <li key={et.numero} className="flex flex-col gap-2">
                  <span className={`h-1.5 rounded-full ${et.alcanzada ? 'bg-[#0B2340]' : 'bg-slate-200 dark:bg-slate-700'}`} />
                  <span className={`flex items-center gap-2 text-[13px] font-bold ${et.alcanzada ? 'text-[#0E2A47] dark:text-white' : 'text-slate-400'}`}>
                    <span className={`h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-xs ${et.alcanzada ? 'bg-[#0B2340] text-white dark:bg-[#8FBFE3] dark:text-[#0B2340]' : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300'}`}>
                      {et.numero}
                    </span>
                    {et.titulo.replace(/^\d\.\s*/, '')}
                  </span>
                  {et.activa && (
                    <span className="self-start px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E8F2FA] text-[#0B2340] dark:bg-white/10 dark:text-[#8FBFE3]">Etapa actual</span>
                  )}
                  {et.bloqueada && (
                    <span className="text-xs text-[#8A5300] dark:text-amber-300 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Requisito de recepción
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>

          {/* Información de Transporte y Guía */}
          <div className="p-5 rounded-[18px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10304F] grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px] block mb-1">
                Transportista / Paquetería:
              </span>
              <span className="font-bold text-[#0E2A47] dark:text-white">
                {envio.transportista}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px] block mb-1">
                Número de Guía:
              </span>
              <span className="font-mono font-bold text-[#0E2A47] dark:text-white">
                {envio.numeroGuia || 'Entrega directa sin guía comercial'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px] block mb-1">
                Fecha Despacho:
              </span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {envio.fechaDespacho}
              </span>
            </div>
          </div>

          {/* Destino y Receptor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-[18px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10304F] space-y-3">
              <h4 className="siil-display font-extrabold text-[15px] text-[#0E2A47] dark:text-white flex items-center gap-2">
                <Building className="w-4 h-4 text-[#0B2340]" />
                Institución y Destino
              </h4>
              <div className="space-y-1.5 text-slate-700 dark:text-slate-200">
                <div><strong>Institución:</strong> {envio.institucion}</div>
                <div><strong>Entidad Federativa:</strong> {envio.entidadFederativa}</div>
                <div><strong>Unidad de Salud:</strong> {envio.unidadSalud}</div>
                <div><strong>Domicilio Entrega:</strong> {envio.direccionEntrega}</div>
              </div>
            </div>

            <div className="p-5 rounded-[18px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10304F] space-y-3">
              <h4 className="siil-display font-extrabold text-[15px] text-[#0E2A47] dark:text-white flex items-center gap-2">
                <User className="w-4 h-4 text-[#0B2340]" />
                Receptor Previsto
              </h4>
              <div className="space-y-1.5 text-slate-700 dark:text-slate-200">
                <div><strong>Receptor:</strong> {envio.destinatario}</div>
                <div><strong>Cargo:</strong> {envio.cargoDestinatario || 'No especificado'}</div>
                <div><strong>Contacto Teléfono:</strong> {envio.contactoTelefono || 'Sin registro'}</div>
                <div><strong>Contacto Correo:</strong> {envio.contactoEmail || 'Sin registro'}</div>
              </div>
            </div>
          </div>

          {/* SECCIÓN DE EVIDENCIA DE ACUSE FIRMADO (.PDF / IMAGEN) */}
          {(() => {
            const recepcionActual = recepciones.find((r) => r.envioId === envio.id || r.solicitudId === envio.solicitudId);
            const acuseFirmado: DocumentoAcuse | undefined = recepcionActual?.documentoAcuseFirmado || (envio as any)?.documentoAcuseFirmado;

            return (
              <div className="p-5 rounded-[18px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10304F] space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-5 h-5 text-[#0B2340]" />
                    <h4 className="siil-display font-extrabold text-[#0E2A47] dark:text-white text-[15px]">
                      Evidencia Oficial de Acuse de Entrega Firmado (.PDF / .JPG / .PNG)
                    </h4>
                  </div>
                  {acuseFirmado ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#E3F4F1] text-[#00695F] dark:bg-emerald-950 dark:text-emerald-300 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Acuse Registrado y Verificado
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FFF4E0] text-[#8A5300] dark:bg-amber-950 dark:text-amber-300 inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Pendiente de Subir Acuse
                    </span>
                  )}
                </div>

                {acuseFirmado ? (
                  <div className="rounded-2xl p-4 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950 text-[#0B2340] flex items-center justify-center border border-sky-200 dark:border-sky-800 font-bold shrink-0">
                        {acuseFirmado.esPdf || acuseFirmado.nombreArchivo?.endsWith('.pdf') ? (
                          <FileText className="w-6 h-6" />
                        ) : (
                          <ImageIcon className="w-6 h-6" />
                        )}
                      </div>
                      <div>
                        <h5 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                          <span>{acuseFirmado.nombreArchivo}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                            {acuseFirmado.tipoArchivo}
                          </span>
                        </h5>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Subido el <span className="font-mono">{acuseFirmado.fechaSubida}</span> por <strong>{acuseFirmado.usuarioSubida}</strong> {acuseFirmado.tamanoFormateado && `(${acuseFirmado.tamanoFormateado})`}
                        </p>
                        {acuseFirmado.observaciones && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 italic mt-1">
                            "{acuseFirmado.observaciones}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => setIsVisorAcuseModalOpen(true)}
                        className="h-10 px-4 rounded-full bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver Acuse Firmado</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsSubirAcuseModalOpen(true)}
                        className="h-10 px-4 rounded-full border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Reemplazar</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl p-5 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Aún no se ha adjuntado la evidencia escaneada (.pdf, .jpg, .png) que comprueba la recepción física del paquete entregado en la unidad de salud.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSubirAcuseModalOpen(true)}
                      className="min-h-11 px-5 rounded-full bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2 shadow-md"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Subir Acuse de Entrega Firmado (.pdf / .jpg / .png)</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Paquetes y Contenido Enviado */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Paquetes Enviados ({(envio.paquetes?.length || 0)}) y Cantidades Despachadas
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              {(envio.paquetes || []).map((pkg) => (
                <div
                  key={pkg.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10304F] space-y-2"
                >
                  <div className="flex justify-between font-mono font-bold text-[#0B2340]">
                    <span>{pkg.id}</span>
                    <span className="text-slate-400 font-normal">{pkg.pesoKg} kg</span>
                  </div>

                  <div className="space-y-1 text-slate-700 dark:text-slate-300">
                    {(pkg.items || []).map((pi, pIdx) => (
                      <div key={pIdx} className="space-y-0.5">
                        <div className="flex justify-between">
                          <span className="truncate max-w-[200px] font-medium">
                            • {pi.productoNombre} ({pi.productoCodigo})
                          </span>
                          <span className="font-bold text-[#0B2340] dark:text-white">
                            x{pi.cantidad}
                          </span>
                        </div>
                        {pi.numerosSerie && pi.numerosSerie.length > 0 && (
                          <div className="text-[10px] font-mono text-slate-400 pl-3">
                            Series: {pi.numerosSerie.join(', ')}
                          </div>
                        )}
                        {pi.lote && (
                          <div className="text-[10px] text-slate-400 pl-3">
                            Lote: {pi.lote} (Cad: {pi.fechaCaducidad || 'N/A'})
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bitácora de Verificación Logística previa */}
          {envio.verificacion && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#E3F4F1] dark:bg-emerald-950/30 text-[13px] space-y-1">
              <h4 className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Dictamen de Verificación Logística Previa al Despacho
              </h4>
              <div className="text-emerald-800 dark:text-emerald-300">
                Verificado por: <strong>{envio.verificacion.responsableVerificacion}</strong> el{' '}
                {envio.verificacion.fechaVerificacion}
              </div>
            </div>
          )}
      </ModalShell>

      {/* Subir Acuse Modal */}
      {isSubirAcuseModalOpen && (
        <ModalSubirAcuse
          isOpen={isSubirAcuseModalOpen}
          onClose={() => setIsSubirAcuseModalOpen(false)}
          envio={envio}
          usuario={user?.name || 'Administrador SIIL'}
          onConfirmarSubida={(envioId, acuseDoc) => {
            actualizarRecepcion(envioId, {
              documentoAcuseFirmado: acuseDoc,
            });
            actualizarDespachoEnvio(envioId, {
              documentoAcuseFirmado: acuseDoc,
            });
          }}
        />
      )}

      {/* Visor Acuse Modal */}
      {isVisorAcuseModalOpen && (
        <ModalVisorAcuse
          isOpen={isVisorAcuseModalOpen}
          onClose={() => setIsVisorAcuseModalOpen(false)}
          documento={
            recepciones.find((r) => r.envioId === envio.id || r.solicitudId === envio.solicitudId)?.documentoAcuseFirmado ||
            (envio as any)?.documentoAcuseFirmado
          }
          folioSolicitud={envio.folioSolicitud}
          institucion={envio.institucion}
        />
      )}
    </>
  );
};