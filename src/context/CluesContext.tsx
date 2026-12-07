/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { CluesRecord, EstadisticasClues, isEstatusOperativo } from '../types/clues';
import { safeSetItem } from '../utils/safeStorage';

interface CluesContextType {
  cluesRecords: CluesRecord[];
  estadisticas: EstadisticasClues;
  agregarClues: (record: Omit<CluesRecord, 'fechaRegistro' | 'fechaActualizacion'>, usuario?: string) => { success: boolean; message: string; data?: CluesRecord };
  actualizarClues: (cluesId: string, record: Partial<CluesRecord>, usuario?: string) => { success: boolean; message: string };
  toggleEstatusActivo: (cluesId: string, usuario?: string) => void;
  importarMasivo: (records: Partial<CluesRecord>[], usuario?: string) => { creados: number; actualizados: number; ignorados: number; errores: string[] };
  obtenerCluesPorId: (cluesId: string) => CluesRecord | undefined;
  vaciarCatalogoClues: () => void;
  resetearCatalogosDefault: () => void;
}

const STORAGE_CLUES_KEY = 'siil_catalogo_clues_v2_empty';

const CluesContext = createContext<CluesContextType | undefined>(undefined);

export const CluesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cluesRecords, setCluesRecords] = useState<CluesRecord[]>(() => {
    try {
      // Remove legacy storage v1 key that held seed records
      localStorage.removeItem('siil_catalogo_clues_v1');

      const saved = localStorage.getItem(STORAGE_CLUES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error al cargar Catálogo CLUES de localStorage', e);
    }
    return [];
  });

  // Safe persistence
  useEffect(() => {
    safeSetItem(STORAGE_CLUES_KEY, JSON.stringify(cluesRecords));
  }, [cluesRecords]);

  // Statistics calculation
  const estadisticas = useMemo<EstadisticasClues>(() => {
    const total = cluesRecords.length;
    const enOperacion = cluesRecords.filter((r) => isEstatusOperativo(r.estatusOperacion)).length;
    const fueraOperacion = total - enOperacion;
    const activos = cluesRecords.filter((r) => r.activo).length;
    const inactivos = total - activos;
    const primerNivel = cluesRecords.filter((r) => r.nivelAtencion?.toUpperCase().includes('PRIMER')).length;
    const segundoNivel = cluesRecords.filter((r) => r.nivelAtencion?.toUpperCase().includes('SEGUNDO')).length;
    const tercerNivel = cluesRecords.filter((r) => r.nivelAtencion?.toUpperCase().includes('TERCER')).length;
    const entidadesUnicas = new Set(cluesRecords.map((r) => r.entidad?.trim()).filter(Boolean)).size;

    return {
      total,
      enOperacion,
      fueraOperacion,
      activos,
      inactivos,
      primerNivel,
      segundoNivel,
      tercerNivel,
      entidadesUnicas,
    };
  }, [cluesRecords]);

  const obtenerCluesPorId = (cluesId: string): CluesRecord | undefined => {
    if (!cluesId) return undefined;
    const cleanId = cluesId.trim().toUpperCase();
    return cluesRecords.find((r) => r.clues.trim().toUpperCase() === cleanId);
  };

  const agregarClues = (
    recordInput: Omit<CluesRecord, 'fechaRegistro' | 'fechaActualizacion'>,
    usuario: string = 'Usuario SIIL'
  ): { success: boolean; message: string; data?: CluesRecord } => {
    const cleanClues = (recordInput.clues || '').trim().toUpperCase();

    if (!cleanClues) {
      return { success: false, message: 'La clave CLUES es obligatoria.' };
    }

    if (obtenerCluesPorId(cleanClues)) {
      return { success: false, message: `La CLUES '${cleanClues}' ya existe en el catálogo.` };
    }

    if (!recordInput.nombreUnidad?.trim()) {
      return { success: false, message: 'El Nombre de la Unidad es obligatorio.' };
    }

    if (!recordInput.nombreInstitucion?.trim()) {
      return { success: false, message: 'El Nombre de la Institución es obligatorio.' };
    }

    if (!recordInput.entidad?.trim()) {
      return { success: false, message: 'La Entidad federativa es obligatoria.' };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const nuevoRegistro: CluesRecord = {
      clues: cleanClues,
      claveInstitucion: recordInput.claveInstitucion?.trim() || '',
      nombreInstitucion: recordInput.nombreInstitucion?.trim() || '',
      claveEntidad: recordInput.claveEntidad?.trim() || '',
      entidad: recordInput.entidad?.trim() || '',
      claveMunicipio: recordInput.claveMunicipio?.trim() || '',
      municipio: recordInput.municipio?.trim() || '',
      claveLocalidad: recordInput.claveLocalidad?.trim() || '',
      localidad: recordInput.localidad?.trim() || '',
      claveJurisdiccion: recordInput.claveJurisdiccion?.trim() || '',
      jurisdiccion: recordInput.jurisdiccion?.trim() || '',
      claveTipoEstablecimiento: recordInput.claveTipoEstablecimiento?.trim() || '',
      nombreTipoEstablecimiento: recordInput.nombreTipoEstablecimiento?.trim() || 'NO ESPECIFICADO',
      claveTipologia: recordInput.claveTipologia?.trim() || '',
      nombreTipologia: recordInput.nombreTipologia?.trim() || '',
      claveSubtipologia: recordInput.claveSubtipologia?.trim() || '',
      nombreSubtipologia: recordInput.nombreSubtipologia?.trim() || '',
      nombreUnidad: recordInput.nombreUnidad?.trim() || '',
      nombreComercial: recordInput.nombreComercial?.trim() || recordInput.nombreUnidad?.trim() || '',
      claveTipoVialidad: recordInput.claveTipoVialidad?.trim() || '',
      tipoVialidad: recordInput.tipoVialidad?.trim() || 'CALLE',
      vialidad: recordInput.vialidad?.trim() || '',
      numeroExterior: recordInput.numeroExterior?.trim() || 'S/N',
      numeroInterior: recordInput.numeroInterior?.trim() || 'S/N',
      claveTipoAsentamiento: recordInput.claveTipoAsentamiento?.trim() || '',
      tipoAsentamiento: recordInput.tipoAsentamiento?.trim() || 'COLONIA',
      asentamiento: recordInput.asentamiento?.trim() || '',
      codigoPostal: recordInput.codigoPostal?.trim() || '',
      referenciasDomicilio: recordInput.referenciasDomicilio?.trim() || '',
      claveEstatusOperacion: recordInput.claveEstatusOperacion?.trim() || '01',
      estatusOperacion: recordInput.estatusOperacion?.trim() || 'EN OPERACIÓN',
      claveNivelAtencion: recordInput.claveNivelAtencion?.trim() || '01',
      nivelAtencion: recordInput.nivelAtencion?.trim() || 'PRIMER NIVEL',
      claveEstratoUnidad: recordInput.claveEstratoUnidad?.trim() || '',
      estratoUnidad: recordInput.estratoUnidad?.trim() || 'URBANO',
      latitud: typeof recordInput.latitud === 'number' && !isNaN(recordInput.latitud) ? recordInput.latitud : 0,
      longitud: typeof recordInput.longitud === 'number' && !isNaN(recordInput.longitud) ? recordInput.longitud : 0,
      activo: recordInput.activo !== undefined ? recordInput.activo : true,
      fechaRegistro: nowStr,
      fechaActualizacion: nowStr,
      usuarioActualizacion: usuario,
    };

    setCluesRecords((prev) => [nuevoRegistro, ...prev]);

    return {
      success: true,
      message: `La CLUES '${cleanClues}' se registró correctamente.`,
      data: nuevoRegistro,
    };
  };

  const actualizarClues = (
    cluesId: string,
    datos: Partial<CluesRecord>,
    usuario: string = 'Usuario SIIL'
  ): { success: boolean; message: string } => {
    const cleanId = (cluesId || '').trim().toUpperCase();
    const index = cluesRecords.findIndex((r) => r.clues.trim().toUpperCase() === cleanId);

    if (index === -1) {
      return { success: false, message: `No se encontró la CLUES '${cleanId}'.` };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    setCluesRecords((prev) =>
      prev.map((r) => {
        if (r.clues.trim().toUpperCase() !== cleanId) return r;

        let historialActualizado = r.historialContactos || [];
        const nuevoNombre = datos.contactoNombre?.trim();
        const viejoNombre = r.contactoNombre?.trim();

        if (nuevoNombre && viejoNombre && nuevoNombre.toLowerCase() !== viejoNombre.toLowerCase()) {
          historialActualizado = [
            {
              id: `hist-cont-${Date.now()}`,
              nombre: viejoNombre,
              cargo: r.contactoCargo || 'N/A',
              telefono: r.contactoTelefono || 'N/A',
              celular: r.contactoCelular || 'N/A',
              email: r.contactoEmail || 'N/A',
              fechaInicio: r.contactoFechaInicio || 'N/A',
              fechaFin: nowStr,
              registradoPor: usuario,
            },
            ...historialActualizado,
          ];
        }

        return {
          ...r,
          ...datos,
          historialContactos: historialActualizado,
          clues: cleanId, // Prevent changing CLUES primary key accidentally
          fechaActualizacion: nowStr,
          usuarioActualizacion: usuario,
        };
      })
    );

    return { success: true, message: `Registro CLUES '${cleanId}' actualizado con éxito.` };
  };

  const toggleEstatusActivo = (cluesId: string, usuario: string = 'Usuario SIIL') => {
    const cleanId = (cluesId || '').trim().toUpperCase();
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    setCluesRecords((prev) =>
      prev.map((r) => {
        if (r.clues.trim().toUpperCase() !== cleanId) return r;
        const nuevoActivo = !r.activo;
        return {
          ...r,
          activo: nuevoActivo,
          estatusOperacion: nuevoActivo ? 'EN OPERACIÓN' : 'FUERA DE OPERACIÓN',
          claveEstatusOperacion: nuevoActivo ? '01' : '02',
          fechaActualizacion: nowStr,
          usuarioActualizacion: usuario,
        };
      })
    );
  };

  const importarMasivo = (
    nuevosRegistros: Partial<CluesRecord>[],
    usuario: string = 'Usuario SIIL'
  ): { creados: number; actualizados: number; ignorados: number; errores: string[] } => {
    let creados = 0;
    let actualizados = 0;
    let ignorados = 0;
    const errores: string[] = [];
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    setCluesRecords((prev) => {
      const copyMap = new Map(prev.map((item) => [item.clues.trim().toUpperCase(), { ...item }]));

      nuevosRegistros.forEach((raw, idx) => {
        const rawClues = (raw.clues || '').toString().trim().toUpperCase();

        if (!rawClues) {
          errores.push(`Fila ${idx + 1}: CLUES vacía o no válida.`);
          ignorados++;
          return;
        }

        const nombreUnidad = (raw.nombreUnidad || '').toString().trim();
        const nombreInstitucion = (raw.nombreInstitucion || '').toString().trim();
        const entidad = (raw.entidad || '').toString().trim();

        if (!nombreUnidad || !nombreInstitucion || !entidad) {
          errores.push(`Fila ${idx + 1} (${rawClues}): Campos obligatorios faltantes (Nombre Unidad, Institución o Entidad).`);
          ignorados++;
          return;
        }

        const parseNum = (val: any) => {
          if (typeof val === 'number') return isNaN(val) ? 0 : val;
          if (typeof val === 'string') {
            const parsed = parseFloat(val);
            return isNaN(parsed) ? 0 : parsed;
          }
          return 0;
        };

        const existing = copyMap.get(rawClues);

        if (existing) {
          // Update existing
          copyMap.set(rawClues, {
            ...existing,
            ...raw,
            clues: rawClues,
            claveInstitucion: (raw.claveInstitucion || existing.claveInstitucion || '').toString(),
            nombreInstitucion: (nombreInstitucion || existing.nombreInstitucion).toString(),
            claveEntidad: (raw.claveEntidad || existing.claveEntidad || '').toString(),
            entidad: (entidad || existing.entidad).toString(),
            claveMunicipio: (raw.claveMunicipio || existing.claveMunicipio || '').toString(),
            municipio: (raw.municipio || existing.municipio || '').toString(),
            claveLocalidad: (raw.claveLocalidad || existing.claveLocalidad || '').toString(),
            localidad: (raw.localidad || existing.localidad || '').toString(),
            nombreUnidad: (nombreUnidad || existing.nombreUnidad).toString(),
            latitud: parseNum(raw.latitud !== undefined ? raw.latitud : existing.latitud),
            longitud: parseNum(raw.longitud !== undefined ? raw.longitud : existing.longitud),
            activo: raw.activo !== undefined ? Boolean(raw.activo) : existing.activo,
            fechaActualizacion: nowStr,
            usuarioActualizacion: usuario,
          });
          actualizados++;
        } else {
          // Create new
          const nuevo: CluesRecord = {
            clues: rawClues,
            claveInstitucion: (raw.claveInstitucion || '').toString(),
            nombreInstitucion: nombreInstitucion,
            claveEntidad: (raw.claveEntidad || '').toString(),
            entidad: entidad,
            claveMunicipio: (raw.claveMunicipio || '').toString(),
            municipio: (raw.municipio || '').toString(),
            claveLocalidad: (raw.claveLocalidad || '').toString(),
            localidad: (raw.localidad || '').toString(),
            claveJurisdiccion: (raw.claveJurisdiccion || '').toString(),
            jurisdiccion: (raw.jurisdiccion || '').toString(),
            claveTipoEstablecimiento: (raw.claveTipoEstablecimiento || '').toString(),
            nombreTipoEstablecimiento: (raw.nombreTipoEstablecimiento || 'NO ESPECIFICADO').toString(),
            claveTipologia: (raw.claveTipologia || '').toString(),
            nombreTipologia: (raw.nombreTipologia || '').toString(),
            claveSubtipologia: (raw.claveSubtipologia || '').toString(),
            nombreSubtipologia: (raw.nombreSubtipologia || '').toString(),
            nombreUnidad: nombreUnidad,
            nombreComercial: (raw.nombreComercial || nombreUnidad).toString(),
            claveTipoVialidad: (raw.claveTipoVialidad || '').toString(),
            tipoVialidad: (raw.tipoVialidad || 'CALLE').toString(),
            vialidad: (raw.vialidad || '').toString(),
            numeroExterior: (raw.numeroExterior || 'S/N').toString(),
            numeroInterior: (raw.numeroInterior || 'S/N').toString(),
            claveTipoAsentamiento: (raw.claveTipoAsentamiento || '').toString(),
            tipoAsentamiento: (raw.tipoAsentamiento || 'COLONIA').toString(),
            asentamiento: (raw.asentamiento || '').toString(),
            codigoPostal: (raw.codigoPostal || '').toString(),
            referenciasDomicilio: (raw.referenciasDomicilio || '').toString(),
            claveEstatusOperacion: (raw.claveEstatusOperacion || '01').toString(),
            estatusOperacion: (raw.estatusOperacion || 'EN OPERACIÓN').toString(),
            claveNivelAtencion: (raw.claveNivelAtencion || '01').toString(),
            nivelAtencion: (raw.nivelAtencion || 'PRIMER NIVEL').toString(),
            claveEstratoUnidad: (raw.claveEstratoUnidad || '').toString(),
            estratoUnidad: (raw.estratoUnidad || 'URBANO').toString(),
            latitud: parseNum(raw.latitud),
            longitud: parseNum(raw.longitud),
            activo: raw.activo !== undefined ? Boolean(raw.activo) : true,
            fechaRegistro: nowStr,
            fechaActualizacion: nowStr,
            usuarioActualizacion: usuario,
          };
          copyMap.set(rawClues, nuevo);
          creados++;
        }
      });

      return Array.from(copyMap.values());
    });

    return { creados, actualizados, ignorados, errores };
  };

  const vaciarCatalogoClues = () => {
    setCluesRecords([]);
    try {
      localStorage.removeItem('siil_catalogo_clues_v1');
      localStorage.setItem(STORAGE_CLUES_KEY, JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
  };

  const resetearCatalogosDefault = () => {
    setCluesRecords([]);
    try {
      localStorage.removeItem('siil_catalogo_clues_v1');
      localStorage.setItem(STORAGE_CLUES_KEY, JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <CluesContext.Provider
      value={{
        cluesRecords,
        estadisticas,
        agregarClues,
        actualizarClues,
        toggleEstatusActivo,
        importarMasivo,
        obtenerCluesPorId,
        vaciarCatalogoClues,
        resetearCatalogosDefault,
      }}
    >
      {children}
    </CluesContext.Provider>
  );
};

export const useClues = () => {
  const context = useContext(CluesContext);
  if (!context) {
    throw new Error('useClues debe ser usado dentro de un CluesProvider');
  }
  return context;
};
