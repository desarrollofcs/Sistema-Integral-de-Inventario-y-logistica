/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArchivoAdjuntoInventario } from '../types/inventario';

export interface StorageValidationResult {
  valido: boolean;
  error?: string;
}

export interface StorageOptions {
  maxSizeMB?: number;
  tiposPermitidos?: string[];
}

const DEFAULT_MAX_SIZE_MB = 10;
const DEFAULT_TIPOS_PERMITIDOS = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

/**
 * Sanitiza nombres de archivos para evitar inyecciones, traversal de directorios o caracteres maliciosos
 */
export const sanitizarNombreArchivo = (nombre: string): string => {
  if (!nombre) return 'archivo_sin_nombre';
  // Extraer sólo el nombre base sin rutas
  const base = nombre.replace(/^.*[\\\/]/, '');
  // Reemplazar caracteres no alfanuméricos seguros
  const sanitizado = base
    .replace(/[^a-zA-Z0-9_\-\. ()]/g, '_')
    .replace(/\.{2,}/g, '.') // Evitar secuencias ..
    .trim();
  return sanitizado || 'documento_adjunto';
};

/**
 * Servicio desacoplado para gestión de almacenamiento seguro de documentos (Facturas, Acuses e Imágenes)
 * Actualmente implementa el adaptador local (Base64/dataURL) y está preparado para conectarse
 * a servicios en la nube (Cloud Storage, S3 o endpoint REST).
 */
export const StorageService = {
  validarArchivo(file: File, options?: StorageOptions): StorageValidationResult {
    const maxSizeMB = options?.maxSizeMB || DEFAULT_MAX_SIZE_MB;
    const tipos = options?.tiposPermitidos || DEFAULT_TIPOS_PERMITIDOS;

    const extensionValida = /\.(pdf|jpe?g|png|webp)$/i.test(file.name);
    if (!tipos.includes(file.type) && !extensionValida) {
      return {
        valido: false,
        error: 'Formato de archivo no permitido. Solo se aceptan documentos PDF e imágenes JPG, PNG o WebP.',
      };
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      return {
        valido: false,
        error: `El tamaño del archivo (${(file.size / (1024 * 1024)).toFixed(1)} MB) supera el límite máximo permitido de ${maxSizeMB} MB.`,
      };
    }

    return { valido: true };
  },

  /**
   * Procesa y genera un registro de archivo adjunto con metadatos sanitizados
   */
  async subirArchivo(
    file: File,
    options?: StorageOptions
  ): Promise<ArchivoAdjuntoInventario> {
    const validacion = this.validarArchivo(file, options);
    if (!validacion.valido) {
      throw new Error(validacion.error);
    }

    const nombreSeguro = sanitizarNombreArchivo(file.name);

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const adjunto: ArchivoAdjuntoInventario = {
          id: `ADJ-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          nombre: nombreSeguro,
          tipo: file.type || (nombreSeguro.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
          tamano: file.size,
          dataUrl,
          fechaSubida: new Date().toISOString(),
        };
        resolve(adjunto);
      };
      reader.onerror = () => {
        reject(new Error('Error de lectura al procesar el archivo seleccionado.'));
      };
      reader.readAsDataURL(file);
    });
  },

  formatearTamano(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  },
};
