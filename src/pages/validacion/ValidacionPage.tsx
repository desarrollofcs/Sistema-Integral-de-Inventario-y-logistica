/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useSolicitudes } from '../../context/SolicitudesContext';
import { useAuth } from '../../context/AuthContext';
import { Solicitud } from '../../types/solicitudes';
import { ValidacionKpiCards } from './components/ValidacionKpiCards';
import { ValidacionFiltros, FiltrosValidacionState } from './components/ValidacionFiltros';
import { ValidacionTabla } from './components/ValidacionTabla';
import { ModalDictamenValidacion } from './components/ModalDictamenValidacion';
import { ModalDetalleValidacion } from './components/ModalDetalleValidacion';
import { HistorialSolicitudModal } from '../solicitudes/components/HistorialSolicitudModal';
import { ValidacionService } from '../../services/validacionService';
import { PageHeader, SideCard } from '../../components/siil/ui';

export const ValidacionPage: React.FC = () => {
  const { solicitudes, actualizarSolicitud } = useSolicitudes();
  const { user } = useAuth();
  const puedeValidar = ValidacionService.puedeValidarSolicitudes(user);

  // Solicitudes recibidas en validación (excluyendo borradores)
  const solicitudesRecibidas = useMemo(() => {
    return solicitudes.filter((s) => s.estado !== 'Borrador');
  }, [solicitudes]);

  // Filtros state
  const [filtros, setFiltros] = useState<FiltrosValidacionState>({
    busqueda: '',
    estado: '',
    prioridad: '',
    tipo: '',
    institucion: '',
    entidad: '',
    fechaInicio: '',
    fechaFin: '',
  });

  // Modal states
  const [solicitudEnDictamen, setSolicitudEnDictamen] = useState<Solicitud | null>(null);
  const [solicitudEnDetalle, setSolicitudEnDetalle] = useState<Solicitud | null>(null);
  const [solicitudEnHistorial, setSolicitudEnHistorial] = useState<Solicitud | null>(null);

  // Update filters helper
  const handleUpdateFiltros = (nuevos: Partial<FiltrosValidacionState>) => {
    setFiltros((prev) => ({ ...prev, ...nuevos }));
  };

  const handleLimpiarFiltros = () => {
    setFiltros({
      busqueda: '',
      estado: '',
      prioridad: '',
      tipo: '',
      institucion: '',
      entidad: '',
      fechaInicio: '',
      fechaFin: '',
    });
  };

  // Filter logic
  const solicitudesFiltradas = useMemo(() => {
    return solicitudesRecibidas.filter((s) => {
      if (filtros.busqueda.trim()) {
        const term = filtros.busqueda.toLowerCase().trim();
        const matchFolio = (s.folio || '').toLowerCase().includes(term);
        const matchInst = (s.institucion || '').toLowerCase().includes(term);
        const matchEnt = (s.entidadFederativa || '').toLowerCase().includes(term);
        const matchSol = (s.solicitanteNombre || '').toLowerCase().includes(term);
        const matchConsec = (s.consecutivoInterno || '').toLowerCase().includes(term);

        if (!matchFolio && !matchInst && !matchEnt && !matchSol && !matchConsec) {
          return false;
        }
      }

      if (filtros.estado && s.estado !== filtros.estado) {
        return false;
      }
      if (filtros.prioridad && s.prioridad !== filtros.prioridad) {
        return false;
      }
      if (filtros.tipo && s.tipoSolicitud !== filtros.tipo) {
        return false;
      }
      if (filtros.institucion && s.institucion !== filtros.institucion) {
        return false;
      }
      if (filtros.entidad && s.entidadFederativa !== filtros.entidad) {
        return false;
      }
      if (filtros.fechaInicio && s.fechaSolicitud < filtros.fechaInicio) {
        return false;
      }
      if (filtros.fechaFin && s.fechaSolicitud > filtros.fechaFin) {
        return false;
      }

      return true;
    });
  }, [solicitudesRecibidas, filtros]);

  // Handle start/continue dictamen through ValidacionService check
  const handleIniciarRevision = (solicitud: Solicitud) => {
    const revRes = ValidacionService.iniciarRevisionLogistica(solicitud, user);
    if (!revRes.exito) {
      alert(revRes.error || 'No cuenta con permisos para iniciar la revisión de esta solicitud.');
      return;
    }

    if (solicitud.estado === 'Pendiente de validación') {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const updated = actualizarSolicitud(
        solicitud.id,
        {
          estado: 'En revisión',
          historial: [
            ...(solicitud.historial || []),
            {
              id: `HIST-REV-${Date.now()}`,
              fechaHora: nowStr,
              usuario: user?.name || 'Validador Logístico',
              accion: 'Inicio de revisión y dictamen técnico de validación',
              estadoAnterior: 'Pendiente de validación',
              estadoNuevo: 'En revisión',
              observaciones: 'El validador autorizado abrió la solicitud e inició el proceso de dictamen técnico.',
            },
          ],
        },
        false
      );

      setSolicitudEnDictamen(updated || solicitud);
    } else {
      setSolicitudEnDictamen(solicitud);
    }
  };

  return (
    <div className="siil-cat flex flex-col gap-6 pb-12">
      <PageHeader
        miga={['Gestión de solicitudes', 'Validación']}
        chip={{ icon: ShieldCheck, label: 'SIIL — Sección 3: Validación de Solicitudes' }}
        titulo="Validación de Solicitudes"
        descripcion="Revisa las solicitudes pendientes de autorización y verifica su justificación, prioridad, disponibilidad e información presupuestal. Validación de existencias reales, conciliación por bodegas y despacho logístico."
        aside={
          <SideCard etiqueta="Sesión de dictamen" titulo={user?.name || 'Enrique Juárez Mora'} className="flex-[1_1_280px]">
            <div className="truncate font-mono text-xs opacity-75">{user?.email || 'ejmora@fundacioncarlosslim.org'}</div>
            <div className={`flex items-center gap-2 text-[13px] font-bold ${puedeValidar ? 'text-[#8FBFE3]' : 'text-amber-300'}`}>
              <span className={`h-2 w-2 rounded-full ${puedeValidar ? 'bg-[#8FBFE3]' : 'bg-amber-400'}`} />
              {puedeValidar ? 'Privilegios de dictamen y despacho autorizados' : '🔒 Consulta'}
            </div>
          </SideCard>
        }
      >
        <div className="text-[13px] text-slate-600 dark:text-slate-300">
          Administradores Autorizados:{' '}
          <strong className="text-[#0E2A47] dark:text-white">Víctor Belmont Morales & Enrique Juárez Mora</strong>
        </div>
      </PageHeader>

      {/* KPI Cards section */}
      <ValidacionKpiCards
        solicitudesRecibidas={solicitudesRecibidas}
        estadoFiltroActivo={filtros.estado}
        onSeleccionarEstado={(est) => handleUpdateFiltros({ estado: est })}
      />

      {/* Filters section */}
      <ValidacionFiltros
        filtros={filtros}
        onChangeFiltros={handleUpdateFiltros}
        onLimpiarFiltros={handleLimpiarFiltros}
        totalFiltradas={solicitudesFiltradas.length}
        totalGlobal={solicitudesRecibidas.length}
      />

      {/* Main Table section */}
      <ValidacionTabla
        solicitudes={solicitudesFiltradas}
        onIniciarRevision={handleIniciarRevision}
        onVerDetalle={(s) => setSolicitudEnDetalle(s)}
        onVerHistorial={(s) => setSolicitudEnHistorial(s)}
      />

      {/* Modals */}
      {solicitudEnDictamen && (
        <ModalDictamenValidacion
          isOpen={Boolean(solicitudEnDictamen)}
          onClose={() => setSolicitudEnDictamen(null)}
          solicitud={solicitudEnDictamen}
        />
      )}

      {solicitudEnDetalle && (
        <ModalDetalleValidacion
          isOpen={Boolean(solicitudEnDetalle)}
          onClose={() => setSolicitudEnDetalle(null)}
          solicitud={solicitudEnDetalle}
          onVerHistorial={(s) => {
            setSolicitudEnDetalle(null);
            setSolicitudEnHistorial(s);
          }}
        />
      )}

      {solicitudEnHistorial && (
        <HistorialSolicitudModal
          isOpen={Boolean(solicitudEnHistorial)}
          onClose={() => setSolicitudEnHistorial(null)}
          solicitud={solicitudEnHistorial}
        />
      )}
    </div>
  );
};
