/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigation } from '../../context/NavigationContext';
import { useSolicitudes } from '../../context/SolicitudesContext';
import {
  Users,
  ArrowLeft,
  Plus,
  Search,
  Building,
  FileCheck,
  FileText,
  Trash2,
  Edit,
  CheckCircle,
  X,
} from 'lucide-react';
import { CatalogHero, KpiTile, TARJETA, BTN_PRIMARIO, BTN_SECUNDARIO } from '../../components/catalogo/CatalogUI';

export interface ProveedorSIIL {
  id: string;
  razonSocial: string;
  nombreComercial: string;
  rfc: string;
  categoria: 'Insumos Médicos' | 'Equipamiento Tecnológico' | 'Logística y Transporte' | 'Consumibles Generales';
  contactoNombre: string;
  email: string;
  telefono: string;
  estado: 'Activo' | 'En Evaluación' | 'Suspendido';
}

const STORAGE_KEY_PROV = 'siil_proveedores_catalog_v1';

const DEFAULT_PROVEEDORES: ProveedorSIIL[] = [
  {
    id: 'PROV-001',
    razonSocial: 'Distribuidora Farmacéutica Nacional S.A. de C.V.',
    nombreComercial: 'Disrafarma México',
    rfc: 'DFN980312H54',
    categoria: 'Insumos Médicos',
    contactoNombre: 'Lic. Claudia Ramírez Vega',
    email: 'cramirez@disrafarma.mx',
    telefono: '55 5432 1098',
    estado: 'Activo',
  },
  {
    id: 'PROV-002',
    razonSocial: 'Tecnología Hospitalaria y Biomédica S.A.',
    nombreComercial: 'TecnoBio Salud',
    rfc: 'THB0506218W2',
    categoria: 'Equipamiento Tecnológico',
    contactoNombre: 'Ing. Fernando Torres Landa',
    email: 'ftorres@tecnobiosalud.org',
    telefono: '55 8765 4321',
    estado: 'Activo',
  },
  {
    id: 'PROV-003',
    razonSocial: 'Logística y Distribución de Carga Express S.A.',
    nombreComercial: 'Logística Express',
    rfc: 'LDC1109047K9',
    categoria: 'Logística y Transporte',
    contactoNombre: 'Lic. Marcela Morales Ruíz',
    email: 'mmorales@logisticaexpress.com',
    telefono: '81 2345 6789',
    estado: 'Activo',
  },
];

export const ProveedoresPage: React.FC = () => {
  const { navigate } = useNavigation();
  const { solicitudes } = useSolicitudes();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<string>('todos');

  const solicitudesPorProveedor = useMemo(() => {
    const m: Record<string, number> = {};
    solicitudes.forEach((s) => {
      if (s.proveedorId) m[s.proveedorId] = (m[s.proveedorId] || 0) + 1;
    });
    return m;
  }, [solicitudes]);

  const [proveedores, setProveedores] = useState<ProveedorSIIL[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROV);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_PROVEEDORES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROV, JSON.stringify(proveedores));
    } catch {
      // ignore
    }
  }, [proveedores]);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    razonSocial: '',
    nombreComercial: '',
    rfc: '',
    categoria: 'Insumos Médicos' as ProveedorSIIL['categoria'],
    contactoNombre: '',
    email: '',
    telefono: '',
    estado: 'Activo' as ProveedorSIIL['estado'],
  });
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({
      razonSocial: '',
      nombreComercial: '',
      rfc: '',
      categoria: 'Insumos Médicos',
      contactoNombre: '',
      email: '',
      telefono: '',
      estado: 'Activo',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prov: ProveedorSIIL) => {
    setEditingId(prov.id);
    setForm({
      razonSocial: prov.razonSocial,
      nombreComercial: prov.nombreComercial,
      rfc: prov.rfc,
      categoria: prov.categoria,
      contactoNombre: prov.contactoNombre,
      email: prov.email,
      telefono: prov.telefono,
      estado: prov.estado,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setProveedores(proveedores.map(p => p.id === editingId ? { ...p, ...form } : p));
      setSuccessToast(`Proveedor [${editingId}] actualizado exitosamente.`);
    } else {
      const newId = `PROV-${String(proveedores.length + 1).padStart(3, '0')}`;
      const newProv: ProveedorSIIL = { id: newId, ...form };
      setProveedores([newProv, ...proveedores]);
      setSuccessToast(`Proveedor [${newId}] registrado exitosamente.`);
    }
    setIsModalOpen(false);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`¿Está seguro de eliminar al proveedor "${name}"?`)) {
      setProveedores(proveedores.filter(p => p.id !== id));
      setSuccessToast(`Proveedor [${id}] eliminado correctamente.`);
      setTimeout(() => setSuccessToast(null), 4000);
    }
  };

  const filteredProveedores = proveedores.filter((p) => {
    const matchesSearch =
      p.razonSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.nombreComercial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.rfc.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategoria === 'todos' || p.categoria === selectedCategoria;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="siil-cat space-y-6 pb-12">
      <CatalogHero
        miga={['Gestión de Inventario', 'Catálogo de Proveedores']}
        chip={{ icon: Users, label: 'Proveedores autorizados' }}
        titulo="Catálogo de Proveedores"
        descripcion="Directorio institucional de proveedores autorizados, fabricantes, laboratorios y operadores logísticos del Sistema Integral de Inventario y Logística."
        acciones={
          <>
            <button type="button" onClick={() => navigate('dashboard')} className={BTN_SECUNDARIO}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Regresar al Dashboard
            </button>
            <button type="button" onClick={handleOpenCreate} className={BTN_PRIMARIO}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nuevo Proveedor
            </button>
          </>
        }
      />

      {successToast && (
        <div className="flex items-center justify-between rounded-2xl border border-[#BFE5DF] bg-[#E3F4F1] px-4 py-3 text-sm font-semibold text-[#00695F] dark:border-[#8FBFE3]/30 dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
          <span>{successToast}</span>
          <button type="button" onClick={() => setSuccessToast(null)} aria-label="Cerrar aviso" className="font-bold">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiTile icon={Users} tono="blue" valor={proveedores.length} label="Proveedores registrados" />
        <KpiTile icon={FileCheck} tono="teal" valor={proveedores.filter(p => p.estado === 'Activo').length} label="Estatus activos" />
        <KpiTile icon={Building} tono="violet" valor={4} label="Categorías autorizadas" />
        <KpiTile icon={FileText} tono="amber" valor={solicitudes.filter(s => s.proveedorId).length} label="Solicitudes vinculadas" />
      </div>

      {/* Main Content Card */}
      <div className={`${TARJETA} p-6 space-y-6`}>
        {/* Filters and search bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por razón social, nombre comercial o RFC..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedCategoria}
              onChange={(e) => setSelectedCategoria(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
            >
              <option value="todos">Todas las Categorías</option>
              <option value="Insumos Médicos">Insumos Médicos</option>
              <option value="Equipamiento Tecnológico">Equipamiento Tecnológico</option>
              <option value="Logística y Transporte">Logística y Transporte</option>
              <option value="Consumibles Generales">Consumibles Generales</option>
            </select>

            <span className="text-xs font-mono font-bold text-slate-500">
              {filteredProveedores.length} registros
            </span>
          </div>
        </div>

        {/* Table structure */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">ID / RFC</th>
                <th className="py-3 px-4">Razón Social y Comercial</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Contacto Principal</th>
                <th className="py-3 px-4">Solicitudes</th>
                <th className="py-3 px-4">Estatus</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredProveedores.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No se encontraron proveedores que coincidan con el filtro.
                  </td>
                </tr>
              ) : (
                filteredProveedores.map((prov) => (
                  <tr key={prov.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-[#0B2340]">{prov.id}</span>
                      <span className="block font-mono text-[10px] text-slate-400">{prov.rfc}</span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900 dark:text-white">{prov.razonSocial}</p>
                      <p className="text-[11px] text-slate-500">{prov.nombreComercial}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block whitespace-nowrap px-2.5 py-1 rounded-md text-[10px] font-bold bg-sky-50 dark:bg-sky-950/50 text-[#0B2340] border border-sky-200 dark:border-sky-800">
                        {prov.categoria}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{prov.contactoNombre}</p>
                      <p className="text-[10px] text-slate-500">{prov.email} · {prov.telefono}</p>
                    </td>
                    <td className="py-3 px-4">
                      {(solicitudesPorProveedor[prov.id] || 0) > 0 ? (
                        <button
                          type="button"
                          onClick={() => navigate('solicitudes')}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F2FA] px-2.5 py-1 text-[11px] font-bold text-[#0B2340] hover:bg-[#D6E8F6] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3] cursor-pointer transition-colors"
                        >
                          <FileText className="h-3 w-3" aria-hidden="true" />
                          {solicitudesPorProveedor[prov.id]} solicitud(es)
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        prov.estado === 'Activo'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : prov.estado === 'En Evaluación'
                          ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                          : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          prov.estado === 'Activo' ? 'bg-emerald-500' : prov.estado === 'En Evaluación' ? 'bg-amber-500' : 'bg-rose-500'
                        }`} />
                        {prov.estado}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(prov)}
                        aria-label={`Editar ${prov.razonSocial}`}
                        className="grid h-9 w-9 place-items-center rounded-lg bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 dark:hover:bg-sky-900 text-[#0B2340] font-semibold transition-colors cursor-pointer"
                        title="Editar proveedor"
                      >
                        <Edit className="w-3.5 h-3.5 inline" />
                      </button>
                      <button
                        onClick={() => handleDelete(prov.id, prov.razonSocial)}
                        aria-label={`Eliminar ${prov.razonSocial}`}
                        className="grid h-9 w-9 place-items-center rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900 text-rose-600 font-semibold transition-colors cursor-pointer"
                        title="Eliminar proveedor"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Proveedor (Crear / Editar) */}
      {isModalOpen && (() => {
        const campo = 'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B2340] dark:bg-[#143A5E] dark:focus:ring-[#0B2340]';
        const etiqueta = 'flex flex-col gap-1.5 text-[13px] font-bold text-slate-900';
        const leyenda = 'px-1.5 text-xs font-bold uppercase tracking-wider text-[#0B2340] dark:text-[#8FBFE3]';
        const categorias: ProveedorSIIL['categoria'][] = ['Insumos Médicos', 'Equipamiento Tecnológico', 'Logística y Transporte', 'Consumibles Generales'];
        const estatus: { v: ProveedorSIIL['estado']; punto: string }[] = [
          { v: 'Activo', punto: 'bg-[#14365C]' },
          { v: 'En Evaluación', punto: 'bg-[#C77700]' },
          { v: 'Suspendido', punto: 'bg-[#C62828]' },
        ];
        const obligatorios = [form.razonSocial, form.rfc].filter((x) => x.trim()).length;
        const seleccion = (on: boolean) =>
          on
            ? 'border-2 border-[#0B2340] bg-[#E8F2FA] text-[#0B2340] dark:border-[#0B2340] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]'
            : 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:bg-[#143A5E] dark:hover:bg-[#1A4670]';
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSubmit}
            className="relative flex max-h-[90vh] w-full max-w-[1100px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:bg-[#10304F]"
          >
            {/* Encabezado */}
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-6 py-4">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#0B2340] text-white">
                <Building className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-[240px] flex-1">
                <h2 className="siil-display text-xl text-slate-900">
                  {editingId ? `Editar proveedor (${editingId})` : 'Registrar nuevo proveedor'}
                </h2>
                <p className="text-[13px] text-slate-500">Catálogo de Proveedores · SIIL Fundación Carlos Slim</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Cerrar formulario de proveedor"
                className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex min-h-0 flex-1">
              <div className="flex min-w-0 flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">
                <fieldset className="rounded-2xl border border-slate-200 px-4 pb-5 pt-3">
                  <legend className={leyenda}>1 · Datos de la empresa</legend>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <label className={`${etiqueta} md:col-span-12`}>
                      Razón social *
                      <input type="text" required value={form.razonSocial}
                        onChange={(e) => setForm({ ...form, razonSocial: e.target.value })}
                        placeholder="Ej. Distribuidora Médica S.A. de C.V." className={campo} />
                    </label>
                    <label className={`${etiqueta} md:col-span-7`}>
                      Nombre comercial
                      <input type="text" required value={form.nombreComercial}
                        onChange={(e) => setForm({ ...form, nombreComercial: e.target.value })}
                        placeholder="Ej. Dismed" className={campo} />
                    </label>
                    <label className={`${etiqueta} md:col-span-5`}>
                      RFC *
                      <input type="text" required value={form.rfc} maxLength={13}
                        onChange={(e) => setForm({ ...form, rfc: e.target.value.toUpperCase() })}
                        placeholder="DME010101XYZ" className={`${campo} font-mono tracking-wider`} />
                    </label>
                    <div className="flex flex-col gap-2 md:col-span-12" role="radiogroup" aria-label="Categoría">
                      <span className="text-[13px] font-bold text-slate-900">Categoría</span>
                      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                        {categorias.map((c) => (
                          <button key={c} type="button" role="radio" aria-checked={form.categoria === c}
                            onClick={() => setForm({ ...form, categoria: c })}
                            className={`min-h-[52px] rounded-2xl px-3 py-2 text-left text-[13px] font-bold transition-colors cursor-pointer ${seleccion(form.categoria === c)}`}>
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 md:col-span-12" role="radiogroup" aria-label="Estatus">
                      <span className="text-[13px] font-bold text-slate-900">Estatus</span>
                      <div className="flex flex-wrap gap-2">
                        {estatus.map((s) => (
                          <button key={s.v} type="button" role="radio" aria-checked={form.estado === s.v}
                            onClick={() => setForm({ ...form, estado: s.v })}
                            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-colors cursor-pointer ${seleccion(form.estado === s.v)}`}>
                            <span className={`h-2 w-2 rounded-full ${s.punto}`} aria-hidden="true" />
                            {s.v}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </fieldset>

                <fieldset className="rounded-2xl border border-slate-200 px-4 pb-5 pt-3">
                  <legend className={leyenda}>2 · Contacto principal</legend>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <label className={`${etiqueta} md:col-span-12`}>
                      Nombre del contacto
                      <input type="text" required value={form.contactoNombre}
                        onChange={(e) => setForm({ ...form, contactoNombre: e.target.value })}
                        placeholder="Ej. Lic. Ana María Gómez" className={campo} />
                    </label>
                    <label className={`${etiqueta} md:col-span-7`}>
                      Correo electrónico
                      <input type="email" required value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="contacto@empresa.com" className={campo} />
                    </label>
                    <label className={`${etiqueta} md:col-span-5`}>
                      Teléfono
                      <input type="tel" required value={form.telefono}
                        onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                        placeholder="55 1234 5678" className={campo} />
                    </label>
                  </div>
                </fieldset>
              </div>

              {/* Resumen */}
              <aside aria-label="Resumen del proveedor" className="hidden w-72 shrink-0 flex-col gap-3 overflow-y-auto border-l border-slate-200 p-5 xl:flex">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Resumen del proveedor</p>
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="bg-[#0B2340] p-4 text-white">
                    <p className="font-mono text-xs text-white/75">{form.rfc.trim() || 'RFC por capturar'}</p>
                    <p className="siil-display mt-1 text-base leading-tight break-words">{form.razonSocial.trim() || 'Razón social del proveedor'}</p>
                  </div>
                  <dl className="flex flex-col gap-2.5 p-4">
                    {[
                      ['Nombre comercial', form.nombreComercial],
                      ['Categoría', form.categoria],
                      ['Estatus', form.estado],
                      ['Contacto', form.contactoNombre],
                      ['Correo / teléfono', [form.email, form.telefono].filter(Boolean).join(' · ')],
                    ].map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="text-[11px] text-slate-500">{k}</dt>
                        <dd className="text-[13px] font-semibold text-slate-900 break-words">{v.trim() || '—'}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <p className="rounded-2xl bg-[#E8F2FA] p-3.5 text-xs text-slate-900 dark:bg-[#0B2340]/10">
                  Obligatorios: {obligatorios} de 2 capturados (razón social y RFC)
                </p>
              </aside>
            </div>

            {/* Pie */}
            <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200 px-6 py-3.5">
              <button type="button" onClick={() => setIsModalOpen(false)}
                className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                Cancelar
              </button>
              <span className="flex-1" />
              <button type="submit"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] dark:bg-[#0B2340] transition-colors cursor-pointer">
                <CheckCircle className="h-4 w-4" aria-hidden="true" />
                {editingId ? 'Guardar cambios' : 'Registrar proveedor'}
              </button>
            </div>
          </form>
        </div>
        );
      })()}
    </div>
  );
};
