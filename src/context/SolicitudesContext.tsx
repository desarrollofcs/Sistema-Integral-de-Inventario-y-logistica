import React, { createContext, useContext, useState, useEffect } from 'react';
import { Solicitud, AutoridadValidacion } from '../types/solicitudes';
import * as solicitudesService from '../services/solicitudesService';

interface SolicitudesContextType {
  solicitudes: Solicitud[];
  solicitudSeleccionada: Solicitud | null;
  setSolicitudSeleccionada: (sol: Solicitud | null) => void;
  cargarSolicitudes: () => void;
  crearSolicitud: (solData: Partial<Solicitud>, enviar?: boolean) => Solicitud;
  actualizarSolicitud: (id: string, updates: Partial<Solicitud>, enviar?: boolean) => Solicitud;
  previsualizarSiguienteFolio: (arg1?: string, arg2?: string, arg3?: string) => string;
  validarPorDireccion: (
    solicitudId: string,
    datos: {
      autoridad: AutoridadValidacion;
      usuarioRegistra: string;
      resultado: 'Validada' | 'No validada';
      observaciones?: string;
      evidenciaUrl?: string;
    }
  ) => void;
}

const SolicitudesContext = createContext<SolicitudesContextType | undefined>(undefined);

export const SolicitudesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState<Solicitud | null>(null);

  const cargarSolicitudes = () => {
    const data = solicitudesService.obtenerSolicitudes();
    setSolicitudes(data);
    if (solicitudSeleccionada) {
      const act = data.find((s) => s.id === solicitudSeleccionada.id);
      if (act) setSolicitudSeleccionada(act);
    }
  };

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const crearSolicitud = (solData: Partial<Solicitud>, enviar: boolean = false): Solicitud => {
    const res = solicitudesService.crearSolicitud(solData, enviar);
    cargarSolicitudes();
    return res;
  };

  const actualizarSolicitud = (id: string, updates: Partial<Solicitud>, enviar: boolean = false): Solicitud => {
    const res = solicitudesService.actualizarSolicitud(id, updates, enviar);
    cargarSolicitudes();
    return res;
  };

  const previsualizarSiguienteFolio = (arg1?: string, arg2?: string, arg3?: string): string => {
    let entidad = arg2;
    let inst = arg1;
    let fecha = arg3;

    if (arg1 && (arg1.includes('Oaxaca') || arg1.includes('Chiapas') || arg1.includes('Veracruz') || arg1.includes('México') || arg1.includes('Jalisco') || arg1.includes('Puebla'))) {
      entidad = arg1;
      inst = arg2;
    }

    return solicitudesService.generarFolioSolicitud(entidad || 'Ciudad de México', inst || 'IMSS BIENESTAR', fecha);
  };

  const validarPorDireccion = (
    solicitudId: string,
    datos: {
      autoridad: AutoridadValidacion;
      usuarioRegistra: string;
      resultado: 'Validada' | 'No validada';
      observaciones?: string;
      evidenciaUrl?: string;
    }
  ) => {
    const res = solicitudesService.registrarDictamenDireccion(solicitudId, datos);
    cargarSolicitudes();
    setSolicitudSeleccionada(res);
  };

  return (
    <SolicitudesContext.Provider
      value={{
        solicitudes,
        solicitudSeleccionada,
        setSolicitudSeleccionada,
        cargarSolicitudes,
        crearSolicitud,
        actualizarSolicitud,
        previsualizarSiguienteFolio,
        validarPorDireccion,
      }}
    >
      {children}
    </SolicitudesContext.Provider>
  );
};

export const useSolicitudes = () => {
  const ctx = useContext(SolicitudesContext);
  if (!ctx) throw new Error('useSolicitudes debe usarse dentro de SolicitudesProvider');
  return ctx;
};
