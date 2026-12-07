/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CluesRecord {
  // Primary identifier
  clues: string; // CLUES (Clave Única de Establecimientos de Salud) - Unique ID

  // Institución
  claveInstitucion: string;
  nombreInstitucion: string;

  // Ubicación Geográfica
  claveEntidad: string;
  entidad: string;
  claveMunicipio: string;
  municipio: string;
  claveLocalidad: string;
  localidad: string;
  claveJurisdiccion: string;
  jurisdiccion: string;

  // Clasificación y Tipología
  claveTipoEstablecimiento: string;
  nombreTipoEstablecimiento: string;
  claveTipologia: string;
  nombreTipologia: string;
  claveSubtipologia: string;
  nombreSubtipologia: string;

  // Identificación de la Unidad
  nombreUnidad: string;
  nombreComercial: string;

  // Domicilio
  claveTipoVialidad: string;
  tipoVialidad: string;
  vialidad: string;
  numeroExterior: string;
  numeroInterior: string;
  claveTipoAsentamiento: string;
  tipoAsentamiento: string;
  asentamiento: string;
  codigoPostal: string;
  referenciasDomicilio: string;

  // Operación y Nivel de Atención
  claveEstatusOperacion: string;
  estatusOperacion: string; // e.g. 'EN OPERACIÓN', 'FUERA DE OPERACIÓN', 'EN CONSTRUCCIÓN', 'PENDIENTE'
  claveNivelAtencion: string;
  nivelAtencion: string; // e.g. 'PRIMER NIVEL', 'SEGUNDO NIVEL', 'TERCER NIVEL', 'NO APLICA'
  claveEstratoUnidad: string;
  estratoUnidad: string;

  // Georreferenciación
  latitud: number;
  longitud: number;

  // Control Interno SIIL
  activo: boolean; // Soft activation / deactivation flag
  fechaRegistro?: string;
  fechaActualizacion?: string;
  usuarioActualizacion?: string;

  // 4. Contacto y Responsable de la Unidad
  contactoNombre?: string;
  contactoCargo?: string;
  contactoTelefono?: string;
  contactoCelular?: string;
  contactoEmail?: string;
  contactoFechaInicio?: string;
  historialContactos?: CluesContacto[];
}

export interface CluesContacto {
  id: string;
  nombre: string;
  cargo: string;
  telefono: string;
  celular: string;
  email: string;
  fechaInicio: string;
  fechaFin?: string;
  registradoPor?: string;
}

export interface FiltrosCluesState {
  busqueda: string;
  estatusOperacion: string;
  nivelAtencion: string;
  tipoEstablecimiento: string;
  entidad: string;
  institucion: string;
  soloActivos: boolean | 'todos';
}

export interface EstadisticasClues {
  total: number;
  enOperacion: number;
  fueraOperacion: number;
  activos: number;
  inactivos: number;
  primerNivel: number;
  segundoNivel: number;
  tercerNivel: number;
  entidadesUnicas: number;
}

/**
 * Helper para validar si un estatus de operación corresponde a una unidad en funcionamiento operativo.
 */
export const isEstatusOperativo = (estatus?: string): boolean => {
  if (!estatus) return true;
  const norm = estatus.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  if (
    norm.includes('FUERA') ||
    norm.includes('INACT') ||
    norm.includes('NO OPERA') ||
    norm.includes('BAJA') ||
    norm.includes('SUSPEND') ||
    norm.includes('CIERRE')
  ) {
    return false;
  }
  return (
    norm.includes('OPERAC') ||
    norm.includes('OPERAT') ||
    norm === 'ACTIVO' ||
    norm.includes('EN OPERACION') ||
    norm === 'SI' ||
    norm.length === 0
  );
};
