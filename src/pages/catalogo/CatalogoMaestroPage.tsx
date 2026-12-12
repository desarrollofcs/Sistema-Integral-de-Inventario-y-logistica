/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useCatalogo } from '../../context/CatalogoContext';
import { ProductoCatalogo } from '../../types/catalogo';
import { exportarCatalogoExcel } from '../../services/excelService';
import { CatalogoIndicators } from './components/CatalogoIndicators';
import { CatalogoTable } from './components/CatalogoTable';
import { NuevoProductoWizardModal } from './components/NuevoProductoWizardModal';
import { SolicitarBajaModal } from './components/SolicitarBajaModal';
import { SolicitudesModal } from './components/SolicitudesModal';
import { ImportarCatalogoModal } from './components/ImportarCatalogoModal';
import { BitacoraModal } from './components/BitacoraModal';
import { EditarProductoModal } from './components/EditarProductoModal';
import { FichaDetalleModal } from './components/FichaDetalleModal';
import { Layers, FileCheck2, FileSpreadsheet, Download, History } from 'lucide-react';
import { CatalogHero, BTN_PRIMARIO, BTN_SECUNDARIO } from '../../components/catalogo/CatalogUI';

export const CatalogoMaestroPage: React.FC = () => {
  const {
    productos,
    solicitudes,
  } = useCatalogo();

  // Estados de modales
  const [modalAltaOpen, setModalAltaOpen] = useState(false);
  const [productoParaDuplicar, setProductoParaDuplicar] = useState<ProductoCatalogo | null>(null);
  const [modalSolicitudesOpen, setModalSolicitudesOpen] = useState(false);
  const [modalImportarOpen, setModalImportarOpen] = useState(false);
  const [modalBitacoraOpen, setModalBitacoraOpen] = useState(false);
  const [filtroSolicitudesTipo, setFiltroSolicitudesTipo] = useState<'Alta de producto' | 'Baja de producto' | undefined>(undefined);

  // Estados de selección y edición y detalle
  const [productoParaBaja, setProductoParaBaja] = useState<ProductoCatalogo | null>(null);
  const [productoParaEditar, setProductoParaEditar] = useState<ProductoCatalogo | null>(null);
  const [productoParaDetalle, setProductoParaDetalle] = useState<ProductoCatalogo | null>(null);
  const [filtroEstadoTabla, setFiltroEstadoTabla] = useState<string>('TODOS');

  const solicitudesPendientesCount = solicitudes.filter(
    (s) => s.estado === 'Pendiente' || s.estado === 'En revisión'
  ).length;

  const handleExportar = () => {
    exportarCatalogoExcel(productos, 'SIIL_Catalogo_Maestro_Exportado.xlsx');
  };

  const handleOpenSolicitudesConTipo = (type?: 'Alta de producto' | 'Baja de producto') => {
    setFiltroSolicitudesTipo(type);
    setModalSolicitudesOpen(true);
  };

  const handleDuplicarProducto = (prod: ProductoCatalogo) => {
    setProductoParaDuplicar(prod);
    setModalAltaOpen(true);
  };

  const handleAbrirAltaNueva = () => {
    setProductoParaDuplicar(null);
    setModalAltaOpen(true);
  };

  return (
    <div className="siil-cat space-y-6 pb-12">
      {/* ===================== ENCABEZADO (estilo home / dashboard) ===================== */}
      <CatalogHero
        miga={['Inventario', 'Catálogo maestro']}
        chip={{ icon: Layers, label: 'SIIL — Catálogo Maestro' }}
        titulo="Catálogo maestro"
        descripcion="Consulta y administra el catálogo institucional de productos, insumos, bienes y activos. Revisa fichas técnicas, claves, unidades de medida, presentaciones y solicitudes de actualización."
        extra={
          <div className="rounded-2xl border border-[#C7DEF0] bg-[#F7FAFC] px-4 py-3 text-sm text-[#3F5366] dark:border-white/10 dark:bg-white/[0.06] dark:text-white/75">
            <span className="font-bold text-[#0B2340] dark:text-[#8FBFE3]">Orientación operativa: </span>
            Para comenzar, busca un producto existente o solicita el alta de un nuevo producto.
          </div>
        }
        acciones={
          <>
            <button
              type="button"
              onClick={() => {
                setFiltroSolicitudesTipo(undefined);
                setModalSolicitudesOpen(true);
              }}
              className={BTN_PRIMARIO}
              title="Revisar solicitudes de alta y baja de productos"
            >
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              Altas y Bajas
              {solicitudesPendientesCount > 0 && (
                <span className="rounded-full bg-[#F5B43C] px-2 py-0.5 text-[11px] font-bold text-[#0E2A47]">
                  {solicitudesPendientesCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setModalImportarOpen(true)}
              className={BTN_SECUNDARIO}
              title="Importar catálogo desde archivo Excel (incluye plantilla de apoyo)"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Importar
            </button>
            <button
              type="button"
              onClick={handleExportar}
              className={BTN_SECUNDARIO}
              title="Descargar catálogo oficial en formato Excel (.xlsx)"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Exportar
            </button>
            <button
              type="button"
              onClick={() => setModalBitacoraOpen(true)}
              className={`${BTN_SECUNDARIO} !px-0 w-11 justify-center`}
              title="Bitácora oficial de movimientos y autorizaciones"
              aria-label="Bitácora oficial de movimientos y autorizaciones"
            >
              <History className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        }
      />

      {/* ===================== KPIS DEL CATÁLOGO (4 TARJETAS CON WATERMARK) ===================== */}
      <CatalogoIndicators
        productos={productos}
        solicitudes={solicitudes}
        onFilterByStatus={(st) => setFiltroEstadoTabla(st)}
        onOpenSolicitudes={handleOpenSolicitudesConTipo}
      />

      {/* ===================== TABLA CON FILTROS, PAGINACIÓN (10, 20, 30, 50, 100, TODO) Y DETALLE ===================== */}
      <CatalogoTable
        productos={productos}
        onViewProducto={(p) => setProductoParaDetalle(p)}
        onRequestBaja={(p) => setProductoParaBaja(p)}
        onEditProducto={(p) => setProductoParaEditar(p)}
        onDuplicateProducto={handleDuplicarProducto}
        onOpenAddProduct={handleAbrirAltaNueva}
        onOpenImportar={() => setModalImportarOpen(true)}
        onExportar={handleExportar}
        isAdmin={true}
        initialEstadoFilter={filtroEstadoTabla}
      />

      {/* ===================== MODALES CONTROLADOS DE FLUJO ===================== */}

      {/* Asistente por pasos: + Agregar nuevo producto (y Duplicar) */}
      <NuevoProductoWizardModal
        isOpen={modalAltaOpen}
        onClose={() => {
          setModalAltaOpen(false);
          setProductoParaDuplicar(null);
        }}
        onSuccess={() => {
          setModalAltaOpen(false);
          setProductoParaDuplicar(null);
          setModalSolicitudesOpen(true);
        }}
        productoBase={productoParaDuplicar}
      />

      {/* Modal Modificar Producto (Administrador SIIL) */}
      <EditarProductoModal
        isOpen={!!productoParaEditar}
        onClose={() => setProductoParaEditar(null)}
        producto={productoParaEditar}
      />

      {/* Modal Ficha Detalle del Producto */}
      <FichaDetalleModal
        producto={productoParaDetalle}
        onClose={() => setProductoParaDetalle(null)}
        onRequestBaja={(p) => {
          setProductoParaDetalle(null);
          setProductoParaBaja(p);
        }}
        onEditProducto={(p) => {
          setProductoParaDetalle(null);
          setProductoParaEditar(p);
        }}
        isAdmin={true}
      />

      {/* Formulario Solicitar Baja (Lógica) */}
      <SolicitarBajaModal
        isOpen={!!productoParaBaja}
        onClose={() => setProductoParaBaja(null)}
        producto={productoParaBaja}
      />

      {/* Bandeja de Solicitudes y Notificaciones Oficiales */}
      <SolicitudesModal
        isOpen={modalSolicitudesOpen}
        onClose={() => setModalSolicitudesOpen(false)}
        filtroInicialTipo={filtroSolicitudesTipo}
      />

      {/* Modal Importar Catálogo Excel */}
      {modalImportarOpen && (
        <ImportarCatalogoModal
          isOpen={modalImportarOpen}
          onClose={() => setModalImportarOpen(false)}
        />
      )}

      {/* Modal Bitácora Oficial */}
      <BitacoraModal
        isOpen={modalBitacoraOpen}
        onClose={() => setModalBitacoraOpen(false)}
      />
    </div>
  );
};
