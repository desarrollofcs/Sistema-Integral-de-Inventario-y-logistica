/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Truck } from 'lucide-react';
import { useSolicitudes } from '../../context/SolicitudesContext';
import { useInventario } from '../../context/InventarioContext';
import { useAuth } from '../../context/AuthContext';
import { EnviosProvider, useEnvios } from '../../context/EnviosContext';
import { Solicitud } from '../../types/solicitudes';
import { OrdenPreparacion, DespachoEnvio, FiltrosEnviosState } from '../../types/envios';
import { EnviosService } from '../../services/enviosService';

import { EnviosKpiCards } from './components/EnviosKpiCards';
import { EnviosFiltros } from './components/EnviosFiltros';
import { EnviosTabla } from './components/EnviosTabla';
import { ModalCrearOrdenPreparacion } from './components/ModalCrearOrdenPreparacion';
import { ModalPreparacionSurtido } from './components/ModalPreparacionSurtido';
import { ModalEmpaquetado } from './components/ModalEmpaquetado';
import { ModalVerificacionLogistica } from './components/ModalVerificacionLogistica';
import { ModalDespachoEnvio } from './components/ModalDespachoEnvio';
import { ModalDetalleEnvio } from './components/ModalDetalleEnvio';
import { ModalRegistrarIncidencia } from './components/ModalRegistrarIncidencia';
import { ModalEditarEnvio } from './components/ModalEditarEnvio';
import { PageHeader, SideCard } from '../../components/siil/ui';

const EnviosContent: React.FC = () => {
  const { solicitudes } = useSolicitudes();
  const { existencias } = useInventario();
  const { user } = useAuth();
  const {
    ordenes,
    envios,
    incidencias,
    crearOrdenPreparacion,
    actualizarSurtidoOrden,
    agregarPaqueteAOrden,
    eliminarPaqueteDeOrden,
    guardarVerificacionLogistica,
    confirmarDespachoEnvio,
    actualizarDespachoEnvio,
    registrarIncidencia,
  } = useEnvios();

  const permisos = EnviosService.puedeOperarEnvios(user);

  // Solicitudes autorizadas para logística
  const solicitudesAutorizadas = useMemo(() => {
    return solicitudes.filter(
      (s) => s.estado === 'Autorizada' || s.estado === 'Autorizada parcialmente'
    );
  }, [solicitudes]);

  // Filtros state
  const [filtros, setFiltros] = useState<FiltrosEnviosState>({
    busqueda: '',
    estadoOrden: '',
    etapaEnvio: '',
    institucion: '',
    entidad: '',
    fechaInicio: '',
    fechaFin: '',
  });

  // Modal states
  const [solicitudEnCreacion, setSolicitudEnCreacion] = useState<Solicitud | null>(null);
  const [solicitudEnSurtido, setSolicitudEnSurtido] = useState<{ sol: Solicitud; ord: OrdenPreparacion } | null>(null);
  const [solicitudEnEmpaque, setSolicitudEnEmpaque] = useState<{ sol: Solicitud; ord: OrdenPreparacion } | null>(null);
  const [solicitudEnVerificacion, setSolicitudEnVerificacion] = useState<{ sol: Solicitud; ord: OrdenPreparacion } | null>(null);
  const [solicitudEnDespacho, setSolicitudEnDespacho] = useState<{ sol: Solicitud; ord: OrdenPreparacion } | null>(null);
  const [solicitudEnDetalle, setSolicitudEnDetalle] = useState<{ sol: Solicitud; ord?: OrdenPreparacion; env?: DespachoEnvio } | null>(null);
  const [solicitudEnIncidencia, setSolicitudEnIncidencia] = useState<{ sol: Solicitud; ord?: OrdenPreparacion; env?: DespachoEnvio } | null>(null);
  const [envioEnEdicion, setEnvioEnEdicion] = useState<DespachoEnvio | null>(null);

  const handleUpdateFiltros = (nuevos: Partial<FiltrosEnviosState>) => {
    setFiltros((prev) => ({ ...prev, ...nuevos }));
  };

  const handleLimpiarFiltros = () => {
    setFiltros({
      busqueda: '',
      estadoOrden: '',
      etapaEnvio: '',
      institucion: '',
      entidad: '',
      fechaInicio: '',
      fechaFin: '',
    });
  };

  // Filtrado de la bandeja
  const solicitudesFiltradas = useMemo(() => {
    return solicitudesAutorizadas.filter((sol) => {
      const orden = ordenes.find((o) => (o.solicitudId === sol.id || o.solicitudId === sol.folio || o.id === sol.id) && o.estado !== 'Cancelada');
      const envio = envios.find((e) => e.solicitudId === sol.id || e.folioSolicitud === sol.folio || e.solicitudId === sol.folio || e.id === sol.id);

      // Búsqueda libre por folio, institucion, entidad, destinatario, guía
      if (filtros.busqueda.trim()) {
        const term = filtros.busqueda.toLowerCase().trim();
        const matchFolio = (sol.folio || '').toLowerCase().includes(term);
        const matchInst = (sol.institucion || '').toLowerCase().includes(term);
        const matchEnt = (sol.entidadFederativa || '').toLowerCase().includes(term);
        const matchDest = (sol.responsableDestinatario || sol.solicitanteNombre || '').toLowerCase().includes(term);
        const matchGuia = (envio?.numeroGuia || '').toLowerCase().includes(term);

        if (!matchFolio && !matchInst && !matchEnt && !matchDest && !matchGuia) {
          return false;
        }
      }

      // Filtro de estado
      if (filtros.estadoOrden) {
        if (filtros.estadoOrden === 'Pendiente' && orden) return false;
        if (filtros.estadoOrden !== 'Pendiente' && orden?.estado !== filtros.estadoOrden) return false;
      }

      // Filtro de entidad
      if (filtros.entidad && !sol.entidadFederativa.toLowerCase().includes(filtros.entidad.toLowerCase())) {
        return false;
      }

      // Filtro de fechas
      if (filtros.fechaInicio && sol.fechaSolicitud < filtros.fechaInicio) {
        return false;
      }
      if (filtros.fechaFin && sol.fechaSolicitud > filtros.fechaFin) {
        return false;
      }

      return true;
    });
  }, [solicitudesAutorizadas, ordenes, envios, filtros]);

  return (
    <div className="siil-cat flex flex-col gap-6 pb-12">
      <PageHeader
        miga={['Gestión logística', 'Envíos']}
        chip={{ icon: Truck, label: 'SIIL — Sección 4: Preparación y Envíos' }}
        titulo="Preparación y Envíos"
        descripcion="Prepara, empaqueta y despacha las solicitudes autorizadas. Registra el surtido en cero, verificaciones de logística, guías de transporte y la línea de tiempo de 4 etapas."
        aside={
          <SideCard etiqueta="Sesión logística" titulo={user?.name || 'Usuario SIIL'} className="flex-[1_1_280px]">
            <div className="text-xs opacity-75">{user?.role || 'Lector'}</div>
            <div className={`flex items-center gap-2 text-[13px] font-bold ${permisos.puedeOperar ? 'text-[#8FBFE3]' : 'text-amber-300'}`}>
              <span className={`h-2 w-2 rounded-full ${permisos.puedeOperar ? 'bg-[#8FBFE3]' : 'bg-amber-400'}`} />
              {permisos.puedeOperar ? 'Privilegios logísticos autorizados' : '🔒 Acceso de consulta sin permisos de operación'}
            </div>
          </SideCard>
        }
      />

      {/* KPI Cards */}
      <EnviosKpiCards
        solicitudesAutorizadas={solicitudesAutorizadas}
        ordenes={ordenes}
        envios={envios}
        incidencias={incidencias}
        filtroEstadoActivo={filtros.estadoOrden}
        onSeleccionarFiltroEstado={(st) => handleUpdateFiltros({ estadoOrden: st })}
      />

      {/* Filters */}
      <EnviosFiltros
        filtros={filtros}
        onChangeFiltros={handleUpdateFiltros}
        onLimpiarFiltros={handleLimpiarFiltros}
        totalFiltrados={solicitudesFiltradas.length}
        totalGlobal={solicitudesAutorizadas.length}
      />

      {/* Main Table */}
      <EnviosTabla
        solicitudesAutorizadas={solicitudesFiltradas}
        ordenes={ordenes}
        envios={envios}
        incidencias={incidencias}
        user={user}
        onIniciarPreparacion={(sol) => setSolicitudEnCreacion(sol)}
        onSurtirProductos={(sol, ord) => setSolicitudEnSurtido({ sol, ord })}
        onEmpaquetar={(sol, ord) => setSolicitudEnEmpaque({ sol, ord })}
        onVerificacionLogistica={(sol, ord) => setSolicitudEnVerificacion({ sol, ord })}
        onConfirmarDespacho={(sol, ord) => setSolicitudEnDespacho({ sol, ord })}
        onVerDetalle={(sol, ord, env) => setSolicitudEnDetalle({ sol, ord, env })}
        onReportarIncidencia={(sol, ord, env) => setSolicitudEnIncidencia({ sol, ord, env })}
        onEditarEnvio={(env) => setEnvioEnEdicion(env)}
      />

      {/* Modals */}
      {solicitudEnCreacion && (
        <ModalCrearOrdenPreparacion
          isOpen={Boolean(solicitudEnCreacion)}
          onClose={() => setSolicitudEnCreacion(null)}
          solicitud={solicitudEnCreacion}
          existencias={existencias}
          ordenesExistentes={ordenes}
          onConfirmarCreacion={(sol) => {
            crearOrdenPreparacion(sol, user?.name || 'Operador Logístico');
          }}
        />
      )}

      {solicitudEnSurtido && (
        <ModalPreparacionSurtido
          isOpen={Boolean(solicitudEnSurtido)}
          onClose={() => setSolicitudEnSurtido(null)}
          solicitud={solicitudEnSurtido.sol}
          orden={solicitudEnSurtido.ord}
          onGuardarSurtido={(ordenId, items, obs) => {
            actualizarSurtidoOrden(ordenId, items, obs);
          }}
        />
      )}

      {solicitudEnEmpaque && (
        <ModalEmpaquetado
          isOpen={Boolean(solicitudEnEmpaque)}
          onClose={() => setSolicitudEnEmpaque(null)}
          solicitud={solicitudEnEmpaque.sol}
          orden={solicitudEnEmpaque.ord}
          onAgregarPaquete={(ordenId, pkg) => agregarPaqueteAOrden(ordenId, pkg)}
          onEliminarPaquete={(ordenId, pkgId) => eliminarPaqueteDeOrden(ordenId, pkgId)}
        />
      )}

      {solicitudEnVerificacion && (
        <ModalVerificacionLogistica
          isOpen={Boolean(solicitudEnVerificacion)}
          onClose={() => setSolicitudEnVerificacion(null)}
          solicitud={solicitudEnVerificacion.sol}
          orden={solicitudEnVerificacion.ord}
          onConfirmarVerificacion={(ordenId, ver) => guardarVerificacionLogistica(ordenId, ver)}
        />
      )}

      {solicitudEnDespacho && (
        <ModalDespachoEnvio
          isOpen={Boolean(solicitudEnDespacho)}
          onClose={() => setSolicitudEnDespacho(null)}
          solicitud={solicitudEnDespacho.sol}
          orden={solicitudEnDespacho.ord}
          onConfirmarDespacho={(sol, ordId, datos) => {
            confirmarDespachoEnvio(sol, ordId, datos);
          }}
        />
      )}

      {solicitudEnDetalle && (
        <ModalDetalleEnvio
          isOpen={Boolean(solicitudEnDetalle)}
          onClose={() => setSolicitudEnDetalle(null)}
          solicitud={solicitudEnDetalle.sol}
          orden={solicitudEnDetalle.ord}
          envio={solicitudEnDetalle.env}
          incidencias={incidencias}
          onEditarEnvio={(env) => setEnvioEnEdicion(env)}
        />
      )}

      {solicitudEnIncidencia && (
        <ModalRegistrarIncidencia
          isOpen={Boolean(solicitudEnIncidencia)}
          onClose={() => setSolicitudEnIncidencia(null)}
          solicitud={solicitudEnIncidencia.sol}
          orden={solicitudEnIncidencia.ord}
          envio={solicitudEnIncidencia.env}
          onGuardarIncidencia={(inc) => {
            registrarIncidencia(inc, user?.name || 'Operador Logístico');
          }}
        />
      )}

      {envioEnEdicion && (
        <ModalEditarEnvio
          isOpen={Boolean(envioEnEdicion)}
          onClose={() => setEnvioEnEdicion(null)}
          envio={envioEnEdicion}
          onGuardarCambios={(envioId, datos) => {
            actualizarDespachoEnvio(envioId, datos);
          }}
        />
      )}
    </div>
  );
};

export const EnviosPage: React.FC = () => {
  return (
    <EnviosProvider>
      <EnviosContent />
    </EnviosProvider>
  );
};