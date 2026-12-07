/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { safeSetItem } from '../utils/safeStorage';
import {
  ProductoCatalogo,
  VarianteProducto,
  SolicitudCatalogo,
  RegistroBitacora,
  ResumenImportacionExcel,
  RolUsuarioDemo,
} from '../types/catalogo';
import {
  INITIAL_PRODUCTS,
  INITIAL_REQUESTS,
  INITIAL_AUDIT_LOG,
} from '../data/catalogoInitialData';
import {
  generarIdentificadoresUnicos,
  verificarDuplicadosCatalog,
} from '../utils/catalogoIdGenerator';
import { NotificationService } from '../services/notificationService';

export const SIIL_ADMIN_NAME = 'Enrique Juárez Mora';
export const SIIL_ADMIN_EMAIL = 'ejmora@fundacioncarlosslim.org';
export const NOTIFICACION_ESTADO_DEFAULT = 'Simulado';

const STORAGE_CATALOG_KEY = 'siil_catalogo_productos_v048_dell_hp';
const STORAGE_REQUESTS_KEY = 'siil_catalogo_solicitudes_v047_idcvp_idprod';
const STORAGE_AUDIT_KEY = 'siil_catalogo_bitacora_v047_idcvp_idprod';
const STORAGE_IMPORT_KEY = 'siil_catalogo_ultimo_resumen_v047_idcvp_idprod';
const STORAGE_ROLE_KEY = 'siil_catalogo_demo_role_v047_idcvp_idprod';

interface CatalogoContextType {
  productos: ProductoCatalogo[];
  solicitudes: SolicitudCatalogo[];
  bitacora: RegistroBitacora[];
  ultimoResumenImportacion: ResumenImportacionExcel | null;
  demoRole: RolUsuarioDemo;
  setDemoRole: (role: RolUsuarioDemo) => void;
  // Métodos del Catálogo
  importarProductos: (nuevos: ProductoCatalogo[], resumen: ResumenImportacionExcel) => {
    success: boolean;
    error?: string;
  };
  // Solicitudes
  solicitarAlta: (datos: Omit<SolicitudCatalogo, 'folio' | 'fecha' | 'estado' | 'notificacion'>) => {
    success: boolean;
    folio?: string;
    error?: string;
  };
  solicitarBaja: (datos: {
    productoId: string;
    motivoBaja: string;
    justificacion: string;
    observaciones?: string;
  }) => {
    success: boolean;
    folio?: string;
    error?: string;
  };
  autorizarSolicitud: (folio: string, observaciones?: string) => {
    success: boolean;
    error?: string;
    bloqueadoPorDependencias?: boolean;
  };
  rechazarSolicitud: (folio: string, motivoRechazo: string) => {
    success: boolean;
    error?: string;
  };
  comprobarCoincidenciasAlta: (nombre: string, codigo?: string) => ProductoCatalogo[];
  comprobarDependenciasBaja: (productoId: string) => {
    puedeDesactivar: boolean;
    totalStock: number;
    tieneMovimientos: boolean;
    solicitudesPendientes: number;
    detalles: string[];
  };
  // Métodos de Gestión Administrativa
  modificarProducto: (id: string, cambios: Partial<ProductoCatalogo>) => {
    success: boolean;
    error?: string;
  };
  inactivarProductoLogico: (id: string, motivo: string) => {
    success: boolean;
    error?: string;
  };
}

const CatalogoContext = createContext<CatalogoContextType | undefined>(undefined);

export const CatalogoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Inicialización con persistencia local garantizando los 45 registros oficiales con ID_CVP e ID_Producto
  const [productos, setProductos] = useState<ProductoCatalogo[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CATALOG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.length >= 45 &&
          parsed.some((p: ProductoCatalogo) => p.idProducto === 'SIIL-P0004-0001') &&
          parsed.some((p: ProductoCatalogo) => p.idProducto === 'SIIL-P0004-0002')
        ) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_PRODUCTS;
  });

  const [solicitudes, setSolicitudes] = useState<SolicitudCatalogo[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REQUESTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_REQUESTS;
  });

  const [bitacora, setBitacora] = useState<RegistroBitacora[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUDIT_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_AUDIT_LOG;
  });

  const [ultimoResumenImportacion, setUltimoResumenImportacion] = useState<ResumenImportacionExcel | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_IMPORT_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  const [demoRole, setDemoRoleState] = useState<RolUsuarioDemo>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ROLE_KEY) as RolUsuarioDemo | null;
      if (saved && (saved === 'Consulta' || saved === 'Operativo' || saved === 'Administrador SIIL')) {
        return saved;
      }
    } catch {
      // fallback
    }
    return 'Administrador SIIL'; // Rol predeterminado para pruebas completas
  });

  const setDemoRole = (role: RolUsuarioDemo) => {
    setDemoRoleState(role);
    safeSetItem(STORAGE_ROLE_KEY, role);
  };

  useEffect(() => {
    safeSetItem(STORAGE_CATALOG_KEY, JSON.stringify(productos));
  }, [productos]);

  useEffect(() => {
    safeSetItem(STORAGE_REQUESTS_KEY, JSON.stringify(solicitudes));
  }, [solicitudes]);

  useEffect(() => {
    safeSetItem(STORAGE_AUDIT_KEY, JSON.stringify(bitacora));
  }, [bitacora]);

  useEffect(() => {
    if (ultimoResumenImportacion) {
      safeSetItem(STORAGE_IMPORT_KEY, JSON.stringify(ultimoResumenImportacion));
    }
  }, [ultimoResumenImportacion]);

  // Importar catálogo preservando datos existentes e integrando estrictamente nuevos
  const importarProductos = (nuevos: ProductoCatalogo[], resumen: ResumenImportacionExcel) => {
    if (demoRole !== 'Administrador SIIL') {
      return {
        success: false,
        error: 'Acción no permitida: Solo los usuarios con rol Administrador SIIL tienen autorización para consolidar importaciones al Catálogo Maestro.',
      };
    }

    // Filtrar estrictamente solo registros no existentes para garantizar cero sobrescritura
    const existingIds = new Set(productos.map((p) => p.id.toUpperCase()));
    const existingCodes = new Set(productos.map((p) => p.codigoOriginal.toUpperCase()));
    const existingComposites = new Set(
      productos.map(
        (p) =>
          `${p.nombreEstandarizado.toLowerCase().trim()}|${p.marca.toLowerCase().trim()}|${p.modelo.toLowerCase().trim()}|${p.presentacion.toLowerCase().trim()}`
      )
    );

    const filtradosGenuinamenteNuevos = nuevos.filter((n) => {
      const idDuplicado = existingIds.has(n.id.toUpperCase());
      const codDuplicado = existingCodes.has(n.codigoOriginal.toUpperCase());
      const isNewVersion = /[-_]V\d+/i.test(n.codigoOriginal) || (n.modelo && /v(?:ersi[oó]n|\.?)\s*([2-9]|\d{2})/i.test(n.modelo));
      const compDuplicado = !isNewVersion && existingComposites.has(
        `${n.nombreEstandarizado.toLowerCase().trim()}|${n.marca.toLowerCase().trim()}|${n.modelo.toLowerCase().trim()}|${n.presentacion.toLowerCase().trim()}`
      );
      return !idDuplicado && !codDuplicado && !compDuplicado;
    });

    if (filtradosGenuinamenteNuevos.length > 0) {
      setProductos((prev) => [...filtradosGenuinamenteNuevos, ...prev]);
    }

    setUltimoResumenImportacion(resumen);

    // Registrar en bitácora oficial: cuántos se agregaron, cuántos se omitieron y cuántos rechazaron
    const folioOperacion = `IMP-${Date.now().toString().slice(-6)}`;
    const nuevoRegistro: RegistroBitacora = {
      id: `BIT-${Date.now()}`,
      folioOperacion,
      tipoMovimiento: 'Importación masiva',
      productoId: 'MÚLTIPLE',
      productoNombre: `Lote de importación desde ${resumen.nombreArchivo}`,
      usuario: `${SIIL_ADMIN_NAME} (Administrador SIIL)`,
      fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
      informacionNueva: {
        archivo: resumen.nombreArchivo,
        totalFilasAnalizadas: resumen.totalFilas,
        productosAgregados: filtradosGenuinamenteNuevos.length,
        duplicadosOmitidos: resumen.posiblesDuplicados,
        incompletosOmitidos: resumen.registrosIncompletos,
        rechazadosOmitidos: resumen.registrosRechazados || 0,
      },
      justificacion: `Consolidación oficial de archivo ${resumen.nombreArchivo}: Se incorporaron ${filtradosGenuinamenteNuevos.length} productos e insumos autorizados (con asignación correlativa SIIL-CVP y trazabilidad de versiones); se protegieron los registros preexistentes contra sobrescritura.`,
      estadoAutorizacion: 'Ejecutada',
      administrador: SIIL_ADMIN_NAME,
      resultadoEjecucion: 'Éxito',
      estadoNotificacion: 'Simulado',
    };

    setBitacora((prev) => [nuevoRegistro, ...prev]);

    // Despachar notificación formal al Administrador Institucional SIIL
    NotificationService.notificarAdministrador({
      tipo: 'Modificación de catálogo',
      titulo: 'Consolidación de Catálogo Maestro por Excel',
      mensaje: `Se consolidaron formalmente ${filtradosGenuinamenteNuevos.length} productos e insumos en el Catálogo Maestro desde "${resumen.nombreArchivo}". Se asignaron consecutivos institucionales SIIL-CVP y códigos de versión correspondientes.`,
      responsable: `${SIIL_ADMIN_NAME} (Administrador SIIL)`,
      folio: folioOperacion,
    });

    return { success: true };
  };

  // Coincidencias previas a solicitar alta
  const comprobarCoincidenciasAlta = (nombre: string, codigo?: string): ProductoCatalogo[] => {
    const qNombre = nombre.toLowerCase().trim();
    const qCod = (codigo || '').toLowerCase().trim();

    return productos.filter((p) => {
      const pNombre = p.nombreEstandarizado.toLowerCase();
      const pCod = p.codigoOriginal.toLowerCase();
      const pId = p.id.toLowerCase();
      const pMarca = p.marca.toLowerCase();

      if (qCod && (pCod === qCod || pId === qCod)) return true;
      if (qNombre.length >= 3 && (pNombre.includes(qNombre) || pMarca.includes(qNombre))) return true;
      return false;
    });
  };

  // Verificación de dependencias para baja lógica
  const comprobarDependenciasBaja = (productoId: string) => {
    const prod = productos.find((p) => p.id === productoId);
    if (!prod) {
      return {
        puedeDesactivar: false,
        totalStock: 0,
        tieneMovimientos: false,
        solicitudesPendientes: 0,
        detalles: ['Producto no encontrado en catálogo'],
      };
    }

    const totalStock = (prod.dependenciasInventario || []).reduce((acc, curr) => acc + curr.cantidad, 0);
    const tieneMovimientos = (prod.dependenciasInventario || []).some((d) => d.tieneMovimientos);
    const solicitudesPendientes = prod.dependenciasSolicitudes || 0;

    const detalles: string[] = [];
    if (totalStock > 0) {
      detalles.push(`Existen ${totalStock} piezas registradas en almacenes de inventario.`);
    }
    if (tieneMovimientos) {
      detalles.push('El producto cuenta con movimientos logísticos y de inventario activos.');
    }
    if (solicitudesPendientes > 0) {
      detalles.push(`Hay ${solicitudesPendientes} solicitudes de abasto pendientes asociadas a este bien.`);
    }

    const puedeDesactivar = totalStock === 0 && !tieneMovimientos && solicitudesPendientes === 0;

    return {
      puedeDesactivar,
      totalStock,
      tieneMovimientos,
      solicitudesPendientes,
      detalles,
    };
  };

  // Solicitar alta de producto (Siempre genera solicitud Pendiente)
  const solicitarAlta = (datos: Omit<SolicitudCatalogo, 'folio' | 'fecha' | 'estado' | 'notificacion'>) => {
    if (demoRole === 'Consulta') {
      return {
        success: false,
        error: 'Permisos insuficientes: El rol de Consulta tiene permisos únicamente de lectura. Cambia tu rol a Operativo o Administrador SIIL para solicitar altas.',
      };
    }

    if (!datos.justificacion || !datos.justificacion.trim()) {
      return { success: false, error: 'La justificación es un campo obligatorio para proponer un nuevo producto.' };
    }
    if (!datos.productoNombre || !datos.productoNombre.trim()) {
      return { success: false, error: 'El nombre estandarizado del producto es obligatorio.' };
    }

    // Validación rigurosa de duplicados
    const dupCheck = verificarDuplicadosCatalog(productos, {
      nombreEstandarizado: datos.productoNombre,
      codigoOriginal: datos.codigoOriginal,
      marca: datos.marca,
      modelo: datos.modelo,
      presentacion: datos.presentacion,
    });

    if (dupCheck.esDuplicadoExacto && (!datos.justificacionDiferenciacion || datos.justificacionDiferenciacion.trim().length < 15)) {
      return {
        success: false,
        error: `Conflicto de integridad: ${dupCheck.motivoExacto} Es indispensable ingresar una Justificación de Diferenciación Técnica y Operativa (mínimo 15 caracteres) para someter la solicitud a consideración del Administrador.`,
      };
    }

    // Validar que las variantes propuestas no tengan códigos o nombres duplicados entre sí
    if (datos.variantesPropuestas && datos.variantesPropuestas.length > 0) {
      const varKeys = new Set<string>();
      for (const v of datos.variantesPropuestas) {
        const key = `${v.nombreVariante.toLowerCase().trim()}|${v.presentacion.toLowerCase().trim()}`;
        if (varKeys.has(key)) {
          return {
            success: false,
            error: `Conflicto en variantes propuestas: Se detectó una variante duplicada con nombre '${v.nombreVariante}' y presentación '${v.presentacion}'. Cada variante debe ser única.`,
          };
        }
        varKeys.add(key);
      }
    }

    const nuevoFolio = `CAT-${String(solicitudes.length + 1).padStart(6, '0')}`;
    const fechaActual = new Date().toISOString().split('T')[0];

    const nuevaSolicitud: SolicitudCatalogo = {
      ...datos,
      folio: nuevoFolio,
      fecha: fechaActual,
      estado: 'Pendiente',
      notificacion: {
        estado: 'Simulado',
        destinatario: `${SIIL_ADMIN_NAME} (${SIIL_ADMIN_EMAIL}) [Pendiente de configuración en servidor]`,
        fechaEnvio: new Date().toISOString().replace('T', ' ').slice(0, 19),
        asunto: `[SIIL] Notificación Simulada: Nueva solicitud de alta - Folio ${nuevoFolio}`,
        cuerpo: `AVISO INTERNO:\nFolio: ${nuevoFolio}\nProducto Propuesto: ${datos.productoNombre}\nPrograma Solicitante: ${datos.programaArea || 'General'}\nSolicitante: ${datos.solicitante.nombre} (${datos.solicitante.rol})\nJustificación: ${datos.justificacion}\n${datos.justificacionDiferenciacion ? `Justificación de Diferenciación: ${datos.justificacionDiferenciacion}\n` : ''}Estado: Pendiente de autorización formal por ${SIIL_ADMIN_NAME}.`,
      },
    };

    setSolicitudes((prev) => [nuevaSolicitud, ...prev]);

    // Registrar en bitácora
    const registroBitacora: RegistroBitacora = {
      id: `BIT-${Date.now()}`,
      folioOperacion: nuevoFolio,
      tipoMovimiento: 'Alta de producto',
      productoId: 'PENDIENTE',
      productoNombre: datos.productoNombre,
      usuario: `${datos.solicitante.nombre} (${demoRole})`,
      fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
      informacionNueva: {
        nombre: datos.productoNombre,
        codigoPropuesto: datos.codigoOriginal || 'Por asignar',
        programa: datos.programaArea,
        totalVariantesPropuestas: datos.variantesPropuestas?.length || 0,
        esDuplicadoPotencial: dupCheck.esDuplicadoExacto,
      },
      justificacion: datos.justificacion,
      estadoAutorizacion: 'Pendiente',
      administrador: SIIL_ADMIN_NAME,
      resultadoEjecucion: 'Éxito',
      estadoNotificacion: 'Simulado',
    };

    setBitacora((prev) => [registroBitacora, ...prev]);

    return { success: true, folio: nuevoFolio };
  };

  // Solicitar baja de producto
  const solicitarBaja = (datos: {
    productoId: string;
    motivoBaja: string;
    justificacion: string;
    observaciones?: string;
  }) => {
    if (demoRole === 'Consulta') {
      return {
        success: false,
        error: 'Permisos insuficientes: El rol de Consulta tiene permisos únicamente de lectura.',
      };
    }

    if (!datos.justificacion || !datos.justificacion.trim()) {
      return { success: false, error: 'La justificación obligatoria es requerida para solicitar la baja del producto.' };
    }

    const producto = productos.find((p) => p.id === datos.productoId);
    if (!producto) {
      return { success: false, error: 'Producto no encontrado.' };
    }

    const nuevoFolio = `CAT-${String(solicitudes.length + 1).padStart(6, '0')}`;
    const fechaActual = new Date().toISOString().split('T')[0];

    const nuevaSolicitud: SolicitudCatalogo = {
      folio: nuevoFolio,
      tipoSolicitud: 'Baja de producto',
      productoId: producto.id,
      productoNombre: producto.nombreEstandarizado,
      categoria: producto.categoria,
      subcategoria: producto.subcategoria,
      familia: producto.familia,
      motivoBaja: datos.motivoBaja,
      justificacion: datos.justificacion,
      observaciones: datos.observaciones,
      solicitante: {
        nombre: 'Usuario Operativo',
        email: 'operaciones@fundacioncarlosslim.org',
        rol: 'Operador de Catálogo',
      },
      fecha: fechaActual,
      estado: 'Pendiente',
      notificacion: {
        estado: 'Simulado',
        destinatario: `${SIIL_ADMIN_NAME} (${SIIL_ADMIN_EMAIL}) [Pendiente de configuración en servidor]`,
        fechaEnvio: new Date().toISOString().replace('T', ' ').slice(0, 19),
        asunto: `[SIIL] Notificación Simulada: Nueva solicitud de baja - Folio ${nuevoFolio}`,
        cuerpo: `AVISO INTERNO:\nFolio: ${nuevoFolio}\nProducto: ${producto.nombreEstandarizado} (${producto.id})\nMotivo: ${datos.motivoBaja}\nJustificación: ${datos.justificacion}\nEstado: Pendiente de autorización formal.`,
      },
    };

    setSolicitudes((prev) => [nuevaSolicitud, ...prev]);

    // Registrar en bitácora
    const registroBitacora: RegistroBitacora = {
      id: `BIT-${Date.now()}`,
      folioOperacion: nuevoFolio,
      tipoMovimiento: 'Baja de producto',
      productoId: producto.id,
      productoNombre: producto.nombreEstandarizado,
      usuario: `Usuario Operativo (${demoRole})`,
      fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
      informacionAnterior: { estado: producto.estado },
      informacionNueva: { estadoSolicitado: 'Inactivo', motivo: datos.motivoBaja },
      justificacion: datos.justificacion,
      estadoAutorizacion: 'Pendiente',
      administrador: SIIL_ADMIN_NAME,
      resultadoEjecucion: 'Éxito',
      estadoNotificacion: 'Simulado',
    };

    setBitacora((prev) => [registroBitacora, ...prev]);

    return { success: true, folio: nuevoFolio };
  };

  // Autorizar solicitud (Exclusivo Administrador SIIL)
  const autorizarSolicitud = (folio: string, observaciones?: string) => {
    if (demoRole !== 'Administrador SIIL') {
      return {
        success: false,
        error: 'Acción no permitida: Solo los usuarios con rol "Administrador SIIL" pueden autorizar solicitudes del Catálogo Maestro.',
      };
    }

    const solicitud = solicitudes.find((s) => s.folio === folio);
    if (!solicitud) {
      return { success: false, error: 'Solicitud no encontrada.' };
    }

    if (solicitud.estado === 'Autorizada' || solicitud.estado === 'Ejecutada') {
      return { success: false, error: 'La solicitud ya ha sido autorizada previamente.' };
    }

    const fechaResolucion = new Date().toISOString().split('T')[0];
    const adminResponsable = SIIL_ADMIN_NAME;

    // Manejo de ALTA
    if (solicitud.tipoSolicitud === 'Alta de producto') {
      const numVariantes = (solicitud.variantesPropuestas || []).length;

      // Generación estricta y sin colisiones de identificadores únicos
      const { idProducto, idCvpMaestro, idsVariantes } = generarIdentificadoresUnicos(
        productos,
        solicitudes,
        solicitud.codigoOriginal,
        numVariantes
      );

      // Determinar clasificaciones
      const catFinal =
        solicitud.propuestaNuevaClasificacion?.esNuevaCategoria &&
        solicitud.propuestaNuevaClasificacion?.nuevaCategoria?.trim()
          ? solicitud.propuestaNuevaClasificacion.nuevaCategoria.trim()
          : solicitud.categoria?.trim() || 'Equipamiento e Insumos Médicos';

      const subcatFinal =
        solicitud.propuestaNuevaClasificacion?.esNuevaSubcategoria &&
        solicitud.propuestaNuevaClasificacion?.nuevaSubcategoria?.trim()
          ? solicitud.propuestaNuevaClasificacion.nuevaSubcategoria.trim()
          : solicitud.subcategoria?.trim() || 'General';

      const famFinal =
        solicitud.propuestaNuevaClasificacion?.esNuevaFamilia &&
        solicitud.propuestaNuevaClasificacion?.nuevaFamilia?.trim()
          ? solicitud.propuestaNuevaClasificacion.nuevaFamilia.trim()
          : solicitud.familia?.trim() || 'Operación FCS';

      // Variantes finales con IDs CVP únicos y distintos al producto maestro
      const variantesFinales: VarianteProducto[] = (solicitud.variantesPropuestas || []).map((v, idx) => {
        const varCvp = idsVariantes[idx];
        return {
          ...v,
          id: varCvp,
          codigoVariante: varCvp,
          unidad: v.unidad || solicitud.unidadMedida || 'Pieza',
          presentacion: v.presentacion || solicitud.presentacion || 'Individual',
          estado: v.estado || 'Activa',
        };
      });

      const nuevoProducto: ProductoCatalogo = {
        id: idCvpMaestro,
        idCvp: idCvpMaestro,
        idProducto: idProducto,
        codigoOriginal: idProducto,
        idCvpPrincipal: idCvpMaestro,
        nombreEstandarizado: solicitud.productoNombre,
        categoria: catFinal,
        subcategoria: subcatFinal,
        familia: famFinal,
        tipoProducto: solicitud.tipoProducto || 'Insumo Operativo',
        tipoControl: solicitud.tipoControl || 'Cantidad',
        marca: solicitud.marca || 'N/A',
        modelo: solicitud.modelo || 'N/A',
        unidadMedida: solicitud.unidadMedida || 'Pieza',
        presentacion: solicitud.presentacion || 'Individual',
        registroSanitario: solicitud.registroSanitario || 'N/A',
        evidenciaImagen: solicitud.evidenciaImagen,
        estado: 'Activo',
        descripcion: solicitud.descripcion || solicitud.productoNombre,
        observaciones:
          solicitud.observaciones ||
          `Alta autorizada mediante folio ${solicitud.folio} por ${adminResponsable}. Justificación: ${solicitud.justificacion}`,
        fechaCreacion: fechaResolucion,
        fechaActualizacion: fechaResolucion,
        variantes: variantesFinales,
        dependenciasInventario: [],
        dependenciasSolicitudes: 0,
        origenArchivo: `Alta autorizada (${solicitud.folio})`,
      };

      setProductos((prev) => [nuevoProducto, ...prev]);

      // Actualizar solicitud
      setSolicitudes((prev) =>
        prev.map((s) =>
          s.folio === folio
            ? {
                ...s,
                productoId: idCvpMaestro,
                estado: 'Autorizada',
                administradorResponsable: adminResponsable,
                fechaResolucion,
                observacionesResolucion:
                  observaciones || 'Alta aprobada conforme a justificación y requisitos del Catálogo Maestro.',
                notificacion: {
                  ...s.notificacion,
                  estado: 'Simulado',
                  asunto: `[SIIL] Notificación Simulada: Solicitud de alta autorizada - Folio ${folio}`,
                  cuerpo: `AVISO INTERNO:\nLa solicitud ${folio} para el producto "${solicitud.productoNombre}" ha sido autorizada formalmente por ${adminResponsable}.\nIdentificador de Producto Maestro: ${idProducto}\nClave CVP Maestro: ${idCvpMaestro}\nVariantes comerciales incorporadas: ${variantesFinales.length}\nEstado en Catálogo: Activo.`,
                },
              }
            : s
        )
      );

      // Bitácora
      setBitacora((prev) => [
        {
          id: `BIT-${Date.now()}`,
          folioOperacion: folio,
          tipoMovimiento: 'Alta de producto',
          productoId: idCvpMaestro,
          productoNombre: solicitud.productoNombre,
          usuario: solicitud.solicitante.nombre,
          fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
          informacionNueva: {
            idCvpMaestro,
            idProducto,
            categoria: catFinal,
            subcategoria: subcatFinal,
            familia: famFinal,
            estado: 'Activo',
            totalVariantes: variantesFinales.length,
          },
          justificacion: solicitud.justificacion,
          estadoAutorizacion: 'Autorizada',
          administrador: adminResponsable,
          resultadoEjecucion: 'Éxito',
          estadoNotificacion: 'Simulado',
        },
        ...prev,
      ]);

      return { success: true };
    }

    // Manejo de BAJA
    if (solicitud.tipoSolicitud === 'Baja de producto' && solicitud.productoId) {
      const dep = comprobarDependenciasBaja(solicitud.productoId);

      if (!dep.puedeDesactivar) {
        setBitacora((prev) => [
          {
            id: `BIT-${Date.now()}`,
            folioOperacion: folio,
            tipoMovimiento: 'Baja de producto',
            productoId: solicitud.productoId!,
            productoNombre: solicitud.productoNombre,
            usuario: solicitud.solicitante.nombre,
            fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
            informacionAnterior: { dependencias: dep.detalles },
            informacionNueva: { intentoBaja: 'Bloqueado por dependencias operativas' },
            justificacion: solicitud.justificacion,
            estadoAutorizacion: 'Bloqueada',
            administrador: adminResponsable,
            resultadoEjecucion: 'Bloqueado por dependencias',
            estadoNotificacion: 'Simulado',
          },
          ...prev,
        ]);

        return {
          success: false,
          bloqueadoPorDependencias: true,
          error: `No es posible ejecutar la baja lógica del producto debido a dependencias activas: ${dep.detalles.join(' ')}`,
        };
      }

      // Desactivación lógica (el producto permanece en catálogo como Inactivo para auditoría)
      setProductos((prev) =>
        prev.map((p) =>
          p.id === solicitud.productoId
            ? { ...p, estado: 'Inactivo', fechaActualizacion: fechaResolucion }
            : p
        )
      );

      // Actualizar solicitud
      setSolicitudes((prev) =>
        prev.map((s) =>
          s.folio === folio
            ? {
                ...s,
                estado: 'Autorizada',
                administradorResponsable: adminResponsable,
                fechaResolucion,
                observacionesResolucion: observaciones || 'Baja lógica aprobada y ejecutada en el catálogo.',
                notificacion: {
                  ...s.notificacion,
                  estado: 'Simulado',
                  asunto: `[SIIL] Notificación Simulada: Baja lógica autorizada - Folio ${folio}`,
                  cuerpo: `AVISO INTERNO:\nLa baja del producto "${solicitud.productoNombre}" (${solicitud.productoId}) ha sido autorizada. El registro pasa a estado Inactivo para auditoría.`,
                },
              }
            : s
        )
      );

      // Bitácora
      setBitacora((prev) => [
        {
          id: `BIT-${Date.now()}`,
          folioOperacion: folio,
          tipoMovimiento: 'Baja de producto',
          productoId: solicitud.productoId!,
          productoNombre: solicitud.productoNombre,
          usuario: solicitud.solicitante.nombre,
          fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
          informacionAnterior: { estado: 'Activo' },
          informacionNueva: { estado: 'Inactivo', tipoDesactivacion: 'Lógica Controlada' },
          justificacion: solicitud.justificacion,
          estadoAutorizacion: 'Autorizada',
          administrador: adminResponsable,
          resultadoEjecucion: 'Éxito',
          estadoNotificacion: 'Simulado',
        },
        ...prev,
      ]);

      return { success: true };
    }

    return { success: false, error: 'Tipo de solicitud desconocido.' };
  };

  // Rechazar solicitud (Exclusivo Administrador SIIL)
  const rechazarSolicitud = (folio: string, motivoRechazo: string) => {
    if (demoRole !== 'Administrador SIIL') {
      return {
        success: false,
        error: 'Acción no permitida: Solo los usuarios con rol "Administrador SIIL" pueden rechazar solicitudes.',
      };
    }

    if (!motivoRechazo || !motivoRechazo.trim()) {
      return { success: false, error: 'Es necesario indicar el motivo del rechazo.' };
    }

    const solicitud = solicitudes.find((s) => s.folio === folio);
    if (!solicitud) {
      return { success: false, error: 'Solicitud no encontrada.' };
    }

    const fechaResolucion = new Date().toISOString().split('T')[0];
    const adminResponsable = SIIL_ADMIN_NAME;

    setSolicitudes((prev) =>
      prev.map((s) =>
        s.folio === folio
          ? {
              ...s,
              estado: 'Rechazada',
              administradorResponsable: adminResponsable,
              fechaResolucion,
              observacionesResolucion: motivoRechazo,
              notificacion: {
                ...s.notificacion,
                estado: 'Simulado',
                asunto: `[SIIL] Notificación Simulada: Solicitud rechazada - Folio ${folio}`,
                cuerpo: `AVISO INTERNO:\nLa solicitud ${folio} ha sido rechazada por el administrador ${adminResponsable}.\nMotivo: ${motivoRechazo}`,
              },
            }
          : s
      )
    );

    setBitacora((prev) => [
      {
        id: `BIT-${Date.now()}`,
        folioOperacion: folio,
        tipoMovimiento: 'Rechazo de solicitud',
        productoId: solicitud.productoId || 'N/A',
        productoNombre: solicitud.productoNombre,
        usuario: solicitud.solicitante.nombre,
        fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
        informacionNueva: { motivoRechazo },
        justificacion: solicitud.justificacion,
        estadoAutorizacion: 'Rechazada',
        administrador: adminResponsable,
        resultadoEjecucion: 'Rechazado',
        estadoNotificacion: 'Simulado',
      },
      ...prev,
    ]);

    return { success: true };
  };

  // Modificar producto directamente (Exclusivo Administrador SIIL)
  const modificarProducto = (id: string, cambios: Partial<ProductoCatalogo>) => {
    if (demoRole !== 'Administrador SIIL') {
      return {
        success: false,
        error: 'Acción no permitida: Solo los usuarios con rol "Administrador SIIL" pueden editar especificaciones del catálogo.',
      };
    }

    const prodIndex = productos.findIndex((p) => p.id === id);
    if (prodIndex === -1) {
      return { success: false, error: 'Producto no encontrado en el catálogo.' };
    }

    const prodAnterior = productos[prodIndex];
    const fechaActual = new Date().toISOString().split('T')[0];

    const prodActualizado: ProductoCatalogo = {
      ...prodAnterior,
      ...cambios,
      id: prodAnterior.id, // Preservar identificador principal
      fechaActualizacion: fechaActual,
    };

    setProductos((prev) => {
      const copy = [...prev];
      copy[prodIndex] = prodActualizado;
      return copy;
    });

    // Registrar en bitácora oficial
    const registroBitacora: RegistroBitacora = {
      id: `BIT-${Date.now()}`,
      folioOperacion: `MOD-${Date.now().toString().slice(-6)}`,
      tipoMovimiento: 'Modificación de producto',
      productoId: prodAnterior.id,
      productoNombre: prodActualizado.nombreEstandarizado,
      usuario: `${SIIL_ADMIN_NAME} (Administrador SIIL)`,
      fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
      informacionAnterior: {
        nombre: prodAnterior.nombreEstandarizado,
        marca: prodAnterior.marca,
        modelo: prodAnterior.modelo,
        categoria: prodAnterior.categoria,
        unidadMedida: prodAnterior.unidadMedida,
        presentacion: prodAnterior.presentacion,
        registroSanitario: prodAnterior.registroSanitario,
        estado: prodAnterior.estado,
      },
      informacionNueva: { ...cambios },
      justificacion: 'Actualización y edición directa de especificaciones por Administrador SIIL.',
      estadoAutorizacion: 'Ejecutada',
      administrador: SIIL_ADMIN_NAME,
      resultadoEjecucion: 'Éxito',
      estadoNotificacion: 'Simulado',
    };
    setBitacora((prev) => [registroBitacora, ...prev]);

    // Notificación oficial automática al Administrador del SIIL
    NotificationService.notificarAdministrador({
      tipo: 'Modificación de catálogo',
      titulo: `Actualización de producto: ${prodActualizado.nombreEstandarizado}`,
      mensaje: `El producto ${prodAnterior.id} (${prodActualizado.nombreEstandarizado}) fue modificado. Los cambios se sincronizan automáticamente con las existencias activas en el módulo Inventario.`,
      productoNombre: prodActualizado.nombreEstandarizado,
      productoCodigo: prodAnterior.id,
      responsable: `${SIIL_ADMIN_NAME} (Administrador SIIL)`,
      folio: registroBitacora.folioOperacion,
      detallesCambio: Object.entries(cambios).map(([campo, valor]) => ({
        campo,
        anterior: (prodAnterior as any)[campo],
        nuevo: valor,
      })),
    });

    return { success: true };
  };

  // Inactivación lógica controlada (REGLA INSTITUCIONAL: Eliminación física estrictamente prohibida)
  const inactivarProductoLogico = (id: string, motivo: string) => {
    if (demoRole !== 'Administrador SIIL') {
      return {
        success: false,
        error: 'Acción restringida: Solo el usuario con rol Administrador SIIL puede realizar la inactivación lógica directa.',
      };
    }

    const prod = productos.find((p) => p.id === id);
    if (!prod) {
      return { success: false, error: 'Producto no encontrado en el catálogo.' };
    }

    const dep = comprobarDependenciasBaja(id);
    if (!dep.puedeDesactivar) {
      return {
        success: false,
        error: `No es posible inactivar el producto debido a dependencias activas: ${dep.detalles.join(' ')}`,
      };
    }

    const fechaResolucion = new Date().toISOString().split('T')[0];

    // Desactivación lógica únicamente (estado Inactivo)
    setProductos((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, estado: 'Inactivo', fechaActualizacion: fechaResolucion } : p
      )
    );

    // Registrar en bitácora oficial
    const registroBitacora: RegistroBitacora = {
      id: `BIT-${Date.now()}`,
      folioOperacion: `INA-${Date.now().toString().slice(-6)}`,
      tipoMovimiento: 'Inactivación lógica',
      productoId: prod.id,
      productoNombre: prod.nombreEstandarizado,
      usuario: `${SIIL_ADMIN_NAME} (Administrador SIIL)`,
      fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 19),
      informacionAnterior: { estado: prod.estado },
      informacionNueva: {
        accion: 'Inactivación lógica ejecutada',
        estado: 'Inactivo',
        motivo,
      },
      justificacion: motivo || 'Inactivación administrativa autorizada por Administrador SIIL.',
      estadoAutorizacion: 'Ejecutada',
      administrador: SIIL_ADMIN_NAME,
      resultadoEjecucion: 'Éxito',
      estadoNotificacion: 'Simulado',
    };

    setBitacora((prev) => [registroBitacora, ...prev]);

    return { success: true };
  };

  return (
    <CatalogoContext.Provider
      value={{
        productos,
        solicitudes,
        bitacora,
        ultimoResumenImportacion,
        demoRole,
        setDemoRole,
        importarProductos,
        solicitarAlta,
        solicitarBaja,
        autorizarSolicitud,
        rechazarSolicitud,
        comprobarCoincidenciasAlta,
        comprobarDependenciasBaja,
        modificarProducto,
        inactivarProductoLogico,
      }}
    >
      {children}
    </CatalogoContext.Provider>
  );
};

export const useCatalogo = () => {
  const context = useContext(CatalogoContext);
  if (!context) {
    throw new Error('useCatalogo debe ser utilizado dentro de un CatalogoProvider');
  }
  return context;
};
