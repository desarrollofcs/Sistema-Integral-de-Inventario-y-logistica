/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Search,
  Calendar,
  User,
  Package,
  ExternalLink,
  Shield,
  Box,
  RotateCcw,
  Truck,
  Check,
  FileText,
  Clock,
  Warehouse,
  Eye,
  FileCheck,
  Camera,
  Image as ImageIcon,
  Trash2,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { ProductoCatalogo } from '../../../types/catalogo';
import {
  TipoProductoInventario,
  TipoProcedenciaInventario,
  ArchivoAdjuntoInventario,
} from '../../../types/inventario';
import { useInventario } from '../../../context/InventarioContext';
import { useCatalogo } from '../../../context/CatalogoContext';
import {
  UBICACIONES_BODEGA_PERMITIDAS,
  TIPOS_PRESENTACION_INSUMO,
  ESTADOS_ETIQUETADO_INSUMO,
  TIPOS_GARANTIA_EQUIPO,
} from '../../../data/inventarioInitialData';
import { ArchivoAdjuntoUpload } from './ArchivoAdjuntoUpload';
import { VisorArchivoModal } from './VisorArchivoModal';

interface RegistrarIngresoModalProps {
  isOpen: boolean;
  onClose: () => void;
  productosActivos: ProductoCatalogo[];
  onIrACatalogoMaestro: () => void;
  usuarioActual?: string;
}

export const RegistrarIngresoModal: React.FC<RegistrarIngresoModalProps> = ({
  isOpen,
  onClose,
  productosActivos,
  onIrACatalogoMaestro,
  usuarioActual = 'Coordinación de Inventario',
}) => {
  const {
    registrarIngreso,
    existencias,
    proveedores,
    agregarProveedor,
  } = useInventario();

  const { productos: catalogoProductos, modificarProducto } = useCatalogo();

  // Lista en tiempo real de productos activos autorizados en Catálogo Maestro
  const productosActivosEnVivo = useMemo(() => {
    if (catalogoProductos && catalogoProductos.length > 0) {
      return catalogoProductos.filter((p) => p.estado === 'Activo');
    }
    return productosActivos;
  }, [catalogoProductos, productosActivos]);

  // Mode: 'formulario' | 'confirmacion' | 'exito'
  const [modoVista, setModoVista] = useState<'formulario' | 'confirmacion' | 'exito'>('formulario');
  const [pasoIngreso, setPasoIngreso] = useState<number>(1);

  // ==========================================
  // SECCIÓN 1: Integración con Catálogo Maestro
  // ==========================================
  const [busquedaProducto, setBusquedaProducto] = useState('');
  const [productoSeleccionado, setProductoSeleccionado] = useState<ProductoCatalogo | null>(null);
  const [mostrarAyudaCatalogo, setMostrarAyudaCatalogo] = useState(false);

  // Estados de Imagen del Producto (Sincronizada con Catálogo Maestro)
  const [evidenciaImagen, setEvidenciaImagen] = useState<string>('');
  const [origenImagen, setOrigenImagen] = useState<'catalogo' | 'personalizada' | 'ninguna'>('ninguna');
  const [sincronizarConCatalogo, setSincronizarConCatalogo] = useState<boolean>(true);
  const imagenFileInputRef = useRef<HTMLInputElement>(null);

  // Clasificación: Activo (Equipo/Bien) vs Insumo (Consumible)
  const [tipoProducto, setTipoProducto] = useState<TipoProductoInventario>('Activo');

  // ==========================================
  // SECCIÓN 2: Ubicación en Bodega y Procedencia
  // ==========================================
  const [ubicacionBodega, setUbicacionBodega] = useState<string>('');
  const [proveedorSeleccionado, setProveedorSeleccionado] = useState<string>('');
  const [proveedorId, setProveedorId] = useState<string>('');
  const [mostrarNuevoProveedorInput, setMostrarNuevoProveedorInput] = useState<boolean>(false);
  const [nombreNuevoProveedor, setNombreNuevoProveedor] = useState<string>('');
  const [ubicacionInterna, setUbicacionInterna] = useState<string>('');
  const [detalleProcedencia, setDetalleProcedencia] = useState<string>('');
  const [acuseDocumento, setAcuseDocumento] = useState<ArchivoAdjuntoInventario | null>(null);

  // ==========================================
  // SECCIÓN 3: Datos de Insumo o Equipo
  // ==========================================
  // Atributos Insumos
  const [lote, setLote] = useState<string>('');
  const [fechaCaducidad, setFechaCaducidad] = useState<string>('');
  const [tipoPresentacion, setTipoPresentacion] = useState<string>(TIPOS_PRESENTACION_INSUMO[0]);
  const [estadoEtiquetado, setEstadoEtiquetado] = useState<string>(ESTADOS_ETIQUETADO_INSUMO[0]);

  // Atributos Equipos / Activos
  const [marca, setMarca] = useState<string>('');
  const [modelo, setModelo] = useState<string>('');
  const [fechaCompra, setFechaCompra] = useState<string>('');
  const [numeroFactura, setNumeroFactura] = useState<string>('');
  const [facturaCompra, setFacturaCompra] = useState<ArchivoAdjuntoInventario | null>(null);
  const [responsableAsignado, setResponsableAsignado] = useState<string>('');
  const [tieneGarantia, setTieneGarantia] = useState<boolean>(false);
  const [tipoGarantia, setTipoGarantia] = useState<string>(TIPOS_GARANTIA_EQUIPO[0]);
  const [tipoGarantiaOtro, setTipoGarantiaOtro] = useState<string>('');
  const [mesesGarantia, setMesesGarantia] = useState<number>(12);
  const [fechaVencimientoGarantia, setFechaVencimientoGarantia] = useState<string>('');
  const [seriesEquipos, setSeriesEquipos] = useState<string[]>(['']);

  // Modal de visualización de archivo adjunto (PDF / Imagen)
  const [archivoVisor, setArchivoVisor] = useState<ArchivoAdjuntoInventario | null>(null);
  const [tituloVisor, setTituloVisor] = useState<string>('');

  // ==========================================
  // SECCIÓN 4: Cantidades y Desglose
  // ==========================================
  // Insumos: Cajas y Unidades
  const [cantidadCajas, setCantidadCajas] = useState<number>(0);
  const [unidadesPorCaja, setUnidadesPorCaja] = useState<number>(1);
  const [unidadesSueltas, setUnidadesSueltas] = useState<number>(1);

  // Equipos: Cantidad directa
  const [cantidadEquipos, setCantidadEquipos] = useState<number>(1);

  // Fecha de ingreso y observaciones
  const [fechaIngreso, setFechaIngreso] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [observaciones, setObservaciones] = useState<string>('');

  // Estados de retroalimentación
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);
  const [resumenExito, setResumenExito] = useState<{
    folioRegistro: string;
    folioMovimiento: string;
    productoNombre: string;
    productoCodigo: string;
    cantidadTotal: number;
    almacen: string;
    tipoProcedencia: string;
    proveedorNombre?: string;
    idsSiil?: string[];
    acuseDocumento?: ArchivoAdjuntoInventario;
    facturaCompra?: ArchivoAdjuntoInventario;
    fechaCompra?: string;
    tipoGarantia?: string;
    evidenciaImagen?: string;
  } | null>(null);

  // ==========================================
  // CÁLCULO AUTOMÁTICO DE CANTIDADES
  // ==========================================
  const cantidadTotalInsumo = useMemo(() => {
    const cajas = Math.max(0, cantidadCajas || 0);
    const uPorCaja = Math.max(1, unidadesPorCaja || 1);
    const sueltas = Math.max(0, unidadesSueltas || 0);
    return cajas * uPorCaja + sueltas;
  }, [cantidadCajas, unidadesPorCaja, unidadesSueltas]);

  const cantidadFinalTotal = useMemo(() => {
    return tipoProducto === 'Activo' ? Math.max(1, cantidadEquipos || 1) : cantidadTotalInsumo;
  }, [tipoProducto, cantidadEquipos, cantidadTotalInsumo]);

  // Sincronizar array de series cuando cambia la cantidad de equipos
  useEffect(() => {
    if (tipoProducto === 'Activo') {
      const q = Math.max(1, Math.min(100, cantidadEquipos || 1));
      setSeriesEquipos((prev) => {
        const next = [...prev];
        while (next.length < q) {
          next.push('');
        }
        return next.slice(0, q);
      });
    }
  }, [cantidadEquipos, tipoProducto]);

  // Auto-calcular fecha de vencimiento de garantía a partir de fechaIngreso + mesesGarantia
  useEffect(() => {
    if (tieneGarantia && fechaIngreso && mesesGarantia > 0) {
      try {
        const date = new Date(fechaIngreso);
        date.setMonth(date.getMonth() + Number(mesesGarantia));
        setFechaVencimientoGarantia(date.toISOString().slice(0, 10));
      } catch {
        // ignore
      }
    }
  }, [tieneGarantia, fechaIngreso, mesesGarantia]);

  // Pre-configuración al seleccionar un producto del Catálogo Maestro
  const handleSeleccionarProducto = (prod: ProductoCatalogo) => {
    setProductoSeleccionado(prod);
    setErrorValidacion(null);

    // Detectar tipo de producto (Activo vs Insumo / Consumible)
    const tipoNorm = (prod.tipoProducto || '').toLowerCase();
    const esActivo =
      tipoNorm === 'activo' ||
      (tipoNorm.includes('activo') && !tipoNorm.includes('insumo') && !tipoNorm.includes('consumible')) ||
      (prod.tipoControl?.toLowerCase().includes('serie') && tipoNorm !== 'consumible' && tipoNorm !== 'insumo');

    const tipoDetectado: TipoProductoInventario = esActivo ? 'Activo' : 'Insumo';
    setTipoProducto(tipoDetectado);

    // Precargar marca y modelo si están definidos
    setMarca(prod.marca || '');
    setModelo(prod.modelo || '');

    // Precargar fotografía desde Catálogo Maestro
    if (prod.evidenciaImagen) {
      setEvidenciaImagen(prod.evidenciaImagen);
      setOrigenImagen('catalogo');
    } else {
      setEvidenciaImagen('');
      setOrigenImagen('ninguna');
    }

    // Reset de cantidades iniciales
    if (tipoDetectado === 'Activo') {
      setCantidadEquipos(1);
      setSeriesEquipos(['']);
    } else {
      setCantidadCajas(1);
      setUnidadesPorCaja(10);
      setUnidadesSueltas(0);
      if (prod.presentacion) {
        setTipoPresentacion(prod.presentacion);
      }
    }
  };

  const handleTomarImagenDeCatalogo = () => {
    if (productoSeleccionado?.evidenciaImagen) {
      setEvidenciaImagen(productoSeleccionado.evidenciaImagen);
      setOrigenImagen('catalogo');
    }
  };

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorValidacion('Formato de archivo no válido. Selecciona una imagen JPG o PNG.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorValidacion('El archivo de imagen no debe superar los 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const res = e.target?.result as string;
      if (res) {
        setEvidenciaImagen(res);
        setOrigenImagen('personalizada');
        if (sincronizarConCatalogo && productoSeleccionado) {
          modificarProducto(productoSeleccionado.id, { evidenciaImagen: res });
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // Restablecer/Limpiar formulario
  const handleLimpiarFormulario = () => {
    setProductoSeleccionado(null);
    setEvidenciaImagen('');
    setOrigenImagen('ninguna');
    setBusquedaProducto('');
    setUbicacionBodega('');
    setProveedorSeleccionado('');
    setProveedorId('');
    setMostrarNuevoProveedorInput(false);
    setNombreNuevoProveedor('');
    setDetalleProcedencia('');
    setAcuseDocumento(null);
    setUbicacionInterna('');
    setLote('');
    setFechaCaducidad('');
    setTipoPresentacion(TIPOS_PRESENTACION_INSUMO[0]);
    setEstadoEtiquetado(ESTADOS_ETIQUETADO_INSUMO[0]);
    setMarca('');
    setModelo('');
    setFechaCompra('');
    setFacturaCompra(null);
    setResponsableAsignado('');
    setTieneGarantia(false);
    setTipoGarantia(TIPOS_GARANTIA_EQUIPO[0]);
    setTipoGarantiaOtro('');
    setMesesGarantia(12);
    setFechaVencimientoGarantia('');
    setSeriesEquipos(['']);
    setCantidadCajas(0);
    setUnidadesPorCaja(1);
    setUnidadesSueltas(1);
    setCantidadEquipos(1);
    setFechaIngreso(new Date().toISOString().slice(0, 10));
    setObservaciones('');
    setErrorValidacion(null);
    setModoVista('formulario');
  };

  // Reset al abrir modal
  useEffect(() => {
    if (isOpen) {
      handleLimpiarFormulario();
      setResumenExito(null);
    }
  }, [isOpen]);

  // Manejo de cambio en Ubicación en Bodega
  const handleCambioBodega = (nuevaBodega: string) => {
    setUbicacionBodega(nuevaBodega);
    setErrorValidacion(null);
  };

  // Manejo de selección de proveedor existente
  const handleSeleccionarProveedor = (valor: string) => {
    if (valor === '__NUEVO__') {
      setMostrarNuevoProveedorInput(true);
      setProveedorSeleccionado('');
      setProveedorId('');
      return;
    }
    const prov = proveedores.find((p) => p.id === valor || p.nombre === valor);
    if (prov) {
      setProveedorSeleccionado(prov.nombre);
      setProveedorId(prov.id);
    } else {
      setProveedorSeleccionado(valor);
      setProveedorId('');
    }
    setMostrarNuevoProveedorInput(false);
    setErrorValidacion(null);
  };

  // Sincronización reactiva en tiempo real con cambios realizados en el Catálogo Maestro
  useEffect(() => {
    if (productoSeleccionado) {
      const prodActualizado = productosActivosEnVivo.find(
        (p) =>
          p.id === productoSeleccionado.id ||
          (p.idProducto && p.idProducto === (productoSeleccionado.idProducto || productoSeleccionado.id))
      );
      if (prodActualizado) {
        // Actualizar referencia con los datos más recientes del catálogo
        setProductoSeleccionado(prodActualizado);

        // Si el tipo de producto cambió en el catálogo (ej. de Activo a Consumible o Insumo), sincronizar automáticamente
        const tipoNorm = (prodActualizado.tipoProducto || '').toLowerCase();
        const esActivo =
          tipoNorm === 'activo' ||
          (tipoNorm.includes('activo') && !tipoNorm.includes('insumo') && !tipoNorm.includes('consumible')) ||
          (prodActualizado.tipoControl?.toLowerCase().includes('serie') && tipoNorm !== 'consumible' && tipoNorm !== 'insumo');

        const tipoDetectado: TipoProductoInventario = esActivo ? 'Activo' : 'Insumo';
        setTipoProducto(tipoDetectado);

        // Sincronizar atributos de marca y modelo del producto seleccionado en Catálogo Maestro
        setMarca(prodActualizado.marca || '');
        setModelo(prodActualizado.modelo || '');

        if (prodActualizado.presentacion) {
          setTipoPresentacion(prodActualizado.presentacion);
        }
        if (prodActualizado.evidenciaImagen && (!evidenciaImagen || origenImagen === 'catalogo')) {
          setEvidenciaImagen(prodActualizado.evidenciaImagen);
          setOrigenImagen('catalogo');
        }
      } else {
        // El producto fue dado de baja o cambiado a Inactivo en Catálogo Maestro
        setProductoSeleccionado(null);
        setErrorValidacion(
          `Aviso de Catálogo: El producto "${productoSeleccionado.nombreEstandarizado}" fue modificado o inactivado en el Catálogo Maestro y ya no está disponible para registrar inventario.`
        );
      }
    }
  }, [productosActivosEnVivo, productoSeleccionado?.id]);

  // Filtrado de productos activos del Catálogo Maestro en tiempo real
  const productosFiltrados = useMemo(() => {
    const term = busquedaProducto.toLowerCase().trim();
    if (!term) return productosActivosEnVivo;
    return productosActivosEnVivo.filter((p) => {
      return (
        p.nombreEstandarizado.toLowerCase().includes(term) ||
        (p.idProducto && p.idProducto.toLowerCase().includes(term)) ||
        (p.idCvp && p.idCvp.toLowerCase().includes(term)) ||
        p.codigoOriginal.toLowerCase().includes(term) ||
        p.id.toLowerCase().includes(term) ||
        p.categoria.toLowerCase().includes(term) ||
        (p.subcategoria && p.subcategoria.toLowerCase().includes(term)) ||
        (p.marca && p.marca.toLowerCase().includes(term)) ||
        (p.modelo && p.modelo.toLowerCase().includes(term))
      );
    });
  }, [productosActivosEnVivo, busquedaProducto]);

  // Generar IDs SIIL proyectados para el equipo
  const idsSiilProyectados = useMemo(() => {
    if (tipoProducto !== 'Activo') return [];
    const todosIds: string[] = [];
    existencias.forEach((e) => e.unidadesActivo.forEach((u) => todosIds.push(u.id)));
    let maxNum = 0;
    todosIds.forEach((id) => {
      const match = id.match(/SIIL-ACT-(\d+)/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      }
    });

    const res: string[] = [];
    for (let i = 0; i < (cantidadEquipos || 1); i++) {
      res.push(`SIIL-ACT-${String(maxNum + 1 + i).padStart(4, '0')}`);
    }
    return res;
  }, [tipoProducto, existencias, cantidadEquipos]);

  // ==========================================
  // VALIDACIONES ANTES DE PASAR A VISTA PREVIA
  // ==========================================
  const handleValidarYMostrarPreview = () => {
    setErrorValidacion(null);

    // 1. Producto obligatorio del catálogo
    if (!productoSeleccionado) {
      setErrorValidacion('Debe seleccionar un producto del Catálogo Maestro para continuar.');
      return;
    }

    // 2. Ubicación en Bodega (Exactamente una de las 4 autorizadas)
    if (!ubicacionBodega.trim()) {
      setErrorValidacion('Debe seleccionar la Ubicación en Bodega.');
      return;
    }

    if (!UBICACIONES_BODEGA_PERMITIDAS.includes(ubicacionBodega as any)) {
      setErrorValidacion('La bodega seleccionada no es una de las 4 opciones autorizadas.');
      return;
    }

    if (!ubicacionInterna.trim()) {
      setErrorValidacion('Debe indicar la ubicación física interna dentro de la bodega (ej. pasillo, rack, nivel o área).');
      return;
    }

    // 3. Cantidad no nula ni negativa
    if (cantidadFinalTotal <= 0) {
      setErrorValidacion('La cantidad total a ingresar debe ser mayor a cero.');
      return;
    }

    // 4. Validaciones específicas de EQUIPOS / ACTIVOS
    if (tipoProducto === 'Activo') {
      if (!responsableAsignado.trim()) {
        setErrorValidacion('Para Equipos y Activos es obligatorio especificar el usuario o responsable asignado.');
        return;
      }

      // Validar series físicas
      const seriesValidas = seriesEquipos.map((s) => s.trim());
      const vacias = seriesValidas.some((s) => !s);
      if (vacias) {
        setErrorValidacion(`Debe capturar el número de serie físico para cada una de las ${cantidadEquipos} unidades.`);
        return;
      }

      // Validar que no haya duplicados dentro del lote actual
      const seriesSet = new Set(seriesValidas.map((s) => s.toUpperCase()));
      if (seriesSet.size !== seriesValidas.length) {
        setErrorValidacion('No se permiten números de serie duplicados en la lista de ingreso actual.');
        return;
      }

      // Validar que ninguna serie esté activa en inventario
      const seriesActivasExistentes = existencias.flatMap((e) =>
        e.unidadesActivo
          .filter((u) => u.estado === 'Disponible' || u.estado === 'Pendiente de baja')
          .map((u) => u.numeroSerie.toUpperCase())
      );

      for (const s of seriesValidas) {
        if (seriesActivasExistentes.includes(s.toUpperCase())) {
          setErrorValidacion(`El número de serie "${s}" ya se encuentra activo en el inventario.`);
          return;
        }
      }

      if (tieneGarantia && mesesGarantia <= 0) {
        setErrorValidacion('Indique una vigencia de garantía válida en meses.');
        return;
      }
    }

    // 5. Validaciones específicas de INSUMOS
    if (tipoProducto === 'Insumo') {
      const requiereCaducidad = productoSeleccionado.tipoControl?.toLowerCase().includes('lote');
      if (requiereCaducidad && !fechaCaducidad) {
        setErrorValidacion('Para este insumo controlado por lote es obligatoria la fecha de caducidad.');
        return;
      }

      if (cantidadCajas < 0 || unidadesPorCaja <= 0 || unidadesSueltas < 0) {
        setErrorValidacion('Las cantidades de cajas y unidades no pueden ser valores negativos.');
        return;
      }
    }

    // Todo válido: pasar a confirmación previa
    setModoVista('confirmacion');
  };

  // ==========================================
  // CONFIRMACIÓN Y REGISTRO FINAL
  // ==========================================
  const handleConfirmarYGuardar = () => {
    if (!productoSeleccionado) return;

    setErrorValidacion(null);

    let provIdFinal: string | undefined = undefined;
    let provNombreFinal: string | undefined = undefined;

    const nombreProv = (mostrarNuevoProveedorInput ? nombreNuevoProveedor : proveedorSeleccionado).trim();
    if (nombreProv) {
      const registrado = agregarProveedor(nombreProv);
      provIdFinal = registrado.id;
      provNombreFinal = registrado.nombre;
    }

    const procedenciaCalculada: TipoProcedenciaInventario =
      provNombreFinal ? 'Proveedor externo' : 'Bodega FCS';

    const tipoGarantiaFinal =
      tipoProducto === 'Activo' && tieneGarantia
        ? tipoGarantia === 'Otra / Específica...' || tipoGarantia === 'Otra (especificar)'
          ? tipoGarantiaOtro.trim() || 'Garantía personalizada'
          : tipoGarantia
        : undefined;

    const resultado = registrarIngreso({
      productoId: productoSeleccionado.id,
      evidenciaImagen: evidenciaImagen.trim() || undefined,
      cantidad: cantidadFinalTotal,
      fechaIngreso,
      almacen: ubicacionBodega,
      tipoBodega: ubicacionBodega,
      proveedorId: provIdFinal,
      proveedorNombre: provNombreFinal,
      ubicacion: ubicacionInterna.trim(),
      tipoProducto,
      tipoProcedencia: procedenciaCalculada,
      detalleProcedencia: detalleProcedencia.trim() || undefined,
      acuseDocumento: acuseDocumento || undefined,
      responsableAsignado: tipoProducto === 'Activo' ? responsableAsignado.trim() : undefined,
      marca: tipoProducto === 'Activo' ? marca.trim() || undefined : undefined,
      modelo: tipoProducto === 'Activo' ? modelo.trim() || undefined : undefined,
      fechaCompra: tipoProducto === 'Activo' && fechaCompra ? fechaCompra : undefined,
      numeroFactura: numeroFactura.trim() || undefined,
      facturaCompra: facturaCompra || undefined,
      series: tipoProducto === 'Activo' ? seriesEquipos.map((s) => s.trim().toUpperCase()) : undefined,
      identificadoresSiil: tipoProducto === 'Activo' ? idsSiilProyectados : undefined,
      tieneGarantia: tipoProducto === 'Activo' ? tieneGarantia : undefined,
      tipoGarantia: tipoGarantiaFinal,
      mesesGarantia: tipoProducto === 'Activo' && tieneGarantia ? mesesGarantia : undefined,
      fechaVencimientoGarantia: tipoProducto === 'Activo' && tieneGarantia ? fechaVencimientoGarantia : undefined,
      lote: tipoProducto === 'Insumo' ? lote.trim() || undefined : undefined,
      fechaCaducidad: tipoProducto === 'Insumo' ? fechaCaducidad || undefined : undefined,
      tipoPresentacion: tipoProducto === 'Insumo' ? tipoPresentacion : undefined,
      estadoEtiquetado: tipoProducto === 'Insumo' ? estadoEtiquetado : undefined,
      cantidadCajas: tipoProducto === 'Insumo' ? cantidadCajas : undefined,
      unidadesPorCaja: tipoProducto === 'Insumo' ? unidadesPorCaja : undefined,
      unidadesSueltas: tipoProducto === 'Insumo' ? unidadesSueltas : undefined,
      observaciones: observaciones.trim() || undefined,
      usuarioRegistro: usuarioActual,
    });

    if (resultado.success && resultado.movimiento) {
      setResumenExito({
        folioRegistro: resultado.movimiento.folioRegistro || `REG-INV-${new Date().getFullYear()}-0001`,
        folioMovimiento: resultado.movimiento.folio || '',
        productoNombre: productoSeleccionado.nombreEstandarizado,
        productoCodigo: productoSeleccionado.codigoOriginal,
        cantidadTotal: cantidadFinalTotal,
        almacen: ubicacionBodega,
        tipoProcedencia: procedenciaCalculada,
        proveedorNombre: provNombreFinal,
        idsSiil: resultado.movimiento.identificadoresSiil,
        acuseDocumento: acuseDocumento || undefined,
        facturaCompra: facturaCompra || undefined,
        fechaCompra: fechaCompra || undefined,
        tipoGarantia: tipoGarantiaFinal,
        evidenciaImagen: evidenciaImagen.trim() || undefined,
      });
      setModoVista('exito');
    } else {
      setErrorValidacion(resultado.error || 'Ocurrió un error al registrar la existencia física.');
      setModoVista('formulario');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div
        className="relative w-full max-w-[1200px] h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ========================================================
            MODAL HEADER INSTITUCIONAL
           ======================================================== */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3.5 shrink-0">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#0B2340] text-white dark:bg-[#0B2340]">
            <Package className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="siil-display text-xl font-extrabold text-slate-900 dark:text-white">Registrar ingreso físico</h3>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">Existencias homologadas del Catálogo Maestro a bodegas y ubicaciones · SIIL control físico</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ========================================================
            MODAL BODY
           ======================================================== */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
        {modoVista !== 'exito' && (
          <nav aria-label="Pasos del registro" className="flex md:w-60 shrink-0 gap-1 overflow-x-auto md:overflow-y-auto md:flex-col border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#0D2A47]">
            {([
              ['Producto', productoSeleccionado?.nombreEstandarizado || 'Catálogo Maestro'],
              [tipoProducto === 'Activo' ? 'Datos del equipo' : 'Datos del lote', tipoProducto === 'Activo' ? 'Marca, modelo, factura, garantía' : 'Lote, caducidad, presentación'],
              ['Cantidades y desglose', 'Cajas, unidades, series'],
              ['Bodega y procedencia', 'Bodega, ubicación, proveedor, acuse'],
              ['Confirmación', '¿Registro correcto?'],
            ] as const).map(([titulo, sub], i) => {
              const n = i + 1;
              const activo = n === 5 ? modoVista === 'confirmacion' : modoVista === 'formulario' && pasoIngreso === n;
              return (
                <button
                  key={titulo}
                  type="button"
                  aria-current={activo ? 'step' : undefined}
                  disabled={n === 5 && !productoSeleccionado}
                  onClick={() => {
                    if (n === 5) { handleValidarYMostrarPreview(); return; }
                    setModoVista('formulario');
                    setPasoIngreso(n);
                  }}
                  className={`flex min-w-44 md:min-w-0 items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${activo ? 'bg-white shadow-xs dark:bg-[#143A5E]' : 'hover:bg-white/70 dark:hover:bg-white/5'}`}
                >
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${activo ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]' : 'bg-slate-200 text-slate-800 dark:bg-white/10 dark:text-slate-200'}`}>{n}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[13px] font-bold ${activo ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-slate-900 dark:text-white'}`}>{titulo}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{sub}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        )}
        <div className="flex-1 min-w-0 p-6 overflow-y-auto space-y-6">
          {/* Mensaje de Error de Validación */}
          {errorValidacion && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorValidacion}</div>
            </div>
          )}

          {/* ========================================================
              VISTA DE ÉXITO
             ======================================================== */}
          {modoVista === 'exito' && resumenExito && (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  ¡Existencia Registrada Exitosamente!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  La existencia física ha sido asentada formalmente en el inventario y se generó el folio único de registro en la bitácora institucional.
                </p>
              </div>

              {/* Ficha Resumen de Registro */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 max-w-lg mx-auto text-left text-xs space-y-2.5">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 font-semibold">Folio Único de Registro:</span>
                  <span className="font-mono font-extrabold text-sm text-[#0B2340] bg-sky-50 dark:bg-sky-950 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-800">
                    {resumenExito.folioRegistro}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500">Producto ingresado:</span>
                  <div className="flex items-center gap-2 text-right">
                    {resumenExito.evidenciaImagen && (
                      <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center shadow-2xs">
                        <img
                          src={resumenExito.evidenciaImagen}
                          alt={resumenExito.productoNombre}
                          className="w-full h-full object-contain p-0.5"
                        />
                      </div>
                    )}
                    <span className="font-bold text-slate-900 dark:text-white">
                      {resumenExito.productoNombre} ({resumenExito.productoCodigo})
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500">Total unidades ingresadas:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                    {resumenExito.cantidadTotal.toLocaleString()} pieza(s)
                  </span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500">Ubicación en Bodega:</span>
                  <div className="text-right">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                      {resumenExito.almacen}
                    </span>
                    {resumenExito.proveedorNombre && (
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400 block">
                        Proveedor: {resumenExito.proveedorNombre}
                      </span>
                    )}
                  </div>
                </div>

                {/* Evidencia y Documentos Adjuntos en Éxito */}
                {(resumenExito.acuseDocumento || resumenExito.facturaCompra) && (
                  <div className="py-2 border-b border-slate-200 dark:border-slate-700 space-y-1.5">
                    <span className="text-slate-500 block font-semibold text-[11px]">
                      Comprobantes y Evidencias Digitales Registradas:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {resumenExito.acuseDocumento && (
                        <button
                          type="button"
                          onClick={() => {
                            setArchivoVisor(resumenExito.acuseDocumento!);
                            setTituloVisor('Acuse de Recibido / Evidencia de Existencia');
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 font-medium text-[11px] hover:bg-sky-100 transition-colors cursor-pointer"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <span className="truncate max-w-[180px]">Acuse: {resumenExito.acuseDocumento.nombre}</span>
                          <Eye className="w-3 h-3 text-sky-500 ml-1" />
                        </button>
                      )}

                      {resumenExito.facturaCompra && (
                        <button
                          type="button"
                          onClick={() => {
                            setArchivoVisor(resumenExito.facturaCompra!);
                            setTituloVisor('Factura de Compra / Respaldo Fiscal');
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-medium text-[11px] hover:bg-emerald-100 transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate max-w-[180px]">Factura: {resumenExito.facturaCompra.nombre}</span>
                          <Eye className="w-3 h-3 text-emerald-500 ml-1" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Fecha de Compra y Garantía en Resumen Éxito */}
                {(resumenExito.fechaCompra || resumenExito.tipoGarantia) && (
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700 text-[11px]">
                    {resumenExito.fechaCompra && (
                      <div>
                        <span className="text-slate-500 block">Fecha Compra:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{resumenExito.fechaCompra}</span>
                      </div>
                    )}
                    {resumenExito.tipoGarantia && (
                      <div className="text-right">
                        <span className="text-slate-500 block">Tipo Garantía:</span>
                        <span className="font-semibold text-sky-600 dark:text-sky-400">{resumenExito.tipoGarantia}</span>
                      </div>
                    )}
                  </div>
                )}

                {resumenExito.idsSiil && resumenExito.idsSiil.length > 0 && (
                  <div className="pt-1">
                    <span className="text-slate-500 block mb-1.5 font-semibold">
                      Identificadores SIIL asignados ({resumenExito.idsSiil.length} unidades):
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      {resumenExito.idsSiil.map((id) => (
                        <span
                          key={id}
                          className="px-2 py-0.5 rounded font-mono text-[11px] font-bold bg-sky-50 dark:bg-sky-950 text-[#0B2340] dark:text-sky-300 border border-sky-200 dark:border-sky-800"
                        >
                          {id}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleLimpiarFormulario}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Registrar otro producto
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  Finalizar y cerrar
                </button>
              </div>
            </div>
          )}

          {/* ========================================================
              MODO FORMULARIO COMPLETO
             ======================================================== */}
          {modoVista === 'formulario' && (
            <div className="space-y-6">
              {/* ========================================================
                  SECCIÓN 1: INTEGRACIÓN CON CATÁLOGO MAESTRO
                 ======================================================== */}
              <div className={pasoIngreso === 1 ? 'p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 space-y-3' : 'hidden'}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-sky-100 dark:bg-sky-950 text-[#0B2340] flex items-center justify-center font-bold text-xs">
                      1
                    </span>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      Información del Producto (Catálogo Maestro)
                    </h4>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Conexión en vivo con Catálogo ({productosActivosEnVivo.length} activos)
                    </span>
                  </div>
                  {productoSeleccionado && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onIrACatalogoMaestro();
                        }}
                        className="text-xs text-slate-600 dark:text-slate-300 hover:text-[#0B2340] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                        title="Ver y gestionar este producto en Catálogo Maestro"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#0B2340]" />
                        <span>Ver en Catálogo Maestro</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setProductoSeleccionado(null)}
                        className="text-xs text-[#0B2340] hover:underline font-bold cursor-pointer"
                      >
                        Cambiar de producto
                      </button>
                    </div>
                  )}
                </div>

                {!productoSeleccionado ? (
                  <div className="space-y-3">
                    {/* Buscador de Producto */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre, clave institucional, marca o categoría..."
                        value={busquedaProducto}
                        onChange={(e) => setBusquedaProducto(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                      />
                    </div>

                    {/* Lista filtrada de productos activos */}
                    <div className="min-h-32 max-h-[clamp(13rem,40vh,28rem)] overflow-y-auto space-y-1.5 border border-slate-200 dark:border-slate-700/80 rounded-xl p-1.5 bg-white dark:bg-slate-900">
                      {productosFiltrados.length === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-400 space-y-2">
                          <p>No se encontraron productos activos con ese criterio en el Catálogo Maestro.</p>
                          <button
                            type="button"
                            onClick={() => setMostrarAyudaCatalogo(true)}
                            className="text-[#0B2340] hover:underline font-semibold"
                          >
                            ¿El producto no está en el catálogo?
                          </button>
                        </div>
                      ) : (
                        productosFiltrados.map((prod) => {
                          const tipoNorm = (prod.tipoProducto || '').toLowerCase();
                          const badgeStyle =
                            tipoNorm === 'activo'
                              ? 'bg-sky-100 dark:bg-sky-950 text-[#0B2340] dark:text-sky-300 border-sky-200'
                              : tipoNorm === 'consumible'
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-200'
                              : tipoNorm === 'conjunto'
                              ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border-purple-200'
                              : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200';

                          return (
                            <div
                              key={prod.id}
                              onClick={() => handleSeleccionarProducto(prod)}
                              className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-sky-50/40 dark:hover:bg-sky-950/30 transition-all cursor-pointer flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0 flex items-center gap-2.5">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${badgeStyle}`}
                                >
                                  {prod.tipoProducto}
                                </span>
                                {prod.evidenciaImagen && (
                                  <div className="w-7 h-7 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                                    <img
                                      src={prod.evidenciaImagen}
                                      alt={prod.nombreEstandarizado}
                                      className="w-full h-full object-contain p-0.5"
                                    />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                                      {prod.nombreEstandarizado}
                                    </span>
                                    <span className="font-mono text-[10.5px] font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                                      {prod.idProducto || prod.id}
                                    </span>
                                    <span className="font-mono text-[9.5px] text-[#0B2340] bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 px-1 rounded">
                                      CVP: {prod.idCvp || prod.codigoOriginal}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                                    <span>{prod.categoria}</span>
                                    {prod.subcategoria && (
                                      <>
                                        <span>•</span>
                                        <span>{prod.subcategoria}</span>
                                      </>
                                    )}
                                    {prod.marca && (
                                      <>
                                        <span>•</span>
                                        <span>{prod.marca}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <span className="px-2 py-1 rounded text-[11px] font-bold text-[#0B2340] hover:bg-sky-100 dark:hover:bg-sky-900/40 shrink-0">
                                Seleccionar →
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Aviso si el producto no existe en Catálogo Maestro */}
                    <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                      <span>Únicamente productos activos previamente autorizados en Catálogo Maestro.</span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onIrACatalogoMaestro();
                        }}
                        className="text-[#0B2340] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span>Solicitar alta en Catálogo Maestro</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* TARJETA DE PRODUCTO SELECCIONADO (CONEXIÓN Y SINCRONIZACIÓN EN TIEMPO REAL) */
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-900/60 shadow-xs space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            Producto Homologado Autorizado
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-200/80 dark:border-emerald-800/80">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Sincronizado con Catálogo Maestro
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          {productoSeleccionado.evidenciaImagen && (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                              <img
                                src={productoSeleccionado.evidenciaImagen}
                                alt={productoSeleccionado.nombreEstandarizado}
                                className="w-full h-full object-contain p-0.5"
                              />
                            </div>
                          )}
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {productoSeleccionado.nombreEstandarizado}
                          </h4>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                          ID_Producto: {productoSeleccionado.idProducto || productoSeleccionado.id}
                        </span>
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-[#0B2340] border border-sky-200 dark:border-sky-800">
                          ID_CVP: {productoSeleccionado.idCvp || productoSeleccionado.codigoOriginal}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                            productoSeleccionado.tipoProducto === 'Activo'
                              ? 'bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 border-sky-200'
                              : productoSeleccionado.tipoProducto === 'Consumible'
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-200'
                              : productoSeleccionado.tipoProducto === 'Conjunto'
                              ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border-purple-200'
                              : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200'
                          }`}
                        >
                          {productoSeleccionado.tipoProducto}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 text-[10.5px] block">Categoría</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {productoSeleccionado.categoria}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10.5px] block">Subcategoría</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {productoSeleccionado.subcategoria || 'General'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10.5px] block">Tipo de Control</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {productoSeleccionado.tipoControl || (tipoProducto === 'Activo' ? 'Serie Individual' : 'Lote y Caducidad')}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10.5px] block">Unidad Base</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {productoSeleccionado.unidadMedida || 'Pieza'}
                        </span>
                      </div>
                      {productoSeleccionado.marca && (
                        <div>
                          <span className="text-slate-400 text-[10.5px] block">Marca Homologada</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {productoSeleccionado.marca}
                          </span>
                        </div>
                      )}
                      {productoSeleccionado.modelo && (
                        <div>
                          <span className="text-slate-400 text-[10.5px] block">Modelo / Versión</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {productoSeleccionado.modelo}
                          </span>
                        </div>
                      )}
                      {productoSeleccionado.presentacion && (
                        <div className="sm:col-span-2">
                          <span className="text-slate-400 text-[10.5px] block">Presentación Oficial</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {productoSeleccionado.presentacion}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* ========================================================
                        FOTOGRAFÍA E IDENTIDAD VISUAL DEL PRODUCTO (CATÁLOGO MAESTRO)
                       ======================================================== */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Camera className="w-4 h-4 text-[#0B2340]" />
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                            Fotografía del Producto — Catálogo Maestro
                          </span>
                          {evidenciaImagen && origenImagen === 'catalogo' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                              <Check className="w-3 h-3" />
                              Imagen tomada de Catálogo Maestro
                            </span>
                          )}
                          {evidenciaImagen && origenImagen === 'personalizada' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950 px-2 py-0.5 rounded-full border border-sky-300 dark:border-sky-800">
                              <Upload className="w-3 h-3" />
                              Foto personalizada
                            </span>
                          )}
                        </div>

                        {/* Botones de acción para imagen */}
                        <div className="flex items-center gap-2">
                          {productoSeleccionado.evidenciaImagen && origenImagen !== 'catalogo' && (
                            <button
                              type="button"
                              onClick={handleTomarImagenDeCatalogo}
                              className="text-[11px] font-bold text-[#0B2340] hover:underline flex items-center gap-1 cursor-pointer"
                              title="Restablecer la imagen del Catálogo Maestro"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Tomar de Catálogo Maestro</span>
                            </button>
                          )}
                          {evidenciaImagen && (
                            <button
                              type="button"
                              onClick={() => {
                                setEvidenciaImagen('');
                                setOrigenImagen('ninguna');
                              }}
                              className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Quitar imagen</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {evidenciaImagen ? (
                        <div className="flex flex-col sm:flex-row items-center gap-3.5 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                          <div className="w-20 h-20 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow-inner">
                            <img
                              src={evidenciaImagen}
                              alt={productoSeleccionado.nombreEstandarizado}
                              className="w-full h-full object-contain p-1"
                            />
                          </div>
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                              {origenImagen === 'catalogo'
                                ? 'Fotografía oficial tomada de la ficha técnica del Catálogo Maestro'
                                : 'Fotografía personalizada asignada para este registro de inventario'}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                              Esta imagen se mostrará en cada fila de inventario, en la ficha técnica del producto registrado y en los comprobantes físicos.
                            </p>
                            <div className="flex items-center gap-3 pt-0.5">
                              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-[#0B2340] border border-sky-200 dark:border-sky-800 text-[11px] font-bold cursor-pointer transition-colors">
                                <Upload className="w-3 h-3" />
                                <span>Cambiar imagen (.jpg, .png)</span>
                                <input
                                  ref={imagenFileInputRef}
                                  type="file"
                                  accept="image/png, image/jpeg, image/jpg, image/webp"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleImageUpload(file);
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                            <div>
                              <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {productoSeleccionado.evidenciaImagen
                                  ? 'Fotografía disponible en Catálogo Maestro'
                                  : 'El producto aún no cuenta con imagen registrada en Catálogo Maestro'}
                              </h5>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {productoSeleccionado.evidenciaImagen
                                  ? 'Haz clic en "Tomar de Catálogo Maestro" para asignarla a este registro.'
                                  : 'Puedes cargar una imagen (.jpg o .png) para que se muestre en inventario y opcionalmente sincronizarla.'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {productoSeleccionado.evidenciaImagen && (
                              <button
                                type="button"
                                onClick={handleTomarImagenDeCatalogo}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                              >
                                <Camera className="w-3.5 h-3.5" />
                                <span>Tomar de Catálogo Maestro</span>
                              </button>
                            )}
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors shadow-2xs">
                              <Upload className="w-3.5 h-3.5 text-slate-500" />
                              <span>Cargar imagen (.jpg, .png)</span>
                              <input
                                type="file"
                                accept="image/png, image/jpeg, image/jpg, image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleImageUpload(file);
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      )}

                      {!productoSeleccionado.evidenciaImagen && evidenciaImagen && (
                        <div className="flex items-center gap-2 px-1 text-[11px] text-slate-600 dark:text-slate-300">
                          <input
                            type="checkbox"
                            id="chkSincronizar"
                            checked={sincronizarConCatalogo}
                            onChange={(e) => setSincronizarConCatalogo(e.target.checked)}
                            className="rounded border-slate-300 text-[#0B2340] focus:ring-[#0B2340]"
                          />
                          <label htmlFor="chkSincronizar" className="cursor-pointer select-none">
                            Guardar y sincronizar esta fotografía también en el <strong>Catálogo Maestro</strong> para futuros registros
                          </label>
                        </div>
                      )}
                    </div>

                    {/* Aviso de conexión reactiva */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                        <Check className="w-3.5 h-3.5" />
                        Cualquier cambio o reclasificación en Catálogo Maestro se actualiza en tiempo real en este formulario.
                      </span>
                      {productoSeleccionado.fechaActualizacion && (
                        <span className="font-mono text-[10px] text-slate-400">
                          Última sincronización: {productoSeleccionado.fechaActualizacion}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* ========================================================
                  SECCIÓN 2: DATOS DE EQUIPOS Y ACTIVOS FÍSICOS (O INSUMOS)
                 ======================================================== */}
              <div className={pasoIngreso === 2 ? 'p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 space-y-4' : 'hidden'}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-sky-100 dark:bg-sky-950 text-[#0B2340] flex items-center justify-center font-bold text-xs">
                      2
                    </span>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      {tipoProducto === 'Activo'
                        ? 'Datos de Equipos y Activos Físicos'
                        : (productoSeleccionado?.tipoProducto === 'Consumible'
                          ? 'Datos de Consumibles, Lote, Compra y Caducidad'
                          : 'Datos de Insumos, Lote, Compra y Caducidad')}
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Tipo de bien: <strong>{tipoProducto === 'Activo' ? 'Equipo / Activo' : (productoSeleccionado?.tipoProducto === 'Consumible' ? 'Consumible' : 'Insumo')}</strong>
                  </span>
                </div>

                {/* --- CAMPOS PARA INSUMOS --- */}
                {tipoProducto === 'Insumo' && (
                  <div className="space-y-3.5 pt-1">
                    {/* Fila 1: Número de Lote, Fecha de Compra y Fecha de Caducidad */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Número de Lote
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. LOT-2026-FCS-01 o del fabricante"
                          value={lote}
                          onChange={(e) => setLote(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-sky-600" />
                          <span>Fecha de compra (Adquisición)</span>
                        </label>
                        <input
                          type="date"
                          value={fechaCompra}
                          onChange={(e) => setFechaCompra(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Fecha de caducidad {productoSeleccionado?.tipoControl?.toLowerCase().includes('lote') ? '*' : '(si aplica)'}</span>
                        </label>
                        <input
                          type="date"
                          value={fechaCaducidad}
                          onChange={(e) => setFechaCaducidad(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                        />
                      </div>
                    </div>

                    {/* Fila 2: Tipo de presentación / empaque y Estado del etiquetado */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Tipo de presentación / empaque
                        </label>
                        <select
                          value={tipoPresentacion}
                          onChange={(e) => setTipoPresentacion(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                        >
                          {TIPOS_PRESENTACION_INSUMO.map((pres) => (
                            <option key={pres} value={pres}>
                              {pres}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Estado del etiquetado normativo
                        </label>
                        <select
                          value={estadoEtiquetado}
                          onChange={(e) => setEstadoEtiquetado(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                        >
                          {ESTADOS_ETIQUETADO_INSUMO.map((etq) => (
                            <option key={etq} value={etq}>
                              {etq}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* --- CAMPOS PARA EQUIPOS Y ACTIVOS --- */}
                {tipoProducto === 'Activo' && (
                  <div className="space-y-4 pt-1">
                    {/* Marca, Modelo, Fecha de Compra, Responsable asignado */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Marca
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. Dell, HP, Philips..."
                          value={marca}
                          onChange={(e) => setMarca(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Modelo
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. Latitude 5440, ProBook..."
                          value={modelo}
                          onChange={(e) => setModelo(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-sky-600" />
                          <span>Fecha de compra</span>
                        </label>
                        <input
                          type="date"
                          value={fechaCompra}
                          onChange={(e) => setFechaCompra(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Responsable asignado *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            placeholder="Nombre y cargo institucional"
                            value={responsableAsignado}
                            onChange={(e) => setResponsableAsignado(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Copia de Factura de Compra y Número de Factura para validar adquisición */}
                    <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          Número o Folio de Factura Fiscal
                        </label>
                        <input
                          type="text"
                          value={numeroFactura}
                          onChange={(e) => setNumeroFactura(e.target.value)}
                          placeholder="Ej. FAC-2026-08491"
                          className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-white"
                        />
                      </div>

                      <ArchivoAdjuntoUpload
                        archivo={facturaCompra}
                        onArchivoChange={setFacturaCompra}
                        onVisualizar={(arch: ArchivoAdjuntoInventario) => {
                          setArchivoVisor(arch);
                          setTituloVisor('Factura de Compra / Validación de Adquisición');
                        }}
                        label="Copia de la factura o comprobante de compra para validar adquisición (.pdf, .png, .jpg)"
                        ayuda="Suba copia escaneada o archivo digital de la factura fiscal para validar y dar certeza a la compra (PDF, JPG, PNG)."
                        requerido={false}
                      />
                    </div>

                    {/* Póliza / Vigencia y Tipo de Garantía */}
                    <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tieneGarantia}
                            onChange={(e) => setTieneGarantia(e.target.checked)}
                            className="w-4 h-4 text-[#0B2340] rounded border-slate-300 focus:ring-[#0B2340]"
                          />
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-sky-600" />
                            <span>Cuenta con garantía o póliza del fabricante / proveedor</span>
                          </span>
                        </label>
                        {tieneGarantia && (
                          <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                            Garantía activa
                          </span>
                        )}
                      </div>

                      {tieneGarantia && (
                        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                          {/* Selector de Tipo de Garantía */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                Tipo de garantía *
                              </label>
                              <select
                                value={tipoGarantia}
                                onChange={(e) => setTipoGarantia(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                              >
                                {TIPOS_GARANTIA_EQUIPO.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {tipoGarantia === 'Otra (especificar)' ? (
                              <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                  Especifique el tipo de garantía *
                                </label>
                                <input
                                  type="text"
                                  placeholder="Ej. Garantía extendida con reemplazo inmediato"
                                  value={tipoGarantiaOtro}
                                  onChange={(e) => setTipoGarantiaOtro(e.target.value)}
                                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                                />
                              </div>
                            ) : (
                              <div className="flex items-center text-xs text-slate-500 pt-5">
                                <span>Póliza aplicable al lote de equipos registrados.</span>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                Vigencia de la garantía (Meses)
                              </label>
                              <input
                                type="number"
                                min="1"
                                max="120"
                                value={mesesGarantia}
                                onChange={(e) => setMesesGarantia(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-mono"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                Fecha de vencimiento de la garantía
                              </label>
                              <input
                                type="date"
                                value={fechaVencimientoGarantia}
                                onChange={(e) => setFechaVencimientoGarantia(e.target.value)}
                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Números de Serie Físicos y Correlativos SIIL */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          Números de Serie Físicos y Claves SIIL ({seriesEquipos.length} unidades)
                        </label>
                        <span className="text-[11px] text-sky-600 dark:text-sky-400 font-bold">
                          IDs SIIL generados correlativamente
                        </span>
                      </div>

                      <div className="space-y-2 max-h-48 overflow-y-auto p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        {seriesEquipos.map((s, idx) => {
                          const idSiil = idsSiilProyectados[idx] || `SIIL-ACT-${String(idx + 1).padStart(4, '0')}`;
                          return (
                            <div
                              key={idx}
                              className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60"
                            >
                              <span className="px-2 py-1 rounded bg-sky-100 dark:bg-sky-950 text-[#0B2340] font-bold text-[11px] font-mono shrink-0">
                                {idSiil}
                              </span>
                              <span className="text-slate-400 font-mono">→</span>
                              <input
                                type="text"
                                placeholder={`Número de serie físico unidad #${idx + 1}`}
                                value={s}
                                onChange={(e) => {
                                  const copy = [...seriesEquipos];
                                  copy[idx] = e.target.value;
                                  setSeriesEquipos(copy);
                                }}
                                className="flex-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono uppercase text-slate-800 dark:text-white focus:ring-1 focus:ring-[#0B2340]"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ========================================================
                  SECCIÓN 3: CANTIDADES Y DESGLOSE DE EXISTENCIA
                 ======================================================== */}
              <div className={pasoIngreso === 3 ? 'p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 space-y-4' : 'hidden'}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-sky-100 dark:bg-sky-950 text-[#0B2340] flex items-center justify-center font-bold text-xs">
                      3
                    </span>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      Cantidades y Desglose de Existencia
                    </h4>
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Fecha de Ingreso: {fechaIngreso}
                  </span>
                </div>

                {/* Si es INSUMO: Desglose de Cajas + Unidades por caja + Unidades sueltas */}
                {tipoProducto === 'Insumo' ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Cantidad de cajas
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={cantidadCajas}
                          onChange={(e) => setCantidadCajas(Math.max(0, parseInt(e.target.value, 10) || 0))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold text-slate-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Unidades por caja
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={unidadesPorCaja}
                          onChange={(e) => setUnidadesPorCaja(Math.max(1, parseInt(e.target.value, 10) || 1))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold text-slate-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Unidades individuales sueltas
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={unidadesSueltas}
                          onChange={(e) => setUnidadesSueltas(Math.max(0, parseInt(e.target.value, 10) || 0))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Banner de Cálculo Automático */}
                    <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Box className="w-4 h-4 text-[#0B2340]" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Cálculo: ({cantidadCajas} cajas × {unidadesPorCaja} uds) + {unidadesSueltas} sueltas =
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 font-medium">Total Calculado:</span>
                        <span className="font-mono font-extrabold text-base text-[#0B2340] dark:text-sky-300">
                          {cantidadTotalInsumo.toLocaleString()} unidades totales
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Si es EQUIPO: Cantidad de equipos */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Cantidad de equipos a ingresar *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={cantidadEquipos}
                        onChange={(e) => setCantidadEquipos(Math.max(1, parseInt(e.target.value, 10) || 1))}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                      />
                      <span className="text-[10.5px] text-slate-400 mt-1 block">
                        Se generará un número de serie y un ID SIIL por cada equipo.
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Fecha de ingreso físico
                      </label>
                      <input
                        type="date"
                        value={fechaIngreso}
                        onChange={(e) => setFechaIngreso(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {/* Observaciones Generales */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Observaciones y notas de recepción física
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Orden de compra, factura, remisión, condiciones del embalaje..."
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>
              </div>

              {/* ========================================================
                  SECCIÓN 4: UBICACIÓN EN BODEGA Y PROCEDENCIA
                 ======================================================== */}
              <div className={pasoIngreso === 4 ? 'p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 space-y-4' : 'hidden'}>
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-sky-100 dark:bg-sky-950 text-[#0B2340] flex items-center justify-center font-bold text-xs">
                    4
                  </span>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Ubicación en Bodega y Procedencia
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Campo: Ubicación en Bodega (Exactamente las cuatro opciones autorizadas) */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                      Ubicación en Bodega *
                    </label>
                    <div className="relative">
                      <Warehouse className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={ubicacionBodega}
                        onChange={(e) => handleCambioBodega(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#0B2340] cursor-pointer shadow-2xs"
                      >
                        <option value="">-- Seleccione una ubicación en bodega autorizada --</option>
                        {UBICACIONES_BODEGA_PERMITIDAS.map((opc) => (
                          <option key={opc} value={opc}>
                            {opc}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Catálogo institucional de bodegas del SIIL. Seleccione una de las 4 opciones autorizadas.
                    </p>
                  </div>

                  {/* Campo independiente: Seleccionar proveedor */}
                  <div className="sm:col-span-2 p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-[#0B2340]" />
                        <span>Proveedor de origen (Opcional)</span>
                      </label>
                        <button
                          type="button"
                          onClick={() => {
                            setMostrarNuevoProveedorInput(!mostrarNuevoProveedorInput);
                            if (!mostrarNuevoProveedorInput) {
                              setProveedorSeleccionado('');
                            }
                          }}
                          className="text-[11px] font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          {mostrarNuevoProveedorInput ? '← Seleccionar del catálogo' : '+ Registrar nuevo proveedor'}
                        </button>
                      </div>

                      {!mostrarNuevoProveedorInput ? (
                        <div className="relative">
                          <select
                            value={proveedorSeleccionado}
                            onChange={(e) => {
                              if (e.target.value === '__NUEVO__') {
                                setMostrarNuevoProveedorInput(true);
                                setProveedorSeleccionado('');
                              } else {
                                handleSeleccionarProveedor(e.target.value);
                              }
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-500 cursor-pointer shadow-2xs"
                          >
                            <option value="">-- Elija un proveedor del catálogo --</option>
                            {proveedores.map((p) => (
                              <option key={p.id} value={p.nombre}>
                                {p.nombre} {p.rfc ? `(${p.rfc})` : ''}
                              </option>
                            ))}
                            <option value="__NUEVO__">+ Registrar otro proveedor...</option>
                          </select>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Nombre o razón social del proveedor (ej. Proveedor Médico del Norte S.A.)..."
                              value={nombreNuevoProveedor}
                              onChange={(e) => setNombreNuevoProveedor(e.target.value)}
                              className="flex-1 px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const trimmed = nombreNuevoProveedor.trim();
                                if (trimmed) {
                                  const nuevo = agregarProveedor(trimmed);
                                  setProveedorSeleccionado(nuevo.nombre);
                                  setProveedorId(nuevo.id);
                                  setMostrarNuevoProveedorInput(false);
                                  setNombreNuevoProveedor('');
                                }
                              }}
                              disabled={!nombreNuevoProveedor.trim()}
                              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-colors"
                            >
                              Agregar
                            </button>
                          </div>
                          <p className="text-[10.5px] text-amber-700/80 dark:text-amber-400/80">
                            El proveedor quedará vinculado a esta existencia sin crear nuevos tipos de bodega.
                          </p>
                        </div>
                      )}
                    </div>

                  {/* Ubicación física interna */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Ubicación física interna dentro de la bodega *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Pasillo 3 · Rack B · Nivel 2 o Estantería Central"
                      value={ubicacionInterna}
                      onChange={(e) => setUbicacionInterna(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  {/* Detalle de Procedencia / Origen específico y Evidencia de existencia */}
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Detalle de procedencia o documento de traslado
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. Factura, Orden de compra OC-2025 o Traslado institucional"
                        value={detalleProcedencia}
                        onChange={(e) => setDetalleProcedencia(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                      />
                    </div>

                    {/* Evidencia de existencia en bodega (Acuse de recibido en PDF o imagen) */}
                    <div className="pt-1">
                      <ArchivoAdjuntoUpload
                        archivo={acuseDocumento}
                        onArchivoChange={setAcuseDocumento}
                        onVisualizar={(arch: ArchivoAdjuntoInventario) => {
                          setArchivoVisor(arch);
                          setTituloVisor('Acuse de Recibido / Evidencia de Existencia en Bodega');
                        }}
                        label="Evidencia de existencia en bodega (Acuse de recibido o documento de traslado firmado)"
                        ayuda="Adjunte la imagen (JPG/PNG) o documento PDF del acuse de recibido sellado o firmado para respaldar la existencia física en la bodega seleccionada."
                        requerido={false}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              SECCIÓN 5: RESUMEN Y VISTA PREVIA ("¿REGISTRO CORRECTO?")
             ======================================================== */}
          {modoVista === 'confirmacion' && productoSeleccionado && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-900/60 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0B2340] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Confirmación de Registro Físico — ¿Registro correcto?
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Revise cuidadosamente todos los parámetros de procedencia, bodega y cantidades antes de asentarlo en inventario.
                  </p>
                </div>
              </div>

              {/* Ficha Resumen Detallada */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4 text-xs">
                {/* Producto */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700 gap-3">
                  <div className="flex items-center gap-3">
                    {evidenciaImagen ? (
                      <div className="w-13 h-13 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                        <img
                          src={evidenciaImagen}
                          alt={productoSeleccionado.nombreEstandarizado}
                          className="w-full h-full object-contain p-1"
                        />
                      </div>
                    ) : (
                      <div className="w-13 h-13 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
                        <Package className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Producto Homologado
                        </span>
                        {evidenciaImagen && (
                          <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                            {origenImagen === 'catalogo' ? 'Foto de Catálogo Maestro' : 'Foto personalizada'}
                          </span>
                        )}
                      </div>
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {productoSeleccionado.nombreEstandarizado}
                      </span>
                      <div className="text-slate-500 text-[11px] mt-0.5 flex flex-wrap items-center gap-1.5 font-mono">
                        <span>ID_Producto: <strong className="text-slate-800 dark:text-slate-200">{productoSeleccionado.idProducto || productoSeleccionado.id}</strong></span>
                        <span>·</span>
                        <span>ID_CVP: <strong className="text-[#0B2340]">{productoSeleccionado.idCvp || productoSeleccionado.codigoOriginal}</strong></span>
                        <span>·</span>
                        <span className="font-sans">{productoSeleccionado.categoria}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-[#0B2340] bg-white dark:bg-slate-900 px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700">
                      Total: {cantidadFinalTotal.toLocaleString()} pieza(s)
                    </span>
                  </div>
                </div>

                {/* 2. Datos de Equipos y Activos Físicos */}
                {tipoProducto === 'Activo' && (
                  <div className="space-y-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Responsable Asignado
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {responsableAsignado}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Marca y Modelo
                        </span>
                        <span className="text-slate-800 dark:text-slate-200">
                          {marca || 'FCS'} {modelo ? `/ ${modelo}` : ''}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Fecha de Compra
                        </span>
                        <span className="text-slate-800 dark:text-slate-200">
                          {fechaCompra || 'No especificada'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Garantía
                        </span>
                        <span className="text-slate-800 dark:text-slate-200">
                          {tieneGarantia
                            ? `${tipoGarantia === 'Otra (especificar)' ? (tipoGarantiaOtro.trim() || 'Garantía especial') : tipoGarantia} · ${mesesGarantia} meses (Vence: ${fechaVencimientoGarantia || 'N/D'})`
                            : 'Sin póliza'}
                        </span>
                      </div>
                    </div>

                    {/* Copia de Factura en preview */}
                    {facturaCompra && (
                      <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-slate-400 uppercase block">
                              Factura de Compra Respaldada:
                            </span>
                            <span className="font-medium text-slate-700 dark:text-slate-200 text-xs truncate block">
                              {facturaCompra.nombre}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setArchivoVisor(facturaCompra);
                            setTituloVisor('Factura de Compra / Respaldo Fiscal');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver</span>
                        </button>
                      </div>
                    )}

                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                        Series Físicas e IDs SIIL a Generar
                      </span>
                      <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                        {seriesEquipos.map((s, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                          >
                            <strong className="text-[#0B2340]">{idsSiilProyectados[idx]}:</strong> {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Datos de Insumos (si aplica) */}
                {tipoProducto === 'Insumo' && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Lote
                      </span>
                      <span className="font-mono text-slate-800 dark:text-slate-200">
                        {lote || 'Sin lote'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Fecha Compra
                      </span>
                      <span className="font-mono text-slate-800 dark:text-slate-200">
                        {fechaCompra || 'No especificada'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Caducidad
                      </span>
                      <span className="font-mono text-slate-800 dark:text-slate-200">
                        {fechaCaducidad || 'No requerida'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Presentación
                      </span>
                      <span className="text-slate-800 dark:text-slate-200">
                        {tipoPresentacion}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Desglose Empaque
                      </span>
                      <span className="text-slate-800 dark:text-slate-200">
                        {cantidadCajas} cajas × {unidadesPorCaja} + {unidadesSueltas} sueltas
                      </span>
                    </div>
                  </div>
                )}

                {/* 3. Cantidades y Desglose de Existencia */}
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Total de Existencia Física Ingresada:
                    </span>
                    <span className="font-mono font-extrabold text-sm text-[#0B2340]">
                      {cantidadFinalTotal.toLocaleString()} {tipoProducto === 'Activo' ? 'equipo(s)' : 'unidad(es)'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Fecha de Ingreso Físico: <strong className="text-slate-700 dark:text-slate-300">{fechaIngreso}</strong>
                  </div>
                </div>

                {/* 4. Ubicación en Bodega y Procedencia */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Procedencia
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {ubicacionBodega === 'Bodega de Proveedor' ? 'Proveedor externo' : 'Bodega FCS'}
                    </span>
                    {detalleProcedencia && (
                      <span className="text-slate-500 block text-[11px] truncate">
                        {detalleProcedencia}
                      </span>
                    )}
                    {acuseDocumento && (
                      <button
                        type="button"
                        onClick={() => {
                          setArchivoVisor(acuseDocumento);
                          setTituloVisor('Acuse de Recibido / Evidencia de Existencia');
                        }}
                        className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 hover:bg-sky-100 cursor-pointer"
                      >
                        <FileCheck className="w-3 h-3 text-sky-600" />
                        <span className="truncate max-w-[140px]">{acuseDocumento.nombre}</span>
                        <Eye className="w-3 h-3 text-sky-500" />
                      </button>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Ubicación en Bodega
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {ubicacionBodega}
                    </span>
                    {(proveedorSeleccionado || nombreNuevoProveedor) && (
                      <span className="text-slate-600 dark:text-slate-300 font-bold block text-[11px] mt-0.5">
                        Proveedor: {mostrarNuevoProveedorInput ? nombreNuevoProveedor : proveedorSeleccionado}
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Ubicación Interna
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {ubicacionInterna}
                    </span>
                  </div>
                </div>

                {/* Auditoría */}
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Operador: <strong>{usuarioActual}</strong></span>
                  <span>Fecha de Asentamiento: {fechaIngreso}</span>
                </div>
              </div>
            </div>
          )}
        </div>
        {modoVista !== 'exito' && (
          <aside className="hidden xl:flex w-72 shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-slate-200 p-5 dark:border-slate-800">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Resumen del ingreso</div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="bg-[#0B2340] p-3.5 text-white dark:bg-[#0D2A47]">
                <div className="font-mono text-xs opacity-80">{productoSeleccionado ? `${productoSeleccionado.codigoOriginal} · ${tipoProducto}` : 'Sin producto'}</div>
                <div className="siil-display mt-1 text-base font-extrabold leading-tight">{productoSeleccionado?.nombreEstandarizado || 'Elige un producto'}</div>
              </div>
              <dl className="flex flex-col gap-2.5 px-3.5 py-3 bg-white dark:bg-[#10304F]">
                {([
                  ['Cantidad', productoSeleccionado ? `${cantidadFinalTotal.toLocaleString('es-MX')} pieza(s)` : '—'],
                  ['Bodega', ubicacionBodega || '—'],
                  ['Ubicación interna', ubicacionInterna.trim() || '—'],
                  ['Proveedor', (mostrarNuevoProveedorInput ? nombreNuevoProveedor : proveedorSeleccionado).trim() || '—'],
                  ['Factura', numeroFactura.trim() || 'Pendiente'],
                ] as const).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                    <dd className="text-[13px] font-semibold text-slate-900 dark:text-white break-words">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl bg-[#E8F2FA] px-3.5 py-3 text-xs text-[#0B2340] dark:bg-white/5 dark:text-slate-300">
              Fecha de ingreso: {fechaIngreso} · Operador: {usuarioActual}
            </div>
          </aside>
        )}
        </div>

        {/* ========================================================
            MODAL FOOTER (ACCIONES: GUARDAR, LIMPIAR, CANCELAR)
           ======================================================== */}
        {modoVista !== 'exito' && (
          <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
            {/* Lado izquierdo: Cancelar y Limpiar */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer transition-colors"
              >
                Cancelar
              </button>

              {modoVista === 'formulario' && (
                <button
                  type="button"
                  onClick={handleLimpiarFormulario}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer transition-colors"
                  title="Limpiar los campos del formulario"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                  <span>Limpiar</span>
                </button>
              )}
            </div>

            {/* Lado derecho: Siguiente / Guardar */}
            <div className="flex items-center gap-2">
              {modoVista === 'confirmacion' && (
                <button
                  type="button"
                  onClick={() => setModoVista('formulario')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Modificar datos</span>
                </button>
              )}

              {modoVista === 'formulario' && (
                <>
                  <button type="button" onClick={() => setPasoIngreso((n) => Math.max(1, n - 1))} disabled={pasoIngreso === 1} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer">
                    <ArrowLeft className="w-4 h-4" /> Paso anterior
                  </button>
                  {pasoIngreso < 4 && (
                    <button type="button" onClick={() => setPasoIngreso((n) => Math.min(4, n + 1))} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-white dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer">
                      Paso siguiente <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
              {modoVista === 'formulario' ? (
                <button
                  type="button"
                  onClick={handleValidarYMostrarPreview}
                  disabled={!productoSeleccionado}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md cursor-pointer transition-all active:scale-[0.98]"
                >
                  <span>Verificar y continuar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmarYGuardar}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md cursor-pointer transition-all active:scale-[0.98]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Guardar existencia en inventario</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Visor emergente de archivos adjuntos (Acuse y Factura) */}
      <VisorArchivoModal
        archivo={archivoVisor}
        titulo={tituloVisor}
        onClose={() => setArchivoVisor(null)}
      />
    </div>
  );
};