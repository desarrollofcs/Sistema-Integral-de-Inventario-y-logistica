/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Building2, MapPin, Activity, Navigation, CheckCircle2, AlertTriangle, Save, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { CluesRecord } from '../../../types/clues';

interface ModalFormularioCluesProps {
  isOpen: boolean;
  onClose: () => void;
  recordParaEditar: CluesRecord | null;
  onGuardar: (datos: Omit<CluesRecord, 'fechaRegistro' | 'fechaActualizacion'>) => { success: boolean; message: string };
}

export const ModalFormularioClues: React.FC<ModalFormularioCluesProps> = ({
  isOpen,
  onClose,
  recordParaEditar,
  onGuardar,
}) => {
  const esEdicion = Boolean(recordParaEditar);
  const [activeTab, setActiveTab] = useState<'identificacion' | 'ubicacion' | 'clasificacion' | 'contacto' | 'geografia'>('identificacion');
  const [errorMensaje, setErrorMensaje] = useState<string>('');

  // Form fields state (all 37 fields)
  const [formData, setFormData] = useState<Partial<CluesRecord>>({
    clues: '',
    claveInstitucion: 'SSA',
    nombreInstitucion: 'IMSS BIENESTAR',
    claveEntidad: '09',
    entidad: 'Ciudad de México',
    claveMunicipio: '015',
    municipio: 'Cuauhtémoc',
    claveLocalidad: '0001',
    localidad: 'Cuauhtémoc',
    claveJurisdiccion: '01',
    jurisdiccion: 'Jurisdicción Central',
    claveTipoEstablecimiento: '01',
    nombreTipoEstablecimiento: 'HOSPITALIZACIÓN',
    claveTipologia: '0101',
    nombreTipologia: 'HOSPITAL GENERAL',
    claveSubtipologia: '010101',
    nombreSubtipologia: 'HOSPITAL GENERAL 60 O MÁS CAMAS',
    nombreUnidad: '',
    nombreComercial: '',
    claveTipoVialidad: '01',
    tipoVialidad: 'CALLE',
    vialidad: '',
    numeroExterior: 'S/N',
    numeroInterior: 'S/N',
    claveTipoAsentamiento: '01',
    tipoAsentamiento: 'COLONIA',
    asentamiento: '',
    codigoPostal: '',
    referenciasDomicilio: '',
    claveEstatusOperacion: '01',
    estatusOperacion: 'EN OPERACIÓN',
    claveNivelAtencion: '01',
    nivelAtencion: 'PRIMER NIVEL',
    claveEstratoUnidad: '03',
    estratoUnidad: 'URBANO',
    latitud: 19.4326,
    longitud: -99.1332,
    activo: true,
  });

  useEffect(() => {
    if (recordParaEditar) {
      setFormData({ ...recordParaEditar });
    } else {
      setFormData({
        clues: '',
        claveInstitucion: 'SSA',
        nombreInstitucion: 'IMSS BIENESTAR',
        claveEntidad: '09',
        entidad: 'Ciudad de México',
        claveMunicipio: '015',
        municipio: 'Cuauhtémoc',
        claveLocalidad: '0001',
        localidad: 'Cuauhtémoc',
        claveJurisdiccion: '01',
        jurisdiccion: 'Jurisdicción Central',
        claveTipoEstablecimiento: '01',
        nombreTipoEstablecimiento: 'HOSPITALIZACIÓN',
        claveTipologia: '0101',
        nombreTipologia: 'HOSPITAL GENERAL',
        claveSubtipologia: '010101',
        nombreSubtipologia: 'HOSPITAL GENERAL 60 O MÁS CAMAS',
        nombreUnidad: '',
        nombreComercial: '',
        claveTipoVialidad: '01',
        tipoVialidad: 'CALLE',
        vialidad: '',
        numeroExterior: 'S/N',
        numeroInterior: 'S/N',
        claveTipoAsentamiento: '01',
        tipoAsentamiento: 'COLONIA',
        asentamiento: '',
        codigoPostal: '',
        referenciasDomicilio: '',
        claveEstatusOperacion: '01',
        estatusOperacion: 'EN OPERACIÓN',
        claveNivelAtencion: '01',
        nivelAtencion: 'PRIMER NIVEL',
        claveEstratoUnidad: '03',
        estratoUnidad: 'URBANO',
        latitud: 19.4326,
        longitud: -99.1332,
        activo: true,
      });
    }
    setErrorMensaje('');
    setActiveTab('identificacion');
  }, [recordParaEditar, isOpen]);

  if (!isOpen) return null;

  const handleChange = (field: keyof CluesRecord, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrorMensaje('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMensaje('');

    const cleanClues = (formData.clues || '').trim().toUpperCase();
    if (!cleanClues) {
      setErrorMensaje('La clave CLUES es requerida.');
      setActiveTab('identificacion');
      return;
    }

    if (!formData.nombreUnidad?.trim()) {
      setErrorMensaje('El Nombre de la Unidad es requerido.');
      setActiveTab('identificacion');
      return;
    }

    if (!formData.nombreInstitucion?.trim()) {
      setErrorMensaje('El Nombre de la Institución es requerido.');
      setActiveTab('identificacion');
      return;
    }

    if (!formData.entidad?.trim()) {
      setErrorMensaje('La Entidad federativa es requerida.');
      setActiveTab('ubicacion');
      return;
    }

    if (!formData.municipio?.trim()) {
      setErrorMensaje('El Municipio es requerido.');
      setActiveTab('ubicacion');
      return;
    }

    const res = onGuardar({
      ...(formData as Omit<CluesRecord, 'fechaRegistro' | 'fechaActualizacion'>),
      clues: cleanClues,
      latitud: typeof formData.latitud === 'number' ? formData.latitud : parseFloat(String(formData.latitud || 0)) || 0,
      longitud: typeof formData.longitud === 'number' ? formData.longitud : parseFloat(String(formData.longitud || 0)) || 0,
    });

    if (!res.success) {
      setErrorMensaje(res.message);
    } else {
      onClose();
    }
  };

  type SeccionId = 'identificacion' | 'ubicacion' | 'clasificacion' | 'contacto' | 'geografia';
  const secciones: { id: SeccionId; label: string; icon: typeof Building2; campos: (keyof CluesRecord)[]; obligatorios?: number }[] = [
    { id: 'identificacion', label: 'Identificación e institución', icon: Building2, obligatorios: 3,
      campos: ['clues', 'claveInstitucion', 'nombreInstitucion', 'nombreUnidad', 'nombreComercial'] },
    { id: 'ubicacion', label: 'Ubicación y domicilio', icon: MapPin, obligatorios: 2,
      campos: ['claveEntidad', 'entidad', 'claveMunicipio', 'municipio', 'claveLocalidad', 'localidad', 'claveJurisdiccion', 'jurisdiccion',
        'claveTipoVialidad', 'tipoVialidad', 'vialidad', 'codigoPostal', 'numeroExterior', 'numeroInterior', 'tipoAsentamiento', 'asentamiento', 'referenciasDomicilio'] },
    { id: 'clasificacion', label: 'Clasificación y operación', icon: Activity,
      campos: ['claveTipoEstablecimiento', 'nombreTipoEstablecimiento', 'nombreTipologia', 'nombreSubtipologia', 'estatusOperacion', 'nivelAtencion', 'estratoUnidad'] },
    { id: 'contacto', label: 'Contacto y responsable', icon: User,
      campos: ['contactoNombre', 'contactoCargo', 'contactoTelefono', 'contactoCelular', 'contactoEmail', 'contactoFechaInicio'] as (keyof CluesRecord)[] },
    { id: 'geografia', label: 'Coordenadas', icon: Navigation, campos: ['latitud', 'longitud'] },
  ];
  const lleno = (c: keyof CluesRecord) => {
    const v = formData[c];
    return v !== undefined && v !== null && String(v).trim() !== '';
  };
  const OBLIGATORIOS: (keyof CluesRecord)[] = ['clues', 'nombreInstitucion', 'nombreUnidad', 'entidad', 'municipio'];
  const obligatoriosLlenos = OBLIGATORIOS.filter(lleno).length;
  const idxActual = secciones.findIndex((s) => s.id === activeTab);

  /* ── Estilos compartidos de las secciones del formulario ── */
  type Campo = keyof CluesRecord;
  const leyenda = 'px-1.5 text-xs font-bold uppercase tracking-wider text-[#0B2340] dark:text-[#8FBFE3]';
  const caja = 'rounded-2xl border border-slate-200 px-4 pb-5 pt-2 sm:px-5 dark:border-slate-700';
  const etiqueta = 'flex min-w-0 flex-col gap-1.5 text-[13px] font-bold text-slate-900 dark:text-white';
  const campo = 'w-full min-w-0 min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B2340] disabled:opacity-60 dark:border-slate-700 dark:bg-[#143A5E] dark:text-white dark:focus:ring-[#8FBFE3]';
  const ayuda = 'text-xs font-normal text-slate-500 dark:text-slate-400';
  const Req = () => <span className="text-rose-500">*</span>;
  const val = (k: Campo) => String((formData as Record<string, unknown>)[k as string] ?? '');
  const Par = ({ label, req, clave, nombre, phClave, phNombre, ancho = 'w-20' }: {
    label: string; req?: boolean; clave: Campo; nombre: Campo; phClave: string; phNombre: string; ancho?: string;
  }) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] font-bold text-slate-900 dark:text-white">
        {label} {req && <Req />}
      </span>
      <div className="flex min-h-[46px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:ring-2 focus-within:ring-[#0B2340] dark:border-slate-700 dark:bg-[#143A5E] dark:focus-within:ring-[#8FBFE3]">
        <input
          type="text"
          aria-label={`Clave ${label.toLowerCase()}`}
          value={val(clave)}
          onChange={(e) => handleChange(clave, e.target.value)}
          placeholder={phClave}
          className={`${ancho} shrink-0 border-0 border-r border-slate-200 bg-[#E8F2FA] px-3 text-sm font-semibold text-[#0B2340] focus:outline-none dark:border-slate-700 dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]`}
        />
        <input
          type="text"
          aria-label={label}
          value={val(nombre)}
          onChange={(e) => handleChange(nombre, e.target.value)}
          placeholder={phNombre}
          required={req}
          className="min-w-0 flex-1 border-0 bg-transparent px-3 text-[15px] text-slate-900 focus:outline-none dark:text-white"
        />
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="siil-clues-form relative w-full max-w-[1200px] bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col h-[90vh]">
        {/* Encabezado */}
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#0B2340] text-white">
            <Building2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-[240px] flex-1">
            <h2 className="siil-display text-xl text-slate-900">
              {esEdicion ? `Editar registro CLUES: ${formData.clues}` : 'Nuevo registro CLUES'}
            </h2>
            <p className="text-[13px] text-slate-500">
              Catálogo Único de Establecimientos de Salud — SIIL Fundación Carlos Slim
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario CLUES"
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Secciones del registro */}
        <nav aria-label="Secciones del registro" className="shrink-0 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3 md:w-60 md:overflow-y-auto md:border-b-0 md:border-r md:p-4 dark:bg-[#0D2A47]">
          <ol className="flex gap-1 md:flex-col">
            {secciones.map((s, i) => {
              const Icono = s.icon;
              const actual = activeTab === s.id;
              const llenos = s.campos.filter((c) => lleno(c)).length;
              const completa = llenos === s.campos.length;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(s.id)}
                    aria-current={actual ? 'step' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors cursor-pointer ${
                      actual ? 'bg-white shadow-xs dark:bg-[#143A5E]' : 'hover:bg-white/70 dark:hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${
                        actual
                          ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]'
                          : completa
                          ? 'bg-[#14365C] text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {completa && !actual ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : i + 1}
                    </span>
                    <span className="min-w-0 whitespace-nowrap md:whitespace-normal">
                      <span className={`flex items-center gap-1.5 text-[13px] font-bold leading-tight ${actual ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-slate-800'}`}>
                        <Icono className="hidden h-3.5 w-3.5 md:inline" aria-hidden="true" />
                        {s.label}
                      </span>
                      <span className="hidden text-xs text-slate-500 md:block">
                        {llenos} de {s.campos.length} capturados{s.obligatorios ? ` · ${s.obligatorios} obligatorios` : ''}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Error Banner */}
        {errorMensaje && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMensaje}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: IDENTIFICACIÓN E INSTITUCIÓN */}
          {activeTab === 'identificacion' && (
            <div className="flex flex-col gap-5">
              <fieldset className={caja}>
                <legend className={leyenda}>Clave CLUES</legend>
                <label className={`${etiqueta} lg:max-w-md`}>
                  <span>CLUES (clave única) <Req /></span>
                  <input
                    type="text"
                    disabled={esEdicion}
                    value={formData.clues || ''}
                    onChange={(e) => handleChange('clues', e.target.value.toUpperCase())}
                    placeholder="Ej. OASSA000211"
                    className={`${campo} font-mono font-bold uppercase`}
                    required
                  />
                  <span className={ayuda}>
                    {esEdicion ? 'La clave CLUES no se puede modificar una vez registrada.' : 'Identificador único e irrepetible; se conservan los ceros a la izquierda.'}
                  </span>
                </label>
              </fieldset>

              <fieldset className={caja}>
                <legend className={leyenda}>Institución</legend>
                {Par({ label: 'Institución', req: true, clave: 'claveInstitucion', nombre: 'nombreInstitucion', phClave: 'SSA', phNombre: 'Ej. IMSS BIENESTAR', ancho: 'w-24' })}
              </fieldset>

              <fieldset className={caja}>
                <legend className={leyenda}>Unidad médica</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                  <label className={etiqueta}>
                    <span>Nombre oficial de la unidad <Req /></span>
                    <input type="text" value={formData.nombreUnidad || ''} onChange={(e) => handleChange('nombreUnidad', e.target.value)}
                      placeholder="Ej. Hospital General Dr. Aurelio Valdivieso" className={campo} required />
                  </label>
                  <label className={etiqueta}>
                    Nombre comercial / popular
                    <input type="text" value={formData.nombreComercial || ''} onChange={(e) => handleChange('nombreComercial', e.target.value)}
                      placeholder="Ej. Hospital Valdivieso Oaxaca" className={campo} />
                  </label>
                </div>
              </fieldset>
            </div>
          )}

          {/* TAB 2: UBICACIÓN Y DOMICILIO */}
          {activeTab === 'ubicacion' && (
            <div className="flex flex-col gap-5">
              <fieldset className={caja}>
                <legend className={leyenda}>Entidad y municipio</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                  {Par({ label: 'Entidad federativa', req: true, clave: 'claveEntidad', nombre: 'entidad', phClave: '20', phNombre: 'Ej. Oaxaca' })}
                  {Par({ label: 'Municipio', req: true, clave: 'claveMunicipio', nombre: 'municipio', phClave: '067', phNombre: 'Ej. Oaxaca de Juárez' })}
                </div>
              </fieldset>

              <fieldset className={caja}>
                <legend className={leyenda}>Localidad y jurisdicción</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                  {Par({ label: 'Localidad', clave: 'claveLocalidad', nombre: 'localidad', phClave: '0001', phNombre: 'Ej. Oaxaca de Juárez' })}
                  {Par({ label: 'Jurisdicción sanitaria', clave: 'claveJurisdiccion', nombre: 'jurisdiccion', phClave: '01', phNombre: 'Ej. Valles Centrales' })}
                </div>
              </fieldset>

              <fieldset className={caja}>
                <legend className={leyenda}>Dirección y vialidad</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-6">
                  <div className="sm:col-span-6 lg:col-span-2">
                    {Par({ label: 'Tipo de vialidad', clave: 'claveTipoVialidad', nombre: 'tipoVialidad', phClave: '01', phNombre: 'Ej. CALLE', ancho: 'w-16' })}
                  </div>
                  <label className={`${etiqueta} sm:col-span-6 lg:col-span-4`}>
                    Nombre de la vialidad
                    <input type="text" value={formData.vialidad || ''} onChange={(e) => handleChange('vialidad', e.target.value)}
                      placeholder="Ej. Porfirio Díaz" className={campo} />
                  </label>
                  <label className={`${etiqueta} sm:col-span-2`}>
                    Número exterior
                    <input type="text" value={formData.numeroExterior || ''} onChange={(e) => handleChange('numeroExterior', e.target.value)}
                      placeholder="Ej. 400 o S/N" className={campo} />
                  </label>
                  <label className={`${etiqueta} sm:col-span-2`}>
                    Número interior
                    <input type="text" value={formData.numeroInterior || ''} onChange={(e) => handleChange('numeroInterior', e.target.value)}
                      placeholder="Ej. S/N, Piso 2" className={campo} />
                  </label>
                  <label className={`${etiqueta} sm:col-span-2`}>
                    Código postal
                    <input type="text" inputMode="numeric" value={formData.codigoPostal || ''} onChange={(e) => handleChange('codigoPostal', e.target.value)}
                      placeholder="Ej. 68050" className={`${campo} font-mono`} />
                  </label>
                  <label className={`${etiqueta} sm:col-span-2`}>
                    Tipo de asentamiento
                    <input type="text" value={formData.tipoAsentamiento || ''} onChange={(e) => handleChange('tipoAsentamiento', e.target.value)}
                      placeholder="Ej. COLONIA" className={campo} />
                  </label>
                  <label className={`${etiqueta} sm:col-span-4`}>
                    Nombre del asentamiento
                    <input type="text" value={formData.asentamiento || ''} onChange={(e) => handleChange('asentamiento', e.target.value)}
                      placeholder="Ej. Reforma" className={campo} />
                  </label>
                  <label className={`${etiqueta} sm:col-span-6`}>
                    Referencias del domicilio
                    <textarea rows={3} value={formData.referenciasDomicilio || ''} onChange={(e) => handleChange('referenciasDomicilio', e.target.value)}
                      placeholder="Ej. Frente a la Fuente de las 8 Regiones" className={`${campo} resize-y py-2.5`} />
                  </label>
                </div>
              </fieldset>
            </div>
          )}

          {/* TAB 3: CLASIFICACIÓN Y OPERACIÓN */}
          {activeTab === 'clasificacion' && (
            <div className="flex flex-col gap-5">
              <fieldset className={caja}>
                <legend className={leyenda}>Tipo de establecimiento y tipología</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                  <div className="lg:col-span-2">
                    {Par({ label: 'Tipo de establecimiento', clave: 'claveTipoEstablecimiento', nombre: 'nombreTipoEstablecimiento', phClave: '01', phNombre: 'Ej. HOSPITALIZACIÓN, CONSULTA EXTERNA' })}
                  </div>
                  {Par({ label: 'Tipología', clave: 'claveTipologia', nombre: 'nombreTipologia', phClave: '0101', phNombre: 'Ej. HOSPITAL GENERAL' })}
                  {Par({ label: 'Subtipología', clave: 'claveSubtipologia', nombre: 'nombreSubtipologia', phClave: '010101', phNombre: 'Ej. HOSPITAL GENERAL 60 O MÁS CAMAS', ancho: 'w-24' })}
                </div>
              </fieldset>

              <fieldset className={caja}>
                <legend className={leyenda}>Operación</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-3">
                  <label className={etiqueta}>
                    Estatus de operación
                    <select value={formData.estatusOperacion || 'EN OPERACIÓN'} onChange={(e) => handleChange('estatusOperacion', e.target.value)} className={`${campo} cursor-pointer`}>
                      <option value="EN OPERACIÓN">EN OPERACIÓN</option>
                      <option value="FUERA DE OPERACIÓN">FUERA DE OPERACIÓN</option>
                      <option value="EN CONSTRUCCIÓN">EN CONSTRUCCIÓN</option>
                      <option value="PENDIENTE DE ALTA">PENDIENTE DE ALTA</option>
                    </select>
                  </label>
                  <label className={etiqueta}>
                    Nivel de atención
                    <select value={formData.nivelAtencion || 'PRIMER NIVEL'} onChange={(e) => handleChange('nivelAtencion', e.target.value)} className={`${campo} cursor-pointer`}>
                      <option value="PRIMER NIVEL">PRIMER NIVEL</option>
                      <option value="SEGUNDO NIVEL">SEGUNDO NIVEL</option>
                      <option value="TERCER NIVEL">TERCER NIVEL</option>
                      <option value="NO APLICA">NO APLICA</option>
                    </select>
                  </label>
                  <label className={etiqueta}>
                    Estrato de la unidad
                    <select value={formData.estratoUnidad || 'URBANO'} onChange={(e) => handleChange('estratoUnidad', e.target.value)} className={`${campo} cursor-pointer`}>
                      <option value="URBANO">URBANO</option>
                      <option value="RURAL">RURAL</option>
                      <option value="MIXTO">MIXTO</option>
                    </select>
                  </label>
                </div>
              </fieldset>

              <fieldset className={caja}>
                <legend className={leyenda}>Estado en el catálogo SIIL</legend>
                <label className="flex cursor-pointer items-center gap-3">
                  <input type="checkbox" checked={formData.activo ?? true} onChange={(e) => handleChange('activo', e.target.checked)} className="peer sr-only" />
                  <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-[#00695F] peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-[#0B2340] dark:bg-slate-600" />
                  <span className="flex flex-col">
                    <span className="text-[15px] font-bold text-slate-900 dark:text-white">{formData.activo ?? true ? 'Habilitado' : 'Deshabilitado'}</span>
                    <span className={ayuda}>{formData.activo ?? true ? 'La unidad aparece en el catálogo y puede recibir envíos.' : 'La unidad queda inactiva y no se ofrece en nuevas operaciones.'}</span>
                  </span>
                </label>
              </fieldset>
            </div>
          )}

          {/* TAB 4: CONTACTO Y RESPONSABLE */}
          {activeTab === 'contacto' && (
            <div className="flex flex-col gap-5">
              <div className="flex items-start gap-3 rounded-2xl bg-[#E8F2FA] p-4 text-[13px] text-[#0B2340] dark:bg-white/10 dark:text-[#8FBFE3]">
                <User className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  <strong>Estos datos son opcionales.</strong> Si aún no los tienes, puedes dejarlos pendientes. Al cambiar al responsable, el anterior se guarda automáticamente en el historial de personal de la CLUES.
                </p>
              </div>

              <fieldset className={caja}>
                <legend className={leyenda}>Responsable de la unidad</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-2">
                  <label className={etiqueta}>
                    Nombre completo
                    <input type="text" value={formData.contactoNombre || ''} onChange={(e) => handleChange('contactoNombre', e.target.value)}
                      placeholder="Ej. Dra. Laura Méndez Ruiz" className={campo} />
                  </label>
                  <label className={etiqueta}>
                    Cargo
                    <input type="text" value={formData.contactoCargo || ''} onChange={(e) => handleChange('contactoCargo', e.target.value)}
                      placeholder="Ej. Director médico / Administrador" className={campo} />
                  </label>
                  <label className={etiqueta}>
                    Contacto desde
                    <input type="date" value={formData.contactoFechaInicio || ''} onChange={(e) => handleChange('contactoFechaInicio', e.target.value)}
                      className={campo} />
                  </label>
                </div>
              </fieldset>

              <fieldset className={caja}>
                <legend className={leyenda}>Medios de contacto</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className={etiqueta}>
                    Teléfono de oficina
                    <input type="tel" value={formData.contactoTelefono || ''} onChange={(e) => handleChange('contactoTelefono', e.target.value)}
                      placeholder="Ej. 55 5123 4567 ext. 102" className={campo} />
                  </label>
                  <label className={etiqueta}>
                    Celular
                    <input type="tel" value={formData.contactoCelular || ''} onChange={(e) => handleChange('contactoCelular', e.target.value)}
                      placeholder="Ej. 55 1234 5678" className={campo} />
                  </label>
                  <label className={`${etiqueta} sm:col-span-2 lg:col-span-1`}>
                    Correo electrónico
                    <input type="email" value={formData.contactoEmail || ''} onChange={(e) => handleChange('contactoEmail', e.target.value)}
                      placeholder="Ej. responsable@hospital.gob.mx" className={campo} />
                  </label>
                </div>
              </fieldset>
            </div>
          )}

          {/* TAB 5: GEORREFERENCIACIÓN */}
          {activeTab === 'geografia' && (
            <div className="flex flex-col gap-5">
              <fieldset className={caja}>
                <legend className={leyenda}>Coordenadas GPS</legend>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                  <label className={etiqueta}>
                    Latitud
                    <input type="number" step="any" value={formData.latitud !== undefined ? formData.latitud : ''}
                      onChange={(e) => handleChange('latitud', parseFloat(e.target.value) || 0)}
                      placeholder="Ej. 17.0854" className={`${campo} font-mono`} />
                  </label>
                  <label className={etiqueta}>
                    Longitud
                    <input type="number" step="any" value={formData.longitud !== undefined ? formData.longitud : ''}
                      onChange={(e) => handleChange('longitud', parseFloat(e.target.value) || 0)}
                      placeholder="Ej. -96.7145" className={`${campo} font-mono`} />
                  </label>
                  <p className={`${ayuda} sm:col-span-2`}>Usa números decimales; en México la longitud es negativa (ej. 17.0854, -96.7145).</p>
                </div>
              </fieldset>

              {/* Mapa de ubicación */}
              {(() => {
                const lat = Number(formData.latitud);
                const lon = Number(formData.longitud);
                const valido =
                  Number.isFinite(lat) && Number.isFinite(lon) && lat !== 0 && lon !== 0 &&
                  Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
                const d = 0.006;
                const bbox = [lon - d, lat - d * 0.7, lon + d, lat + d * 0.7].join(',');
                return (
                  <figure className="m-0 flex flex-col overflow-hidden rounded-2xl border border-slate-200">
                    {valido ? (
                      <iframe
                        title="Mapa de la ubicación de la unidad"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`}
                        loading="lazy"
                        className="block h-[clamp(260px,42vh,460px)] w-full border-0 bg-slate-100"
                      />
                    ) : (
                      <div className="grid h-[clamp(220px,36vh,400px)] place-items-center bg-slate-50 p-6 text-center dark:bg-[#0D2A47]">
                        <div>
                          <Navigation className="mx-auto mb-2 h-7 w-7 text-slate-400" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-700">Captura latitud y longitud válidas para ver el mapa</p>
                        </div>
                      </div>
                    )}
                    <figcaption className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-[#E8F2FA] px-4 py-3 dark:bg-[#0B2340]/10">
                      <Navigation className="h-4 w-4 text-[#0B2340] dark:text-[#8FBFE3]" aria-hidden="true" />
                      <span className="font-mono text-[13px] font-semibold text-slate-900">
                        GPS: {valido ? `${lat}, ${lon}` : 'sin coordenadas'}
                      </span>
                      <span className="flex-1" />
                      {valido && (
                        <a
                          href={`https://www.google.com/maps?q=${lat},${lon}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[13px] font-bold text-[#0B2340] hover:underline dark:text-[#8FBFE3]"
                        >
                          Ver en Google Maps ↗
                        </a>
                      )}
                    </figcaption>
                  </figure>
                );
              })()}
            </div>
          )}
        </form>
        </div>

        {/* Resumen del registro */}
        <aside aria-label="Resumen del registro" className="hidden w-72 shrink-0 flex-col gap-3 overflow-y-auto border-l border-slate-200 p-5 xl:flex">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Resumen del registro</p>
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="bg-[#0B2340] p-4 text-white">
              <p className="font-mono text-xs text-white/75">{formData.clues?.trim() || 'CLUES por capturar'}</p>
              <p className="siil-display mt-1 text-base leading-tight">{formData.nombreUnidad?.trim() || 'Nombre oficial de la unidad'}</p>
            </div>
            <dl className="flex flex-col gap-2.5 p-4">
              {[
                ['Institución', formData.nombreInstitucion],
                ['Entidad / municipio', [formData.entidad, formData.municipio].filter(Boolean).join(' · ')],
                ['Tipo de establecimiento', formData.nombreTipoEstablecimiento],
                ['Estatus de operación', formData.estatusOperacion],
                ['Responsable', formData.contactoNombre],
              ].map(([k, v]) => (
                <div key={k as string} className="min-w-0">
                  <dt className="text-[11px] text-slate-500">{k}</dt>
                  <dd className="text-[13px] font-semibold text-slate-900 break-words">{(v as string)?.toString().trim() || '—'}</dd>
                </div>
              ))}
            </dl>
          </div>
          {formData.latitud !== undefined && formData.longitud !== undefined && (
            <div className="rounded-2xl bg-[#E8F2FA] p-3.5 dark:bg-[#0B2340]/10">
              <p className="font-mono text-xs font-semibold text-slate-900">GPS: {formData.latitud}, {formData.longitud}</p>
              <a
                href={`https://www.google.com/maps?q=${formData.latitud},${formData.longitud}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-bold text-[#0B2340] hover:underline dark:text-[#8FBFE3]"
              >
                Ver en Google Maps ↗
              </a>
            </div>
          )}
          <p className="text-xs text-slate-500">
            Obligatorios: {obligatoriosLlenos} de {OBLIGATORIOS.length} capturados
          </p>
        </aside>
        </div>

        {/* Pie con navegación */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <span className="flex-1" />
          <button
            type="button"
            disabled={idxActual === 0}
            onClick={() => setActiveTab(secciones[idxActual - 1].id)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Sección anterior
          </button>
          <button
            type="button"
            disabled={idxActual === secciones.length - 1}
            onClick={() => setActiveTab(secciones[idxActual + 1].id)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
          >
            Sección siguiente <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] dark:bg-[#0B2340] transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{esEdicion ? 'Guardar Cambios' : 'Registrar CLUES'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
