/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, FileSpreadsheet, Upload, CheckCircle2, AlertTriangle, FileText, ArrowRight, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { CluesRecord } from '../../../types/clues';

interface ModalImportarCluesProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmarImportacion: (records: Partial<CluesRecord>[]) => { creados: number; actualizados: number; ignorados: number; errores: string[] };
}

export const ModalImportarClues: React.FC<ModalImportarCluesProps> = ({
  isOpen,
  onClose,
  onConfirmarImportacion,
}) => {
  const [archivoNombre, setArchivoNombre] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<Partial<CluesRecord>[]>([]);
  const [errorCarga, setErrorCarga] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(false);
  const [resultadoImport, setResultadoImport] = useState<{ creados: number; actualizados: number; ignorados: number; errores: string[] } | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorCarga('');
    setResultadoImport(null);
    setArchivoNombre(file.name);
    setCargando(true);

    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          setErrorCarga('El archivo cargado no contiene filas o datos.');
          setParsedRows([]);
          setCargando(false);
          return;
        }

        // Normalize keys into CluesRecord properties
        const mapped: Partial<CluesRecord>[] = rawJson.map((row) => {
          const findVal = (keys: string[]) => {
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
            if (typeof val === 'string') {
              const p = parseFloat(val);
              return isNaN(p) ? 0 : p;
            }
            return 0;
          };

          return {
            clues: String(findVal(['CLUES', 'CLAVECLUES', 'CLAVE_CLUES', 'ID_CLUES'])).trim().toUpperCase(),
            claveInstitucion: String(findVal(['CLAVE DE LA INSTITUCION', 'CLAVE_INSTITUCION', 'CLAVEINSTITUCION', 'CVE_INST'])).trim(),
            nombreInstitucion: String(findVal(['NOMBRE DE LA INSTITUCION', 'NOMBRE_INSTITUCION', 'INSTITUCION', 'INSTITUTION'])).trim(),
            claveEntidad: String(findVal(['CLAVE DE LA ENTIDAD', 'CLAVE_ENTIDAD', 'CVE_ENT'])).trim(),
            entidad: String(findVal(['ENTIDAD', 'ENTIDAD FEDERATIVA', 'ESTADO', 'STATE'])).trim(),
            claveMunicipio: String(findVal(['CLAVE DEL MUNICIPIO', 'CLAVE_MUNICIPIO', 'CVE_MUN'])).trim(),
            municipio: String(findVal(['MUNICIPIO', 'TOWN', 'CITY'])).trim(),
            claveLocalidad: String(findVal(['CLAVE DE LA LOCALIDAD', 'CLAVE_LOCALIDAD', 'CVE_LOC'])).trim(),
            localidad: String(findVal(['LOCALIDAD', 'LOCATION'])).trim(),
            claveJurisdiccion: String(findVal(['CLAVE DE LA JURISDICCION', 'CLAVE_JURISDICCION', 'CVE_JUR'])).trim(),
            jurisdiccion: String(findVal(['JURISDICCION', 'JURISDICCION SANITARIA'])).trim(),
            claveTipoEstablecimiento: String(findVal(['CLAVE DEL TIPO ESTABLECIMIENTO', 'CLAVE_TIPO_ESTABLECIMIENTO', 'CVE_TIPO'])).trim(),
            nombreTipoEstablecimiento: String(findVal(['NOMBRE TIPO ESTABLECIMIENTO', 'TIPO ESTABLECIMIENTO', 'TIPO_ESTABLECIMIENTO'])).trim(),
            claveTipologia: String(findVal(['CLAVE DE TIPOLOGIA', 'CLAVE_TIPOLOGIA', 'CVE_TIPOLOGIA'])).trim(),
            nombreTipologia: String(findVal(['NOMBRE DE TIPOLOGIA', 'TIPOLOGIA'])).trim(),
            claveSubtipologia: String(findVal(['CLAVE DE SUBTIPOLOGIA', 'CLAVE_SUBTIPOLOGIA'])).trim(),
            nombreSubtipologia: String(findVal(['NOMBRE DE SUBTIPOLOGIA', 'SUBTIPOLOGIA'])).trim(),
            nombreUnidad: String(findVal(['NOMBRE DE LA UNIDAD', 'NOMBRE_UNIDAD', 'UNIDAD', 'NAME'])).trim(),
            nombreComercial: String(findVal(['NOMBRE COMERCIAL', 'NOMBRE_COMERCIAL'])).trim(),
            claveTipoVialidad: String(findVal(['CLAVE TIPO DE VIALIDAD', 'CLAVE_TIPO_VIALIDAD'])).trim(),
            tipoVialidad: String(findVal(['TIPO DE VIALIDAD', 'TIPO_VIALIDAD'])).trim(),
            vialidad: String(findVal(['VIALIDAD', 'CALLE', 'STREET'])).trim(),
            numeroExterior: String(findVal(['NUMERO EXTERIOR', 'NUMERO_EXTERIOR', 'NUM_EXT'])).trim(),
            numeroInterior: String(findVal(['NUMERO INTERIOR', 'NUMERO_INTERIOR', 'NUM_INT'])).trim(),
            claveTipoAsentamiento: String(findVal(['CLAVE TIPO DE ASENTAMIENTO', 'CLAVE_TIPO_ASENTAMIENTO'])).trim(),
            tipoAsentamiento: String(findVal(['TIPO DE ASENTAMIENTO', 'TIPO_ASENTAMIENTO'])).trim(),
            asentamiento: String(findVal(['ASENTAMIENTO', 'COLONIA'])).trim(),
            codigoPostal: String(findVal(['CODIGO POSTAL', 'CODIGO_POSTAL', 'CP', 'ZIP'])).trim(),
            referenciasDomicilio: String(findVal(['REFERENCIAS DEL DOMICILIO', 'REFERENCIAS_DOMICILIO', 'REFERENCIAS'])).trim(),
            claveEstatusOperacion: String(findVal(['CLAVE ESTATUS DE OPERACION', 'CLAVE_ESTATUS_OPERACION'])).trim(),
            estatusOperacion: String(findVal(['ESTATUS DE OPERACION', 'ESTATUS_OPERACION', 'ESTATUS'])).trim() || 'EN OPERACIÓN',
            claveNivelAtencion: String(findVal(['CLAVE NIVEL ATENCION', 'CLAVE_NIVEL_ATENCION'])).trim(),
            nivelAtencion: String(findVal(['NIVEL ATENCION', 'NIVEL_ATENCION', 'NIVEL'])).trim() || 'PRIMER NIVEL',
            claveEstratoUnidad: String(findVal(['CLAVE ESTRATO UNIDAD', 'CLAVE_ESTRATO_UNIDAD'])).trim(),
            estratoUnidad: String(findVal(['ESTRATO UNIDAD', 'ESTRATO'])).trim() || 'URBANO',
            latitud: parseNum(findVal(['LATITUD', 'LATITUDE', 'LAT'])),
            longitud: parseNum(findVal(['LONGITUD', 'LONGITUDE', 'LNG', 'LON'])),
            activo: true,
          };
        });

        setParsedRows(mapped);
        setCargando(false);
      } catch (err: any) {
        console.error('Error al procesar archivo Excel/CSV', err);
        setErrorCarga(`Error al leer el archivo: ${err.message || 'Formato inv\u00e1lido'}`);
        setParsedRows([]);
        setCargando(false);
      }
    };

    reader.readAsBinaryString(file);
  };

  const handleEjecutarImportacion = () => {
    if (parsedRows.length === 0) return;
    const res = onConfirmarImportacion(parsedRows);
    setResultadoImport(res);
  };

  const descargarPlantillaEjemplo = () => {
    const wsData = [
      [
        'CLUES',
        'CLAVE DE LA INSTITUCION',
        'NOMBRE DE LA INSTITUCION',
        'CLAVE DE LA ENTIDAD',
        'ENTIDAD',
        'CLAVE DEL MUNICIPIO',
        'MUNICIPIO',
        'CLAVE DE LA LOCALIDAD',
        'LOCALIDAD',
        'CLAVE DE LA JURISDICCION',
        'JURISDICCION',
        'CLAVE DEL TIPO ESTABLECIMIENTO',
        'NOMBRE TIPO ESTABLECIMIENTO',
        'CLAVE DE TIPOLOGIA',
        'NOMBRE DE TIPOLOGIA',
        'CLAVE DE SUBTIPOLOGIA',
        'NOMBRE DE SUBTIPOLOGIA',
        'NOMBRE DE LA UNIDAD',
        'NOMBRE COMERCIAL',
        'CLAVE TIPO DE VIALIDAD',
        'TIPO DE VIALIDAD',
        'VIALIDAD',
        'NUMERO EXTERIOR',
        'NUMERO INTERIOR',
        'CLAVE TIPO DE ASENTAMIENTO',
        'TIPO DE ASENTAMIENTO',
        'ASENTAMIENTO',
        'CODIGO POSTAL',
        'REFERENCIAS DEL DOMICILIO',
        'CLAVE ESTATUS DE OPERACION',
        'ESTATUS DE OPERACION',
        'CLAVE NIVEL ATENCION',
        'NIVEL ATENCION',
        'CLAVE ESTRATO UNIDAD',
        'ESTRATO UNIDAD',
        'LATITUD',
        'LONGITUD',
      ],
      [
        'TABSSA000123',
        'SSA',
        'IMSS BIENESTAR',
        '27',
        'Tabasco',
        '004',
        'Centro',
        '0001',
        'Villahermosa',
        '01',
        'Centro',
        '01',
        'HOSPITALIZACIÓN',
        '0101',
        'HOSPITAL GENERAL',
        '010101',
        'HOSPITAL GENERAL',
        'Hospital Regional Dr. Gustavo A. Rovirosa',
        'Hospital Rovirosa',
        '02',
        'AVENIDA',
        'Universidad',
        'S/N',
        'S/N',
        '01',
        'COLONIA',
        'Magisterial',
        '86040',
        'Frente a la Zona de Hospitales',
        '01',
        'EN OPERACIÓN',
        '02',
        'SEGUNDO NIVEL',
        '03',
        'URBANO',
        17.9892,
        -92.9472,
      ],
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Plantilla CLUES');
    XLSX.writeFile(wb, 'Plantilla_Importacion_CLUES_SIIL.xlsx');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-4xl my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0E2A47] dark:text-white tracking-tight">
                Importación Masiva de Catálogo CLUES
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Carga archivos en formato Excel (.xlsx, .xls) o CSV (.csv) con encabezados oficiales de CLUES.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Result Banner if already executed */}
          {resultadoImport && (
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Proceso de Importación Finalizado</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-900 text-center">
                  <span className="block text-slate-500 font-semibold text-[10.5px]">Nuevos Creados</span>
                  <span className="text-lg font-extrabold text-emerald-600">{resultadoImport.creados}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-900 text-center">
                  <span className="block text-slate-500 font-semibold text-[10.5px]">Actualizados</span>
                  <span className="text-lg font-extrabold text-sky-600">{resultadoImport.actualizados}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-900 text-center">
                  <span className="block text-slate-500 font-semibold text-[10.5px]">Omisiones / Errores</span>
                  <span className="text-lg font-extrabold text-rose-600">{resultadoImport.ignorados}</span>
                </div>
              </div>

              {resultadoImport.errores.length > 0 && (
                <div className="mt-2 text-xs text-rose-700 dark:text-rose-300 space-y-1 max-h-32 overflow-y-auto p-2 bg-rose-50 dark:bg-rose-950/40 rounded-xl">
                  <span className="font-bold block">Detalle de observaciones:</span>
                  {resultadoImport.errores.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Upload Area */}
          {!resultadoImport && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Selecciona tu archivo de hoja de cálculo
                </span>
                <button
                  onClick={descargarPlantillaEjemplo}
                  className="text-xs font-bold text-[#0B2340] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Plantilla de Ejemplo</span>
                </button>
              </div>

              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0B2340] rounded-3xl p-8 text-center transition-colors bg-slate-50/50 dark:bg-slate-800/30">
                <Upload className="w-10 h-10 text-[#0B2340] mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                  Arrastra tu archivo Excel o CSV aquí
                </h4>
                <p className="text-xs text-slate-400 mb-4">
                  Soporta formatos .xlsx, .xls y .csv con las 37 columnas del catálogo.
                </p>

                <label className="px-5 py-2.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2 shadow-2xs">
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Examinar Archivo</span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {archivoNombre && (
                  <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-xs font-mono text-[#0B2340] dark:text-sky-300 font-bold">
                    <FileText className="w-4 h-4" />
                    <span>{archivoNombre}</span>
                  </div>
                )}
              </div>

              {errorCarga && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorCarga}</span>
                </div>
              )}

              {/* Data Preview */}
              {parsedRows.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Vista previa de filas detectadas ({parsedRows.length} registros)
                    </h3>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl max-h-60">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-700">
                          <th className="py-2 px-3">CLUES</th>
                          <th className="py-2 px-3">Nombre Unidad</th>
                          <th className="py-2 px-3">Institución</th>
                          <th className="py-2 px-3">Entidad</th>
                          <th className="py-2 px-3">Municipio</th>
                          <th className="py-2 px-3">Estatus</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {parsedRows.slice(0, 30).map((r, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="py-2 px-3 font-mono font-bold text-[#0B2340]">{r.clues || '(Vacía)'}</td>
                            <td className="py-2 px-3 font-semibold">{r.nombreUnidad || '(Faltante)'}</td>
                            <td className="py-2 px-3">{r.nombreInstitucion}</td>
                            <td className="py-2 px-3">{r.entidad}</td>
                            <td className="py-2 px-3">{r.municipio}</td>
                            <td className="py-2 px-3">{r.estatusOperacion}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {parsedRows.length > 30 && (
                    <p className="text-[10.5px] text-slate-400 italic text-right">
                      ... y {parsedRows.length - 30} registros adicionales.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {resultadoImport ? 'Cerrar' : 'Cancelar'}
          </button>

          {!resultadoImport && parsedRows.length > 0 && (
            <button
              onClick={handleEjecutarImportacion}
              disabled={cargando}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
            >
              <span>Confirmar e Importar {parsedRows.length} Registros</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
