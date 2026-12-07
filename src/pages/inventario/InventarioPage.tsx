/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Warehouse,
  PlusCircle,
  FileSpreadsheet,
  ShieldAlert,
  History,
  RotateCcw,
  Boxes,
  CheckCircle2,
  Clock,
  Building2,
  Inbox,
  Wrench,
} from 'lucide-react';
import { useInventario } from '../../context/InventarioContext';
import { useAuth } from '../../context/AuthContext';
import { useCatalogo } from '../../context/CatalogoContext';
import { useNavigation } from '../../context/NavigationContext';
import { ExistenciaInventario } from '../../types/inventario';
import { CatalogHero, KpiTile, BTN_PRIMARIO, BTN_SECUNDARIO } from '../../components/catalogo/CatalogUI';

// Components
import { InventarioTable } from './components/InventarioTable';
import { RegistrarIngresoModal } from './components/RegistrarIngresoModal';
import { CargaMasivaInventarioModal } from './components/CargaMasivaInventarioModal';
import { SolicitarBajaInventarioModal } from './components/SolicitarBajaInventarioModal';
import { BandejaBajasPendientes } from './components/BandejaBajasPendientes';
import { BandejaMantenimiento } from './components/BandejaMantenimiento';
import { MovimientosInventarioView } from './components/MovimientosInventarioView';
import { DetalleExistenciaModal } from './components/DetalleExistenciaModal';
import { ModificarExistenciaModal } from './components/ModificarExistenciaModal';
import { ConfirmarReinicioModal } from './components/ConfirmarReinicioModal';
import { RegistrarReingresoModal } from './components/RegistrarReingresoModal';

export const InventarioPage: React.FC = () => {
  const {
    existencias,
    movimientos,
    solicitudesBaja,
    equiposMantenimiento,
    almacenes,
    getMovimientosPorExistencia,
    limpiarTodoInventario,
  } = useInventario();

  const { user } = useAuth();
  const { productos } = useCatalogo();
  const { navigate } = useNavigation();

  // Active Tab: 'existencias' | 'bajas' | 'mantenimiento'
  const [activeTab, setActiveTab] = useState<'existencias' | 'bajas' | 'mantenimiento' | 'movimientos'>('existencias');

  // Modal States
  const [isRegistrarIngresoOpen, setIsRegistrarIngresoOpen] = useState(false);
  const [isRegistrarReingresoOpen, setIsRegistrarReingresoOpen] = useState(false);
  const [isCargaMasivaOpen, setIsCargaMasivaOpen] = useState(false);
  const [isSolicitarBajaOpen, setIsSolicitarBajaOpen] = useState(false);
  const [isReinicioOpen, setIsReinicioOpen] = useState(false);
  const [toastExito, setToastExito] = useState<string | null>(null);

  // Selected item states
  const [preselectedBajaExistencia, setPreselectedBajaExistencia] = useState<ExistenciaInventario | null>(null);
  const [selectedExistenciaDetail, setSelectedExistenciaDetail] = useState<ExistenciaInventario | null>(null);
  const [selectedExistenciaModificar, setSelectedExistenciaModificar] = useState<ExistenciaInventario | null>(null);

  // Filter active catalog products
  const productosActivos = useMemo(() => {
    return productos.filter((p) => p.estado === 'Activo');
  }, [productos]);

  // Calculate KPIs
  const totalPiezas = useMemo(() => {
    return existencias.reduce((acc, curr) => acc + curr.existenciaDisponible, 0);
  }, [existencias]);

  const disponiblesCount = useMemo(() => {
    return existencias.filter((e) => e.estado === 'Disponible').length;
  }, [existencias]);

  const pendientesBajaCount = useMemo(() => {
    return solicitudesBaja.filter((s) => s.estado === 'Pendiente de autorización').length;
  }, [solicitudesBaja]);

  const productoDetailCatalogo = useMemo(() => {
    if (!selectedExistenciaDetail) return undefined;
    return productos.find(
      (p) =>
        p.id === selectedExistenciaDetail.productoId ||
        p.codigoOriginal === selectedExistenciaDetail.productoCodigo
    );
  }, [selectedExistenciaDetail, productos]);


  return (
    <div className="siil-cat flex flex-col gap-6">
      <CatalogHero
        miga={['Gestión de inventario', 'Inventario']}
        chip={{ icon: Warehouse, label: 'Catálogo maestro e inventario' }}
        titulo="Inventario y existencias por bodega"
        descripcion="Disponibilidad física de insumos y equipos. Registro individual, carga masiva, trazabilidad por series e identificadores SIIL y gestión de bajas."
        acciones={
          <>
            <button type="button" onClick={() => setIsRegistrarIngresoOpen(true)} className={BTN_PRIMARIO}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Registrar ingreso
            </button>
            <button
              type="button"
              onClick={() => setIsRegistrarReingresoOpen(true)}
              className={BTN_SECUNDARIO}
              title="Registrar reingreso de producto o equipo despachado previamente, validar motivo, condición y procesar disposición o baja técnica"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reingreso
            </button>
            <button type="button" onClick={() => setIsCargaMasivaOpen(true)} className={BTN_SECUNDARIO}>
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Carga masiva
            </button>
            <button
              type="button"
              onClick={() => {
                setPreselectedBajaExistencia(null);
                setIsSolicitarBajaOpen(true);
              }}
              className={BTN_SECUNDARIO}
            >
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Solicitar baja
            </button>
            <button type="button" onClick={() => setActiveTab('movimientos')} className={BTN_SECUNDARIO}>
              <History className="h-4 w-4" aria-hidden="true" />
              Bitácora
            </button>
          </>
        }
      />

      {toastExito && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-2xl border border-[#BFE5DF] bg-[#E3F4F1] px-4 py-3 text-sm font-semibold text-[#00695F] dark:border-[#8FBFE3]/30 dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {toastExito}
          </span>
          <button type="button" onClick={() => setToastExito(null)} aria-label="Cerrar aviso" className="font-bold cursor-pointer">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile icon={Boxes} tono="blue" valor={totalPiezas.toLocaleString('es-MX')} label="Existencia total" nota={`Unidades físicas en ${existencias.length} ítems`} />
        <KpiTile icon={CheckCircle2} tono="teal" valor={disponiblesCount} label="Ítems disponibles" nota="Listos para atención de solicitudes" />
        <KpiTile icon={Clock} tono="amber" valor={pendientesBajaCount} label="Bajas pendientes" nota="Solicitudes de desincorporación" />
        <KpiTile icon={Building2} tono="violet" valor={4} label="Bodegas autorizadas" nota="Principal, Local, FCS y Proveedor" />
      </div>

      <div role="tablist" aria-label="Vistas de inventario" className="flex max-w-full flex-wrap gap-1.5 self-start rounded-3xl border border-slate-200 bg-white p-1.5 dark:bg-[#10304F] sm:w-fit sm:rounded-full">
        {([
          { id: 'existencias', label: 'Existencias por bodega', icon: Boxes, n: existencias.length, badge: 'bg-slate-100 text-slate-700 dark:bg-white/10' },
          { id: 'mantenimiento', label: 'Mantenimiento / reparación', icon: Wrench, n: equiposMantenimiento.length, badge: 'bg-[#FFF4E0] text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]' },
          { id: 'bajas', label: 'Bandeja de bajas', icon: Inbox, n: pendientesBajaCount, badge: 'bg-rose-600 text-white' },
          { id: 'movimientos', label: 'Movimientos', icon: History, n: movimientos.length, badge: 'bg-slate-100 text-slate-700 dark:bg-white/10' },
        ] as const).map((t) => {
          const activo = activeTab === t.id;
          const Icono = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activo}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-colors cursor-pointer ${
                activo ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]' : 'text-slate-700 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <Icono className="h-4 w-4" aria-hidden="true" />
              {t.label}
              {(t.id !== 'bajas' || t.n > 0) && (
                <span className={`rounded-full px-2 py-px text-[11px] font-bold ${activo ? 'bg-white/20 text-white' : t.badge}`}>{t.n}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Contenido Principal de la Pestaña Activa */}
      {activeTab === 'existencias' && (
        <InventarioTable
          existencias={existencias}
          almacenes={almacenes}
          onSelectExistencia={(item) => setSelectedExistenciaDetail(item)}
          onRegistrarIngreso={() => setIsRegistrarIngresoOpen(true)}
          onSolicitarBaja={(item) => {
            setPreselectedBajaExistencia(item);
            setIsSolicitarBajaOpen(true);
          }}
          onModificarExistencia={(item) => setSelectedExistenciaModificar(item)}
        />
      )}

      {activeTab === 'mantenimiento' && (
        <BandejaMantenimiento equipos={equiposMantenimiento} />
      )}

      {activeTab === 'movimientos' && <MovimientosInventarioView movimientos={movimientos} />}

      {activeTab === 'bajas' && (
        <BandejaBajasPendientes solicitudes={solicitudesBaja} />
      )}

      {/* Modales del Módulo Inventario */}
      <RegistrarIngresoModal
        isOpen={isRegistrarIngresoOpen}
        onClose={() => setIsRegistrarIngresoOpen(false)}
        productosActivos={productosActivos}
        onIrACatalogoMaestro={() => navigate('catalogo-maestro')}
        usuarioActual={user?.name}
      />

      <RegistrarReingresoModal
        isOpen={isRegistrarReingresoOpen}
        onClose={() => setIsRegistrarReingresoOpen(false)}
        usuarioActual={user?.name}
        onExito={(msg) => {
          setToastExito(msg);
          setTimeout(() => setToastExito(null), 8000);
        }}
      />

      <CargaMasivaInventarioModal
        isOpen={isCargaMasivaOpen}
        onClose={() => setIsCargaMasivaOpen(false)}
        onVerBitacora={() => { setIsCargaMasivaOpen(false); setActiveTab('movimientos'); }}
      />

      <SolicitarBajaInventarioModal
        isOpen={isSolicitarBajaOpen}
        onClose={() => {
          setIsSolicitarBajaOpen(false);
          setPreselectedBajaExistencia(null);
        }}
        existencias={existencias}
        preselectedExistencia={preselectedBajaExistencia}
      />

      <DetalleExistenciaModal
        isOpen={Boolean(selectedExistenciaDetail)}
        onClose={() => setSelectedExistenciaDetail(null)}
        existencia={selectedExistenciaDetail}
        productoCatalogo={productoDetailCatalogo}
        movimientosAsociados={
          selectedExistenciaDetail
            ? getMovimientosPorExistencia(selectedExistenciaDetail.productoId)
            : []
        }
        onSolicitarBaja={(item) => {
          setSelectedExistenciaDetail(null);
          setPreselectedBajaExistencia(item);
          setIsSolicitarBajaOpen(true);
        }}
        onModificarExistencia={(item) => {
          setSelectedExistenciaDetail(null);
          setSelectedExistenciaModificar(item);
        }}
      />

      <ModificarExistenciaModal
        isOpen={Boolean(selectedExistenciaModificar)}
        onClose={() => setSelectedExistenciaModificar(null)}
        existencia={selectedExistenciaModificar}
        onIrACatalogoMaestro={() => navigate('catalogo-maestro')}
      />

      <ConfirmarReinicioModal
        isOpen={isReinicioOpen}
        onClose={() => setIsReinicioOpen(false)}
        onConfirmar={() => limpiarTodoInventario()}
      />
    </div>
  );
};
