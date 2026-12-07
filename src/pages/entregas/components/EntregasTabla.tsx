/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PackageCheck, Eye, Truck, Calendar, Building2, User, Package, Edit3, FileCheck2 } from 'lucide-react';
import { DespachoEnvio } from '../../../types/envios';
import { useAuth, isSystemAdmin } from '../../../context/AuthContext';
import { useEntregas } from '../../../context/EntregasContext';

interface EntregasTablaProps {
  enviosDespachados: DespachoEnvio[];
  onVerDetalle: (envio: DespachoEnvio) => void;
  onEditarRecepcion?: (envio: DespachoEnvio) => void;
}

export const EntregasTabla: React.FC<EntregasTablaProps> = ({
  enviosDespachados,
  onVerDetalle,
  onEditarRecepcion,
}) => {
  const { user } = useAuth();
  const { recepciones } = useEntregas();
  if (enviosDespachados.length === 0) {
    return (
      <div className="bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 p-12 text-center shadow-2xs">
        <div className="w-16 h-16 bg-sky-50 dark:bg-sky-950/60 text-[#0B2340] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-sky-100 dark:border-sky-900/50">
          <PackageCheck className="w-8 h-8" />
        </div>
        <h3 className="text-base font-extrabold text-[#0B2340] dark:text-white">
          Sin envíos despachados en la bandeja de entrega
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
          No existen envíos con despacho físico confirmado desde la Sección 4 o la búsqueda aplicada no produjo coincidencias.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xs overflow-hidden">
      {/* Table Header Info Bar */}
      <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
        <div>
          <h3 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#0B2340]" />
            <span>Monitoreo de Envíos Despachados</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Bandeja de consulta y seguimiento de expedientes logísticos en tránsito con evidencia de acuse.
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E8F2FA] dark:bg-white/10 text-[#0B2340] dark:text-[#8FBFE3] font-mono">
          {enviosDespachados.length} envíos despachados
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1320px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-[#0D2A47] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-4 px-5">Folio Solicitud / ID Envío</th>
              <th className="py-4 px-5">Institución & Entidad</th>
              <th className="py-4 px-5">Destino & Recibidor</th>
              <th className="py-4 px-5">Fecha Despacho</th>
              <th className="py-4 px-5">Paquetes</th>
              <th className="py-4 px-5 min-w-[240px]">Transportista & Guía</th>
              <th className="py-4 px-5 text-center">Estado Logístico</th>
              <th className="py-4 px-5 text-center">Evidencia Acuse</th>
              <th className="py-4 px-5 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {enviosDespachados.map((env) => {
              const fecha = env.fechaDespacho ? env.fechaDespacho.substring(0, 10) : 'N/A';
              const rec = recepciones.find((r) => r.envioId === env.id || r.solicitudId === env.solicitudId);
              const tieneAcuse = Boolean(rec?.documentoAcuseFirmado || env.documentoAcuseFirmado);

              return (
                <tr
                  key={env.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                >
                  {/* 1. Folio & ID Envío */}
                  <td className="py-4 px-5">
                    <div className="font-mono text-[13px] font-extrabold whitespace-nowrap text-[#0B2340] dark:text-[#8FBFE3]">
                      {env.folioSolicitud}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 font-medium">
                      {env.id}
                    </div>
                  </td>

                  {/* 2. Institución & Entidad */}
                  <td className="py-4 px-5">
                    <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{env.institucion}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pl-4">
                      {env.entidadFederativa}
                    </div>
                  </td>

                  {/* 3. Destino */}
                  <td className="py-4 px-5 max-w-[200px]">
                    <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {env.unidadSalud}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                      <User className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{env.destinatario}</span>
                    </div>
                  </td>

                  {/* 4. Fecha Despacho */}
                  <td className="py-4 px-5 text-slate-700 dark:text-slate-300 font-medium">
                    <div className="flex items-center gap-1 whitespace-nowrap">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-mono text-[11px]">{fecha}</span>
                    </div>
                  </td>

                  {/* 5. Paquetes */}
                  <td className="py-4 px-5">
                    <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="whitespace-nowrap">{(env.paquetes?.length || 0)} paquete(s)</span>
                    </div>
                  </td>

                  {/* 6. Transportista & Guía */}
                  <td className="py-4 px-5">
                    <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-[#0B2340] shrink-0" />
                      <span>{env.transportista}</span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 font-semibold pl-4">
                      {env.numeroGuia || 'Entrega directa'}
                    </div>
                  </td>

                  {/* 7. Estado Logístico */}
                  <td className="py-4 px-5 text-center">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        env.etapaActual === 'Entregado'
                          ? 'bg-[#E3F4F1] text-[#00695F] dark:bg-emerald-950/60 dark:text-emerald-300 border-transparent'
                          : 'bg-[#E8F2FA] text-[#0B2340] dark:bg-white/10 dark:text-[#8FBFE3] border-transparent'
                      }`}
                    >
                      {env.etapaActual === 'Entregado' ? 'Confirmado' : 'En tránsito'}
                    </span>
                  </td>

                  {/* 8. Evidencia Acuse */}
                  <td className="py-4 px-5 text-center">
                    {tieneAcuse ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#E3F4F1] dark:bg-emerald-950 text-[#00695F] dark:text-emerald-300">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Acuse Firmado
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#FFF4E0] dark:bg-amber-950/50 text-[#8A5300] dark:text-amber-300">
                        Pendiente
                      </span>
                    )}
                  </td>

                  {/* 8. Acción */}
                  <td className="py-4 px-5 text-right">
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button
                        onClick={() => onVerDetalle(env)}
                        className="inline-flex items-center gap-1.5 h-10 px-4 bg-[#0B2340] hover:bg-[#14365C] text-white font-bold rounded-full text-[13px] transition-colors cursor-pointer shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver detalle</span>
                      </button>

                      {isSystemAdmin(user) && (
                        <button
                          onClick={() => onEditarRecepcion && onEditarRecepcion(env)}
                          title="Modificar registro de entrega (Privilegio Administrador SIIL)"
                          className="inline-flex items-center gap-1.5 h-10 px-4 bg-white dark:bg-transparent hover:bg-slate-50 dark:hover:bg-white/5 text-[#0E2A47] dark:text-white font-bold rounded-full text-[13px] border border-slate-200 dark:border-slate-600 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                          <span>Editar</span>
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
