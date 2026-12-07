/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useCatalogo } from '../../../context/CatalogoContext';
import { ProductoCatalogo, VarianteProducto } from '../../../types/catalogo';
import { verificarDuplicadosCatalog, DuplicadoCheckResult } from '../../../utils/catalogoIdGenerator';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Building2,
  ShieldAlert,
  Info,
  Send,
  Upload,
  Check,
  Tag,
  Boxes,
  Camera,
} from 'lucide-react';

interface NuevoProductoWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (folio: string) => void;
  productoBase?: ProductoCatalogo | null;
}

const PROGRAMAS_FCS = [
  'Salud Comunitaria — MIDO (Medición Integrada para la Detección Oportuna)',
  'Salud Digital — Red de Clínicas y Módulos',
  'Salud Materna e Infantil — Amanece',
  'Salud Renal y Trasplantes',
  'Educación, Capacitación y Empleo (Capacítate para el Empleo)',
  'Infraestructura Operativa y Logística SIIL',
  'Operaciones Generales — Fundación Carlos Slim',
];

const TIPOS_PRODUCTO = [
  'Bien de Activo Fijo (Equipo Médico / Tecnológico)',
  'Insumo Médico / Reactivo Diagnóstico',
  'Material Quirúrgico / Curación',
  'Medicamento / Solución Clínica',
  'Material Impreso / Formato Oficial',
  'Material Operativo / Equipamiento de Transporte',
  'Consumible Administrativo',
];

const TIPOS_CONTROL = [
  'Serie Individual (número de serie a registrarse en inventario físico)',
  'Lote y Caducidad (trazabilidad por fecha y lote)',
  'Cantidad / Volumen (conteo por unidades)',
  'Sin control unitario (consumo directo)',
];

const UNIDADES_BASE = [
  'Pieza',
  'Caja',
  'Equipo',
  'Monitor',
  'Báscula',
  'Carro',
  'Mochila',
  'Frasco',
  'Block',
  'Póster',
  'Cinta',
  'Backpack',
  'Kit',
  'Rollo',
];

export const NuevoProductoWizardModal: React.FC<NuevoProductoWizardModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  productoBase,
}) => {
  const { productos, solicitarAlta, comprobarCoincidenciasAlta } = useCatalogo();

  // Paso actual (1 al 6)
  const [paso, setPaso] = useState<number>(1);

  // Paso 1: Identificación
  const [nombreEstandarizado, setNombreEstandarizado] = useState('');
  const [codigoOriginal, setCodigoOriginal] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [evidenciaImagen, setEvidenciaImagen] = useState('');

  // Efecto para precargar datos cuando se duplica un producto existente
  React.useEffect(() => {
    if (isOpen && productoBase) {
      setNombreEstandarizado(`${productoBase.nombreEstandarizado} (Nueva versión/presentación)`);
      setCodigoOriginal('');
      setDescripcion(productoBase.descripcion || '');
      setCategoria(productoBase.categoria || '');
      setSubcategoria(productoBase.subcategoria || '');
      setFamilia(productoBase.familia || '');
      setTipoProducto(productoBase.tipoProducto || TIPOS_PRODUCTO[0]);
      setTipoControl(productoBase.tipoControl || TIPOS_CONTROL[0]);
      setUnidadMedida(productoBase.unidadMedida || 'Pieza');
      setPresentacion(productoBase.presentacion || 'Individual');
      setMarca(productoBase.marca || '');
      setModelo(productoBase.modelo || '');
      setRegistroSanitario(productoBase.registroSanitario || '');
      setObservaciones(productoBase.observaciones || '');
      setEvidenciaImagen(productoBase.evidenciaImagen || '');
      setPaso(1);
    } else if (isOpen && !productoBase) {
      setEvidenciaImagen('');
    }
  }, [isOpen, productoBase]);

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorPaso('Formato inválido. Por favor selecciona un archivo JPG o PNG.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorPaso('El tamaño de la imagen no debe superar los 8 MB.');
      return;
    }
    setErrorPaso(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const res = e.target?.result as string;
      if (res) {
        setEvidenciaImagen(res);
      }
    };
    reader.readAsDataURL(file);
  };

  // Paso 2: Clasificación (Selectores dependientes)
  const [categoria, setCategoria] = useState('');
  const [subcategoria, setSubcategoria] = useState('');
  const [familia, setFamilia] = useState('');

  // Propuestas de nuevas clasificaciones
  const [proponerNuevaCat, setProponerNuevaCat] = useState(false);
  const [nuevaCatTexto, setNuevaCatTexto] = useState('');
  const [proponerNuevaSubcat, setProponerNuevaSubcat] = useState(false);
  const [nuevaSubcatTexto, setNuevaSubcatTexto] = useState('');
  const [proponerNuevaFam, setProponerNuevaFam] = useState(false);
  const [nuevaFamTexto, setNuevaFamTexto] = useState('');

  // Paso 3: Características
  const [tipoProducto, setTipoProducto] = useState(TIPOS_PRODUCTO[0]);
  const [tipoControl, setTipoControl] = useState(TIPOS_CONTROL[0]);
  const [unidadMedida, setUnidadMedida] = useState('Pieza');
  const [presentacion, setPresentacion] = useState('Individual');
  const [marca, setMarca] = useState('');
  const [marcaNoAplica, setMarcaNoAplica] = useState(false);
  const [modelo, setModelo] = useState('');
  const [modeloNoAplica, setModeloNoAplica] = useState(false);
  const [registroSanitario, setRegistroSanitario] = useState('');
  const [registroSanitarioNoAplica, setRegistroSanitarioNoAplica] = useState(false);
  const [especificaciones, setEspecificaciones] = useState('');
  const [observaciones, setObservaciones] = useState('');

  // Paso 4: Variantes Comerciales
  const [variantes, setVariantes] = useState<VarianteProducto[]>([]);
  // Formulario temporal de variante
  const [varNombre, setVarNombre] = useState('');
  const [varUnidad, setVarUnidad] = useState('');
  const [varPresentacion, setVarPresentacion] = useState('');
  const [varAtributoClave, setVarAtributoClave] = useState('Color / Talla / Versión');
  const [varAtributoValor, setVarAtributoValor] = useState('');
  const [varObservaciones, setVarObservaciones] = useState('');
  const [errorVariante, setErrorVariante] = useState<string | null>(null);

  // Paso 5: Justificación Obligatoria
  const [motivoAlta, setMotivoAlta] = useState('Requerimiento de nuevo programa institucional');
  const [necesidadOperativa, setNecesidadOperativa] = useState('');
  const [programaArea, setProgramaArea] = useState(PROGRAMAS_FCS[0]);
  const [justificacionTexto, setJustificacionTexto] = useState('');
  const [justificacionDiferenciacion, setJustificacionDiferenciacion] = useState('');
  const [documentosRef, setDocumentosRef] = useState<string>('Ficha Técnica Oficial, Cotización de Proveedor Homologado');

  // Estados de validación y envío
  const [errorPaso, setErrorPaso] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ID Provisional calculado (ej. SIIL-CVP-0031)
  const idProvisional = useMemo(() => {
    let max = 30;
    productos.forEach((p) => {
      const match = p.id.match(/SIIL-CVP-(\d+)/);
      if (match) {
        const val = parseInt(match[1], 10);
        if (val > max) max = val;
      }
    });
    return `SIIL-CVP-${String(max + 1).padStart(4, '0')}`;
  }, [productos]);

  // Listas existentes de clasificación
  const categoriasExistentes = useMemo(() => {
    return Array.from(new Set(productos.map((p) => p.categoria))).filter(Boolean).sort();
  }, [productos]);

  const subcategoriasExistentes = useMemo(() => {
    if (!categoria) return [];
    return Array.from(
      new Set(productos.filter((p) => p.categoria === categoria).map((p) => p.subcategoria))
    ).filter(Boolean).sort();
  }, [productos, categoria]);

  const familiasExistentes = useMemo(() => {
    if (!subcategoria) return [];
    return Array.from(
      new Set(
        productos
          .filter((p) => p.categoria === categoria && p.subcategoria === subcategoria)
          .map((p) => p.familia)
      )
    ).filter(Boolean).sort();
  }, [productos, categoria, subcategoria]);

  // Detección reactiva de posibles duplicados
  const posiblesDuplicados = useMemo(() => {
    if (!nombreEstandarizado.trim()) return [];
    return comprobarCoincidenciasAlta(nombreEstandarizado);
  }, [nombreEstandarizado, comprobarCoincidenciasAlta]);

  // Análisis integral de duplicados y conflictos
  const duplicadosAnalisis = useMemo<DuplicadoCheckResult | null>(() => {
    if (!nombreEstandarizado.trim() && !codigoOriginal.trim()) return null;
    return verificarDuplicadosCatalog(productos, {
      nombreEstandarizado: nombreEstandarizado.trim(),
      codigoOriginal: codigoOriginal.trim() || undefined,
      marca: marcaNoAplica ? 'No aplica' : (marca.trim() || undefined),
      modelo: modeloNoAplica ? 'No aplica' : (modelo.trim() || undefined),
      presentacion: presentacion.trim() || undefined,
    });
  }, [
    productos,
    nombreEstandarizado,
    codigoOriginal,
    marca,
    marcaNoAplica,
    modelo,
    modeloNoAplica,
    presentacion,
  ]);

  if (!isOpen) return null;

  // Manejo de agregar variante con validación estricta de no duplicidad
  const handleAgregarVariante = () => {
    setErrorVariante(null);
    if (!varNombre.trim()) {
      setErrorVariante('Ingresa el nombre o denominación de la variante comercial.');
      return;
    }

    const unidadEfectiva = varUnidad.trim() || unidadMedida;
    const presentacionEfectiva = varPresentacion.trim() || presentacion;

    // 1. Validar que no repita exactamente el producto base sin distinción
    const esIgualAlBase =
      varNombre.toLowerCase().trim() === nombreEstandarizado.toLowerCase().trim() &&
      unidadEfectiva.toLowerCase() === unidadMedida.toLowerCase() &&
      presentacionEfectiva.toLowerCase() === presentacion.toLowerCase() &&
      !varAtributoValor.trim();

    if (esIgualAlBase) {
      setErrorVariante(
        'Esta variante repite exactamente la misma unidad, presentación y denominación del producto principal sin ningún atributo distintivo.'
      );
      return;
    }

    // 2. Verificar que no sea duplicada en la lista de variantes ya capturadas
    const yaExiste = variantes.some(
      (v) =>
        v.nombreVariante.toLowerCase().trim() === varNombre.toLowerCase().trim() &&
        v.presentacion.toLowerCase().trim() === presentacionEfectiva.toLowerCase().trim() &&
        (v.caracteristicas?.[0]?.valor || '').toLowerCase().trim() === varAtributoValor.toLowerCase().trim()
    );
    if (yaExiste) {
      setErrorVariante('Ya existe una variante con este mismo nombre, presentación y atributo en la lista.');
      return;
    }

    const correlativo = variantes.length + 1;
    const nuevaVar: VarianteProducto = {
      id: `${idProvisional}-VAR${correlativo}`,
      codigoVariante: `${idProvisional}-VAR${correlativo}`,
      nombreVariante: varNombre.trim(),
      unidad: unidadEfectiva,
      presentacion: presentacionEfectiva,
      caracteristicas: varAtributoValor.trim()
        ? [{ clave: varAtributoClave.trim(), valor: varAtributoValor.trim() }]
        : [],
      observaciones: varObservaciones.trim(),
      estado: 'Activa',
    };

    setVariantes((prev) => [...prev, nuevaVar]);
    setVarNombre('');
    setVarUnidad('');
    setVarPresentacion('');
    setVarAtributoValor('');
    setVarObservaciones('');
  };

  const handleEliminarVariante = (id: string) => {
    setVariantes((prev) => prev.filter((v) => v.id !== id));
  };

  // Validaciones por paso
  const validarPasoActual = (pasoValidar: number): boolean => {
    setErrorPaso(null);

    if (pasoValidar === 1) {
      if (!nombreEstandarizado.trim()) {
        setErrorPaso('El nombre estandarizado del producto es obligatorio.');
        return false;
      }
      if (nombreEstandarizado.trim().length < 4) {
        setErrorPaso('El nombre debe tener al menos 4 caracteres descriptivos.');
        return false;
      }
      return true;
    }

    if (pasoValidar === 2) {
      const catFinal = proponerNuevaCat ? nuevaCatTexto.trim() : categoria;
      if (!catFinal) {
        setErrorPaso('Debes seleccionar una Categoría existente o proponer una nueva.');
        return false;
      }
      const subcatFinal = proponerNuevaSubcat ? nuevaSubcatTexto.trim() : subcategoria;
      if (!subcatFinal) {
        setErrorPaso('Debes seleccionar una Subcategoría o proponer una nueva.');
        return false;
      }
      const famFinal = proponerNuevaFam ? nuevaFamTexto.trim() : familia;
      if (!famFinal) {
        setErrorPaso('Debes seleccionar una Familia de producto o proponer una nueva.');
        return false;
      }
      return true;
    }

    if (pasoValidar === 3) {
      if (!marcaNoAplica && !marca.trim()) {
        setErrorPaso('Indica la marca del producto o marca la casilla "No aplica".');
        return false;
      }
      if (!modeloNoAplica && !modelo.trim()) {
        setErrorPaso('Indica el modelo o versión del producto o marca la casilla "No aplica".');
        return false;
      }
      if (!unidadMedida.trim()) {
        setErrorPaso('Indica la unidad de medida base.');
        return false;
      }
      if (!presentacion.trim()) {
        setErrorPaso('Indica la presentación comercial del producto.');
        return false;
      }
      return true;
    }

    if (pasoValidar === 4) {
      // Las variantes comerciales son opcionales pero no deben duplicarse
      return true;
    }

    if (pasoValidar === 5) {
      // Justificación OBLIGATORIA
      if (!justificacionTexto.trim() || justificacionTexto.trim().length < 15) {
        setErrorPaso(
          'La justificación para incorporar el producto al Catálogo Maestro es obligatoria (mínimo 15 caracteres).'
        );
        return false;
      }
      if (!necesidadOperativa.trim() || necesidadOperativa.trim().length < 10) {
        setErrorPaso('Debes detallar la necesidad operativa que respalda esta incorporación.');
        return false;
      }
      if (duplicadosAnalisis?.esDuplicadoExacto) {
        if (!justificacionDiferenciacion.trim() || justificacionDiferenciacion.trim().length < 15) {
          setErrorPaso(
            'Se detectó una coincidencia exacta con un producto existente. Debes capturar obligatoriamente la Justificación de Diferenciación Técnica y Operativa (mínimo 15 caracteres).'
          );
          return false;
        }
      }
      return true;
    }

    return true;
  };

  const handleSiguiente = () => {
    if (validarPasoActual(paso)) {
      setPaso((prev) => Math.min(prev + 1, 6));
    }
  };

  const handleAnterior = () => {
    setErrorPaso(null);
    setPaso((prev) => Math.max(prev - 1, 1));
  };

  // Enviar Solicitud de Alta
  const handleEnviarSolicitud = () => {
    if (!validarPasoActual(5)) {
      setPaso(5);
      return;
    }

    setIsSubmitting(true);

    const catFinal = proponerNuevaCat ? nuevaCatTexto.trim() : categoria;
    const subcatFinal = proponerNuevaSubcat ? nuevaSubcatTexto.trim() : subcategoria;
    const famFinal = proponerNuevaFam ? nuevaFamTexto.trim() : familia;

    const justificacionConsolidada = `Motivo: ${motivoAlta}. Necesidad Operativa: ${necesidadOperativa.trim()}. Justificación: ${justificacionTexto.trim()}. Programa solicitante: ${programaArea}.`;

    const res = solicitarAlta({
      tipoSolicitud: 'Alta de producto',
      productoNombre: nombreEstandarizado.trim(),
      codigoOriginal: codigoOriginal.trim() || undefined,
      categoria: catFinal,
      subcategoria: subcatFinal,
      familia: famFinal,
      tipoProducto,
      tipoControl,
      unidadMedida: unidadMedida.trim(),
      presentacion: presentacion.trim(),
      marca: marcaNoAplica ? 'No aplica' : marca.trim() || 'No especificada',
      modelo: modeloNoAplica ? 'No aplica' : modelo.trim() || 'No especificada',
      registroSanitario: registroSanitarioNoAplica ? 'N/A' : (registroSanitario.trim() || 'N/A'),
      especificaciones: especificaciones.trim() || undefined,
      descripcion: descripcion.trim() || nombreEstandarizado.trim(),
      observaciones: observaciones.trim() || undefined,
      evidenciaImagen: evidenciaImagen.trim() || undefined,
      variantesPropuestas: variantes,
      justificacion: justificacionConsolidada,
      justificacionDiferenciacion: justificacionDiferenciacion.trim() || undefined,
      motivoAlta,
      necesidadOperativa: necesidadOperativa.trim(),
      programaArea,
      documentosSoporte: documentosRef
        .split(',')
        .map((doc) => doc.trim())
        .filter(Boolean)
        .map((nombre) => ({ nombre })),
      camposNoAplica: [
        marcaNoAplica ? 'Marca' : null,
        modeloNoAplica ? 'Modelo' : null,
        registroSanitarioNoAplica ? 'Registro_Sanitario' : null,
      ].filter(Boolean) as string[],
      propuestaNuevaClasificacion: {
        esNuevaCategoria: proponerNuevaCat,
        nuevaCategoria: proponerNuevaCat ? nuevaCatTexto.trim() : undefined,
        esNuevaSubcategoria: proponerNuevaSubcat,
        nuevaSubcategoria: proponerNuevaSubcat ? nuevaSubcatTexto.trim() : undefined,
        esNuevaFamilia: proponerNuevaFam,
        nuevaFamilia: proponerNuevaFam ? nuevaFamTexto.trim() : undefined,
      },
      solicitante: {
        nombre: 'Usuario Operativo (Catálogo SIIL)',
        email: 'operaciones@fundacioncarlosslim.org',
        rol: 'Gestor de Suministros y Programas',
      },
    });

    setIsSubmitting(false);

    if (res.success && res.folio) {
      onSuccess(res.folio);
      onClose();
    } else {
      setErrorPaso(res.error || 'Ocurrió un error al registrar la solicitud.');
    }
  };

  const pasosInfo = [
    { num: 1, label: 'Identificación', desc: 'Nombre y clave' },
    { num: 2, label: 'Clasificación', desc: 'Categoría y jerarquía' },
    { num: 3, label: 'Características', desc: 'Tipo, unidad y marca' },
    { num: 4, label: 'Variantes', desc: 'Presentaciones' },
    { num: 5, label: 'Justificación', desc: 'Motivo y necesidad' },
    { num: 6, label: 'Revisión', desc: 'Validar y enviar' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div className="siil-wizard relative w-full max-w-[1200px] bg-white dark:bg-[#10304F] rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[92vh]">
        {/* Header Institucional */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white dark:bg-[#10304F] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B2340] text-white flex items-center justify-center font-bold text-lg shadow-xs">
              +
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900 tracking-tight">
                  Agregar Nuevo Producto al Catálogo Maestro
                </h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                  Asistente de Alta
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Flujo controlado de incorporación según lineamientos oficiales de Fundación Carlos Slim
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/80 rounded-xl transition-colors"
            title="Cerrar asistente"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
        {/* Pasos (columna lateral en escritorio, tira horizontal en móvil) */}
        <nav aria-label="Pasos del alta" className="shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50 dark:bg-[#0D2A47] p-3 md:w-56 md:p-4 overflow-x-auto md:overflow-y-auto">
          <div className="hidden md:block h-1.5 rounded-full bg-slate-200 mx-2 mb-4 overflow-hidden">
            <div className="h-full bg-[#0B2340] dark:bg-[#0B2340] transition-all" style={{ width: `${(paso / pasosInfo.length) * 100}%` }} />
          </div>
          <ol className="flex md:flex-col gap-1">
            {pasosInfo.map((p) => {
              const isDone = paso > p.num;
              const isCurrent = paso === p.num;
              return (
                <li key={p.num}>
                  <button
                    type="button"
                    onClick={() => {
                      if (p.num < paso || validarPasoActual(paso)) {
                        setPaso(p.num);
                      }
                    }}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors ${
                      isCurrent ? 'bg-white dark:bg-[#143A5E] shadow-xs' : 'hover:bg-white/70 dark:hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${
                        isDone
                          ? 'bg-[#14365C] text-white'
                          : isCurrent
                          ? 'bg-[#0B2340] dark:bg-[#0B2340] text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4" /> : p.num}
                    </span>
                    <span className="min-w-0 whitespace-nowrap md:whitespace-normal">
                      <span className={`block text-[13px] font-bold leading-tight ${isCurrent ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-slate-800'}`}>{p.label}</span>
                      <span className="hidden md:block text-xs text-slate-500">{p.desc}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex flex-1 min-w-0 flex-col min-h-0">
        {/* Mensaje de Error si hay */}
        {errorPaso && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorPaso}</span>
          </div>
        )}

        {/* Cuerpo del Asistente */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* ===================== PASO 1: IDENTIFICACIÓN ===================== */}
          {paso === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-[#0B2340] flex-shrink-0 mt-0.5" />
                <div className="text-xs text-sky-900 space-y-1">
                  <p className="font-bold">Generación y asignación de Identificador Oficial</p>
                  <p>
                    El identificador definitivo (ej. <strong>{idProvisional}</strong>) se generará automáticamente al momento de la autorización oficial por parte del Administrador (Enrique Juárez Mora) para garantizar unicidad y trazabilidad.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Identificador Provisional (Preview)
                  </label>
                  <input
                    type="text"
                    disabled
                    value={idProvisional}
                    className="w-full py-2 px-3 bg-slate-100 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-500 cursor-not-allowed"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Se asignará formalmente al autorizar el alta.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Código o Referencia Original (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. SIIL-P0028 o clave previa institucional"
                    value={codigoOriginal}
                    onChange={(e) => setCodigoOriginal(e.target.value)}
                    className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Referencia de origen si el producto proviene de catálogos anteriores.
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nombre Estandarizado del Producto <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ej. Laptop Dell Pro 14 / Monitor de Signos Vitales uMEC10 / Lancetas estériles"
                  value={nombreEstandarizado}
                  onChange={(e) => setNombreEstandarizado(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Utiliza una nomenclatura clara, genérica y descriptiva sin incluir números de serie individuales.
                </span>
              </div>

              {/* Detección y análisis de posibles duplicados en tiempo real */}
              {duplicadosAnalisis && (duplicadosAnalisis.esDuplicadoExacto || duplicadosAnalisis.coincidencias.length > 0) && (
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    duplicadosAnalisis.esDuplicadoExacto
                      ? 'bg-rose-50 border-rose-300 text-rose-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    {duplicadosAnalisis.esDuplicadoExacto ? (
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <span>
                      {duplicadosAnalisis.esDuplicadoExacto
                        ? 'Coincidencia exacta o conflicto detectado en el Catálogo Maestro:'
                        : 'Se detectaron productos con denominación similar en el catálogo existente:'}
                    </span>
                  </div>

                  {duplicadosAnalisis.esDuplicadoExacto && duplicadosAnalisis.motivoExacto && (
                    <p className="text-xs font-medium text-rose-900 bg-white/70 p-2 rounded-lg border border-rose-200">
                      {duplicadosAnalisis.motivoExacto}
                    </p>
                  )}

                  <ul className="text-xs divide-y divide-amber-200/60 max-h-32 overflow-y-auto">
                    {duplicadosAnalisis.coincidencias.map((c, idx) => (
                      <li key={idx} className="py-1 flex items-center justify-between">
                        <span className="font-medium truncate max-w-md">
                          {c.producto.nombreEstandarizado} ({c.producto.marca || 'Sin marca'} · {c.producto.presentacion})
                        </span>
                        <span className="font-mono text-[11px] font-bold text-slate-800">
                          {c.producto.id}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <p className="text-[10px] text-slate-600 italic">
                    {duplicadosAnalisis.esDuplicadoExacto
                      ? 'Si el bien es técnicamente distinto (ej. distinta especificación o uso), podrás continuar completando la Justificación de Diferenciación en el Paso 5.'
                      : 'Verifica si el bien requerido ya existe para evitar registros redundantes.'}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-4 items-stretch">
              <div className="flex flex-col">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Descripción Detallada
                </label>
                <textarea
                  rows={6}
                  placeholder="Describe la función técnica, componentes principales y características de este producto o insumo..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                />
              </div>

              {/* Fotografía / Imagen del Producto (Opcional - JPG o PNG) */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-[#0B2340]" />
                    Fotografía o Imagen del Producto (Opcional - JPG o PNG)
                  </label>
                  {evidenciaImagen && (
                    <button
                      type="button"
                      onClick={() => setEvidenciaImagen('')}
                      className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      Quitar imagen
                    </button>
                  )}
                </div>

                {evidenciaImagen ? (
                  <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-slate-200">
                    <div className="w-20 h-20 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                      <img
                        src={evidenciaImagen}
                        alt="Vista previa del nuevo producto"
                        className="w-full h-full object-contain p-1"
                      />
                    </div>
                    <div className="space-y-1.5 flex-1">
                      <p className="text-xs font-bold text-slate-800">
                        Fotografía adjunta para el registro
                      </p>
                      <p className="text-[11px] text-slate-500">
                        La imagen se asociará al producto una vez autorizada el alta oficial.
                      </p>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-50 text-[#0B2340] hover:bg-sky-100 border border-sky-200 text-xs font-semibold cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Cambiar imagen (.jpg, .png)</span>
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
                ) : (
                  <label className="border-2 border-dashed border-slate-300 hover:border-[#0B2340] rounded-xl p-3.5 flex flex-col items-center justify-center text-center cursor-pointer bg-white transition-colors group">
                    <div className="w-9 h-9 rounded-full bg-sky-50 group-hover:bg-sky-100 text-[#0B2340] flex items-center justify-center mb-1.5 transition-colors">
                      <Upload className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-700 group-hover:text-[#0B2340]">
                      Adjuntar imagen del producto (.jpg o .png)
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5">
                      Haz clic para buscar en tus archivos o arrastra la foto aquí (máx. 8 MB)
                    </span>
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
                )}
              </div>
              </div>
            </div>
          )}

          {/* ===================== PASO 2: CLASIFICACIÓN ===================== */}
          {paso === 2 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-slate-700">
                <Tag className="w-4 h-4 text-[#0B2340] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Estructura Jerárquica Oficial SIIL</p>
                  <p className="text-slate-500 text-[11px]">
                    Categoría → Subcategoría → Familia. Puedes seleccionar clasificaciones existentes o proponer nuevas que serán evaluadas en la solicitud.
                  </p>
                </div>
              </div>

              {/* Nivel 1: Categoría */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    1. Categoría <span className="text-rose-500">*</span>
                  </label>
                  <label className="text-xs text-[#0B2340] flex items-center gap-1.5 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={proponerNuevaCat}
                      onChange={(e) => setProponerNuevaCat(e.target.checked)}
                      className="rounded text-[#0B2340] focus:ring-0"
                    />
                    <span>Proponer nueva categoría</span>
                  </label>
                </div>

                {!proponerNuevaCat ? (
                  <select
                    value={categoria}
                    onChange={(e) => {
                      setCategoria(e.target.value);
                      setSubcategoria('');
                      setFamilia('');
                    }}
                    className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  >
                    <option value="">-- Selecciona una categoría existente --</option>
                    {categoriasExistentes.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Escribe el nombre de la nueva categoría propuesta..."
                    value={nuevaCatTexto}
                    onChange={(e) => setNuevaCatTexto(e.target.value)}
                    className="w-full py-2 px-3 bg-amber-50/50 border border-amber-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  />
                )}
              </div>

              {/* Nivel 2: Subcategoría */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    2. Subcategoría <span className="text-rose-500">*</span>
                  </label>
                  <label className="text-xs text-[#0B2340] flex items-center gap-1.5 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={proponerNuevaSubcat}
                      onChange={(e) => setProponerNuevaSubcat(e.target.checked)}
                      className="rounded text-[#0B2340] focus:ring-0"
                    />
                    <span>Proponer nueva subcategoría</span>
                  </label>
                </div>

                {!proponerNuevaSubcat ? (
                  <select
                    value={subcategoria}
                    disabled={!categoria}
                    onChange={(e) => {
                      setSubcategoria(e.target.value);
                      setFamilia('');
                    }}
                    className="w-full py-2 px-3 bg-white disabled:bg-slate-100 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  >
                    <option value="">
                      {categoria
                        ? '-- Selecciona una subcategoría existente --'
                        : '-- Primero selecciona una categoría --'}
                    </option>
                    {subcategoriasExistentes.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Escribe el nombre de la nueva subcategoría propuesta..."
                    value={nuevaSubcatTexto}
                    onChange={(e) => setNuevaSubcatTexto(e.target.value)}
                    className="w-full py-2 px-3 bg-amber-50/50 border border-amber-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  />
                )}
              </div>

              {/* Nivel 3: Familia */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    3. Familia de Producto <span className="text-rose-500">*</span>
                  </label>
                  <label className="text-xs text-[#0B2340] flex items-center gap-1.5 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={proponerNuevaFam}
                      onChange={(e) => setProponerNuevaFam(e.target.checked)}
                      className="rounded text-[#0B2340] focus:ring-0"
                    />
                    <span>Proponer nueva familia</span>
                  </label>
                </div>

                {!proponerNuevaFam ? (
                  <select
                    value={familia}
                    disabled={!subcategoria && !proponerNuevaSubcat}
                    onChange={(e) => setFamilia(e.target.value)}
                    className="w-full py-2 px-3 bg-white disabled:bg-slate-100 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  >
                    <option value="">
                      {subcategoria || proponerNuevaSubcat
                        ? '-- Selecciona una familia existente --'
                        : '-- Primero selecciona una subcategoría --'}
                    </option>
                    {familiasExistentes.map((fam) => (
                      <option key={fam} value={fam}>
                        {fam}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Escribe el nombre de la nueva familia propuesta..."
                    value={nuevaFamTexto}
                    onChange={(e) => setNuevaFamTexto(e.target.value)}
                    className="w-full py-2 px-3 bg-amber-50/50 border border-amber-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  />
                )}
              </div>
            </div>
          )}

          {/* ===================== PASO 3: CARACTERÍSTICAS ===================== */}
          {paso === 3 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tipo de Producto <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={tipoProducto}
                    onChange={(e) => setTipoProducto(e.target.value)}
                    className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  >
                    {TIPOS_PRODUCTO.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tipo de Control <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={tipoControl}
                    onChange={(e) => setTipoControl(e.target.value)}
                    className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  >
                    {TIPOS_CONTROL.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Unidad Base de Medida <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={unidadMedida}
                      onChange={(e) => setUnidadMedida(e.target.value)}
                      className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                    >
                      {UNIDADES_BASE.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Presentación Comercial <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Individual / Caja con 100 / Frasco con 50"
                    value={presentacion}
                    onChange={(e) => setPresentacion(e.target.value)}
                    className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>
              </div>

              {/* Marca & Modelo con casillas de "No aplica" */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Marca</label>
                    <label className="text-xs text-slate-500 flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={marcaNoAplica}
                        onChange={(e) => {
                          setMarcaNoAplica(e.target.checked);
                          if (e.target.checked) setMarca('No aplica');
                          else setMarca('');
                        }}
                        className="rounded text-[#0B2340] focus:ring-0"
                      />
                      <span>No aplica</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    disabled={marcaNoAplica}
                    placeholder="Ej. DELL, HP, Mindray, Steren..."
                    value={marcaNoAplica ? 'No aplica' : marca}
                    onChange={(e) => setMarca(e.target.value)}
                    className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Modelo / Versión</label>
                    <label className="text-xs text-slate-500 flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={modeloNoAplica}
                        onChange={(e) => {
                          setModeloNoAplica(e.target.checked);
                          if (e.target.checked) setModelo('No aplica');
                          else setModelo('');
                        }}
                        className="rounded text-[#0B2340] focus:ring-0"
                      />
                      <span>No aplica</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    disabled={modeloNoAplica}
                    placeholder="Ej. uMEC10, 803, MED-095, Versión general..."
                    value={modeloNoAplica ? 'No aplica' : modelo}
                    onChange={(e) => setModelo(e.target.value)}
                    className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                  />
                </div>
              </div>

              {/* Registro Sanitario */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Registro Sanitario (COFEPRIS)
                  </label>
                  <label className="text-xs text-slate-500 flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={registroSanitarioNoAplica}
                      onChange={(e) => {
                        setRegistroSanitarioNoAplica(e.target.checked);
                        if (e.target.checked) setRegistroSanitario('N/A');
                        else setRegistroSanitario('');
                      }}
                      className="rounded text-[#0B2340] focus:ring-0"
                    />
                    <span>No aplica (N/A)</span>
                  </label>
                </div>
                <input
                  type="text"
                  disabled={registroSanitarioNoAplica}
                  placeholder="Ej. 0146E2017 SSA / 2778E2017 SSA"
                  value={registroSanitarioNoAplica ? 'N/A' : registroSanitario}
                  onChange={(e) => setRegistroSanitario(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Especificaciones Técnicas / Reglas Particulares
                </label>
                <textarea
                  rows={2}
                  placeholder="Condiciones de almacenamiento, requerimientos de mantenimiento, compatibilidad técnica..."
                  value={especificaciones}
                  onChange={(e) => setEspecificaciones(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                />
              </div>
            </div>
          )}

          {/* ===================== PASO 4: VARIANTES COMERCIALES ===================== */}
          {paso === 4 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex items-start gap-3">
                <Boxes className="w-5 h-5 text-[#0B2340] flex-shrink-0 mt-0.5" />
                <div className="text-xs text-sky-900 space-y-1">
                  <p className="font-bold">Control de Variantes del Catálogo Maestro</p>
                  <p>
                    Registra presentaciones o versiones comerciales que pertenezcan a este mismo bien (por ejemplo, tallas, colores o presentaciones de empaque).
                  </p>
                  <p className="text-sky-700 font-semibold text-[11px]">
                    * Importante: El registro de variantes no crea existencias físicas de inventario.
                  </p>
                </div>
              </div>

              {/* Formulario de nueva variante */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  + Registrar Variante Comercial
                </span>

                {errorVariante && (
                  <p className="text-xs text-rose-600 font-medium">{errorVariante}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Nombre de la Variante
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Talla Grande / Color Azul / Presentación Frasco"
                      value={varNombre}
                      onChange={(e) => setVarNombre(e.target.value)}
                      className="w-full py-1.5 px-3 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Unidad de Medida
                    </label>
                    <input
                      type="text"
                      placeholder={`Por defecto: ${unidadMedida}`}
                      value={varUnidad}
                      onChange={(e) => setVarUnidad(e.target.value)}
                      className="w-full py-1.5 px-3 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Presentación
                    </label>
                    <input
                      type="text"
                      placeholder={`Por defecto: ${presentacion}`}
                      value={varPresentacion}
                      onChange={(e) => setVarPresentacion(e.target.value)}
                      className="w-full py-1.5 px-3 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Atributo Distintivo (Clave: Valor)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Característica (ej. Capacidad)"
                        value={varAtributoClave}
                        onChange={(e) => setVarAtributoClave(e.target.value)}
                        className="w-1/2 py-1.5 px-3 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Valor (ej. 500 ml)"
                        value={varAtributoValor}
                        onChange={(e) => setVarAtributoValor(e.target.value)}
                        className="w-1/2 py-1.5 px-3 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Observaciones de la Variante
                    </label>
                    <input
                      type="text"
                      placeholder="Uso preferente, compatibilidad de equipo..."
                      value={varObservaciones}
                      onChange={(e) => setVarObservaciones(e.target.value)}
                      className="w-full py-1.5 px-3 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAgregarVariante}
                    className="px-3.5 py-1.5 rounded-lg bg-[#0B2340] hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar variante a la lista
                  </button>
                </div>
              </div>

              {/* Lista de Variantes registradas */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700">
                    Variantes Registradas para este Producto ({variantes.length})
                  </span>
                  {variantes.length === 0 && (
                    <span className="text-[11px] text-slate-400 italic">
                      (Opcional) Si no se registran variantes, se conservará la presentación base única.
                    </span>
                  )}
                </div>

                {variantes.length > 0 ? (
                  <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
                    {variantes.map((v) => (
                      <div
                        key={v.id}
                        className="p-3 bg-white flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#0B2340] bg-sky-50 px-2 py-0.5 rounded text-[11px]">
                              {v.codigoVariante}
                            </span>
                            <span className="font-bold text-slate-900">{v.nombreVariante}</span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-500 text-[11px]">
                            <span>
                              <strong>Unidad:</strong> {v.unidad}
                            </span>
                            <span>•</span>
                            <span>
                              <strong>Presentación:</strong> {v.presentacion}
                            </span>
                            {v.caracteristicas?.map((c, ci) => (
                              <React.Fragment key={ci}>
                                <span>•</span>
                                <span>
                                  <strong>{c.clave}:</strong> {c.valor}
                                </span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleEliminarVariante(v.id)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Eliminar variante de la propuesta"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center text-slate-400 text-xs">
                    Sin variantes adicionales. El producto se catalogará con su presentación principal.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== PASO 5: JUSTIFICACIÓN OBLIGATORIA ===================== */}
          {paso === 5 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 space-y-1">
                  <p className="font-bold">
                    Justificación para incorporar el producto al Catálogo Maestro (Obligatoria)
                  </p>
                  <p>
                    Para evitar duplicidad y mantener el control oficial del SIIL, cada alta requiere justificar formalmente el motivo y la necesidad operativa que la sustenta.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Programa o Área Solicitante <span className="text-rose-500">*</span>
                </label>
                <select
                  value={programaArea}
                  onChange={(e) => setProgramaArea(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                >
                  {PROGRAMAS_FCS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Motivo Principal del Alta <span className="text-rose-500">*</span>
                </label>
                <select
                  value={motivoAlta}
                  onChange={(e) => setMotivoAlta(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                >
                  <option value="Requerimiento de nuevo programa institucional">
                    Requerimiento de nuevo programa institucional
                  </option>
                  <option value="Renovación o actualización tecnológica">
                    Renovación o actualización tecnológica
                  </option>
                  <option value="Sustitución de insumo descontinuado">
                    Sustitución de insumo descontinuado
                  </option>
                  <option value="Ampliación de cobertura y volumen operativo">
                    Ampliación de cobertura y volumen operativo
                  </option>
                  <option value="Donación o comodato recibido por Fundación Carlos Slim">
                    Donación o comodato recibido por Fundación Carlos Slim
                  </option>
                  <option value="Estandarización de insumos médicos">
                    Estandarización de insumos médicos
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Necesidad Operativa <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Explica qué operación o proceso requiere este bien y por qué los productos existentes no lo cubren..."
                  value={necesidadOperativa}
                  onChange={(e) => setNecesidadOperativa(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Justificación Institucional Detallada <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe detalladamente los argumentos que avalan la incorporación oficial de este bien al Catálogo Maestro..."
                  value={justificacionTexto}
                  onChange={(e) => setJustificacionTexto(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  No se permite avanzar con justificaciones vacías o con puros espacios.
                </span>
              </div>

              {/* Justificación de Diferenciación Técnica y Operativa (Requerida si hay coincidencia exacta) */}
              {duplicadosAnalisis?.esDuplicadoExacto && (
                <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Diferenciación Técnica y Operativa Requerida por Coincidencia</span>
                  </div>
                  <p className="text-xs text-amber-800">
                    {duplicadosAnalisis.motivoExacto}
                  </p>
                  <label className="block text-xs font-bold text-slate-800 mt-2">
                    Justificación de Diferenciación Técnica u Operativa <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe las diferencias específicas (ej. concentración, especificaciones técnicas, fabricante homologado, uso clínico diferenciado) que justifican este nuevo registro sin sustituir al existente..."
                    value={justificacionDiferenciacion}
                    onChange={(e) => setJustificacionDiferenciacion(e.target.value)}
                    className="w-full py-2 px-3 bg-white border border-amber-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <span className="text-[10px] text-amber-800 font-semibold block">
                    Esta justificación será remitida directamente al Administrador para su validación previa a autorizar.
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Documentos de Soporte (Fichas, cotizaciones o normativas)
                </label>
                <input
                  type="text"
                  placeholder="Ej. Ficha técnica fabricante, Manual de operación, Dictamen técnico"
                  value={documentosRef}
                  onChange={(e) => setDocumentosRef(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                />
              </div>
            </div>
          )}

          {/* ===================== PASO 6: REVISIÓN Y CONFIRMACIÓN ===================== */}
          {paso === 6 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900 space-y-1">
                  <p className="font-bold">Revisión de Información antes de Enviar</p>
                  <p>
                    Revisa todos los campos capturados. Al confirmar, la propuesta se enviará a la bandeja de solicitudes y notificará al administrador <strong>Enrique Juárez Mora</strong> (ejmora@fundacioncarlosslim.org) para su autorización formal.
                  </p>
                </div>
              </div>

              {/* Tarjeta Resumen */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 text-xs">
                {/* Bloque Identificación */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    1. Identificación
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg">
                    <div>
                      <span className="text-slate-500 block text-[11px]">ID Provisional:</span>
                      <span className="font-mono font-bold text-[#0B2340]">{idProvisional}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Código Origen:</span>
                      <span className="font-mono font-semibold">{codigoOriginal || 'Por asignar'}</span>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <span className="text-slate-500 block text-[11px]">Nombre:</span>
                      <span className="font-bold text-slate-900">{nombreEstandarizado}</span>
                    </div>
                    {evidenciaImagen && (
                      <div className="col-span-2 sm:col-span-3 flex items-center gap-3 pt-2 border-t border-slate-200/80">
                        <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                          <img src={evidenciaImagen} alt="Foto producto" className="w-full h-full object-contain p-0.5" />
                        </div>
                        <div>
                          <span className="text-[11px] font-bold text-slate-700 block">Fotografía del producto adjunta</span>
                          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Lista para incorporarse al catálogo maestro
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bloque Clasificación */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    2. Clasificación Propuesta
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Categoría:</span>
                      <span className="font-semibold">
                        {proponerNuevaCat ? `${nuevaCatTexto} (Nueva propuesta)` : categoria}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Subcategoría:</span>
                      <span className="font-semibold">
                        {proponerNuevaSubcat ? `${nuevaSubcatTexto} (Nueva propuesta)` : subcategoria}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Familia:</span>
                      <span className="font-semibold">
                        {proponerNuevaFam ? `${nuevaFamTexto} (Nueva propuesta)` : familia}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bloque Características */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    3. Características & Control
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Tipo de Producto:</span>
                      <span className="font-semibold">{tipoProducto}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Tipo Control:</span>
                      <span className="font-semibold">{tipoControl}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Unidad / Presentación:</span>
                      <span className="font-semibold">
                        {unidadMedida} / {presentacion}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Marca / Modelo:</span>
                      <span className="font-semibold">
                        {marcaNoAplica ? 'N/A' : marca} / {modeloNoAplica ? 'N/A' : modelo}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bloque Variantes */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    4. Variantes Comerciales ({variantes.length})
                  </span>
                  {variantes.length > 0 ? (
                    <div className="bg-slate-50 p-3 rounded-lg space-y-1.5">
                      {variantes.map((v) => (
                        <div key={v.id} className="flex items-center justify-between text-[11px]">
                          <span className="font-mono font-bold text-[#0B2340]">{v.codigoVariante}</span>
                          <span className="font-semibold text-slate-800">{v.nombreVariante}</span>
                          <span className="text-slate-500">{v.presentacion}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-[11px] italic bg-slate-50 p-3 rounded-lg">
                      Sin variantes adicionales propuestas (presentación estándar única).
                    </p>
                  )}
                </div>

                {/* Bloque Justificación */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    5. Justificación & Solicitante
                  </span>
                  <div className="bg-amber-50/60 border border-amber-200 p-3 rounded-lg space-y-2">
                    <p className="text-slate-800">
                      <strong>Programa:</strong> {programaArea}
                    </p>
                    <p className="text-slate-800">
                      <strong>Motivo:</strong> {motivoAlta}
                    </p>
                    <p className="text-slate-800">
                      <strong>Necesidad Operativa:</strong> {necesidadOperativa}
                    </p>
                    <p className="text-slate-800 italic">
                      &ldquo;{justificacionTexto}&rdquo;
                    </p>
                    {justificacionDiferenciacion && (
                      <div className="mt-2 p-2.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-950">
                        <strong className="block text-[11px] uppercase tracking-wider mb-0.5 text-amber-900">
                          Diferenciación Técnica y Operativa Acreditada:
                        </strong>
                        <p className="italic font-medium">&ldquo;{justificacionDiferenciacion}&rdquo;</p>
                      </div>
                    )}
                    {documentosRef && (
                      <p className="text-[11px] text-slate-600">
                        <strong>Documentos de soporte:</strong> {documentosRef}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Notificación al Administrador */}
              <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-xl flex items-center gap-3 text-xs text-sky-900">
                <Building2 className="w-5 h-5 text-[#0B2340] flex-shrink-0" />
                <div>
                  <p className="font-bold">Notificación de Trámite</p>
                  <p className="text-sky-800 text-[11px]">
                    Destinatario oficial: <strong>Enrique Juárez Mora</strong> (ejmora@fundacioncarlosslim.org) · Administrador del Sistema SIIL
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        </div>

        {/* Vista previa de la ficha (se completa conforme avanza el asistente) */}
        <aside aria-label="Vista previa de la ficha" className="hidden xl:flex w-72 shrink-0 flex-col gap-3 overflow-y-auto border-l border-slate-200 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Vista previa de la ficha</p>
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="bg-[#0B2340] p-4 text-white">
              <p className="font-mono text-xs text-white/75">{idProvisional} · provisional</p>
              <p className="siil-display mt-1 text-base leading-tight">{nombreEstandarizado.trim() || 'Sin nombre aún'}</p>
            </div>
            <dl className="grid grid-cols-2 gap-3 p-4">
              {[
                ['Categoría', proponerNuevaCat ? nuevaCatTexto : categoria],
                ['Subcategoría', proponerNuevaSubcat ? nuevaSubcatTexto : subcategoria],
                ['Tipo de producto', tipoProducto],
                ['Tipo de control', tipoControl],
                ['Unidad base', unidadMedida],
                ['Presentación', presentacion],
                ['Marca', marcaNoAplica ? 'No aplica' : marca],
                ['Variantes', String(variantes.length)],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[11px] text-slate-500">{k}</dt>
                  <dd className="truncate text-[13px] font-semibold text-slate-900">{v?.toString().trim() || '—'}</dd>
                </div>
              ))}
            </dl>
          </div>
          {evidenciaImagen && (
            <img src={evidenciaImagen} alt="Fotografía adjunta del producto" className="w-full rounded-2xl border border-slate-200 object-cover max-h-40" />
          )}
          <p className="text-xs leading-relaxed text-slate-500">La ficha se completa conforme avanzas en los pasos. Revísala antes de enviar.</p>
        </aside>
        </div>

        {/* Footer con Navegación de Pasos */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={paso === 1 ? onClose : handleAnterior}
            className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-white text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            {paso === 1 ? (
              'Cancelar'
            ) : (
              <>
                <ArrowLeft className="w-3.5 h-3.5" />
                Paso Anterior
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">
              Paso {paso} de 6
            </span>

            {paso < 6 ? (
              <button
                type="button"
                onClick={handleSiguiente}
                className="px-5 py-2.5 rounded-xl bg-[#0B2340] hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
              >
                <span>Siguiente Paso</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleEnviarSolicitud}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>Enviar solicitud de alta</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
