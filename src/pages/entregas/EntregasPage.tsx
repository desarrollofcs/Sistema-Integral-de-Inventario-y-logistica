/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { PackageCheck, ShieldCheck } from 'lucide-react';
import { useEnvios } from '../../context/EnviosContext';
import { useEntregas } from '../../context/EntregasContext';
import { EntregasKpiCards } from './components/EntregasKpiCards';
import { EntregasFiltros, FiltrosEntregasState } from './components/EntregasFiltros';
import { EntregasTabla } from './components/EntregasTabla';
import { ModalDetalleEntrega } from './components/ModalDetalleEntrega';
import { ModalEditarRecepcion } from './components/ModalEditarRecepcion';
import { DespachoEnvio, OrdenPreparacion } from '../../types/envios';
import { esEnvioDespachadoConfirmado } from '../../utils/entregasElegibilidad';
import { PageHeader, SideCard } from '../../components/siil/ui';

export const EntregasPage: React.FC = () => {
  const { envios, ordenes, incidencias, actualizarDespachoEnvio } = useEnvios();
  const { recepciones, actualizarRecepcion } = useEntregas();

  // Filter state
  const [filtros, setFiltros] = useState<FiltrosEntregasState>({
    busqueda: '',
    estado: '',
    institucion: '',
    entidad: '',
    destino: '',
    fechaDespacho: '',
  });

  // Modal State for Read-only Detail View
  const [isDetalleModalOpen, setIsDetalleModalOpen] = useState(false);
  const [envioSeleccionado, setEnvioSeleccionado] = useState<DespachoEnvio | undefined>(undefined);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState<OrdenPreparacion | undefined>(undefined);
  const [envioEnEdicionRecepcion, setEnvioEnEdicionRecepcion] = useState<DespachoEnvio | null>(null);

  // Filter only shipments with strict physical dispatch confirmation
  const enviosDespachadosElegibles = useMemo(() => {
    return envios.filter(esEnvioDespachadoConfirmado);
  }, [envios]);

  // Apply search and select filters
  const enviosFiltrados = useMemo(() => {
    return enviosDespachadosElegibles.filter((e) => {
      if (filtros.busqueda.trim()) {
        const q = filtros.busqueda.toLowerCase().trim();
        const matchFolio = (e.folioSolicitud || '').toLowerCase().includes(q);
        const matchId = (e.id || '').toLowerCase().includes(q);
        const matchGuia = (e.numeroGuia || '').toLowerCase().includes(q);
        const matchTransportista = (e.transportista || '').toLowerCase().includes(q);
        const matchDestinatario = (e.destinatario || '').toLowerCase().includes(q);
        const matchUnidad = (e.unidadSalud || '').toLowerCase().includes(q);

        if (
          !matchFolio &&
          !matchId &&
          !matchGuia &&
          !matchTransportista &&
          !matchDestinatario &&
          !matchUnidad
        ) {
          return false;
        }
      }

      if (filtros.estado) {
        if (filtros.estado === 'Incidencia') {
          const tieneInc = incidencias.some((i) => i.solicitudId === e.solicitudId && i.estado !== 'Resuelta');
          if (!tieneInc) return false;
        } else if (e.etapaActual !== filtros.estado) {
          return false;
        }
      }

      if (filtros.institucion && !(e.institucion || '').toLowerCase().includes(filtros.institucion.toLowerCase())) {
        return false;
      }
      if (filtros.entidad && !(e.entidadFederativa || '').toLowerCase().includes(filtros.entidad.toLowerCase())) {
        return false;
      }
      if (filtros.destino && !(e.unidadSalud || '').toLowerCase().includes(filtros.destino.toLowerCase())) {
        return false;
      }
      if (filtros.fechaDespacho && !(e.fechaDespacho || '').startsWith(filtros.fechaDespacho)) {
        return false;
      }

      return true;
    });
  }, [enviosDespachadosElegibles, incidencias, filtros]);

  const handleFiltrosChange = (nuevos: Partial<FiltrosEntregasState>) => {
    setFiltros((prev) => ({ ...prev, ...nuevos }));
  };

  const handleLimpiarFiltros = () => {
    setFiltros({
      busqueda: '',
      estado: '',
      institucion: '',
      entidad: '',
      destino: '',
      fechaDespacho: '',
    });
  };

  const handleVerDetalle = (envio: DespachoEnvio) => {
    const ordenAsociada = ordenes.find((o) => o.id === envio.ordenPreparacionId || o.solicitudId === envio.solicitudId);
    setEnvioSeleccionado(envio);
    setOrdenSeleccionada(ordenAsociada);
    setIsDetalleModalOpen(true);
  };

  return (
    <div className="siil-cat flex flex-col gap-6 pb-12">
      <PageHeader
        miga={['Gestión logística', 'Entregas']}
        chip={{ icon: PackageCheck, label: 'Fundación Carlos Slim • Sección 5: Entregas y Recepción' }}
        titulo="Entregas y Recepción"
        descripcion="Consulta y seguimiento de los envíos despachados pendientes de recepción o con información de entrega registrada."
        aside={
          <SideCard etiqueta="Modo de acceso" titulo="Bandeja de Consulta Solo Lectura" icon={ShieldCheck}>
            <div className="text-[13px] font-bold text-[#8FBFE3]">Fase 5.1</div>
          </SideCard>
        }
      />

      {/* KPI Cards */}
      <EntregasKpiCards
        enviosDespachados={enviosDespachadosElegibles}
        incidencias={incidencias}
        estadoFiltroActivo={filtros.estado}
        onSeleccionarFiltro={(estado) => handleFiltrosChange({ estado: filtros.estado === estado ? '' : estado })}
      />

      {/* Filter Toolbar */}
      <EntregasFiltros
        filtros={filtros}
        onChangeFiltros={handleFiltrosChange}
        onLimpiarFiltros={handleLimpiarFiltros}
        totalFiltrados={enviosFiltrados.length}
        totalGlobal={enviosDespachadosElegibles.length}
      />

      {/* Table of Dispatched Shipments */}
      <EntregasTabla
        enviosDespachados={enviosFiltrados}
        onVerDetalle={handleVerDetalle}
        onEditarRecepcion={(env) => setEnvioEnEdicionRecepcion(env)}
      />

      {/* Detail Modal */}
      <ModalDetalleEntrega
        isOpen={isDetalleModalOpen}
        onClose={() => {
          setIsDetalleModalOpen(false);
          setEnvioSeleccionado(undefined);
          setOrdenSeleccionada(undefined);
        }}
        envio={envioSeleccionado}
        orden={ordenSeleccionada}
        onEditarRecepcion={(env) => setEnvioEnEdicionRecepcion(env)}
      />

      {/* Admin Edit Reception Modal */}
      {envioEnEdicionRecepcion && (
        <ModalEditarRecepcion
          isOpen={Boolean(envioEnEdicionRecepcion)}
          onClose={() => setEnvioEnEdicionRecepcion(null)}
          envio={envioEnEdicionRecepcion}
          recepcion={recepciones.find(r => r.envioId === envioEnEdicionRecepcion.id || r.solicitudId === envioEnEdicionRecepcion.solicitudId)}
          onGuardarCambios={(recId, datos) => {
            actualizarRecepcion(recId, datos);
            if (datos.estadoRecepcion === 'Recepción conforme' || datos.estadoRecepcion === 'Conforme') {
              actualizarDespachoEnvio(envioEnEdicionRecepcion.id, {
                etapaActual: 'Entregado',
                estado: 'Entregado',
              });
            }
          }}
        />
      )}
    </div>
  );
};
