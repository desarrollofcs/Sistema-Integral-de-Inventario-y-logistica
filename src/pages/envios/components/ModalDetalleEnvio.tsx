/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Truck,
  Building,
  User,
  AlertTriangle,
  Lock,
  Edit3,
} from 'lucide-react';
import { ModalShell } from '../../../components/siil/ui';
import { Solicitud } from '../../../types/solicitudes';
import { OrdenPreparacion, DespachoEnvio, IncidenciaEnvio } from '../../../types/envios';
import { useAuth, isSystemAdmin } from '../../../context/AuthContext';

interface ModalDetalleEnvioProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud;
  orden?: OrdenPreparacion;
  envio?: DespachoEnvio;
  incidencias: IncidenciaEnvio[];
  onEditarEnvio?: (envio: DespachoEnvio) => void;
}

export const ModalDetalleEnvio: React.FC<ModalDetalleEnvioProps> = ({
  isOpen,
  onClose,
  solicitud,
  orden,
  envio,
  incidencias,
  onEditarEnvio,
}) => {
  const { user } = useAuth();
  if (!isOpen) return null;

  const incidenciasRelacionadas = incidencias.filter((i) => i.solicitudId === solicitud.id);

  // Determinar el nivel de avance en las 4 Etapas
  // Etapa 1: Listo para despacho
  // Etapa 2: Revisado por Logística
  // Etapa 3: En movimiento
  // Etapa 4: Entregado
  let etapaActualNumero = 1;
  if (
    envio?.etapaActual === 'Entregado' ||
    (envio as any)?.estado === 'Entregado' ||
    (orden?.estado as string) === 'Entregado' ||
    (solicitud as any).estado === 'Entregado' ||
    (solicitud as any).estado === 'Entregada'
  ) {
    etapaActualNumero = 4;
  } else if (
    envio?.etapaActual === 'En movimiento' ||
    (envio as any)?.estado === 'Despachado' ||
    orden?.estado === 'Despachada' ||
    Boolean(envio?.fechaDespacho)
  ) {
    etapaActualNumero = 3;
  } else if (envio?.etapaActual === 'Revisado por Logística' || orden?.estado === 'Revisada') {
    etapaActualNumero = 2;
  } else if (orden?.estado === 'Empaquetada' || orden?.estado === 'Preparada' || orden?.estado === 'En preparación') {
    etapaActualNumero = 1;
  }

  const etapas = [
    {
      numero: 1,
      titulo: 'ETAPA 1 — Listo para despacho',
      descripcion: 'Productos preparados, paquetes organizados y documentación lista.',
      alcanzada: etapaActualNumero >= 1,
      activa: etapaActualNumero === 1,
    },
    {
      numero: 2,
      titulo: 'ETAPA 2 — Revisado por Logística',
      descripcion: 'Responsable verificó paquetes físicos contra documentación.',
      alcanzada: etapaActualNumero >= 2,
      activa: etapaActualNumero === 2,
    },
    {
      numero: 3,
      titulo: 'ETAPA 3 — En movimiento',
      descripcion: 'Despacho confirmado con transportista, guía o entrega directa.',
      alcanzada: etapaActualNumero >= 3,
      activa: etapaActualNumero === 3,
    },
    {
      numero: 4,
      titulo: 'ETAPA 4 — Entregado',
      descripcion: 'Confirmación final de recepción por el destinatario en Módulo Entregas.',
      alcanzada: etapaActualNumero === 4,
      activa: etapaActualNumero === 4,
      bloqueadaEnEnvios: true,
    },
  ];

  return (
    <ModalShell
      onClose={onClose}
      icon={Truck}
      titulo="Detalle y Trazabilidad de Preparación y Envío"
      subtitulo={
        <>
          <span className="font-mono">{solicitud.folio}</span> · Identificador de Envío:{' '}
          <span className="font-mono text-slate-700 dark:text-slate-300">{envio?.id || orden?.id || 'En preparación'}</span>
        </>
      }
      aside={
        <>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 dark:text-slate-400">Estado del envío</div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="bg-[#0B2340] p-3.5 text-white dark:bg-[#0D2A47]">
              <div className="font-mono text-xs opacity-80">
                Etapa {(etapas.filter((e) => e.activa)[0] || etapas.filter((e) => e.alcanzada).slice(-1)[0] || etapas[0]).numero} de 4
              </div>
              <div className="siil-display mt-1 text-base font-extrabold leading-tight">
                {(etapas.filter((e) => e.activa)[0] || etapas.filter((e) => e.alcanzada).slice(-1)[0] || etapas[0]).titulo}
              </div>
            </div>
            <dl className="flex flex-col gap-2.5 bg-white px-3.5 py-3 dark:bg-[#10304F]">
              {([
                ['Destino', solicitud.entidadFederativa],
                ['Paquetes', String(orden?.paquetes.length || 0)],
                ...(envio ? [['Transportista', envio.transportista] as const] : []),
              ] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="text-[13px] font-semibold text-slate-900 dark:text-white">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      }
      footer={
        <>
          <button
            onClick={onClose}
            className="min-h-11 px-6 rounded-full bg-[#0B2340] hover:bg-[#0E2A47] dark:bg-[#0B2340] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Cerrar
          </button>
          {envio && isSystemAdmin(user) && (
            <button
              onClick={() => {
                onClose();
                onEditarEnvio && onEditarEnvio(envio);
              }}
              className="min-h-11 px-5 text-sm font-bold bg-[#0B2340] hover:bg-[#14365C] text-white rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Edit3 className="w-4 h-4" />
              <span>Modificar Datos de Envío (Admin)</span>
            </button>
          )}
        </>
      }
    >
          {/* LÍNEA DE TIEMPO OFICIAL DE 4 ETAPAS (SECCIÓN 10) */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Línea de Tiempo del Envío (4 Etapas Institucionales)
            </h3>

            <ol className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {etapas.map((etapa) => (
                <li key={etapa.numero} className={`flex flex-col gap-2 ${etapa.alcanzada || etapa.activa ? '' : 'opacity-70'}`}>
                  <span className={`h-1.5 rounded-full ${etapa.alcanzada ? (etapa.numero === 4 ? 'bg-[#0B2340]' : 'bg-[#0B2340]') : 'bg-slate-200 dark:bg-white/10'}`} />
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`h-7 w-7 shrink-0 grid place-items-center rounded-full text-xs font-extrabold ${
                        etapa.alcanzada || etapa.activa
                          ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]'
                          : 'bg-slate-200 text-[#0E2A47] dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      {etapa.numero}
                    </span>
                    <h4 className="text-sm font-bold text-[#0E2A47] dark:text-white">
                      {etapa.titulo}
                    </h4>
                    {etapa.bloqueadaEnEnvios && (
                      <span
                        title="La Etapa 4 (Entregado) se confirma en el Módulo Entregas"
                        className="inline-flex items-center gap-1 rounded-full bg-[#FFF4E0] px-2 py-0.5 text-[11px] font-bold text-[#8A5300]"
                      >
                        <Lock className="w-3 h-3" />
                        Recepción
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                    {etapa.descripcion}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Resumen de Transporte y Guía */}
          {envio && (
            <div className="p-4 rounded-2xl border border-sky-200 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">
                  Transportista / Courier:
                </span>
                <span className="font-extrabold text-[#0B2340] dark:text-white">
                  {envio.transportista}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">
                  Número de Guía:
                </span>
                <span className="font-mono font-bold text-[#0B2340]">
                  {envio.numeroGuia || 'Entrega directa sin guía comercial'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">
                  Fecha Despacho:
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {envio.fechaDespacho}
                </span>
              </div>
            </div>
          )}

          {/* Destino e Institución */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
              <h4 className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Building className="w-4 h-4 text-[#0B2340]" />
                Institución y Destino
              </h4>
              <div className="space-y-1 text-slate-700 dark:text-slate-200">
                <div>
                  <strong>Institución:</strong> {solicitud.institucion}
                </div>
                <div>
                  <strong>Entidad:</strong> {solicitud.entidadFederativa}
                </div>
                <div>
                  <strong>Unidad de Salud:</strong> {solicitud.unidadSalud}
                </div>
                <div>
                  <strong>Domicilio:</strong> {solicitud.domicilioEntrega}, CP {solicitud.codigoPostal}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
              <h4 className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <User className="w-4 h-4 text-[#0B2340]" />
                Destinatario y Contacto
              </h4>
              <div className="space-y-1 text-slate-700 dark:text-slate-200">
                <div>
                  <strong>Receptor Autorizado:</strong> {solicitud.responsableDestinatario || solicitud.solicitanteNombre}
                </div>
                <div>
                  <strong>Cargo:</strong> {solicitud.cargoDestinatario || 'No especificado'}
                </div>
                <div>
                  <strong>Teléfono:</strong> {solicitud.telefonoDestinatario || 'Sin teléfono'}
                </div>
                <div>
                  <strong>Correo:</strong> {solicitud.emailDestinatario || 'Sin correo'}
                </div>
              </div>
            </div>
          </div>

          {/* Paquetes y Contenido */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Paquetes Incluidos en este Despacho ({orden?.paquetes.length || 0})
            </h3>

            {orden && orden.paquetes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {orden.paquetes.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 space-y-2"
                  >
                    <div className="flex justify-between font-mono font-bold text-[#0B2340]">
                      <span>{pkg.id}</span>
                      <span className="text-slate-400 font-normal">{pkg.pesoKg} kg</span>
                    </div>

                    <div className="space-y-1 text-slate-700 dark:text-slate-300">
                      {(pkg.items || []).map((pi, pIdx) => (
                        <div key={pIdx} className="flex justify-between">
                          <span className="truncate max-w-[220px]">
                            • {pi.productoNombre} ({pi.productoCodigo})
                          </span>
                          <span className="font-bold">x{pi.cantidad}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 rounded-2xl border border-dashed border-[#9FC3E0] bg-[#F4F9FD] text-sm text-[#0B2340] dark:border-slate-600 dark:bg-white/5 dark:text-slate-300 text-center">
                Sin paquetes registrados.
              </div>
            )}
          </div>

          {/* Historial de Incidencias */}
          {incidenciasRelacionadas.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Historial de Incidencias de la Solicitud
              </h3>

              <div className="divide-y divide-rose-100 dark:divide-rose-950/40 border border-rose-200 dark:border-rose-900/40 rounded-2xl overflow-hidden text-xs">
                {incidenciasRelacionadas.map((inc) => (
                  <div key={inc.id} className="p-3 bg-rose-50/40 dark:bg-rose-950/10 space-y-1">
                    <div className="flex items-center justify-between font-bold text-rose-900 dark:text-rose-200">
                      <span>{inc.tipo}</span>
                      <span className="text-[10.5px] font-normal text-slate-400">{inc.fechaHora}</span>
                    </div>
                    <p className="text-rose-800 dark:text-rose-300">{inc.descripcion}</p>
                    <div className="text-[10px] text-slate-500">Registrado por: {inc.registradoPor}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
    </ModalShell>
  );
};