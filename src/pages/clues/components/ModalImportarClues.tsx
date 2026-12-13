/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet, Download, Upload, FileText, AlertTriangle, AlertCircle,
  CheckCircle2, ShieldCheck, Edit2, X, Check, Search, SlidersHorizontal,
  Sparkles, Info, MapPin,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { CluesRecord } from '../../../types/clues';
import { ModalShell, BTN, TONO, TARJETA } from '../../../components/siil/ui';

/* ── Tipos internos ── */

interface ItemCorroboracion {
  indice: number;
  clues: string;
  nombreUnidad: string;
  nombreInstitucion: string;
  entidad: string;
  municipio: string;
  localidad: string;
  jurisdiccion: string;
  nombreTipoEstablecimiento: string;
  nombreTipologia: string;
  estatusOperacion: string;
  nivelAtencion: string;
  estratoUnidad: string;
  vialidad: string;
  codigoPostal: string;
  asentamiento: string;
  latitud: number;
  longitud: number;
  nombreComercial: string;
  nombreSubtipologia: string;
  referenciasDomicilio: string;
  numeroExterior: string;
  numeroInterior: string;
  tipoVialidad: string;
  tipoAsentamiento: string;
  claveInstitucion: string;
  claveEntidad: string;
  claveMunicipio: string;
  claveLocalidad: string;
  claveJurisdiccion: string;
  claveTipoEstablecimiento: string;
  claveTipologia: string;
  claveSubtipologia: string;
  claveEstatusOperacion: string;
  claveNivelAtencion: string;
  claveEstratoUnidad: string;
  claveTipoVialidad: string;
  claveTipoAsentamiento: string;
  tipoRegistro: 'nuevo' | 'duplicado' | 'incompleto';
  motivoRegistro: string;
  esValido: boolean;
  seleccionado: boolean;
  camposFaltantes: string[];
  record: Partial<CluesRecord>;
}

interface Incompleto {
  fila: number;
  campos: string;
  mensaje: string;
}

interface ResumenImportacion {
  totalFilas: number;
  registrosValidos: number;
  posiblesDuplicados: number;
  registrosIncompletos: number;
  listaIncompletos: Incompleto[];
}

interface ModalImportarCluesProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmarImportacion: (records: Partial<CluesRecord>[]) => { creados: number; actualizados: number; ignorados: number; errores: string[] };
  cluesExistentes?: CluesRecord[];
}

/* ── Campos obligatorios ── */
const CAMPOS_OBLIGATORIOS: { campo: string; key: keyof CluesRecord }[] = [
  { campo: 'CLUES', key: 'clues' },
  { campo: 'Nombre de la Unidad', key: 'nombreUnidad' },
  { campo: 'Institución', key: 'nombreInstitucion' },
  { campo: 'Entidad', key: 'entidad' },
  { campo: 'Municipio', key: 'municipio' },
  { campo: 'Tipo Establecimiento', key: 'nombreTipoEstablecimiento' },
  { campo: 'Tipología', key: 'nombreTipologia' },
  { campo: 'Estatus Operación', key: 'estatusOperacion' },
  { campo: 'Nivel Atención', key: 'nivelAtencion' },
];

const HOJA_DATOS = 'Catálogo CLUES';

export const ModalImportarClues: React.FC<ModalImportarCluesProps> = ({
  isOpen,
  onClose,
  onConfirmarImportacion,
  cluesExistentes = [],
}) => {
  const [cargando, setCargando] = useState(false);
  const [errorProceso, setErrorProceso] = useState('');
  const [itemsCorroboracion, setItemsCorroboracion] = useState<ItemCorroboracion[]>([]);
  const [resumen, setResumen] = useState<ResumenImportacion | null>(null);
  const [importacionFinalizada, setImportacionFinalizada] = useState(false);
  const [tabResumen, setTabResumen] = useState<'corroboracion' | 'kpis' | 'duplicados' | 'incompletos'>('corroboracion');
  const [filtroTipo, setFiltroTipo] = useState<'todos' | 'nuevo' | 'duplicado' | 'incompleto'>('todos');
  const [busqueda, setBusqueda] = useState('');
  const [itemEnEdicion, setItemEnEdicion] = useState<ItemCorroboracion | null>(null);

  const demoRole = (() => {
    try {
      const saved = localStorage.getItem('siil_catalogo_demo_role_v047_idcvp_idprod');
      if (saved === 'Consulta' || saved === 'Operativo' || saved === 'Administrador SIIL') return saved;
    } catch { /* fallback */ }
    return 'Administrador SIIL';
  })();
  const esAdmin = demoRole === 'Administrador SIIL';

  /* ── Filtros y contadores (antes del guard para respetar Rules of Hooks) ── */
  const countNuevos = itemsCorroboracion.filter((i) => i.tipoRegistro === 'nuevo').length;
  const countDuplicados = itemsCorroboracion.filter((i) => i.tipoRegistro === 'duplicado').length;
  const countIncompletos = itemsCorroboracion.filter((i) => i.tipoRegistro === 'incompleto').length;
  const totalSeleccionados = itemsCorroboracion.filter((i) => i.seleccionado).length;
  const totalValidos = itemsCorroboracion.filter((i) => i.esValido).length;

  const itemsFiltrados = useMemo(() => {
    let lista = itemsCorroboracion;
    if (filtroTipo !== 'todos') lista = lista.filter((i) => i.tipoRegistro === filtroTipo);
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      lista = lista.filter((i) =>
        i.clues.toLowerCase().includes(q) ||
        i.nombreUnidad.toLowerCase().includes(q) ||
        i.entidad.toLowerCase().includes(q) ||
        i.municipio.toLowerCase().includes(q)
      );
    }
    return lista;
  }, [itemsCorroboracion, filtroTipo, busqueda]);

  const navItems = resumen && !cargando
    ? [
        { id: 'corroboracion', label: `Corroboración (${itemsCorroboracion.length})` },
        { id: 'kpis', label: `Resumen (${resumen.totalFilas})` },
        { id: 'duplicados', label: `Duplicados (${resumen.posiblesDuplicados})` },
        { id: 'incompletos', label: `Incompletos (${resumen.registrosIncompletos})` },
      ]
    : undefined;

  if (!isOpen) return null;

  /* ── Descarga de plantilla ── */
  const handleDescargarPlantilla = () => {
    const wb = XLSX.utils.book_new();

    const filasEjemplo = [
      {
        'CLUES': 'TABSSA000123',
        'CLAVE_INSTITUCION': 'SSA',
        'NOMBRE_INSTITUCION': 'IMSS BIENESTAR',
        'CLAVE_ENTIDAD': '27',
        'ENTIDAD': 'Tabasco',
        'CLAVE_MUNICIPIO': '004',
        'MUNICIPIO': 'Centro',
        'CLAVE_LOCALIDAD': '0001',
        'LOCALIDAD': 'Villahermosa',
        'CLAVE_JURISDICCION': '01',
        'JURISDICCION': 'Centro',
        'CLAVE_TIPO_ESTABLECIMIENTO': '01',
        'TIPO_ESTABLECIMIENTO': 'HOSPITALIZACIÓN',
        'CLAVE_TIPOLOGIA': '0101',
        'TIPOLOGIA': 'HOSPITAL GENERAL',
        'CLAVE_SUBTIPOLOGIA': '010101',
        'SUBTIPOLOGIA': 'HOSPITAL GENERAL',
        'NOMBRE_UNIDAD': 'Hospital Regional Dr. Gustavo A. Rovirosa',
        'NOMBRE_COMERCIAL': 'Hospital Rovirosa',
        'TIPO_VIALIDAD': 'AVENIDA',
        'VIALIDAD': 'Universidad',
        'NUMERO_EXTERIOR': 'S/N',
        'NUMERO_INTERIOR': '',
        'TIPO_ASENTAMIENTO': 'COLONIA',
        'ASENTAMIENTO': 'Magisterial',
        'CODIGO_POSTAL': '86040',
        'REFERENCIAS_DOMICILIO': 'Frente a la Zona de Hospitales',
        'ESTATUS_OPERACION': 'EN OPERACIÓN',
        'NIVEL_ATENCION': 'SEGUNDO NIVEL',
        'ESTRATO_UNIDAD': 'URBANO',
        'LATITUD': 17.9892,
        'LONGITUD': -92.9472,
      },
    ];

    const ws = XLSX.utils.json_to_sheet(filasEjemplo);
    ws['!cols'] = [
      { wch: 16 }, { wch: 14 }, { wch: 20 }, { wch: 10 }, { wch: 18 },
      { wch: 12 }, { wch: 18 }, { wch: 12 }, { wch: 18 }, { wch: 12 },
      { wch: 18 }, { wch: 16 }, { wch: 22 }, { wch: 12 }, { wch: 20 },
      { wch: 14 }, { wch: 20 }, { wch: 42 }, { wch: 25 },
      { wch: 14 }, { wch: 25 }, { wch: 10 }, { wch: 10 },
      { wch: 16 }, { wch: 20 }, { wch: 10 }, { wch: 35 },
      { wch: 18 }, { wch: 16 }, { wch: 14 },
      { wch: 10 }, { wch: 10 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, HOJA_DATOS);

    const instrucciones = [
      { 'Campo': 'CLUES', 'Obligatorio': 'SÍ', 'Descripción': 'Clave Única de Establecimientos de Salud (12 caracteres alfanuméricos).' },
      { 'Campo': 'NOMBRE_UNIDAD', 'Obligatorio': 'SÍ', 'Descripción': 'Nombre oficial de la unidad médica.' },
      { 'Campo': 'NOMBRE_INSTITUCION', 'Obligatorio': 'SÍ', 'Descripción': 'Nombre de la institución (ej. IMSS BIENESTAR, SSA).' },
      { 'Campo': 'ENTIDAD', 'Obligatorio': 'SÍ', 'Descripción': 'Entidad federativa donde se ubica la unidad.' },
      { 'Campo': 'MUNICIPIO', 'Obligatorio': 'SÍ', 'Descripción': 'Municipio donde se ubica la unidad.' },
      { 'Campo': 'TIPO_ESTABLECIMIENTO', 'Obligatorio': 'SÍ', 'Descripción': 'Tipo: HOSPITALIZACIÓN, CONSULTA EXTERNA, etc.' },
      { 'Campo': 'TIPOLOGIA', 'Obligatorio': 'SÍ', 'Descripción': 'Tipología: HOSPITAL GENERAL, CENTRO DE SALUD, etc.' },
      { 'Campo': 'ESTATUS_OPERACION', 'Obligatorio': 'SÍ', 'Descripción': 'EN OPERACIÓN, FUERA DE OPERACIÓN, EN CONSTRUCCIÓN, PENDIENTE DE ALTA.' },
      { 'Campo': 'NIVEL_ATENCION', 'Obligatorio': 'SÍ', 'Descripción': 'PRIMER NIVEL, SEGUNDO NIVEL, TERCER NIVEL o NO APLICA.' },
      { 'Campo': 'Los demás campos', 'Obligatorio': 'Recomendado', 'Descripción': 'Complete la mayor cantidad de campos posible para un registro completo.' },
      { 'Campo': '—', 'Obligatorio': '—', 'Descripción': 'SIIL lee los datos de la hoja "Catálogo CLUES". No la renombre.' },
    ];
    const wsInst = XLSX.utils.json_to_sheet(instrucciones);
    wsInst['!cols'] = [{ wch: 24 }, { wch: 14 }, { wch: 80 }];
    XLSX.utils.book_append_sheet(wb, wsInst, 'Instrucciones');

    XLSX.writeFile(wb, 'Plantilla_Importacion_CLUES_SIIL.xlsx');
  };

  /* ── Mapeo de encabezado a campo ── */
  const findVal = (row: any, keys: string[]) => {
    for (const k of keys) {
      const matchedKey = Object.keys(row).find(
        (rk) => rk.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') === k.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
      );
      if (matchedKey && row[matchedKey] !== undefined && row[matchedKey] !== '') {
        return row[matchedKey];
      }
    }
    return '';
  };

  const parseNum = (val: any) => {
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    if (typeof val === 'string') { const p = parseFloat(val); return isNaN(p) ? 0 : p; }
    return 0;
  };

  /* ── Procesar archivo ── */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorProceso('');
    setResumen(null);
    setItemsCorroboracion([]);
    setImportacionFinalizada(false);
    setCargando(true);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });

        // Priorizar hoja "Catálogo CLUES"
        const hoja = workbook.SheetNames.includes(HOJA_DATOS)
          ? HOJA_DATOS
          : workbook.SheetNames.find((s) => !s.toLowerCase().includes('instruccion') && !s.toLowerCase().includes('guia') && !s.toLowerCase().includes('regla'))
          || workbook.SheetNames[0];

        const worksheet = workbook.Sheets[hoja];
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          setErrorProceso('El archivo no contiene filas de datos.');
          setCargando(false);
          return;
        }

        const clavesExistentes = new Set(cluesExistentes.map((c) => c.clues.toUpperCase()));
        const items: ItemCorroboracion[] = [];
        const listaIncompletos: Incompleto[] = [];
        let globalIdx = 0;

        rawJson.forEach((row, rowIdx) => {
          const record: Partial<CluesRecord> = {
            clues: String(findVal(row, ['CLUES', 'CLAVECLUES', 'CLAVE_CLUES', 'ID_CLUES'])).trim().toUpperCase(),
            claveInstitucion: String(findVal(row, ['CLAVE_INSTITUCION', 'CLAVEINSTITUCION', 'CLAVE DE LA INSTITUCION', 'CVE_INST'])).trim(),
            nombreInstitucion: String(findVal(row, ['NOMBRE_INSTITUCION', 'NOMBREINSTITUCION', 'NOMBRE DE LA INSTITUCION', 'INSTITUCION'])).trim(),
            claveEntidad: String(findVal(row, ['CLAVE_ENTIDAD', 'CLAVEENTIDAD', 'CLAVE DE LA ENTIDAD', 'CVE_ENT'])).trim(),
            entidad: String(findVal(row, ['ENTIDAD', 'ENTIDAD FEDERATIVA', 'ESTADO'])).trim(),
            claveMunicipio: String(findVal(row, ['CLAVE_MUNICIPIO', 'CLAVEMUNICIPIO', 'CLAVE DEL MUNICIPIO', 'CVE_MUN'])).trim(),
            municipio: String(findVal(row, ['MUNICIPIO', 'TOWN'])).trim(),
            claveLocalidad: String(findVal(row, ['CLAVE_LOCALIDAD', 'CLAVELOCALIDAD', 'CLAVE DE LA LOCALIDAD', 'CVE_LOC'])).trim(),
            localidad: String(findVal(row, ['LOCALIDAD', 'LOCATION'])).trim(),
            claveJurisdiccion: String(findVal(row, ['CLAVE_JURISDICCION', 'CLAVEJURISDICCION', 'CLAVE DE LA JURISDICCION', 'CVE_JUR'])).trim(),
            jurisdiccion: String(findVal(row, ['JURISDICCION', 'JURISDICCION SANITARIA'])).trim(),
            claveTipoEstablecimiento: String(findVal(row, ['CLAVE_TIPO_ESTABLECIMIENTO', 'CLAVETIPOESTABLECIMIENTO', 'CLAVE DEL TIPO ESTABLECIMIENTO', 'CVE_TIPO'])).trim(),
            nombreTipoEstablecimiento: String(findVal(row, ['TIPO_ESTABLECIMIENTO', 'TIPOESTABLECIMIENTO', 'NOMBRE TIPO ESTABLECIMIENTO', 'TIPO ESTABLECIMIENTO'])).trim(),
            claveTipologia: String(findVal(row, ['CLAVE_TIPOLOGIA', 'CLAVETIPOLOGIA', 'CLAVE DE TIPOLOGIA', 'CVE_TIPOLOGIA'])).trim(),
            nombreTipologia: String(findVal(row, ['TIPOLOGIA', 'NOMBRETIPOLOGIA', 'NOMBRE DE TIPOLOGIA'])).trim(),
            claveSubtipologia: String(findVal(row, ['CLAVE_SUBTIPOLOGIA', 'CLAVESUBTIPOLOGIA', 'CLAVE DE SUBTIPOLOGIA'])).trim(),
            nombreSubtipologia: String(findVal(row, ['SUBTIPOLOGIA', 'NOMBRESUBTIPOLOGIA', 'NOMBRE DE SUBTIPOLOGIA'])).trim(),
            nombreUnidad: String(findVal(row, ['NOMBRE_UNIDAD', 'NOMBREUNIDAD', 'NOMBRE DE LA UNIDAD', 'UNIDAD'])).trim(),
            nombreComercial: String(findVal(row, ['NOMBRE_COMERCIAL', 'NOMBRECOMERCIAL', 'NOMBRE COMERCIAL'])).trim(),
            claveTipoVialidad: String(findVal(row, ['CLAVE_TIPO_VIALIDAD', 'CLAVETIPOVIALIDAD', 'CLAVE TIPO DE VIALIDAD'])).trim(),
            tipoVialidad: String(findVal(row, ['TIPO_VIALIDAD', 'TIPOVIALIDAD', 'TIPO DE VIALIDAD'])).trim(),
            vialidad: String(findVal(row, ['VIALIDAD', 'CALLE'])).trim(),
            numeroExterior: String(findVal(row, ['NUMERO_EXTERIOR', 'NUMEROEXTERIOR', 'NUMERO EXTERIOR', 'NUM_EXT'])).trim(),
            numeroInterior: String(findVal(row, ['NUMERO_INTERIOR', 'NUMEROINTERIOR', 'NUMERO INTERIOR', 'NUM_INT'])).trim(),
            claveTipoAsentamiento: String(findVal(row, ['CLAVE_TIPO_ASENTAMIENTO', 'CLAVETIPOASENTAMIENTO', 'CLAVE TIPO DE ASENTAMIENTO'])).trim(),
            tipoAsentamiento: String(findVal(row, ['TIPO_ASENTAMIENTO', 'TIPOASENTAMIENTO', 'TIPO DE ASENTAMIENTO'])).trim(),
            asentamiento: String(findVal(row, ['ASENTAMIENTO', 'COLONIA'])).trim(),
            codigoPostal: String(findVal(row, ['CODIGO_POSTAL', 'CODIGOPOSTAL', 'CODIGO POSTAL', 'CP'])).trim(),
            referenciasDomicilio: String(findVal(row, ['REFERENCIAS_DOMICILIO', 'REFERENCIASDOMICILIO', 'REFERENCIAS DEL DOMICILIO', 'REFERENCIAS'])).trim(),
            claveEstatusOperacion: String(findVal(row, ['CLAVE_ESTATUS_OPERACION', 'CLAVEESTATUSOPERACION', 'CLAVE ESTATUS DE OPERACION'])).trim(),
            estatusOperacion: String(findVal(row, ['ESTATUS_OPERACION', 'ESTATUSOPERACION', 'ESTATUS DE OPERACION', 'ESTATUS'])).trim() || 'EN OPERACIÓN',
            claveNivelAtencion: String(findVal(row, ['CLAVE_NIVEL_ATENCION', 'CLAVENIVELATENCION', 'CLAVE NIVEL ATENCION'])).trim(),
            nivelAtencion: String(findVal(row, ['NIVEL_ATENCION', 'NIVELATENCION', 'NIVEL ATENCION', 'NIVEL'])).trim() || 'PRIMER NIVEL',
            claveEstratoUnidad: String(findVal(row, ['CLAVE_ESTRATO_UNIDAD', 'CLAVEESTRATOAUNIDAD', 'CLAVE ESTRATO UNIDAD'])).trim(),
            estratoUnidad: String(findVal(row, ['ESTRATO_UNIDAD', 'ESTRATOUNIDAD', 'ESTRATO UNIDAD', 'ESTRATO'])).trim() || 'URBANO',
            latitud: parseNum(findVal(row, ['LATITUD', 'LATITUDE', 'LAT'])),
            longitud: parseNum(findVal(row, ['LONGITUD', 'LONGITUDE', 'LNG', 'LON'])),
            activo: true,
          };

          // Saltar filas vacías
          if (!record.clues && !record.nombreUnidad) return;

          // Validar campos obligatorios
          const faltantes = CAMPOS_OBLIGATORIOS
            .filter((c) => !String(record[c.key] ?? '').trim())
            .map((c) => c.campo);

          // Detectar duplicados
          const esDuplicado = record.clues ? clavesExistentes.has(record.clues) : false;

          const esIncompleto = faltantes.length > 0;

          if (esIncompleto) {
            listaIncompletos.push({
              fila: rowIdx + 2,
              campos: faltantes.join(', '),
              mensaje: `Faltan ${faltantes.length} campo(s): ${faltantes.join(', ')}.`,
            });
          }

          const tipoRegistro = esDuplicado ? 'duplicado' as const : esIncompleto ? 'incompleto' as const : 'nuevo' as const;

          items.push({
            indice: globalIdx++,
            clues: record.clues || '',
            nombreUnidad: record.nombreUnidad || '',
            nombreInstitucion: record.nombreInstitucion || '',
            entidad: record.entidad || '',
            municipio: record.municipio || '',
            localidad: record.localidad || '',
            jurisdiccion: record.jurisdiccion || '',
            nombreTipoEstablecimiento: record.nombreTipoEstablecimiento || '',
            nombreTipologia: record.nombreTipologia || '',
            estatusOperacion: record.estatusOperacion || 'EN OPERACIÓN',
            nivelAtencion: record.nivelAtencion || 'PRIMER NIVEL',
            estratoUnidad: record.estratoUnidad || 'URBANO',
            vialidad: record.vialidad || '',
            codigoPostal: record.codigoPostal || '',
            asentamiento: record.asentamiento || '',
            latitud: record.latitud || 0,
            longitud: record.longitud || 0,
            nombreComercial: record.nombreComercial || '',
            nombreSubtipologia: record.nombreSubtipologia || '',
            referenciasDomicilio: record.referenciasDomicilio || '',
            numeroExterior: record.numeroExterior || '',
            numeroInterior: record.numeroInterior || '',
            tipoVialidad: record.tipoVialidad || '',
            tipoAsentamiento: record.tipoAsentamiento || '',
            claveInstitucion: record.claveInstitucion || '',
            claveEntidad: record.claveEntidad || '',
            claveMunicipio: record.claveMunicipio || '',
            claveLocalidad: record.claveLocalidad || '',
            claveJurisdiccion: record.claveJurisdiccion || '',
            claveTipoEstablecimiento: record.claveTipoEstablecimiento || '',
            claveTipologia: record.claveTipologia || '',
            claveSubtipologia: record.claveSubtipologia || '',
            claveEstatusOperacion: record.claveEstatusOperacion || '',
            claveNivelAtencion: record.claveNivelAtencion || '',
            claveEstratoUnidad: record.claveEstratoUnidad || '',
            claveTipoVialidad: record.claveTipoVialidad || '',
            claveTipoAsentamiento: record.claveTipoAsentamiento || '',
            tipoRegistro,
            motivoRegistro: esDuplicado
              ? `CLUES ${record.clues} ya existe en el catálogo.`
              : esIncompleto
              ? `Campos faltantes: ${faltantes.join(', ')}.`
              : 'Registro nuevo listo para incorporar.',
            esValido: !esDuplicado && !esIncompleto,
            seleccionado: !esDuplicado && !esIncompleto,
            camposFaltantes: faltantes,
            record,
          });
        });

        setItemsCorroboracion(items);
        setResumen({
          totalFilas: items.length,
          registrosValidos: items.filter((i) => i.esValido).length,
          posiblesDuplicados: items.filter((i) => i.tipoRegistro === 'duplicado').length,
          registrosIncompletos: items.filter((i) => i.tipoRegistro === 'incompleto').length,
          listaIncompletos,
        });
        setTabResumen('corroboracion');
        setCargando(false);
      } catch (err: any) {
        setErrorProceso(`Error al leer el archivo: ${err.message || 'Formato inválido'}`);
        setCargando(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  /* ── Selección ── */
  const toggleSeleccionItem = (idx: number) => {
    setItemsCorroboracion((prev) =>
      prev.map((item) => item.indice === idx && item.esValido ? { ...item, seleccionado: !item.seleccionado } : item)
    );
  };
  const toggleSeleccionarTodos = (sel: boolean) => {
    setItemsCorroboracion((prev) =>
      prev.map((item) => item.esValido ? { ...item, seleccionado: sel } : item)
    );
  };

  /* ── Edición ── */
  const handleGuardarEdicion = (editado: ItemCorroboracion) => {
    setItemsCorroboracion((prev) =>
      prev.map((item) => item.indice === editado.indice ? { ...editado, record: { ...editado.record, ...editado } } : item)
    );
    setItemEnEdicion(null);
  };

  /* ── Confirmar importación ── */
  const handleConfirmar = () => {
    const seleccionados = itemsCorroboracion.filter((i) => i.seleccionado);
    const records: Partial<CluesRecord>[] = seleccionados.map((item) => ({
      ...item.record,
      clues: item.clues,
      nombreUnidad: item.nombreUnidad,
      nombreInstitucion: item.nombreInstitucion,
      entidad: item.entidad,
      municipio: item.municipio,
      localidad: item.localidad,
      jurisdiccion: item.jurisdiccion,
      nombreTipoEstablecimiento: item.nombreTipoEstablecimiento,
      nombreTipologia: item.nombreTipologia,
      estatusOperacion: item.estatusOperacion,
      nivelAtencion: item.nivelAtencion,
      estratoUnidad: item.estratoUnidad,
      vialidad: item.vialidad,
      codigoPostal: item.codigoPostal,
      asentamiento: item.asentamiento,
      latitud: item.latitud,
      longitud: item.longitud,
      activo: true,
    }));
    onConfirmarImportacion(records);
    setImportacionFinalizada(true);
  };

  return (
    <>
      <ModalShell
        onClose={onClose}
        icon={FileSpreadsheet}
        titulo="Importación de Catálogo CLUES"
        subtitulo="Carga masiva de Claves Únicas de Establecimientos de Salud"
        nav={navItems ? { items: navItems, activo: tabResumen, onChange: (id) => setTabResumen(id as typeof tabResumen), titulo: 'Secciones' } : undefined}
        footer={
          resumen && !importacionFinalizada ? (
            <>
              <span className="mr-auto flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                Seleccionados: <strong>{totalSeleccionados}</strong> de {totalValidos}
              </span>
              <button type="button" onClick={onClose} className={BTN.secundarioSm}>Cancelar</button>
              <button
                type="button"
                onClick={handleConfirmar}
                disabled={!esAdmin || totalSeleccionados === 0}
                className={BTN.primarioSm}
              >
                <ShieldCheck className="w-4 h-4" />
                {esAdmin ? `Incorporar ${totalSeleccionados} CLUES` : 'Requiere Administrador SIIL'}
              </button>
            </>
          ) : undefined
        }
      >
        {importacionFinalizada ? (
          <div className="p-12 text-center flex flex-col items-center justify-center animate-in fade-in">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${TONO.verde}`}>
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-[#0E2A47] dark:text-white mb-2">¡Catálogo CLUES actualizado!</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg">
              Se incorporaron <strong>{totalSeleccionados}</strong> unidades de salud al Catálogo CLUES.
            </p>
          </div>
        ) : (
          <>
            {/* Zona de carga */}
            {!resumen && !cargando && (
              <>
                <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4 ${TARJETA}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TONO.verde}`}>
                      <Download className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0E2A47] dark:text-white">Plantilla oficial de importación CLUES</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Descarga la plantilla con los 32 campos del catálogo y llénala con los datos de las unidades.
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={handleDescargarPlantilla} className={BTN.secundarioSm}>
                    <Download className="w-4 h-4" /> Descargar
                  </button>
                </div>

                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0B2340] rounded-3xl p-8 text-center transition-colors bg-slate-50/50 dark:bg-slate-800/30">
                  <Upload className="w-10 h-10 text-[#0B2340] mx-auto mb-3" />
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">Arrastra tu archivo Excel o CSV aquí</h4>
                  <p className="text-xs text-slate-400 mb-4">Soporta .xlsx, .xls y .csv con encabezados oficiales CLUES.</p>
                  <label className={`${BTN.primarioSm} cursor-pointer`}>
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Examinar Archivo</span>
                    <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileChange} className="hidden" />
                  </label>
                </div>
              </>
            )}

            {/* Loading */}
            {cargando && (
              <div className="p-12 text-center">
                <div className="w-10 h-10 border-4 border-[#0B2340] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm font-bold text-[#0E2A47] dark:text-white">Analizando archivo CLUES...</p>
              </div>
            )}

            {errorProceso && (
              <div className={`flex items-center gap-2 rounded-2xl p-4 text-sm ${TONO.rojo}`}>
                <AlertCircle className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-bold">Error en la lectura del archivo</p>
                  <p>{errorProceso}</p>
                </div>
              </div>
            )}

            {/* Pestañas de contenido */}
            {resumen && !cargando && (
              <>
                {tabResumen === 'corroboracion' && (
                  <div className="space-y-3">
                    <div className={`flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl p-3.5 ${TONO.azul}`}>
                      <div className="space-y-1">
                        <span className="font-bold flex items-center gap-1.5 text-sm">
                          <ShieldCheck className="w-4 h-4" />
                          Corroboración de registros CLUES
                        </span>
                        <p className="text-xs opacity-80">
                          Revise cada unidad antes de incorporarla. Puede editar los datos o deseleccionar registros.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold shrink-0">
                        <span className={`px-2.5 py-1 rounded-lg ${TONO.verde}`}>{countNuevos} Nuevos</span>
                        {countDuplicados > 0 && <span className={`px-2.5 py-1 rounded-lg ${TONO.ambar}`}>{countDuplicados} Duplicados</span>}
                        {countIncompletos > 0 && <span className={`px-2.5 py-1 rounded-lg ${TONO.rojo}`}>{countIncompletos} Incompletos</span>}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold text-xs mr-1 flex items-center gap-1">
                          <SlidersHorizontal className="w-3.5 h-3.5" /> Filtrar:
                        </span>
                        {([
                          { key: 'todos', label: `Todos (${itemsCorroboracion.length})` },
                          { key: 'nuevo', label: `Nuevos (${countNuevos})` },
                          ...(countDuplicados > 0 ? [{ key: 'duplicado', label: `Duplicados (${countDuplicados})` }] : []),
                          ...(countIncompletos > 0 ? [{ key: 'incompleto', label: `Incompletos (${countIncompletos})` }] : []),
                        ] as const).map(({ key, label }) => (
                          <button
                            key={key}
                            onClick={() => setFiltroTipo(key as typeof filtroTipo)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              filtroTipo === key
                                ? 'bg-[#0B2340] text-white dark:bg-[#8FBFE3] dark:text-[#0B2340]'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/20'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                        <input
                          type="text"
                          placeholder="Buscar por CLUES, nombre, entidad..."
                          value={busqueda}
                          onChange={(e) => setBusqueda(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white focus:outline-hidden focus:border-[#0B2340] dark:focus:border-[#8FBFE3]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 px-1">
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => toggleSeleccionarTodos(true)} className="text-[#0B2340] dark:text-[#8FBFE3] hover:underline font-semibold">
                          Seleccionar válidos
                        </button>
                        <span>·</span>
                        <button type="button" onClick={() => toggleSeleccionarTodos(false)} className="text-slate-500 hover:underline">
                          Deseleccionar todos
                        </button>
                      </div>
                      <span className="font-bold">{totalSeleccionados} de {totalValidos} listos para consolidar</span>
                    </div>

                    <div className={`${TARJETA} overflow-hidden max-h-[380px] overflow-y-auto`}>
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-100 dark:bg-[#0B2340] text-slate-700 dark:text-slate-200 font-bold sticky top-0 z-10">
                          <tr>
                            <th className="p-2.5 w-9 text-center border-b border-slate-200 dark:border-slate-600"><span className="sr-only">Sel.</span></th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">CLUES</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Estado</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Nombre de la Unidad</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Institución</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Entidad / Municipio</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Nivel</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600 text-center">Acc.</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                          {itemsFiltrados.length === 0 ? (
                            <tr><td colSpan={8} className="p-8 text-center text-slate-400">Sin resultados</td></tr>
                          ) : (
                            itemsFiltrados.map((item) => (
                              <tr key={item.indice} className={`transition-colors ${!item.esValido ? 'opacity-50' : item.seleccionado ? 'bg-[#E8F2FA]/50 dark:bg-white/5' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}>
                                <td className="p-2.5 text-center">
                                  <input type="checkbox" disabled={!item.esValido} checked={item.seleccionado} onChange={() => toggleSeleccionItem(item.indice)} className="w-4 h-4 rounded border-slate-300 text-[#0B2340] focus:ring-[#0B2340]" />
                                </td>
                                <td className="p-2.5 font-mono font-bold text-[#0B2340] dark:text-[#8FBFE3] whitespace-nowrap">{item.clues || '—'}</td>
                                <td className="p-2.5 whitespace-nowrap">
                                  {item.tipoRegistro === 'nuevo' && <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${TONO.verde}`}><Sparkles className="w-3 h-3" />Nuevo</span>}
                                  {item.tipoRegistro === 'duplicado' && <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${TONO.ambar}`}><AlertTriangle className="w-3 h-3" />Duplicado</span>}
                                  {item.tipoRegistro === 'incompleto' && <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${TONO.rojo}`}>Incompleto</span>}
                                </td>
                                <td className="p-2.5">
                                  <div className="font-bold text-[#0E2A47] dark:text-white">{item.nombreUnidad || '(Sin nombre)'}</div>
                                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-xs">{item.nombreTipoEstablecimiento} · {item.nombreTipologia}</div>
                                </td>
                                <td className="p-2.5 whitespace-nowrap text-slate-700 dark:text-slate-300">{item.nombreInstitucion}</td>
                                <td className="p-2.5 whitespace-nowrap">
                                  <div className="text-slate-700 dark:text-slate-300">{item.entidad}</div>
                                  <div className="text-[10px] text-slate-500">{item.municipio}</div>
                                </td>
                                <td className="p-2.5 whitespace-nowrap">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    item.nivelAtencion.includes('PRIMER') ? TONO.verde
                                    : item.nivelAtencion.includes('SEGUNDO') ? TONO.azul
                                    : item.nivelAtencion.includes('TERCER') ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300'
                                    : TONO.neutro
                                  }`}>{item.nivelAtencion}</span>
                                </td>
                                <td className="p-2.5 text-center">
                                  <button type="button" onClick={() => setItemEnEdicion(item)} className="p-1.5 rounded-lg text-slate-500 hover:text-[#0B2340] hover:bg-slate-100 dark:hover:bg-white/10 dark:hover:text-[#8FBFE3] transition-colors" title="Editar">
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {tabResumen === 'kpis' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className={`p-4 rounded-2xl ${TARJETA}`}>
                        <span className="text-xs text-slate-500 dark:text-slate-400 block">Total analizadas</span>
                        <span className="text-2xl font-bold text-[#0E2A47] dark:text-white">{resumen.totalFilas}</span>
                      </div>
                      <div className={`p-4 rounded-2xl ${TONO.verde}`}>
                        <span className="text-xs font-semibold block">Nuevas</span>
                        <span className="text-2xl font-bold">{resumen.registrosValidos}</span>
                      </div>
                      <div className={`p-4 rounded-2xl ${TONO.ambar}`}>
                        <span className="text-xs font-semibold block">Duplicadas</span>
                        <span className="text-2xl font-bold">{resumen.posiblesDuplicados}</span>
                      </div>
                      <div className={`p-4 rounded-2xl ${TONO.rojo}`}>
                        <span className="text-xs font-semibold block">Incompletas</span>
                        <span className="text-2xl font-bold">{resumen.registrosIncompletos}</span>
                      </div>
                    </div>
                    <div className={`flex items-start gap-3 rounded-2xl p-4 text-sm ${TONO.azul}`}>
                      <Info className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-bold">Detección de duplicados</p>
                        <p className="text-xs opacity-80">Las CLUES que ya existen en el catálogo se marcan como duplicadas y no se seleccionan.</p>
                      </div>
                    </div>
                  </div>
                )}

                {tabResumen === 'duplicados' && (
                  <div className="space-y-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">CLUES que ya existen en el catálogo ({countDuplicados}):</span>
                    {countDuplicados === 0 ? (
                      <div className={`text-center p-6 rounded-2xl ${TONO.verde}`}>
                        <CheckCircle2 className="w-6 h-6 mx-auto mb-2" />
                        <p className="text-sm font-bold">Sin duplicados detectados</p>
                      </div>
                    ) : (
                      <div className={`${TARJETA} overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700`}>
                        {itemsCorroboracion.filter((i) => i.tipoRegistro === 'duplicado').map((item) => (
                          <div key={item.indice} className="p-3 text-xs flex items-start gap-3">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <div>
                              <span className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${TONO.ambar}`}>{item.clues}</span>
                              <p className="text-slate-700 dark:text-slate-300 text-xs mt-1"><strong>{item.nombreUnidad}</strong> — {item.entidad}, {item.municipio}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {tabResumen === 'incompletos' && (
                  <div className="space-y-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">Registros con campos obligatorios faltantes ({countIncompletos}):</span>
                    {countIncompletos === 0 ? (
                      <div className={`text-center p-6 rounded-2xl ${TONO.verde}`}>
                        <CheckCircle2 className="w-6 h-6 mx-auto mb-2" />
                        <p className="text-sm font-bold">Todos los registros están completos</p>
                      </div>
                    ) : (
                      <div className={`${TARJETA} overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700`}>
                        {resumen.listaIncompletos.map((inc, i) => (
                          <div key={i} className="p-3 text-xs flex items-start gap-3">
                            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                            <div>
                              <span className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${TONO.rojo}`}>Fila {inc.fila}</span>
                              <p className="text-slate-700 dark:text-slate-300 text-xs mt-1"><strong>Campo(s):</strong> {inc.campos} — {inc.mensaje}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </ModalShell>

      {/* Modal de edición rápida */}
      {itemEnEdicion && (
        <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in">
          <div className={`${TARJETA} p-5 shadow-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-[#0B2340] dark:text-[#8FBFE3]" />
                <h4 className="font-bold text-[#0E2A47] dark:text-white text-sm">Corroborar y ajustar registro CLUES</h4>
              </div>
              <button type="button" onClick={() => setItemEnEdicion(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-md">
                <X className="w-4 h-4" />
              </button>
            </div>

            {itemEnEdicion.camposFaltantes.length > 0 && (
              <div className={`flex items-center gap-2 rounded-xl p-3 text-xs ${TONO.rojo}`}>
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span><strong>Campos faltantes:</strong> {itemEnEdicion.camposFaltantes.join(', ')}</span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">CLUES</label>
                <input type="text" value={itemEnEdicion.clues} onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, clues: e.target.value.toUpperCase() })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white font-mono font-bold" />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Nombre de la Unidad</label>
                <input type="text" value={itemEnEdicion.nombreUnidad} onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, nombreUnidad: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white font-bold" />
              </div>
              {([
                { label: 'Institución', key: 'nombreInstitucion' as const },
                { label: 'Nombre Comercial', key: 'nombreComercial' as const },
                { label: 'Entidad', key: 'entidad' as const },
                { label: 'Municipio', key: 'municipio' as const },
                { label: 'Localidad', key: 'localidad' as const },
                { label: 'Jurisdicción', key: 'jurisdiccion' as const },
                { label: 'Tipo Establecimiento', key: 'nombreTipoEstablecimiento' as const },
                { label: 'Tipología', key: 'nombreTipologia' as const },
                { label: 'Subtipología', key: 'nombreSubtipologia' as const },
                { label: 'Estatus Operación', key: 'estatusOperacion' as const },
                { label: 'Nivel de Atención', key: 'nivelAtencion' as const },
                { label: 'Estrato', key: 'estratoUnidad' as const },
                { label: 'Tipo Vialidad', key: 'tipoVialidad' as const },
                { label: 'Vialidad', key: 'vialidad' as const },
                { label: 'Número Exterior', key: 'numeroExterior' as const },
                { label: 'Número Interior', key: 'numeroInterior' as const },
                { label: 'Tipo Asentamiento', key: 'tipoAsentamiento' as const },
                { label: 'Asentamiento / Colonia', key: 'asentamiento' as const },
                { label: 'Código Postal', key: 'codigoPostal' as const },
              ] as const).map(({ label, key }) => (
                <div key={key}>
                  <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">{label}</label>
                  <input type="text" value={itemEnEdicion[key] || ''} onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, [key]: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white" />
                </div>
              ))}
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Latitud</label>
                <input type="number" step="any" value={itemEnEdicion.latitud} onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, latitud: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Longitud</label>
                <input type="number" step="any" value={itemEnEdicion.longitud} onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, longitud: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white font-mono" />
              </div>
              <div className="col-span-2 sm:col-span-3">
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Referencias del domicilio</label>
                <textarea rows={2} value={itemEnEdicion.referenciasDomicilio || ''} onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, referenciasDomicilio: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white resize-none" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button type="button" onClick={() => setItemEnEdicion(null)} className={BTN.secundarioSm}>Cancelar</button>
              <button type="button" onClick={() => handleGuardarEdicion(itemEnEdicion)} className={BTN.primarioSm}>
                <Check className="w-3.5 h-3.5" />
                Aplicar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
