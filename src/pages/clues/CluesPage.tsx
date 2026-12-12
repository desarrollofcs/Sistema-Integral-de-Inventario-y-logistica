/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { CatalogHero, BTN_PRIMARIO, BTN_SECUNDARIO } from '../../components/catalogo/CatalogUI';
import { useClues, CluesProvider } from '../../context/CluesContext';
import { useAuth } from '../../context/AuthContext';
import { CluesRecord, FiltrosCluesState, isEstatusOperativo } from '../../types/clues';

import { CluesKpiCards } from './components/CluesKpiCards';
import { CluesFiltros } from './components/CluesFiltros';
import { CluesTabla } from './components/CluesTabla';
import { ModalFormularioClues } from './components/ModalFormularioClues';
import { ModalDetalleClues } from './components/ModalDetalleClues';
import { ModalImportarClues } from './components/ModalImportarClues';
import { ModalConfirmacionClues } from './components/ModalConfirmacionClues';

const CluesContent: React.FC = () => {
  const { user } = useAuth();
  const {
    cluesRecords,
    estadisticas,
    agregarClues,
    actualizarClues,
    toggleEstatusActivo,
    importarMasivo,
  } = useClues();

  // Filters State
  const [filtros, setFiltros] = useState<FiltrosCluesState>({
    busqueda: '',
    estatusOperacion: '',
    nivelAtencion: '',
    tipoEstablecimiento: '',
    entidad: '',
    institucion: '',
    soloActivos: true, // Default showing active records
  });

  // Modal States
  const [isModalFormOpen, setIsModalFormOpen] = useState<boolean>(false);
  const [recordEnEdicion, setRecordEnEdicion] = useState<CluesRecord | null>(null);

  const [isModalDetalleOpen, setIsModalDetalleOpen] = useState<boolean>(false);
  const [recordEnDetalle, setRecordEnDetalle] = useState<CluesRecord | null>(null);

  const [isModalImportarOpen, setIsModalImportarOpen] = useState<boolean>(false);
  const [isConfirmarExportarOpen, setIsConfirmarExportarOpen] = useState<boolean>(false);

  const [isModalConfirmarOpen, setIsModalConfirmarOpen] = useState<boolean>(false);
  const [recordEnConfirmacion, setRecordEnConfirmacion] = useState<CluesRecord | null>(null);

  // Toast Feedback State
  const [mensajeToast, setMensajeToast] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  const mostrarToast = (texto: string, tipo: 'exito' | 'error' = 'exito') => {
    setMensajeToast({ texto, tipo });
    setTimeout(() => {
      setMensajeToast(null);
    }, 4500);
  };

  const handleUpdateFiltros = (nuevos: Partial<FiltrosCluesState>) => {
    setFiltros((prev) => ({ ...prev, ...nuevos }));
  };

  const handleLimpiarFiltros = () => {
    setFiltros({
      busqueda: '',
      estatusOperacion: '',
      nivelAtencion: '',
      tipoEstablecimiento: '',
      entidad: '',
      institucion: '',
      soloActivos: 'todos',
    });
  };

  // Extract unique options for filter dropdowns
  const opcionesEntidades = useMemo(() => {
    return Array.from(new Set(cluesRecords.map((r) => r.entidad?.trim()).filter(Boolean))).sort();
  }, [cluesRecords]);

  const opcionesInstituciones = useMemo(() => {
    return Array.from(new Set(cluesRecords.map((r) => r.nombreInstitucion?.trim()).filter(Boolean))).sort();
  }, [cluesRecords]);

  const opcionesTiposEstablecimiento = useMemo(() => {
    return Array.from(new Set(cluesRecords.map((r) => r.nombreTipoEstablecimiento?.trim()).filter(Boolean))).sort();
  }, [cluesRecords]);

  const opcionesEstatusOperacion = useMemo(() => {
    return Array.from(new Set(cluesRecords.map((r) => r.estatusOperacion?.trim()).filter(Boolean))).sort();
  }, [cluesRecords]);

  const opcionesNivelesAtencion = useMemo(() => {
    return Array.from(new Set(cluesRecords.map((r) => r.nivelAtencion?.trim()).filter(Boolean))).sort();
  }, [cluesRecords]);

  // Filter logic
  const recordsFiltrados = useMemo(() => {
    return cluesRecords.filter((item) => {
      // Activos check
      if (filtros.soloActivos === true && !item.activo) return false;
      if (filtros.soloActivos === false && item.activo) return false;

      // Free Search (CLUES, Nombre Unidad, Institución, Entidad, Municipio, Localidad)
      if (filtros.busqueda.trim()) {
        const term = filtros.busqueda.toLowerCase().trim();
        const matchClues = (item.clues || '').toLowerCase().includes(term);
        const matchUnidad = (item.nombreUnidad || '').toLowerCase().includes(term);
        const matchComercial = (item.nombreComercial || '').toLowerCase().includes(term);
        const matchInst = (item.nombreInstitucion || '').toLowerCase().includes(term);
        const matchEnt = (item.entidad || '').toLowerCase().includes(term);
        const matchMun = (item.municipio || '').toLowerCase().includes(term);
        const matchLoc = (item.localidad || '').toLowerCase().includes(term);

        if (!matchClues && !matchUnidad && !matchComercial && !matchInst && !matchEnt && !matchMun && !matchLoc) {
          return false;
        }
      }

      // Estatus Operación filter
      if (filtros.estatusOperacion) {
        const fUpper = filtros.estatusOperacion.toUpperCase();
        if (fUpper.includes('EN OPERAT') || fUpper.includes('EN OPERAC')) {
          if (!isEstatusOperativo(item.estatusOperacion)) return false;
        } else if (fUpper.includes('FUERA')) {
          if (isEstatusOperativo(item.estatusOperacion)) return false;
        } else if (item.estatusOperacion?.toUpperCase() !== filtros.estatusOperacion.toUpperCase()) {
          return false;
        }
      }

      // Nivel Atención filter
      if (filtros.nivelAtencion && item.nivelAtencion?.toUpperCase() !== filtros.nivelAtencion.toUpperCase()) {
        return false;
      }

      // Tipo Establecimiento filter
      if (filtros.tipoEstablecimiento && item.nombreTipoEstablecimiento?.toUpperCase() !== filtros.tipoEstablecimiento.toUpperCase()) {
        return false;
      }

      // Entidad filter
      if (filtros.entidad && item.entidad?.toUpperCase() !== filtros.entidad.toUpperCase()) {
        return false;
      }

      // Institución filter
      if (filtros.institucion && item.nombreInstitucion?.toUpperCase() !== filtros.institucion.toUpperCase()) {
        return false;
      }

      return true;
    });
  }, [cluesRecords, filtros]);

  // Export to Excel / CSV
  const exportarCatalogo = () => {
    if (recordsFiltrados.length === 0) {
      mostrarToast('No hay registros filtrados para exportar.', 'error');
      return;
    }

    const exportData = recordsFiltrados.map((r) => ({
      'CLUES': r.clues,
      'CLAVE DE LA INSTITUCION': r.claveInstitucion,
      'NOMBRE DE LA INSTITUCION': r.nombreInstitucion,
      'CLAVE DE LA ENTIDAD': r.claveEntidad,
      'ENTIDAD': r.entidad,
      'CLAVE DEL MUNICIPIO': r.claveMunicipio,
      'MUNICIPIO': r.municipio,
      'CLAVE DE LA LOCALIDAD': r.claveLocalidad,
      'LOCALIDAD': r.localidad,
      'CLAVE DE LA JURISDICCION': r.claveJurisdiccion,
      'JURISDICCION': r.jurisdiccion,
      'CLAVE DEL TIPO ESTABLECIMIENTO': r.claveTipoEstablecimiento,
      'NOMBRE TIPO ESTABLECIMIENTO': r.nombreTipoEstablecimiento,
      'CLAVE DE TIPOLOGIA': r.claveTipologia,
      'NOMBRE DE TIPOLOGIA': r.nombreTipologia,
      'CLAVE DE SUBTIPOLOGIA': r.claveSubtipologia,
      'NOMBRE DE SUBTIPOLOGIA': r.nombreSubtipologia,
      'NOMBRE DE LA UNIDAD': r.nombreUnidad,
      'NOMBRE COMERCIAL': r.nombreComercial,
      'CLAVE TIPO DE VIALIDAD': r.claveTipoVialidad,
      'TIPO DE VIALIDAD': r.tipoVialidad,
      'VIALIDAD': r.vialidad,
      'NUMERO EXTERIOR': r.numeroExterior,
      'NUMERO INTERIOR': r.numeroInterior,
      'CLAVE TIPO DE ASENTAMIENTO': r.claveTipoAsentamiento,
      'TIPO DE ASENTAMIENTO': r.tipoAsentamiento,
      'ASENTAMIENTO': r.asentamiento,
      'CODIGO POSTAL': r.codigoPostal,
      'REFERENCIAS DEL DOMICILIO': r.referenciasDomicilio,
      'CLAVE ESTATUS DE OPERACION': r.claveEstatusOperacion,
      'ESTATUS DE OPERACION': r.estatusOperacion,
      'CLAVE NIVEL ATENCION': r.claveNivelAtencion,
      'NIVEL ATENCION': r.nivelAtencion,
      'CLAVE ESTRATO UNIDAD': r.claveEstratoUnidad,
      'ESTRATO UNIDAD': r.estratoUnidad,
      'LATITUD': r.latitud,
      'LONGITUD': r.longitud,
      'ESTADO REGISTRO': r.activo ? 'HABILITADO' : 'INACTIVO',
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Catálogo CLUES');
    XLSX.writeFile(wb, `SIIL_Catalogo_CLUES_${new Date().toISOString().substring(0, 10)}.xlsx`);

    mostrarToast(`Se exportaron ${recordsFiltrados.length} registros CLUES a Excel con éxito.`, 'exito');
  };

  // Form Save handler
  const handleGuardarFormulario = (datos: Omit<CluesRecord, 'fechaRegistro' | 'fechaActualizacion'>) => {
    if (recordEnEdicion) {
      const res = actualizarClues(recordEnEdicion.clues, datos, user?.name || 'Administrador SIIL');
      if (res.success) {
        mostrarToast(res.message, 'exito');
      }
      return res;
    } else {
      const res = agregarClues(datos, user?.name || 'Administrador SIIL');
      if (res.success) {
        mostrarToast(res.message, 'exito');
      }
      return res;
    }
  };

  return (
    <div className="siil-cat space-y-6 pb-12">
      {/* Toast Banner Notification */}
      {mensajeToast && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-2xl shadow-xl border flex items-center gap-3 transition-all ${
            mensajeToast.tipo === 'exito'
              ? 'bg-emerald-600 text-white border-emerald-500'
              : 'bg-rose-600 text-white border-rose-500'
          }`}
        >
          {mensajeToast.tipo === 'exito' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0" />
          )}
          <span className="text-xs font-bold">{mensajeToast.texto}</span>
        </div>
      )}

      <CatalogHero
        miga={['Catálogos', 'Catálogo CLUES']}
        chip={{ icon: Building2, label: 'Establecimientos de Salud' }}
        titulo="Catálogo CLUES"
        descripcion="Directorio institucional de la Clave Única de Establecimientos de Salud (CLUES). Administra hospitales, centros de salud y unidades operativas georreferenciadas."
        acciones={
          <>
            <button type="button" onClick={() => setIsModalImportarOpen(true)} className={BTN_SECUNDARIO}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Importar CLUES
            </button>
            <button type="button" onClick={() => setIsConfirmarExportarOpen(true)} className={BTN_SECUNDARIO}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Exportar CLUES
            </button>
            <button
              type="button"
              onClick={() => {
                setRecordEnEdicion(null);
                setIsModalFormOpen(true);
              }}
              className={BTN_PRIMARIO}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nuevo CLUES
            </button>
          </>
        }
      />

      {/* KPI Cards */}
      <CluesKpiCards
        estadisticas={estadisticas}
        filtroEstatusActivo={filtros.estatusOperacion}
        onSeleccionarEstatus={(st) => handleUpdateFiltros({ estatusOperacion: st })}
      />

      {/* Filters */}
      <CluesFiltros
        filtros={filtros}
        onChangeFiltros={handleUpdateFiltros}
        onLimpiarFiltros={handleLimpiarFiltros}
        totalFiltrados={recordsFiltrados.length}
        totalGlobal={cluesRecords.length}
        opcionesEntidades={opcionesEntidades}
        opcionesInstituciones={opcionesInstituciones}
        opcionesTiposEstablecimiento={opcionesTiposEstablecimiento}
        opcionesEstatusOperacion={opcionesEstatusOperacion}
        opcionesNivelesAtencion={opcionesNivelesAtencion}
      />

      {/* Main Table */}
      <CluesTabla
        cluesRecords={recordsFiltrados}
        onVerDetalle={(record) => {
          setRecordEnDetalle(record);
          setIsModalDetalleOpen(true);
        }}
        onEditarRecord={(record) => {
          setRecordEnEdicion(record);
          setIsModalFormOpen(true);
        }}
        onToggleActivo={(record) => {
          setRecordEnConfirmacion(record);
          setIsModalConfirmarOpen(true);
        }}
        onAbrirImportar={() => setIsModalImportarOpen(true)}
        onAbrirNuevo={() => {
          setRecordEnEdicion(null);
          setIsModalFormOpen(true);
        }}
      />

      {/* Form Modal (Create / Edit) */}
      <ModalFormularioClues
        isOpen={isModalFormOpen}
        onClose={() => setIsModalFormOpen(false)}
        recordParaEditar={recordEnEdicion}
        onGuardar={handleGuardarFormulario}
      />

      {/* Detail Viewer Modal */}
      <ModalDetalleClues
        isOpen={isModalDetalleOpen}
        onClose={() => setIsModalDetalleOpen(false)}
        record={recordEnDetalle}
        onEditar={(record) => {
          setRecordEnEdicion(record);
          setIsModalFormOpen(true);
        }}
      />

      {/* Massive Import Modal */}
      <ModalImportarClues
        isOpen={isModalImportarOpen}
        onClose={() => setIsModalImportarOpen(false)}
        cluesExistentes={cluesRecords}
        onConfirmarImportacion={(records) => {
          const res = importarMasivo(records, user?.name || 'Administrador SIIL');
          mostrarToast(`Importación completada: ${res.creados} nuevos, ${res.actualizados} actualizados.`, 'exito');
          return res;
        }}
      />

      {/* Activate / Deactivate Confirmation Modal */}
      <ModalConfirmacionClues
        isOpen={isModalConfirmarOpen}
        onClose={() => setIsModalConfirmarOpen(false)}
        record={recordEnConfirmacion}
        onConfirmar={() => {
          if (recordEnConfirmacion) {
            toggleEstatusActivo(recordEnConfirmacion.clues, user?.name || 'Administrador SIIL');
            mostrarToast(
              `Registro ${recordEnConfirmacion.clues} ${
                recordEnConfirmacion.activo ? 'desactivado' : 'reactivado'
              } correctamente.`,
              'exito'
            );
          }
        }}
      />

      {/* Confirmación de exportación */}
      {isConfirmarExportarOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#10304F] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-[#0E2A47] dark:text-white text-sm">Exportar Catálogo CLUES</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Se generará un archivo Excel con todas las CLUES existentes en el catálogo.
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              ¿Deseas exportar las <strong>{cluesRecords.length}</strong> unidades de salud registradas?
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button type="button" onClick={() => setIsConfirmarExportarOpen(false)} className={BTN_SECUNDARIO}>
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsConfirmarExportarOpen(false);
                  exportarCatalogo();
                }}
                className={BTN_PRIMARIO}
              >
                <Download className="h-4 w-4" />
                Exportar CLUES
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CluesPage: React.FC = () => {
  return (
    <CluesProvider>
      <CluesContent />
    </CluesProvider>
  );
};
