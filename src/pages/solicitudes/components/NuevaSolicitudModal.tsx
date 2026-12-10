/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  FileText,
  Building2,
  Package,
  MapPin,
  AlertTriangle,
  Send,
  Save,
  Plus,
  Trash2,
  Search,
  ChevronRight,
  ChevronLeft,
  Info,
  User,
  Lock,
  Boxes,
  Mail,
  Phone,
  Paperclip,
  Upload,
  FileCheck,
} from 'lucide-react';
import {
  Solicitud,
  ItemSolicitud,
  DistribucionDestino,
  TipoSolicitud,
  PrioridadSolicitud,
  TipoEntregaLogistica,
} from '../../../types/solicitudes';
import { useCatalogo } from '../../../context/CatalogoContext';
import { useInventario } from '../../../context/InventarioContext';
import { useSolicitudes } from '../../../context/SolicitudesContext';
import { useAuth } from '../../../context/AuthContext';
import {
  INSTITUCIONES_SIIL,
  ENTIDADES_FEDERATIVAS,
  ALIANZAS_SIIL,
} from '../../../data/solicitudesInitialData';
import type { ProveedorSIIL } from '../../proveedores/ProveedoresPage';
import type { BodegaSIIL } from '../../bodegas/BodegasPage';
import { validarPartidaEnCatalogoMaestro } from '../../../services/solicitudesService';


interface NuevaSolicitudModalProps {
  isOpen: boolean;
  onClose: () => void;
  solicitudAEditar?: Solicitud | null;
}

export const NuevaSolicitudModal: React.FC<NuevaSolicitudModalProps> = ({
  isOpen,
  onClose,
  solicitudAEditar,
}) => {
  const { productos } = useCatalogo();
  const { existencias } = useInventario();
  const { crearSolicitud, actualizarSolicitud, previsualizarSiguienteFolio } = useSolicitudes();
  const { user } = useAuth();

  // Active catalog products only
  const productosActivos = productos.filter((p) => p.estado === 'Activo');

  const [paso, setPaso] = useState<number>(1);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  // Paso 1: Datos de la solicitud
  const [fechaSolicitud, setFechaSolicitud] = useState<string>('');
  const [tipoSolicitud, setTipoSolicitud] = useState<TipoSolicitud>('Primera entrega');
  const [prioridad, setPrioridad] = useState<PrioridadSolicitud>('Normal');
  const [alianza, setAlianza] = useState<string>(ALIANZAS_SIIL[0]);
  const [institucion, setInstitucion] = useState<string>(INSTITUCIONES_SIIL[0]);
  const [entidadFederativa, setEntidadFederativa] = useState<string>('Ciudad de México');
  const [unidadSalud, setUnidadSalud] = useState<string>('');
  const [consecutivoInterno, setConsecutivoInterno] = useState<string>('');
  const [motivoJustificacion, setMotivoJustificacion] = useState<string>('');

  // Proveedor y Bodega vinculados
  const [proveedorId, setProveedorId] = useState<string>('');
  const [bodegaOrigenId, setBodegaOrigenId] = useState<string>('');
  const [proveedoresCatalogo, setProveedoresCatalogo] = useState<ProveedorSIIL[]>([]);
  const [bodegasCatalogo, setBodegasCatalogo] = useState<BodegaSIIL[]>([]);

  // Paso 2: Punto de entrega logística
  const [tipoEntregaLogistica, setTipoEntregaLogistica] = useState<TipoEntregaLogistica>('Directa a Unidad de Salud');
  const [puntoEntrega, setPuntoEntrega] = useState<string>('');
  const [responsableOperativoGeneral, setResponsableOperativoGeneral] = useState<string>('');
  const [entidadRecepcion, setEntidadRecepcion] = useState<string>('Ciudad de México');
  const [referenciaPunto, setReferenciaPunto] = useState<string>('');
  const [responsableDestinatario, setResponsableDestinatario] = useState<string>('');
  const [cargoDestinatario, setCargoDestinatario] = useState<string>('');
  const [telefonoDestinatario, setTelefonoDestinatario] = useState<string>('');
  const [emailDestinatario, setEmailDestinatario] = useState<string>('');
  const [domicilioEntrega, setDomicilioEntrega] = useState<string>('');
  const [municipioAlcaldia, setMunicipioAlcaldia] = useState<string>('');
  const [codigoPostal, setCodigoPostal] = useState<string>('');
  const [entidadFederativaEntrega, setEntidadFederativaEntrega] = useState<string>('Ciudad de México');
  const [referenciasIndicaciones, setReferenciasIndicaciones] = useState<string>('');

  // Paso 3: Productos solicitados
  const [items, setItems] = useState<ItemSolicitud[]>([]);
  const [busquedaProducto, setBusquedaProducto] = useState<string>('');
  const [productoSeleccionadoId, setProductoSeleccionadoId] = useState<string>('');
  const [cantidadInput, setCantidadInput] = useState<number>(1);
  const [varianteModeloInput, setVarianteModeloInput] = useState<string>('');
  const [observacionesItemInput, setObservacionesItemInput] = useState<string>('');
  const [especificacionAdicionalInput, setEspecificacionAdicionalInput] = useState<string>('');

  // Paso 4: Distribución a destino final
  const [distribuciones, setDistribuciones] = useState<DistribucionDestino[]>([]);

  // Paso 5: Responsables y Evidencia Salud Inteligente
  const [solicitanteNombre, setSolicitanteNombre] = useState<string>('');
  const [solicitanteCargo, setSolicitanteCargo] = useState<string>('');
  const [solicitanteEmail, setSolicitanteEmail] = useState<string>('');
  const [solicitanteCiudad, setSolicitanteCiudad] = useState<string>('');
  const [solicitanteTelefono, setSolicitanteTelefono] = useState<string>('');

  const [evidenciaDescripcion, setEvidenciaDescripcion] = useState<string>('');
  const [evidenciaImagen, setEvidenciaImagen] = useState<string>('');
  const [evidenciaNombreArchivo, setEvidenciaNombreArchivo] = useState<string>('');

  const handleEvidenciaFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEvidenciaNombreArchivo(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setEvidenciaImagen(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Carga inicial / Reseteo al abrir o editar
  useEffect(() => {
    if (isOpen) {
      setPaso(1);
      setErrorValidacion(null);

      try {
        const provRaw = localStorage.getItem('siil_proveedores_catalog_v1');
        if (provRaw) setProveedoresCatalogo(JSON.parse(provRaw));
      } catch { /* ignore */ }
      try {
        const bodRaw = localStorage.getItem('siil_bodegas_catalog_v2');
        if (bodRaw) setBodegasCatalogo(JSON.parse(bodRaw));
      } catch { /* ignore */ }

      if (solicitudAEditar) {
        setFechaSolicitud(solicitudAEditar.fechaSolicitud);
        setTipoSolicitud(solicitudAEditar.tipoSolicitud);
        setPrioridad(solicitudAEditar.prioridad);
        setAlianza(solicitudAEditar.alianza);
        setInstitucion(solicitudAEditar.institucion);
        setEntidadFederativa(solicitudAEditar.entidadFederativa);
        setUnidadSalud(solicitudAEditar.unidadSalud);
        setConsecutivoInterno(solicitudAEditar.consecutivoInterno || '');
        setMotivoJustificacion(solicitudAEditar.motivoJustificacion);

        setTipoEntregaLogistica(solicitudAEditar.tipoEntregaLogistica);
        setPuntoEntrega(solicitudAEditar.puntoEntrega);
        setResponsableOperativoGeneral(solicitudAEditar.responsableOperativoGeneral);
        setEntidadRecepcion(solicitudAEditar.entidadRecepcion);
        setReferenciaPunto(solicitudAEditar.referenciaPunto || '');
        setResponsableDestinatario(solicitudAEditar.responsableDestinatario);
        setCargoDestinatario(solicitudAEditar.cargoDestinatario);
        setTelefonoDestinatario(solicitudAEditar.telefonoDestinatario);
        setEmailDestinatario(solicitudAEditar.emailDestinatario);
        setDomicilioEntrega(solicitudAEditar.domicilioEntrega);
        setMunicipioAlcaldia(solicitudAEditar.municipioAlcaldia);
        setCodigoPostal(solicitudAEditar.codigoPostal);
        setEntidadFederativaEntrega(solicitudAEditar.entidadFederativaEntrega);
        setReferenciasIndicaciones(solicitudAEditar.referenciasIndicaciones || '');
        setProveedorId(solicitudAEditar.proveedorId || '');
        setBodegaOrigenId(solicitudAEditar.bodegaOrigenId || '');

        setItems(solicitudAEditar.items || []);
        setDistribuciones(solicitudAEditar.distribuciones || []);
        setSolicitanteNombre(solicitudAEditar.solicitanteNombre || user?.name || '');
        setSolicitanteCargo(solicitudAEditar.solicitanteCargo || user?.role || '');
        setSolicitanteEmail(solicitudAEditar.solicitanteEmail || user?.email || '');
        setSolicitanteCiudad(solicitudAEditar.solicitanteCiudad || 'Ciudad de México');
        setSolicitanteTelefono(solicitudAEditar.solicitanteTelefono || '55 5555 1234');
        setEvidenciaDescripcion(solicitudAEditar.evidenciaDescripcion || '');
        setEvidenciaImagen(solicitudAEditar.evidenciaImagen || '');
        setEvidenciaNombreArchivo(solicitudAEditar.evidenciaNombreArchivo || '');
      } else {
        const hoy = new Date().toISOString().split('T')[0];
        setFechaSolicitud(hoy);
        setTipoSolicitud('Primera entrega');
        setPrioridad('Normal');
        setAlianza(ALIANZAS_SIIL[0]);
        setInstitucion(INSTITUCIONES_SIIL[0]);
        setEntidadFederativa('Ciudad de México');
        setUnidadSalud('');
        setConsecutivoInterno('');
        setMotivoJustificacion('');

        setTipoEntregaLogistica('Directa a Unidad de Salud');
        setPuntoEntrega('');
        setResponsableOperativoGeneral(user?.name || '');
        setEntidadRecepcion('Ciudad de México');
        setReferenciaPunto('');
        setResponsableDestinatario('');
        setCargoDestinatario('');
        setTelefonoDestinatario('');
        setEmailDestinatario('');
        setDomicilioEntrega('');
        setMunicipioAlcaldia('');
        setCodigoPostal('');
        setEntidadFederativaEntrega('Ciudad de México');
        setReferenciasIndicaciones('');
        setProveedorId('');
        setBodegaOrigenId('');

        setItems([]);
        setDistribuciones([]);
        setSolicitanteNombre(user?.name || 'Enrique Juárez Mora');
        setSolicitanteCargo(user?.role || 'Administrador del Sistema SIIL');
        setSolicitanteEmail(user?.email || 'ejmora@fundacioncarlosslim.org');
        setSolicitanteCiudad('Ciudad de México');
        setSolicitanteTelefono('55 5555 1234');
        setEvidenciaDescripcion('');
        setEvidenciaImagen('');
        setEvidenciaNombreArchivo('');
      }
    }
  }, [isOpen, solicitudAEditar, user]);

  if (!isOpen) return null;

  // Filtrar productos para selector
  const productosFiltrados = productosActivos.filter((p) => {
    if (!busquedaProducto.trim()) return true;
    const term = busquedaProducto.toLowerCase();
    return (
      p.nombreEstandarizado.toLowerCase().includes(term) ||
      p.codigoOriginal.toLowerCase().includes(term) ||
      p.idCvp.toLowerCase().includes(term) ||
      p.categoria.toLowerCase().includes(term) ||
      p.subcategoria.toLowerCase().includes(term) ||
      p.tipoProducto.toLowerCase().includes(term)
    );
  });

  // Manejador para agregar producto (MEJORA 5: Evita duplicados accidentales)
  const handleAgregarProducto = () => {
    setErrorValidacion(null);

    const prod = productosActivos.find((p) => p.id === productoSeleccionadoId);
    if (!prod) {
      setErrorValidacion('Debe seleccionar un producto activo del Catálogo Maestro.');
      return;
    }

    if (!cantidadInput || cantidadInput <= 0) {
      setErrorValidacion('La cantidad solicitada debe ser un número entero mayor a cero.');
      return;
    }

    // Verificar si ya existe en la lista para incrementar cantidad
    const varianteClean = varianteModeloInput.trim();
    const itemExistente = items.find(
      (i) => i.productoId === prod.id && (i.varianteModelo || '') === varianteClean
    );

    if (itemExistente) {
      handleActualizarCantidadItem(itemExistente.id, itemExistente.cantidadSolicitada + cantidadInput);
      setErrorValidacion(`Se incrementó la cantidad del producto "${prod.nombreEstandarizado}" en la lista.`);
    } else {
      const newItemId = `ITEM-${Date.now()}-${Math.floor(Math.random() * 100)}`;
      const newItem: ItemSolicitud = {
        id: newItemId,
        productoId: prod.id,
        productoCodigo: prod.codigoOriginal,
        idCvp: prod.idCvp,
        productoNombre: prod.nombreEstandarizado,
        tipo: prod.tipoProducto === 'Equipo' ? 'Equipo' : prod.tipoProducto === 'Insumo' ? 'Insumo' : 'Producto',
        categoria: prod.categoria,
        subcategoria: prod.subcategoria,
        presentacion: prod.presentacion,
        marca: prod.marca,
        modeloVersion: prod.modelo,
        cantidadSolicitada: cantidadInput,
        varianteModelo: varianteClean || undefined,
        observaciones: observacionesItemInput.trim() || undefined,
        especificacionAdicional: especificacionAdicionalInput.trim() || undefined,
      };

      setItems((prev) => [...prev, newItem]);

      // Generar asignación inicial por defecto en distribución
      const newDist: DistribucionDestino = {
        id: `DIST-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        itemId: newItemId,
        productoId: prod.id,
        productoCodigo: prod.codigoOriginal,
        productoNombre: prod.nombreEstandarizado,
        cantidadSolicitada: cantidadInput,
        cantidadAsignada: cantidadInput,
        entidadFederativaDestino: entidadFederativa || 'Ciudad de México',
        unidadSaludDestino: unidadSalud.trim() || puntoEntrega.trim() || 'Unidad de Salud Destino',
        cluesIdentificador: '',
        responsableOperativo: responsableDestinatario.trim() || responsableOperativoGeneral.trim() || '',
      };

      setDistribuciones((prev) => [...prev, newDist]);
    }

    // Limpiar campos de captura
    setProductoSeleccionadoId('');
    setBusquedaProducto('');
    setCantidadInput(1);
    setVarianteModeloInput('');
    setObservacionesItemInput('');
    setEspecificacionAdicionalInput('');
  };

  const handleEliminarItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    setDistribuciones((prev) => prev.filter((d) => d.itemId !== itemId));
  };

  const handleActualizarCantidadItem = (itemId: string, nuevaCantidad: number) => {
    if (nuevaCantidad <= 0) return;
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, cantidadSolicitada: nuevaCantidad } : i))
    );
    setDistribuciones((prev) =>
      prev.map((d) => (d.itemId === itemId ? { ...d, cantidadSolicitada: nuevaCantidad } : d))
    );
  };

  const handleAgregarDistribucion = (item: ItemSolicitud) => {
    const newDist: DistribucionDestino = {
      id: `DIST-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      itemId: item.id,
      productoId: item.productoId,
      productoCodigo: item.productoCodigo,
      productoNombre: item.productoNombre,
      cantidadSolicitada: item.cantidadSolicitada,
      cantidadAsignada: 1,
      entidadFederativaDestino: entidadFederativa,
      unidadSaludDestino: '',
      cluesIdentificador: '',
      responsableOperativo: '',
    };
    setDistribuciones((prev) => [...prev, newDist]);
  };

  const handleEliminarDistribucion = (distId: string) => {
    setDistribuciones((prev) => prev.filter((d) => d.id !== distId));
  };

  const handleActualizarDistribucion = (distId: string, campo: keyof DistribucionDestino, valor: any) => {
    setDistribuciones((prev) =>
      prev.map((d) => (d.id === distId ? { ...d, [campo]: valor } : d))
    );
  };

  // MEJORA 5 & Corrección 1 & Ajuste 2: Validación exhaustiva e independiente de pasos
  const validarSolicitudCompleta = (enviarFinal: boolean) => {
    setErrorValidacion(null);

    // Para borradores incompletos (enviarFinal === false), permitir guardar conservando todos los datos capturados
    if (!enviarFinal) {
      return { esValido: true };
    }

    // 1. Datos Generales (Exigidos sólo para enviar a revisión)
    if (!institucion.trim()) {
      return { esValido: false, pasoConError: 1, mensajeError: 'Paso 1 (Datos Generales): Debe seleccionar la institución responsable.' };
    }
    if (!entidadFederativa.trim()) {
      return { esValido: false, pasoConError: 1, mensajeError: 'Paso 1 (Datos Generales): Debe seleccionar la entidad federativa solicitante.' };
    }
    if (!fechaSolicitud.trim()) {
      return { esValido: false, pasoConError: 1, mensajeError: 'Paso 1 (Datos Generales): La fecha de solicitud es obligatoria.' };
    }
    if (!motivoJustificacion.trim() || motivoJustificacion.trim().length < 5) {
      return { esValido: false, pasoConError: 1, mensajeError: 'Paso 1 (Datos Generales): El motivo o justificación de la solicitud es obligatorio (mínimo 5 caracteres).' };
    }

    // 2. Entrega Logística
    if (!puntoEntrega.trim()) {
      return { esValido: false, pasoConError: 2, mensajeError: 'Paso 2 (Entrega Logística): El punto o sitio receptor de entrega logística es obligatorio.' };
    }
    if (!responsableDestinatario.trim()) {
      return { esValido: false, pasoConError: 2, mensajeError: 'Paso 2 (Entrega Logística): El responsable o destinatario receptor es obligatorio.' };
    }
    if (!domicilioEntrega.trim()) {
      return { esValido: false, pasoConError: 2, mensajeError: 'Paso 2 (Entrega Logística): El domicilio de entrega es obligatorio.' };
    }

    // 3. Productos Solicitados
    if (items.length === 0) {
      return { esValido: false, pasoConError: 3, mensajeError: 'Paso 3 (Productos): Debe agregar al menos un producto activo del Catálogo Maestro.' };
    }
    for (const item of items) {
      if (!item.cantidadSolicitada || item.cantidadSolicitada <= 0) {
        return { esValido: false, pasoConError: 3, mensajeError: `Paso 3 (Productos): El producto "${item.productoNombre}" debe tener una cantidad mayor a cero.` };
      }
      const valCat = validarPartidaEnCatalogoMaestro(item, productos);
      if (!valCat.catalogado || !valCat.activo) {
        return {
          esValido: false,
          pasoConError: 3,
          mensajeError: `Paso 3 (Productos): El producto "${item.productoNombre}" (${item.idCvp || item.productoCodigo}) no está activo en el Catálogo Maestro. Motivo: ${valCat.motivo}. Debe darlo de alta o activarlo previamente en el Catálogo Maestro.`,
        };
      }
    }


    // 4. Distribución a Destino Final
    for (const item of items) {
      const dists = distribuciones.filter((d) => d.itemId === item.id);
      const asignada = dists.reduce((acc, curr) => acc + (Number(curr.cantidadAsignada) || 0), 0);
      if (asignada > item.cantidadSolicitada) {
        return {
          esValido: false,
          pasoConError: 4,
          mensajeError: `Paso 4 (Distribución): El producto "${item.productoNombre}" tiene una asignación excedida (${asignada} asignadas vs ${item.cantidadSolicitada} solicitadas). Corrija las cantidades.`,
        };
      }
      if (asignada < item.cantidadSolicitada) {
        return {
          esValido: false,
          pasoConError: 4,
          mensajeError: `Paso 4 (Distribución): El producto "${item.productoNombre}" tiene cantidades pendientes de distribuir (${asignada} asignadas de ${item.cantidadSolicitada} solicitadas).`,
        };
      }
    }

    // 5. Responsables y Trazabilidad
    if (!solicitanteNombre.trim()) {
      return { esValido: false, pasoConError: 5, mensajeError: 'Paso 5 (Responsables): El nombre del solicitante es obligatorio.' };
    }

    return { esValido: true };
  };

  const validarPasoVisibilidad = (targetPaso: number): boolean => {
    setErrorValidacion(null);
    if (targetPaso > 1 && paso === 1) {
      if (!institucion.trim()) {
        setErrorValidacion('Paso 1: Debe seleccionar la institución responsable.');
        return false;
      }
      if (!entidadFederativa.trim()) {
        setErrorValidacion('Paso 1: Debe seleccionar la entidad federativa solicitante.');
        return false;
      }
      if (!fechaSolicitud.trim()) {
        setErrorValidacion('Paso 1: La fecha de solicitud es obligatoria.');
        return false;
      }
    }
    return true;
  };

  const handleSiguiente = () => {
    if (validarPasoVisibilidad(paso + 1)) {
      setPaso((prev) => Math.min(5, prev + 1));
    }
  };

  const handleAnterior = () => {
    setErrorValidacion(null);
    setPaso((prev) => Math.max(1, prev - 1));
  };

  const handleGuardar = (enviar: boolean) => {
    setErrorValidacion(null);

    const resultadoVal = validarSolicitudCompleta(enviar);
    if (!resultadoVal.esValido) {
      setErrorValidacion(resultadoVal.mensajeError || 'Error de validación en el formulario.');
      if (resultadoVal.pasoConError) {
        setPaso(resultadoVal.pasoConError);
      }
      return;
    }

    const payload: Partial<Solicitud> = {
      fechaSolicitud,
      tipoSolicitud,
      prioridad,
      alianza,
      institucion,
      entidadFederativa,
      unidadSalud,
      consecutivoInterno,
      motivoJustificacion,

      proveedorId: proveedorId || undefined,
      proveedorNombre: proveedoresCatalogo.find(p => p.id === proveedorId)?.razonSocial || undefined,
      bodegaOrigenId: bodegaOrigenId || undefined,
      bodegaOrigenNombre: bodegasCatalogo.find(b => b.id === bodegaOrigenId)?.nombre || undefined,

      tipoEntregaLogistica,
      puntoEntrega,
      responsableOperativoGeneral,
      entidadRecepcion,
      referenciaPunto,
      responsableDestinatario,
      cargoDestinatario,
      telefonoDestinatario,
      emailDestinatario,
      domicilioEntrega,
      municipioAlcaldia,
      codigoPostal,
      entidadFederativaEntrega,
      referenciasIndicaciones,

      solicitanteNombre: solicitanteNombre.trim(),
      solicitanteCargo: solicitanteCargo.trim(),
      solicitanteEmail: solicitanteEmail.trim(),
      solicitanteCiudad: solicitanteCiudad.trim(),
      solicitanteTelefono: solicitanteTelefono.trim(),
      solicitanteFecha: fechaSolicitud,
      usuarioCaptura: user?.email || solicitanteEmail.trim() || 'desarrollo@desarrollofcs.mx',

      evidenciaDescripcion: evidenciaDescripcion.trim(),
      evidenciaImagen,
      evidenciaNombreArchivo,
    };

    try {
      if (solicitudAEditar) {
        actualizarSolicitud(solicitudAEditar.id, payload, enviar);
      } else {
        crearSolicitud(payload, enviar);
      }
      onClose();
    } catch (err: any) {
      setErrorValidacion(err.message || 'Error al guardar la solicitud.');
    }
  };

  // Previsualización dinámica de Folio
  const proyeccionFolio = previsualizarSiguienteFolio(institucion, entidadFederativa, fechaSolicitud);
  const tieneFolioOficialGuardado = solicitudAEditar && solicitudAEditar.folio && !solicitudAEditar.folio.includes('Pendiente');
  const estaBloqueadaPorEnvio = Boolean(
    solicitudAEditar &&
      solicitudAEditar.estado !== 'Borrador' &&
      solicitudAEditar.estado !== 'Requiere ajuste'
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="siil-cat relative flex h-[90vh] w-full max-w-[1200px] flex-col bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#0B2340] dark:bg-[#0B2340] text-white flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
                  {solicitudAEditar ? `Editar Solicitud (${solicitudAEditar.folio})` : 'Nueva Solicitud de Equipos e Insumos'}
                </h3>
                <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F2FA] text-[#0B2340] dark:bg-white/10 dark:text-[#8FBFE3]">
                  {tieneFolioOficialGuardado
                    ? `Folio Oficial: ${solicitudAEditar.folio}`
                    : institucion && entidadFederativa && fechaSolicitud
                    ? `Datos completos`
                    : 'Folio pendiente de generar'}
                </span>
              </div>
              <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
                Paso {paso} de 5 ·{paso === 1 ? 'Datos de la solicitud' : paso === 2 ? 'Punto de entrega logística' : paso === 3 ? 'Productos solicitados' : paso === 4 ? 'Distribución a destino final' : 'Responsables y revisión'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="h-10 w-10 shrink-0 grid place-items-center rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
        <nav aria-label="Pasos de la solicitud" className="md:w-60 shrink-0 flex md:flex-col gap-1 overflow-x-auto p-3 bg-slate-50 dark:bg-[#0D2A47] border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700">
          {['Datos de la solicitud', 'Punto de entrega logística', 'Productos solicitados', 'Distribución a destino final', 'Responsables y revisión'].map((titulo, i) => {
            const n = i + 1;
            const activo = paso === n;
            return (
              <button
                key={n}
                type="button"
                disabled={n > paso}
                aria-current={activo ? 'step' : undefined}
                onClick={() => n < paso && setPaso(n)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors disabled:cursor-default ${activo ? 'bg-white shadow-sm dark:bg-white/10' : n < paso ? 'cursor-pointer hover:bg-white/70 dark:hover:bg-white/5' : ''}`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${activo ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]' : n < paso ? 'bg-[#E3F4F1] text-[#00695F]' : 'bg-slate-200 text-[#0E2A47] dark:bg-white/10 dark:text-slate-300'}`}>{n}</span>
                <span className={`text-[13px] font-bold ${activo ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-[#0E2A47] dark:text-slate-300'}`}>{titulo}</span>
              </button>
            );
          })}
        </nav>

        {/* Form Body */}
        <div className="flex-1 min-w-0 overflow-y-auto p-6 space-y-4">
          {estaBloqueadaPorEnvio && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-950/50 border border-amber-400 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <div>
                  <strong className="block text-xs font-extrabold">Edición Bloqueada para esta Solicitud</strong>
                  <span className="text-[11px] opacity-90">
                    Esta solicitud ya ha sido enviada para validación y se encuentra en estado <strong>"{solicitudAEditar?.estado}"</strong>. Los campos se presentan en modo solo lectura.
                  </span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-[10.5px] font-extrabold bg-amber-200/80 dark:bg-amber-900 text-amber-900 dark:text-amber-100 border border-amber-300 shrink-0">
                🔒 Modo Solo Lectura
              </span>
            </div>
          )}

          {errorValidacion && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorValidacion}</span>
            </div>
          )}

          {/* PASO 1: DATOS DE LA SOLICITUD, PRODUCTO/INSUMO REQUERIDO Y EVIDENCIA */}
          {paso === 1 && (
            <div className="space-y-5">
              {/* BLOQUE DESTACADO 1: SELECCIÓN DEL PRODUCTO / INSUMO Y CANTIDAD (CATÁLOGO MAESTRO) */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#0B2340]/20 dark:border-sky-900/50">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#0B2340] text-white flex items-center justify-center font-bold shadow-xs">
                      <Package className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-[#0B2340] dark:text-white uppercase tracking-wider">
                        1. Producto o Insumo Requerido y Cantidad Solicitada *
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Seleccione el producto del Catálogo Maestro activo e indique la cantidad necesaria.
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-100 text-[#0B2340] dark:bg-sky-900/60 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                    Catálogo Maestro
                  </span>
                </div>

                {/* Buscador y Selector de Producto */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Buscar en Catálogo Maestro
                    </label>
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre, ID CVP, código o categoría..."
                        value={busquedaProducto}
                        onChange={(e) => setBusquedaProducto(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Seleccionar Producto o Insumo Activo *
                    </label>
                    <select
                      value={productoSeleccionadoId}
                      onChange={(e) => setProductoSeleccionadoId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    >
                      <option value="">-- Elija un producto del catálogo --</option>
                      {productosFiltrados.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.idCvp} ({p.codigoOriginal}) — {p.nombreEstandarizado} [{p.tipoProducto}]
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Previsualización del Producto Seleccionado y Cantidad */}
                {productoSeleccionadoId && (
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 space-y-3 animate-in fade-in">
                    {(() => {
                      const selectedProd = productosActivos.find((p) => p.id === productoSeleccionadoId);
                      if (!selectedProd) return null;

                      const existenciasProd = existencias.filter(
                        (e) =>
                          e.productoId === selectedProd.id ||
                          e.productoCodigo === selectedProd.codigoOriginal ||
                          e.productoCodigo === selectedProd.idCvp
                      );
                      const totalStockReal = existenciasProd.reduce((acc, curr) => acc + (curr.existenciaDisponible || 0), 0);

                      return (
                        <>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-700 dark:text-slate-300">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">ID CVP / Código</span>
                              <span className="font-mono font-bold text-sky-700 dark:text-sky-300">{selectedProd.idCvp}</span>
                              <span className="text-[10px] block text-slate-400">{selectedProd.codigoOriginal}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Tipo & Categoría</span>
                              <span className="font-bold text-slate-900 dark:text-white">{selectedProd.tipoProducto}</span>
                              <span className="text-[10px] block text-slate-400">{selectedProd.categoria}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Marca / Modelo</span>
                              <span>{selectedProd.marca || 'N/D'} · {selectedProd.modelo || 'N/D'}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Existencia en Bodegas</span>
                              <span className={`font-bold ${totalStockReal > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600'}`}>
                                {totalStockReal > 0 ? `${totalStockReal} disponible(s)` : 'Sin existencia física'}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 items-end">
                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                Cantidad Solicitada *
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={cantidadInput}
                                onChange={(e) => setCantidadInput(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold text-xs text-slate-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                Variante / Especificación
                              </label>
                              <input
                                type="text"
                                placeholder="Ej. Modelo 2026, Color o detalle..."
                                value={varianteModeloInput}
                                onChange={(e) => setVarianteModeloInput(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <button
                                type="button"
                                onClick={handleAgregarProducto}
                                className="w-full px-4 py-2 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white font-bold text-xs shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5"
                              >
                                <Plus className="w-4 h-4" />
                                <span>Agregar Producto a Solicitud</span>
                              </button>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* Tabla de Productos Agregados a la Solicitud */}
                {items.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#0B2340]/20">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-[#0B2340] dark:text-white">
                        Productos Agregados a esta Solicitud ({items.length}):
                      </span>
                      <span className="font-mono font-bold text-[#0B2340]">
                        Total Unidades: {items.reduce((acc, curr) => acc + curr.cantidadSolicitada, 0)}
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="px-3 py-2">ID CVP / Código</th>
                            <th className="px-3 py-2">Producto Estandarizado</th>
                            <th className="px-3 py-2 text-center">Cantidad</th>
                            <th className="px-3 py-2 text-right">Acción</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                          {items.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-3 py-2 font-mono text-[11px] font-bold text-sky-700 dark:text-sky-300">
                                {item.idCvp || item.productoCodigo}
                              </td>
                              <td className="px-3 py-2 text-slate-900 dark:text-white font-bold">
                                {item.productoNombre}
                                {item.varianteModelo && (
                                  <span className="block text-[10px] text-slate-400 font-normal">
                                    Var: {item.varianteModelo}
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2 text-center font-mono font-bold text-[#0B2340]">
                                {item.cantidadSolicitada} pieza(s)
                              </td>
                              <td className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleEliminarItem(item.id)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                                  title="Eliminar producto"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* BLOQUE DESTACADO 2: MOTIVO O JUSTIFICACIÓN Y EVIDENCIA DIGITAL DE LA PETICIÓN */}
              <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border-2 border-amber-300/60 dark:border-amber-900/50 space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-amber-200/80 dark:border-amber-900/50">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold shadow-xs">
                      <Paperclip className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-amber-950 dark:text-amber-200 uppercase tracking-wider">
                        2. Motivo de la Solicitud y Evidencia Digital (Correo, Carta o Petición) *
                      </h4>
                      <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                        Describa el motivo por el cual solicita el producto y adjunte la evidencia o imagen de la petición recibida.
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300">
                    Sustento Formal
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    Describir por qué solicita el producto o insumo (Motivo / Justificación) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Explique detalladamente la razón operativa, clínica o comunitaria por la cual se requiere la dotación de este producto..."
                    value={motivoJustificacion}
                    onChange={(e) => setMotivoJustificacion(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-amber-300/80 dark:border-amber-900 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                      Descripción o Resumen del Oficio / Correo Recibido
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Correo del Secretario de Salud o Petición Formal No. FCS-2026-102 recibida el día de hoy..."
                      value={evidenciaDescripcion}
                      onChange={(e) => setEvidenciaDescripcion(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                      Adjuntar Imagen / Captura / PDF de la Petición *
                    </label>
                    <div className="space-y-2">
                      <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-dashed border-amber-400 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100/50 font-bold text-xs transition-all w-full justify-center">
                        <Upload className="w-4 h-4 text-amber-600" />
                        <span>{evidenciaNombreArchivo ? 'Cambiar evidencia cargada' : 'Cargar Imagen o PDF del Correo / Petición'}</span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={handleEvidenciaFileChange}
                          className="hidden"
                        />
                      </label>

                      {evidenciaNombreArchivo && (
                        <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="font-mono text-slate-700 dark:text-slate-300 truncate">
                              {evidenciaNombreArchivo}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEvidenciaImagen('');
                              setEvidenciaNombreArchivo('');
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                            title="Quitar archivo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {evidenciaImagen && evidenciaImagen.startsWith('data:image') && (
                        <div className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-xs">
                          <img
                            src={evidenciaImagen}
                            alt="Vista previa de evidencia"
                            className="w-full h-24 object-contain rounded-lg"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* BLOQUE 3: DATOS INSTITUCIONALES Y DE ADSCRIPCIÓN */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#0B2340]" />
                  3. Datos Institucionales de la Solicitud
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                        Folio de Solicitud (Inmutable)
                      </label>
                      <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-slate-500" /> Inmutable
                      </span>
                    </div>
                    <input
                      type="text"
                      disabled={true}
                      readOnly={true}
                      value={
                        tieneFolioOficialGuardado
                          ? solicitudAEditar.folio
                          : institucion && entidadFederativa && fechaSolicitud
                          ? `Previsión Folio: ${proyeccionFolio}`
                          : 'Folio pendiente de generar'
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 font-mono font-bold text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Fecha de Solicitud *
                    </label>
                    <input
                      type="date"
                      value={fechaSolicitud}
                      onChange={(e) => setFechaSolicitud(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Tipo de Solicitud *
                    </label>
                    <select
                      value={tipoSolicitud}
                      onChange={(e) => setTipoSolicitud(e.target.value as TipoSolicitud)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    >
                      <option value="Primera entrega">Primera entrega</option>
                      <option value="Resurtimiento">Resurtimiento</option>
                      <option value="Reposición">Reposición</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Prioridad Operativa *
                    </label>
                    <select
                      value={prioridad}
                      onChange={(e) => setPrioridad(e.target.value as PrioridadSolicitud)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Alta">Alta</option>
                      <option value="Urgente">Urgente</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Alianza Institucional *
                    </label>
                    <select
                      value={alianza}
                      onChange={(e) => setAlianza(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    >
                      {ALIANZAS_SIIL.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Institución *
                    </label>
                    <select
                      value={institucion}
                      onChange={(e) => setInstitucion(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    >
                      {INSTITUCIONES_SIIL.map((i) => (
                        <option key={i} value={i}>
                          {i}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Entidad Federativa Solicitante *
                    </label>
                    <select
                      value={entidadFederativa}
                      onChange={(e) => setEntidadFederativa(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    >
                      {ENTIDADES_FEDERATIVAS.map((e) => (
                        <option key={e} value={e}>
                          {e}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Unidad de Salud Solicitante
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Centro de Salud T-III Dr. Galo Soberón"
                      value={unidadSalud}
                      onChange={(e) => setUnidadSalud(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Consecutivo Interno
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. SEC-2026-001"
                      value={consecutivoInterno}
                      onChange={(e) => setConsecutivoInterno(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>
                </div>
              </div>

              {/* BLOQUE 4: DATOS DEL SOLICITANTE (Cuenta Salud Inteligente) */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
                    <User className="w-4 h-4 text-[#0B2340]" />
                    4. Datos del Solicitante (Cuenta Salud Inteligente)
                  </h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-[#0B2340] dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                    Sesión Activa
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Enrique Juárez Mora"
                      value={solicitanteNombre}
                      onChange={(e) => setSolicitanteNombre(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Cargo / Puesto *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Coordinador Operativo de Logística"
                      value={solicitanteCargo}
                      onChange={(e) => setSolicitanteCargo(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="Ej. ejuarez@fundacioncarlosslim.org"
                      value={solicitanteEmail}
                      onChange={(e) => setSolicitanteEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> Ciudad / Municipio *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Ciudad de México"
                      value={solicitanteCiudad}
                      onChange={(e) => setSolicitanteCiudad(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" /> Teléfono de Contacto *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. 55 5555 1234"
                      value={solicitanteTelefono}
                      onChange={(e) => setSolicitanteTelefono(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PASO 2: PUNTO DE ENTREGA LOGÍSTICA */}
          {paso === 2 && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Punto de Entrega Logística:</strong> Especifica el lugar donde Logística entregará físicamente la carga. No lo confunda con las unidades de salud de destino final de cada producto (paso 4).
                </span>
              </div>

              {/* Proveedor y Bodega de origen */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#0B2340] dark:text-[#8FBFE3]" />
                      Proveedor
                    </span>
                  </label>
                  <select
                    value={proveedorId}
                    onChange={(e) => setProveedorId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  >
                    <option value="">Sin proveedor asignado</option>
                    {proveedoresCatalogo.filter(p => p.estado === 'Activo').map((p) => (
                      <option key={p.id} value={p.id}>{p.id} — {p.nombreComercial || p.razonSocial}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    <span className="flex items-center gap-1.5">
                      <Boxes className="w-3.5 h-3.5 text-[#0B2340] dark:text-[#8FBFE3]" />
                      Bodega de origen
                    </span>
                  </label>
                  <select
                    value={bodegaOrigenId}
                    onChange={(e) => setBodegaOrigenId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  >
                    <option value="">Sin bodega asignada</option>
                    {bodegasCatalogo.filter(b => b.estatus === 'Operativa').map((b) => (
                      <option key={b.id} value={b.id}>{b.id} — {b.clave} · {b.denominacion}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Tipo de Entrega Logística *
                  </label>
                  <select
                    value={tipoEntregaLogistica}
                    onChange={(e) => setTipoEntregaLogistica(e.target.value as TipoEntregaLogistica)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  >
                    <option value="Directa a Unidad de Salud">Directa a Unidad de Salud</option>
                    <option value="Concentrada en Entidad">Concentrada en Entidad</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Punto de Entrega / Sitio Receptor *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Almacén Central Jurisdiccional No. 1"
                    value={puntoEntrega}
                    onChange={(e) => setPuntoEntrega(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Responsable Operativo General
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Lic. María Elena Ramos"
                    value={responsableOperativoGeneral}
                    onChange={(e) => setResponsableOperativoGeneral(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Entidad de Recepción *
                  </label>
                  <select
                    value={entidadRecepcion}
                    onChange={(e) => setEntidadRecepcion(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  >
                    {ENTIDADES_FEDERATIVAS.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Referencia o ID del Punto
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Edificio B, Almacén de Insumos"
                    value={referenciaPunto}
                    onChange={(e) => setReferenciaPunto(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Responsable / Destinatario Receptor *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Dr. Roberto Mendoza Solís"
                    value={responsableDestinatario}
                    onChange={(e) => setResponsableDestinatario(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Cargo del Destinatario
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Director del Centro de Salud"
                    value={cargoDestinatario}
                    onChange={(e) => setCargoDestinatario(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Teléfono de Contacto
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 55 5555 1234"
                    value={telefonoDestinatario}
                    onChange={(e) => setTelefonoDestinatario(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    placeholder="Ej. destinatario@salud.gob.mx"
                    value={emailDestinatario}
                    onChange={(e) => setEmailDestinatario(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Domicilio de Entrega *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Calle Av. Camarones 494, Col. El Recreo"
                    value={domicilioEntrega}
                    onChange={(e) => setDomicilioEntrega(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Municipio o Alcaldía
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Azcapotzalco"
                    value={municipioAlcaldia}
                    onChange={(e) => setMunicipioAlcaldia(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Código Postal
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 02070"
                    value={codigoPostal}
                    onChange={(e) => setCodigoPostal(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Entidad Federativa de Entrega *
                  </label>
                  <select
                    value={entidadFederativaEntrega}
                    onChange={(e) => setEntidadFederativaEntrega(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                  >
                    {ENTIDADES_FEDERATIVAS.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Referencias e Indicaciones de Entrega
                </label>
                <textarea
                  rows={2}
                  placeholder="Ej. Portón de maniobras sobre calle trasera. Horario de recepción 09:00 a 14:00 hrs..."
                  value={referenciasIndicaciones}
                  onChange={(e) => setReferenciasIndicaciones(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                />
              </div>
            </div>
          )}

          {/* PASO 3: PRODUCTOS SOLICITADOS */}
          {paso === 3 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-sky-900 dark:text-sky-200 flex items-center gap-2">
                    <Search className="w-4 h-4 text-[#0B2340]" />
                    Seleccionar Producto del Catálogo Maestro Activo
                  </h4>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {productosActivos.length} productos activos disponibles
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Buscar por nombre, ID CVP, código o categoría..."
                      value={busquedaProducto}
                      onChange={(e) => setBusquedaProducto(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div>
                    <select
                      value={productoSeleccionadoId}
                      onChange={(e) => setProductoSeleccionadoId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-[#0B2340]"
                    >
                      <option value="">-- Elija un producto del catálogo --</option>
                      {productosFiltrados.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.idCvp} ({p.codigoOriginal}) — {p.nombreEstandarizado} [{p.tipoProducto}]
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {productoSeleccionadoId && (
                  <div className="pt-2 border-t border-sky-200/60 dark:border-sky-900/40 space-y-3 animate-in fade-in">
                    {(() => {
                      const selectedProd = productos.find((p) => p.id === productoSeleccionadoId || p.idCvp === productoSeleccionadoId) || productosActivos.find((p) => p.id === productoSeleccionadoId);
                      if (!selectedProd) return null;

                      // Live Inventory Stock Calculation
                      const existenciasProd = existencias.filter(
                        (e) =>
                          e.productoId === selectedProd.id ||
                          e.productoCodigo === selectedProd.codigoOriginal ||
                          e.productoCodigo === selectedProd.idCvp ||
                          e.id === selectedProd.id
                      );
                      const totalStockReal = existenciasProd.reduce((acc, curr) => acc + (curr.existenciaDisponible || 0), 0);

                      return (
                        <>
                          {/* Live Catalog Details Card */}
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-700 dark:text-slate-300">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">ID CVP / Código</span>
                              <span className="font-mono font-bold text-sky-700 dark:text-sky-300">{selectedProd.idCvp}</span>
                              <span className="text-[10px] block text-slate-400">{selectedProd.codigoOriginal}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Tipo & Categoría</span>
                              <span className="font-bold text-slate-900 dark:text-white">{selectedProd.tipoProducto}</span>
                              <span className="text-[10px] block text-slate-400">{selectedProd.categoria}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Presentación</span>
                              <span>{selectedProd.presentacion}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Marca / Modelo</span>
                              <span>{selectedProd.marca || 'N/D'} · {selectedProd.modelo || 'N/D'}</span>
                            </div>
                          </div>

                          {/* Live Inventory Availability & Real-Time Stock Validation Badge */}
                          <div className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 ${
                            totalStockReal >= cantidadInput
                              ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                              : totalStockReal > 0
                              ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                              : 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                          }`}>
                            <div className="flex items-center gap-2">
                              <Boxes className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              <div>
                                <span className="font-bold block text-xs">
                                  {totalStockReal > 0 ? `Stock Disponible en Inventario: ${totalStockReal} unidades` : 'Sin Existencias Físicas en Inventario'}
                                </span>
                                <span className="text-[10.5px] opacity-80 block">
                                  {existenciasProd.length > 0 
                                    ? existenciasProd.map(e => `${e.almacen || e.tipoBodega || 'Bodega'}: ${e.existenciaDisponible} unids`).join(' · ')
                                    : 'No hay existencias registradas en bodegas. La solicitud requerirá revisión de compra.'}
                                </span>
                              </div>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full font-bold text-[10.5px] shrink-0 border ${
                              totalStockReal >= cantidadInput
                                ? 'bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-100 border-emerald-300'
                                : totalStockReal > 0
                                ? 'bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-100 border-amber-300'
                                : 'bg-rose-200/80 dark:bg-rose-900/60 text-rose-900 dark:text-rose-100 border-rose-300'
                            }`}>
                              {totalStockReal >= cantidadInput
                                ? '✓ Stock Suficiente'
                                : totalStockReal > 0
                                ? '⚠️ Stock Insuficiente'
                                : '📋 Requiere Compra'}
                            </span>
                          </div>

                          {/* Real-time warning alert if requested quantity exceeds inventory */}
                          {cantidadInput > totalStockReal && (
                            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2 font-medium animate-in fade-in">
                              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                              <div>
                                <strong>Aviso de Stock Insuficiente en Tiempo Real:</strong> Solicita <span className="font-mono font-bold">{cantidadInput}</span> unidades pero el Inventario solo cuenta con <span className="font-mono font-bold">{totalStockReal}</span> disponibles. Se registrará la partida con aviso para dictamen/compra.
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                Cantidad Solicitada *
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={cantidadInput}
                                onChange={(e) => setCantidadInput(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold text-slate-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                Variante, Modelo o Versión
                              </label>
                              <input
                                type="text"
                                placeholder="Ej. Edición 2026 o Versión 2"
                                value={varianteModeloInput}
                                onChange={(e) => setVarianteModeloInput(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                Observaciones
                              </label>
                              <input
                                type="text"
                                placeholder="Ej. Incluir mochilas de transporte"
                                value={observacionesItemInput}
                                onChange={(e) => setObservacionesItemInput(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                              />
                            </div>

                            <div className="flex items-end">
                              <button
                                type="button"
                                onClick={handleAgregarProducto}
                                className="w-full px-4 py-2.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5"
                              >
                                <Plus className="w-4 h-4" />
                                <span>Agregar a solicitud</span>
                              </button>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Items Summary Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Tabla Resumen de Productos Agregados ({items.length})
                  </h4>
                  <span className="text-[11px] font-mono font-bold text-[#0B2340]">
                    Total unidades: {items.reduce((acc, curr) => acc + curr.cantidadSolicitada, 0)}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-xs text-slate-400 space-y-1">
                    <Package className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
                    <div>No se han agregado productos a esta solicitud.</div>
                    <div className="text-[11px] text-slate-400">Seleccione un producto en el buscador de arriba y haga clic en "Agregar a solicitud".</div>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="px-3.5 py-2.5">ID CVP / Código</th>
                          <th className="px-3.5 py-2.5">Producto (Catálogo Maestro)</th>
                          <th className="px-3.5 py-2.5">Tipo</th>
                          <th className="px-3.5 py-2.5">Stock en Bodegas</th>
                          <th className="px-3.5 py-2.5 text-center">Cantidad Solicitada</th>
                          <th className="px-3.5 py-2.5 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {items.map((item) => {
                          const prodLive = productos.find((p) => p.id === item.productoId || p.idCvp === item.idCvp || p.codigoOriginal === item.productoCodigo);
                          const nombreProd = prodLive?.nombreEstandarizado || item.productoNombre;
                          const cvpProd = prodLive?.idCvp || item.idCvp;
                          const codProd = prodLive?.codigoOriginal || item.productoCodigo;
                          const tipoProd = prodLive?.tipoProducto || item.tipo;
                          
                          const existenciasItem = existencias.filter(
                            (e) =>
                              e.productoId === item.productoId ||
                              e.productoCodigo === item.productoCodigo ||
                              e.productoCodigo === item.idCvp
                          );
                          const stockItemLive = existenciasItem.reduce((acc, c) => acc + (c.existenciaDisponible || 0), 0);

                          return (
                            <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-3.5 py-2.5 font-mono text-[11px]">
                                <span className="font-bold text-sky-700 dark:text-sky-300">{cvpProd}</span>
                                <span className="block text-[10px] text-slate-400">{codProd}</span>
                              </td>
                              <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">
                                {nombreProd}
                                {item.varianteModelo && (
                                  <span className="block text-[10px] text-slate-400 font-normal">
                                    Var: {item.varianteModelo}
                                  </span>
                                )}
                              </td>
                              <td className="px-3.5 py-2.5">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800">
                                  {tipoProd}
                                </span>
                              </td>
                              <td className="px-3.5 py-2.5">
                                <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold ${
                                  stockItemLive >= item.cantidadSolicitada
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                    : stockItemLive > 0
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                }`}>
                                  {stockItemLive} unids {stockItemLive < item.cantidadSolicitada && '⚠️'}
                                </span>
                              </td>
                              <td className="px-3.5 py-2.5 text-center">
                                <input
                                  type="number"
                                  min="1"
                                  value={item.cantidadSolicitada}
                                  onChange={(e) =>
                                    handleActualizarCantidadItem(item.id, parseInt(e.target.value, 10) || 1)
                                  }
                                  className="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-center font-mono font-bold text-xs"
                                />
                              </td>
                              <td className="px-3.5 py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleEliminarItem(item.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                  title="Eliminar producto de la solicitud"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PASO 4: DISTRIBUCIÓN A DESTINO FINAL */}
          {paso === 4 && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 text-xs text-sky-900 dark:text-sky-200">
                <strong>Distribución a Destino Final:</strong> Asigne cada producto a una o varias unidades de salud receptoras. Para enviar a revisión, las cantidades asignadas deben estar <em>Conciliadas</em> con la cantidad solicitada.
              </div>

              {items.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Primero agregue productos en el Paso 3 para configurar su distribución.
                </div>
              ) : (
                <div className="space-y-5">
                  {items.map((item) => {
                    const prodLive = productos.find((p) => p.id === item.productoId || p.idCvp === item.idCvp || p.codigoOriginal === item.productoCodigo);
                    const nombreProdDist = prodLive?.nombreEstandarizado || item.productoNombre;
                    const cvpDist = prodLive?.idCvp || item.idCvp;
                    const codDist = prodLive?.codigoOriginal || item.productoCodigo;

                    const distsItem = distribuciones.filter((d) => d.itemId === item.id);
                    const cantidadAsignadaTotal = distsItem.reduce(
                      (acc, curr) => acc + (Number(curr.cantidadAsignada) || 0),
                      0
                    );
                    const cantidadPendiente = item.cantidadSolicitada - cantidadAsignadaTotal;

                    const estadoConciliacion =
                      cantidadAsignadaTotal === item.cantidadSolicitada
                        ? 'Conciliado'
                        : cantidadAsignadaTotal > item.cantidadSolicitada
                        ? 'Excedido'
                        : 'Pendiente';

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900 dark:text-white">
                                {nombreProdDist}
                              </span>
                              <span className="font-mono text-[11px] text-sky-700 dark:text-sky-300">
                                ({cvpDist} · {codDist})
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Cantidad Solicitada: <strong className="font-mono text-slate-900 dark:text-white">{item.cantidadSolicitada}</strong> | Asignada: <strong className="font-mono text-slate-900 dark:text-white">{cantidadAsignadaTotal}</strong> | Pendiente: <strong className={`font-mono ${cantidadPendiente < 0 ? 'text-rose-600' : 'text-amber-600'}`}>{cantidadPendiente}</strong>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                                estadoConciliacion === 'Conciliado'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                                  : estadoConciliacion === 'Excedido'
                                  ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300'
                                  : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300'
                              }`}
                            >
                              {estadoConciliacion === 'Conciliado'
                                ? '✓ Conciliado'
                                : estadoConciliacion === 'Excedido'
                                ? '⚠ Excedido'
                                : `⏳ Pendiente de distribución (${cantidadPendiente})`}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleAgregarDistribucion(item)}
                              className="px-2.5 py-1 rounded-lg bg-sky-100 hover:bg-sky-200 dark:bg-sky-950 dark:hover:bg-sky-900 text-[#0B2340] dark:text-sky-300 text-[11px] font-bold cursor-pointer transition-colors flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Agregar destino</span>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {distsItem.map((dist) => (
                            <div
                              key={dist.id}
                              className="grid grid-cols-1 sm:grid-cols-6 gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs items-center"
                            >
                              <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-400">
                                  Entidad Destino
                                </label>
                                <select
                                  value={dist.entidadFederativaDestino}
                                  onChange={(e) =>
                                    handleActualizarDistribucion(dist.id, 'entidadFederativaDestino', e.target.value)
                                  }
                                  className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                                >
                                  {ENTIDADES_FEDERATIVAS.map((e) => (
                                    <option key={e} value={e}>
                                      {e}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="sm:col-span-2">
                                <label className="block text-[10px] font-bold uppercase text-slate-400">
                                  Unidad de Salud Destino Final *
                                </label>
                                <input
                                  type="text"
                                  placeholder="Ej. Hospital General Dr. Nicolás San Juan"
                                  value={dist.unidadSaludDestino}
                                  onChange={(e) =>
                                    handleActualizarDistribucion(dist.id, 'unidadSaludDestino', e.target.value)
                                  }
                                  className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-400">
                                  CLUES / Identificador
                                </label>
                                <input
                                  type="text"
                                  placeholder="Ej. MEXSSA00123"
                                  value={dist.cluesIdentificador}
                                  onChange={(e) =>
                                    handleActualizarDistribucion(dist.id, 'cluesIdentificador', e.target.value)
                                  }
                                  className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-400">
                                  Cant. Asignada *
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  value={dist.cantidadAsignada}
                                  onChange={(e) =>
                                    handleActualizarDistribucion(
                                      dist.id,
                                      'cantidadAsignada',
                                      parseInt(e.target.value, 10) || 0
                                    )
                                  }
                                  className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-center font-mono font-bold text-xs"
                                />
                              </div>

                              <div className="flex justify-end pt-3 sm:pt-0">
                                {distsItem.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleEliminarDistribucion(dist.id)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                                    title="Eliminar esta línea de destino"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PASO 5: RESPONSABLES Y REVISIÓN */}
          {paso === 5 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-[#0B2340]" />
                  Datos de la Persona Solicitante y Captura
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Nombre del Solicitante *
                    </label>
                    <input
                      type="text"
                      value={solicitanteNombre}
                      onChange={(e) => setSolicitanteNombre(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Área o Cargo Institucional
                    </label>
                    <input
                      type="text"
                      value={solicitanteCargo}
                      onChange={(e) => setSolicitanteCargo(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* RESUMEN DE SOLICITUD CONSOLIDADO (Recuento de artículos, Prioridad, Estado General y Bloqueo) */}
              <div className="p-5 rounded-2xl bg-[#0B2340]/5 dark:bg-slate-800/80 border border-[#0B2340]/30 dark:border-sky-800 space-y-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#0B2340] text-white flex items-center justify-center font-bold shadow-md">
                      <Boxes className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        Resumen Consolidado de Solicitud
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono font-bold">
                        {tieneFolioOficialGuardado ? solicitudAEditar.folio : `Previsión: ${proyeccionFolio}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Estado General */}
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border bg-white dark:bg-slate-900 shadow-2xs">
                      <span className="text-[10px] text-slate-400 uppercase font-bold mr-1">Estado:</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          (solicitudAEditar?.estado || 'Borrador') === 'Autorizada'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : (solicitudAEditar?.estado || 'Borrador') === 'Pendiente de validación'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : (solicitudAEditar?.estado || 'Borrador') === 'En revisión'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                            : (solicitudAEditar?.estado || 'Borrador') === 'Requiere ajuste'
                            ? 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {solicitudAEditar?.estado || 'Borrador'}
                      </span>
                    </div>

                    {/* Prioridad Operativa */}
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border bg-white dark:bg-slate-900 shadow-2xs">
                      <span className="text-[10px] text-slate-400 uppercase font-bold mr-1">Prioridad:</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          prioridad === 'Urgente'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            : prioridad === 'Alta'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}
                      >
                        {prioridad}
                      </span>
                    </div>

                    {/* Indicador de Edición Bloqueada */}
                    {estaBloqueadaPorEnvio && (
                      <span className="px-2.5 py-1 rounded-full text-[10.5px] font-extrabold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        Edición Bloqueada
                      </span>
                    )}
                  </div>
                </div>

                {/* Métricas Consolidadas */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Artículos Solicitados</span>
                    <span className="text-xl font-black text-[#0B2340] block">{items.length}</span>
                    <span className="text-[10.5px] text-slate-500 block truncate">partidas registradas</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Unidades Físicas</span>
                    <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono block">
                      {items.reduce((acc, curr) => acc + curr.cantidadSolicitada, 0)}
                    </span>
                    <span className="text-[10.5px] text-slate-500 block truncate">unidades acumuladas</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Categorización</span>
                    <div className="text-[11px] space-y-0.5 text-slate-700 dark:text-slate-300 font-medium">
                      <div>Equipos: <strong className="font-mono text-sky-700 dark:text-sky-300">{items.filter(i => i.tipo === 'Equipo').reduce((a,c) => a + c.cantidadSolicitada, 0)}</strong></div>
                      <div>Insumos/Prods: <strong className="font-mono text-purple-700 dark:text-purple-300">{items.filter(i => i.tipo !== 'Equipo').reduce((a,c) => a + c.cantidadSolicitada, 0)}</strong></div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Punto / Destino</span>
                    <span className="font-bold text-slate-900 dark:text-white block truncate">{institucion}</span>
                    <span className="text-[10.5px] text-slate-500 block truncate">{puntoEntrega || entidadFederativa}</span>
                  </div>
                </div>

                {/* Tabla Consolidada de Artículos */}
                {items.length > 0 && (
                  <div className="pt-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                      Desglose Consolidado de Partidas ({items.length})
                    </span>
                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800 text-[11px]">
                          <tr>
                            <th className="px-3 py-2">ID CVP / Código</th>
                            <th className="px-3 py-2">Artículo (Catálogo Maestro)</th>
                            <th className="px-3 py-2">Tipo</th>
                            <th className="px-3 py-2 text-right">Cant. Solicitada</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                          {items.map((it) => (
                            <tr key={it.id}>
                              <td className="px-3 py-2 font-mono text-[11px] text-sky-700 dark:text-sky-300 font-bold">
                                {it.idCvp}
                              </td>
                              <td className="px-3 py-2 text-slate-900 dark:text-white font-bold">
                                {it.productoNombre}
                                {it.varianteModelo && <span className="block text-[10px] text-slate-400 font-normal">Var: {it.varianteModelo}</span>}
                              </td>
                              <td className="px-3 py-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  it.tipo === 'Equipo' ? 'bg-sky-100 text-sky-800' : 'bg-purple-100 text-purple-800'
                                }`}>
                                  {it.tipo}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-right font-mono font-bold text-slate-900 dark:text-white text-xs">
                                {it.cantidadSolicitada}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        </div>

        {/* Wizard Footer Controls */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            {paso > 1 ? (
              <button
                type="button"
                onClick={handleAnterior}
                className="inline-flex min-h-11 items-center gap-1.5 px-5 rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 text-sm font-bold cursor-pointer hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 px-5 rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 text-sm font-bold cursor-pointer hover:bg-slate-100 dark:hover:bg-white/10"
              >
                Cancelar
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!estaBloqueadaPorEnvio && (
              <button
                type="button"
                onClick={() => handleGuardar(false)}
                className="inline-flex min-h-11 items-center gap-1.5 px-5 rounded-full border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 text-[#0E2A47] dark:text-slate-200 text-sm font-bold transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Guardar borrador</span>
              </button>
            )}

            {paso < 5 ? (
              <button
                type="button"
                onClick={handleSiguiente}
                className="inline-flex min-h-11 items-center gap-1.5 px-6 rounded-full bg-[#0B2340] hover:bg-[#14365C] dark:bg-[#0B2340] text-white text-sm font-bold cursor-pointer transition-all"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : estaBloqueadaPorEnvio ? (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold text-xs border border-slate-300 dark:border-slate-700">
                <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Edición bloqueada (Enviada a validación)</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleGuardar(true)}
                className="inline-flex min-h-11 items-center gap-1.5 px-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Enviar solicitud a revisión</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
