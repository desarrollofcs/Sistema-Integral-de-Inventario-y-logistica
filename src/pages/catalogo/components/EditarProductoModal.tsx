/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ProductoCatalogo, EstadoProducto } from '../../../types/catalogo';
import { useCatalogo } from '../../../context/CatalogoContext';
import {
  X,
  Edit3,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Upload,
  Trash2,
  Camera,
} from 'lucide-react';

interface EditarProductoModalProps {
  isOpen: boolean;
  onClose: () => void;
  producto: ProductoCatalogo | null;
}

export const EditarProductoModal: React.FC<EditarProductoModalProps> = ({
  isOpen,
  onClose,
  producto,
}) => {
  const { modificarProducto } = useCatalogo();

  const [formData, setFormData] = useState<Partial<ProductoCatalogo>>({});
  const [error, setError] = useState<string | null>(null);
  const [guardadoExitoso, setGuardadoExitoso] = useState(false);

  useEffect(() => {
    if (producto) {
      setFormData({
        nombreEstandarizado: producto.nombreEstandarizado,
        marca: producto.marca,
        modelo: producto.modelo,
        categoria: producto.categoria,
        subcategoria: producto.subcategoria,
        familia: producto.familia,
        tipoProducto: producto.tipoProducto,
        tipoControl: producto.tipoControl,
        unidadMedida: producto.unidadMedida,
        presentacion: producto.presentacion,
        registroSanitario: producto.registroSanitario || '',
        estado: producto.estado,
        descripcion: producto.descripcion || '',
        observaciones: producto.observaciones || '',
        evidenciaImagen: producto.evidenciaImagen || '',
      });
      setError(null);
      setGuardadoExitoso(false);
    }
  }, [producto, isOpen]);

  if (!isOpen || !producto) return null;

  const handleChange = (campo: keyof ProductoCatalogo, valor: any) => {
    setFormData((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Formato de archivo inválido. Por favor selecciona una imagen JPG o PNG.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('El tamaño de la imagen no debe superar los 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        setFormData((prev) => ({ ...prev, evidenciaImagen: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.nombreEstandarizado?.trim()) {
      setError('El nombre estandarizado del producto es obligatorio.');
      return;
    }

    const res = modificarProducto(producto.id, formData);
    if (res.success) {
      setGuardadoExitoso(true);
      setTimeout(() => {
        setGuardadoExitoso(false);
        onClose();
      }, 1200);
    } else {
      setError(res.error || 'No se pudo actualizar el producto.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/80 text-[#0B2340] flex items-center justify-center">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded border border-slate-300 dark:border-slate-700">
                  ID_Producto: {producto.idProducto || producto.id}
                </span>
                <span className="text-xs text-[#0B2340] font-mono font-bold bg-sky-50 dark:bg-sky-950/60 px-2.5 py-0.5 rounded border border-sky-200 dark:border-sky-800">
                  ID_CVP: {producto.idCvp || producto.codigoOriginal}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                  <ShieldCheck className="w-3 h-3" />
                  Modo Administrador
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                Modificar Producto del Catálogo
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {guardadoExitoso ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">Cambios Guardados con Éxito</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              El producto {producto.idProducto || producto.id} ha sido actualizado y registrado en la bitácora oficial de auditoría.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Banner aclaratorio institucional sobre número de serie */}
            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl text-amber-900 dark:text-amber-300 flex items-center justify-between gap-2">
              <span>
                <strong>Aviso de Catálogo:</strong> En este catálogo maestro solo se identifican modelos, marcas y especificaciones. El número de serie físico no aplica aquí (se asigna a cada equipo en el módulo de Inventario Físico).
              </span>
            </div>

            {/* Identificadores oficiales */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">ID_Producto (Clave de Modelo/Marca)</label>
                <input
                  type="text"
                  disabled
                  value={producto.idProducto || producto.id}
                  className="mt-1 w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">ID_CVP (Clave Oficial de Agrupación)</label>
                <input
                  type="text"
                  disabled
                  value={producto.idCvp || producto.codigoOriginal}
                  className="mt-1 w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-[#0B2340] font-mono font-bold"
                />
              </div>
            </div>

            {/* Nombre Estandarizado */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                Nombre Estandarizado del Producto *
              </label>
              <input
                type="text"
                required
                value={formData.nombreEstandarizado || ''}
                onChange={(e) => handleChange('nombreEstandarizado', e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
              />
            </div>

            {/* Marca, Modelo y Estado */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Marca</label>
                <input
                  type="text"
                  value={formData.marca || ''}
                  onChange={(e) => handleChange('marca', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Modelo / Versión</label>
                <input
                  type="text"
                  value={formData.modelo || ''}
                  onChange={(e) => handleChange('modelo', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Estado</label>
                <select
                  value={formData.estado || 'Activo'}
                  onChange={(e) => handleChange('estado', e.target.value as EstadoProducto)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium"
                >
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo (Baja lógica)</option>
                  <option value="Pendiente de Definición">Pendiente de Definición</option>
                </select>
              </div>
            </div>

            {/* Clasificación: Categoría, Subcategoría y Familia */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Categoría</label>
                <input
                  type="text"
                  value={formData.categoria || ''}
                  onChange={(e) => handleChange('categoria', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Subcategoría</label>
                <input
                  type="text"
                  value={formData.subcategoria || ''}
                  onChange={(e) => handleChange('subcategoria', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Familia</label>
                <input
                  type="text"
                  value={formData.familia || ''}
                  onChange={(e) => handleChange('familia', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Unidad Base, Presentación y Registro Sanitario */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Unidad de Medida Base</label>
                <input
                  type="text"
                  value={formData.unidadMedida || ''}
                  onChange={(e) => handleChange('unidadMedida', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Presentación</label>
                <input
                  type="text"
                  value={formData.presentacion || ''}
                  onChange={(e) => handleChange('presentacion', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Registro Sanitario (COFEPRIS)</label>
                <input
                  type="text"
                  value={formData.registroSanitario || ''}
                  onChange={(e) => handleChange('registroSanitario', e.target.value)}
                  placeholder="ej. 0146E2017 SSA o N/A"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            {/* Tipo de Producto y Control */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Tipo de Bien / Producto</label>
                <input
                  type="text"
                  value={formData.tipoProducto || ''}
                  onChange={(e) => handleChange('tipoProducto', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Tipo de Control</label>
                <input
                  type="text"
                  value={formData.tipoControl || ''}
                  onChange={(e) => handleChange('tipoControl', e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Fotografía / Imagen del Producto */}
            <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-[#0B2340]" />
                  Fotografía / Imagen del Producto (JPG o PNG)
                </label>
                {formData.evidenciaImagen && (
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, evidenciaImagen: '' }))}
                    className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Quitar imagen
                  </button>
                )}
              </div>

              {formData.evidenciaImagen ? (
                <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="w-24 h-24 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={formData.evidenciaImagen}
                      alt="Vista previa del producto"
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <div className="space-y-2 flex-1">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Fotografía del producto cargada
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Esta imagen se mostrará en el catálogo maestro y en el registro de inventario físico.
                    </p>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-[#0B2340] hover:bg-sky-100 dark:hover:bg-sky-900 border border-sky-200 dark:border-sky-800 text-xs font-semibold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Cambiar imagen (.jpg, .png)</span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file);
                        }}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0B2340] dark:hover:border-sky-500 rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer bg-white dark:bg-slate-900/50 transition-colors group">
                  <div className="w-10 h-10 rounded-full bg-sky-50 dark:bg-sky-950/80 group-hover:bg-sky-100 text-[#0B2340] flex items-center justify-center mb-2 transition-colors">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-[#0B2340]">
                    Haz clic para seleccionar o arrastra una imagen aquí
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    Formatos soportados: JPG, PNG o WebP (máx. 8 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file);
                    }}
                  />
                </label>
              )}
            </div>

            {/* Observaciones */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Observaciones Técnicas</label>
              <textarea
                rows={2}
                value={formData.observaciones || ''}
                onChange={(e) => handleChange('observaciones', e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            {/* Footer buttons */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0B2340] hover:bg-sky-700 text-white font-bold flex items-center gap-2 shadow-xs transition-colors"
              >
                <Save className="w-4 h-4" />
                Guardar Modificaciones
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
