/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProductoCatalogo, SolicitudCatalogo } from '../types/catalogo';

export interface GeneratedCatalogIds {
  idProducto: string; // Identificador del producto maestro (ej. SIIL-P0028)
  idCvpMaestro: string; // Identificador CVP del registro maestro (ej. SIIL-CVP-0031)
  idsVariantes: string[]; // Identificadores CVP únicos para cada variante comercial (ej. SIIL-CVP-0032, SIIL-CVP-0033)
}

/**
 * Normaliza cadenas de texto para comparaciones seguras
 */
export function normalizarTexto(txt?: string | null): string {
  if (!txt) return '';
  return txt
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Función oficial de generación y validación de identificadores únicos
 * Cumple estrictamente:
 * - ID_Producto: identificador del producto maestro.
 * - ID_CVP / codigoVariante: identificador único de cada variante comercial.
 * - Una variante NUNCA reutiliza el ID del producto maestro ni de su CVP maestro.
 * - Valida unicidad total contra registros históricos persistidos.
 */
export function generarIdentificadoresUnicos(
  productosExistentes: ProductoCatalogo[],
  solicitudesExistentes: SolicitudCatalogo[] = [],
  codigoOriginalPropuesto?: string,
  totalVariantes = 0
): GeneratedCatalogIds {
  const existingProductIds = new Set<string>();
  const existingCvpIds = new Set<string>();

  let maxPNum = 27; // Baseline histórico oficial
  let maxCvpNum = 30; // Baseline histórico oficial (30 productos iniciales)

  // 1. Escanear todos los productos existentes y sus variantes
  productosExistentes.forEach((prod) => {
    if (prod.id) {
      existingCvpIds.add(prod.id.toUpperCase());
      const cvpMatch = prod.id.match(/SIIL-CVP-(\d+)/i) || prod.id.match(/CVP-(\d+)/i);
      if (cvpMatch) {
        const n = parseInt(cvpMatch[1], 10);
        if (n > maxCvpNum) maxCvpNum = n;
      }
    }

    if (prod.codigoOriginal) {
      existingProductIds.add(prod.codigoOriginal.toUpperCase());
      const pMatch = prod.codigoOriginal.match(/SIIL-P(\d+)/i) || prod.codigoOriginal.match(/P(\d+)/i);
      if (pMatch) {
        const n = parseInt(pMatch[1], 10);
        if (n > maxPNum) maxPNum = n;
      }
    }

    if (prod.idCvpPrincipal) {
      existingCvpIds.add(prod.idCvpPrincipal.toUpperCase());
      const cvpPrincipalMatch = prod.idCvpPrincipal.match(/SIIL-CVP-(\d+)/i);
      if (cvpPrincipalMatch) {
        const n = parseInt(cvpPrincipalMatch[1], 10);
        if (n > maxCvpNum) maxCvpNum = n;
      }
    }

    (prod.variantes || []).forEach((v) => {
      if (v.id) {
        existingCvpIds.add(v.id.toUpperCase());
        const vMatch = v.id.match(/SIIL-CVP-(\d+)/i);
        if (vMatch) {
          const n = parseInt(vMatch[1], 10);
          if (n > maxCvpNum) maxCvpNum = n;
        }
      }
      if (v.codigoVariante) {
        existingCvpIds.add(v.codigoVariante.toUpperCase());
        const vCodMatch = v.codigoVariante.match(/SIIL-CVP-(\d+)/i);
        if (vCodMatch) {
          const n = parseInt(vCodMatch[1], 10);
          if (n > maxCvpNum) maxCvpNum = n;
        }
      }
    });
  });

  // 2. Escanear solicitudes aprobadas o en curso para evitar colisiones
  solicitudesExistentes.forEach((sol) => {
    if (sol.productoId) {
      existingCvpIds.add(sol.productoId.toUpperCase());
      const cvpMatch = sol.productoId.match(/SIIL-CVP-(\d+)/i);
      if (cvpMatch) {
        const n = parseInt(cvpMatch[1], 10);
        if (n > maxCvpNum) maxCvpNum = n;
      }
    }
  });

  // 3. Determinar ID_Producto maestro
  let idProducto = '';
  const propuestoUpper = (codigoOriginalPropuesto || '').trim().toUpperCase();

  if (propuestoUpper && !existingProductIds.has(propuestoUpper) && !existingCvpIds.has(propuestoUpper)) {
    idProducto = codigoOriginalPropuesto!.trim();
  } else {
    // Generar correlativo siguiente SIIL-Pxxxx
    let candidateP = maxPNum + 1;
    let candidatePId = `SIIL-P${String(candidateP).padStart(4, '0')}`;
    while (existingProductIds.has(candidatePId.toUpperCase()) || existingCvpIds.has(candidatePId.toUpperCase())) {
      candidateP++;
      candidatePId = `SIIL-P${String(candidateP).padStart(4, '0')}`;
    }
    idProducto = candidatePId;
  }

  // 4. Determinar ID_CVP maestro (Registro principal)
  let candidateCvp = maxCvpNum + 1;
  let candidateCvpId = `SIIL-CVP-${String(candidateCvp).padStart(4, '0')}`;
  while (existingCvpIds.has(candidateCvpId.toUpperCase()) || candidateCvpId.toUpperCase() === idProducto.toUpperCase()) {
    candidateCvp++;
    candidateCvpId = `SIIL-CVP-${String(candidateCvp).padStart(4, '0')}`;
  }
  const idCvpMaestro = candidateCvpId;

  // Registrar IDs recién reservados para garantizar que las variantes no colisionen
  const reservedSet = new Set<string>([
    idProducto.toUpperCase(),
    idCvpMaestro.toUpperCase(),
  ]);

  // 5. Generar IDs distintos para cada variante comercial
  const idsVariantes: string[] = [];
  let currentVarCvpNum = candidateCvp;

  for (let i = 0; i < totalVariantes; i++) {
    currentVarCvpNum++;
    let varCandidate = `SIIL-CVP-${String(currentVarCvpNum).padStart(4, '0')}`;

    while (
      existingCvpIds.has(varCandidate.toUpperCase()) ||
      existingProductIds.has(varCandidate.toUpperCase()) ||
      reservedSet.has(varCandidate.toUpperCase())
    ) {
      currentVarCvpNum++;
      varCandidate = `SIIL-CVP-${String(currentVarCvpNum).padStart(4, '0')}`;
    }

    reservedSet.add(varCandidate.toUpperCase());
    idsVariantes.push(varCandidate);
  }

  // 6. Validación final de unicidad estricta
  const allGenerated = [idProducto, idCvpMaestro, ...idsVariantes];
  const uniqueCheck = new Set(allGenerated.map((x) => x.toUpperCase()));
  if (uniqueCheck.size !== allGenerated.length) {
    throw new Error('Colisión de identificadores detectada durante la generación automática.');
  }

  return {
    idProducto,
    idCvpMaestro,
    idsVariantes,
  };
}

/**
 * Detección integral de duplicados y conflictos
 */
export interface DuplicadoCheckResult {
  esDuplicadoExacto: boolean;
  motivoExacto?: string;
  coincidencias: {
    producto: ProductoCatalogo;
    tipoCoincidencia: 'ID_IDENTICO' | 'CODIGO_ORIGINAL' | 'NOMBRE_MARCA_MODELO_PRESENTACION' | 'NOMBRE_SIMILAR';
    detalle: string;
  }[];
}

export function verificarDuplicadosCatalog(
  productos: ProductoCatalogo[],
  datos: {
    nombreEstandarizado: string;
    codigoOriginal?: string;
    marca?: string;
    modelo?: string;
    presentacion?: string;
  }
): DuplicadoCheckResult {
  const normNombre = normalizarTexto(datos.nombreEstandarizado);
  const normMarca = normalizarTexto(datos.marca);
  const normModelo = normalizarTexto(datos.modelo);
  const normPres = normalizarTexto(datos.presentacion);
  const codUpper = (datos.codigoOriginal || '').trim().toUpperCase();

  const coincidencias: DuplicadoCheckResult['coincidencias'] = [];
  let esDuplicadoExacto = false;
  let motivoExacto: string | undefined;

  productos.forEach((p) => {
    const pNombre = normalizarTexto(p.nombreEstandarizado);
    const pMarca = normalizarTexto(p.marca);
    const pModelo = normalizarTexto(p.modelo);
    const pPres = normalizarTexto(p.presentacion);
    const pCodigo = p.codigoOriginal.toUpperCase();
    const pId = p.id.toUpperCase();

    // 1. Conflicto por código original exacto
    if (codUpper && (codUpper === pCodigo || codUpper === pId)) {
      esDuplicadoExacto = true;
      motivoExacto = `El código o referencia '${datos.codigoOriginal}' ya pertenece al producto '${p.nombreEstandarizado}' (${p.id}).`;
      coincidencias.push({
        producto: p,
        tipoCoincidencia: 'CODIGO_ORIGINAL',
        detalle: `Código de origen idéntico: ${p.codigoOriginal}`,
      });
      return;
    }

    // 2. Conflicto por combinación exacta nombre + marca + modelo + presentación
    if (
      normNombre &&
      normNombre === pNombre &&
      normMarca === pMarca &&
      normModelo === pModelo &&
      normPres === pPres
    ) {
      esDuplicadoExacto = true;
      motivoExacto = `Ya existe un producto idéntico registrado con el mismo nombre, marca (${p.marca}), modelo (${p.modelo}) y presentación (${p.presentacion}).`;
      coincidencias.push({
        producto: p,
        tipoCoincidencia: 'NOMBRE_MARCA_MODELO_PRESENTACION',
        detalle: 'Combinación idéntica de nombre, marca, modelo y presentación.',
      });
      return;
    }

    // 3. Coincidencia parcial o similar
    if (normNombre && (normNombre === pNombre || (pNombre.includes(normNombre) && normNombre.length > 5))) {
      coincidencias.push({
        producto: p,
        tipoCoincidencia: 'NOMBRE_SIMILAR',
        detalle: `Nombre coincidente o similar: "${p.nombreEstandarizado}" (${p.id})`,
      });
    }
  });

  return {
    esDuplicadoExacto,
    motivoExacto,
    coincidencias,
  };
}
