/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ProductoCatalogo, EstadoProducto } from '../../../types/catalogo';
import {
  Layers,
  FileMinus,
  ShieldCheck,
  Edit3,
  Package,
} from 'lucide-react';
import { ModalShell, ResumenAside, BTN } from '../../../components/siil/ui';

interface FichaDetalleModalProps {
  producto: ProductoCatalogo | null;
  onClose: () => void;
  onRequestBaja: (producto: ProductoCatalogo) => void;
  onEditProducto?: (producto: ProductoCatalogo) => void;
  isAdmin?: boolean;
}

type TabType = 'general' | 'caracteristicas' | 'variantes' | 'historial' | 'observaciones';

export const FichaDetalleModal: React.FC<FichaDetalleModalProps> = ({
  producto,
  onClose,
  onRequestBaja,
  onEditProducto,
  isAdmin = true,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('general');

  if (!producto) return null;

  const renderBadge = (estado: EstadoProducto) => {
    switch (estado) {
      case 'Activo':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Activo en Catálogo
          </span>
        );
      case 'Inactivo':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            Inactivo (Baja Lógica)
          </span>
        );
      case 'Pendiente de Definición':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Pendiente de Definición
          </span>
        );
    }
  };

  const tabs: { id: TabType; label: string }[] = [
    { id: 'general', label: 'Información general' },
    { id: 'caracteristicas', label: 'Características' },
    { id: 'variantes', label: `Variantes (${producto.variantes.length})` },
    { id: 'historial', label: 'Historial' },
    { id: 'observaciones', label: 'Observaciones' },
  ];

  return (
    <ModalShell
      onClose={onClose}
      icon={Package}
      titulo={
        <span className="flex flex-wrap items-center gap-2">
          <span>{producto.nombreEstandarizado}</span>
          {renderBadge(producto.estado)}
        </span>
      }
      subtitulo={
        <span className="flex flex-wrap items-center gap-2">
          <span>ID_Producto</span>
          <span className="font-mono font-semibold text-[#0B2340] dark:text-[#8FBFE3] bg-[#E8F2FA] dark:bg-[#143A5E] px-2 py-0.5 rounded-md">{producto.idProducto || producto.id}</span>
          <span>ID_CVP</span>
          <span className="font-mono font-semibold text-[#0B2340] dark:text-[#8FBFE3] bg-[#E8F2FA] dark:bg-[#143A5E] px-2 py-0.5 rounded-md">{producto.idCvp || producto.codigoOriginal}</span>
          {producto.origenArchivo && (
            <span className="text-[11px] text-slate-400 font-mono truncate max-w-[200px]" title={producto.origenArchivo}>{producto.origenArchivo}</span>
          )}
        </span>
      }
      acciones={
        <>
          {onEditProducto && (
            <button
              onClick={() => {
                onClose();
                onEditProducto(producto);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-bold bg-[#FFF4E0] text-[#8A5300] border border-[#F2C879] hover:bg-[#FDE9C4] dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340]"
            >
              <Edit3 className="w-4 h-4" />
              <span>Modificar datos</span>
            </button>
          )}
          {producto.estado !== 'Inactivo' && (
            <button
              onClick={() => {
                onClose();
                onRequestBaja(producto);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-bold bg-[#FDECEC] text-[#B42318] border border-[#F3B4B0] hover:bg-[#FBDADA] dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2340]"
            >
              <FileMinus className="w-4 h-4" />
              <span>Solicitar baja del catálogo</span>
            </button>
          )}
        </>
      }
      nav={{
        titulo: 'Secciones de la ficha',
        items: tabs,
        activo: activeTab,
        onChange: (id) => setActiveTab(id as TabType),
      }}
      aside={
        <ResumenAside
          etiqueta="Estado en catálogo"
          titulo={producto.estado}
          nota={producto.estado === 'Activo' ? 'Disponible para solicitudes' : undefined}
          datos={[
            ['ID_CVP', producto.idCvp || producto.codigoOriginal],
            ['Categoría', producto.categoria],
            ['Familia', producto.familia],
            ['Variantes', String(producto.variantes.length)],
          ]}
        />
      }
      footer={
        <>
          <span className="mr-auto text-xs text-slate-500 dark:text-slate-400">SIIL Catálogo Maestro v0.2.0 · Fundación Carlos Slim</span>
          <button onClick={onClose} className={BTN.primario}>
            Cerrar ficha
          </button>
        </>
      }
    >
          {/* TAB 1: Información General */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200/60 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">ID_Producto (Clave de Modelo / Marca)</span>
                  <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">{producto.idProducto || producto.id}</p>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200/60 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">ID_CVP (Clave Oficial de Agrupación)</span>
                  <p className="font-mono text-sm font-bold text-[#0B2340]">{producto.idCvp || producto.codigoOriginal}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Nombre Oficial Estandarizado</span>
                <p className="p-3 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200/60 dark:border-slate-800 text-slate-900 dark:text-white font-medium text-xs leading-relaxed">
                  {producto.nombreEstandarizado}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Descripción Técnica</span>
                <p className="p-3 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed">
                  {producto.descripcion || <span className="text-slate-400 italic">Sin descripción registrada</span>}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200/60 dark:border-slate-800">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Categoría</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{producto.categoria}</p>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200/60 dark:border-slate-800">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Subcategoría</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{producto.subcategoria}</p>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200/60 dark:border-slate-800">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Familia</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{producto.familia}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Características */}
          {activeTab === 'caracteristicas' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Tipo de Producto</span>
                  <p className="font-semibold text-slate-900 dark:text-white">{producto.tipoProducto}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Tipo de Control</span>
                  <p className="font-semibold text-slate-900 dark:text-white">{producto.tipoControl}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Marca</span>
                  <p className="font-semibold text-slate-900 dark:text-white">{producto.marca || 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Modelo</span>
                  <p className="font-semibold text-slate-900 dark:text-white">{producto.modelo || 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Unidad de Medida Base</span>
                  <p className="font-semibold text-slate-900 dark:text-white">{producto.unidadMedida}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Presentación Oficial</span>
                  <p className="font-semibold text-slate-900 dark:text-white">{producto.presentacion}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Registro Sanitario</span>
                  <p className="font-mono font-semibold text-slate-900 dark:text-white">{producto.registroSanitario || 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] uppercase tracking-wide font-bold text-slate-500 dark:text-slate-400">Número de Serie Físico</span>
                  <p className="text-xs text-amber-700 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200/80 dark:border-amber-900/60 inline-block">
                    No aplica en Catálogo Maestro (asignación exclusiva en Inventario Físico)
                  </p>
                </div>
              </div>

              {/* Dependencias operativas asociadas */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-500">
                  Estado de Dependencias en Inventario y Solicitudes
                </span>
                <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span>Existencias asociadas en almacenes:</span>
                    <span className="font-mono font-semibold">
                      {(producto.dependenciasInventario || []).reduce((a, b) => a + b.cantidad, 0)} unidades
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Solicitudes activas vinculadas:</span>
                    <span className="font-mono font-semibold">{producto.dependenciasSolicitudes || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Variantes */}
          {activeTab === 'variantes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Variantes Comerciales Asociadas
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {producto.variantes.length} registradas
                </span>
              </div>

              {producto.variantes.length > 0 ? (
                <div className="space-y-3">
                  {producto.variantes.map((v) => (
                    <div
                      key={v.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-xs">{v.nombreVariante}</p>
                          <p className="font-mono text-[11px] text-[#0B2340]">{v.codigoVariante}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200">
                          {v.estado}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                        <div>
                          <span className="text-slate-400">Unidad Base: </span>
                          <span className="font-medium text-slate-700 dark:text-slate-300">{v.unidad}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Presentación: </span>
                          <span className="font-medium text-slate-700 dark:text-slate-300">{v.presentacion}</span>
                        </div>
                        {v.registroSanitario && (
                          <div>
                            <span className="text-slate-400">Reg. Sanitario: </span>
                            <span className="font-mono text-slate-700 dark:text-slate-300">{v.registroSanitario}</span>
                          </div>
                        )}
                      </div>

                      {v.observaciones && (
                        <p className="text-[11px] text-slate-500 italic bg-white dark:bg-slate-900/50 p-2 rounded-lg border border-slate-200/50 dark:border-slate-800">
                          <strong>Observaciones:</strong> {v.observaciones}
                        </p>
                      )}

                      {v.caracteristicas.length > 0 && (
                        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex flex-wrap gap-1.5">
                          {v.caracteristicas.map((c, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-300"
                            >
                              <strong>{c.clave}:</strong> {c.valor}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
                  <Layers className="w-6 h-6 mx-auto text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Ítem individual registrado en el Catálogo Maestro</p>
                  <p className="text-[11px] text-slate-400">Este producto opera como registro independiente con Clave CVP {producto.id} y Código {producto.codigoOriginal}.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Historial */}
          {activeTab === 'historial' && (
            <div className="space-y-4">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Trazabilidad y Ciclo de Vida del Registro
              </span>

              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                <div className="relative space-y-1">
                  <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-[#0B2340] ring-4 ring-white dark:ring-slate-900" />
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Alta y Catalogación Oficial</span>
                    <span className="font-mono text-[10px] text-slate-400">{producto.fechaCreacion}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Registro incorporado al Catálogo Maestro del SIIL con asignación de clave única institucional.
                  </p>
                </div>

                <div className="relative space-y-1">
                  <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Última Actualización Técnica</span>
                    <span className="font-mono text-[10px] text-slate-400">{producto.fechaActualizacion}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Validación de especificaciones, unidad de medida y estado operativo.
                  </p>
                </div>

                {producto.estado === 'Inactivo' && (
                  <div className="relative space-y-1">
                    <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-4 ring-white dark:ring-slate-900" />
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-rose-600 dark:text-rose-400">Baja Lógica Autorizada</span>
                      <span className="font-mono text-[10px] text-slate-400">{producto.fechaActualizacion}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      El producto fue desactivado para nuevas operaciones. Su historial permanece inalterado para auditoría.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: Observaciones */}
          {activeTab === 'observaciones' && (
            <div className="space-y-4">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Notas y Aclaraciones Institucionales
              </span>

              <div className="p-4 rounded-xl bg-white dark:bg-[#10304F] border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed text-xs">
                {producto.observaciones ? (
                  producto.observaciones
                ) : (
                  <span className="text-slate-400 italic">Sin observaciones adicionales para este producto.</span>
                )}
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-start gap-2.5 text-[11px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-[#0B2340] flex-shrink-0 mt-0.5" />
                <span>
                  Los datos de esta ficha reflejan el registro oficial del Catálogo Maestro SIIL. Cualquier modificación requiere una solicitud formal con justificación obligatoria.
                </span>
              </div>
            </div>
          )}
    </ModalShell>
  );
};
