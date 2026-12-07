/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigation } from '../../context/NavigationContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  Settings,
  ArrowLeft,
  Palette,
  Shield,
  Building2,
  Sliders,
  Clock,
  Info,
  Sun,
  Moon,
  Check,
  Eye,
  Layers,
  UserCheck,
} from 'lucide-react';
import { CuentasAccesoPanel } from './components/CuentasAccesoPanel';

export const AdminPage: React.FC = () => {
  const { navigate } = useNavigation();
  const { theme, setTheme } = useTheme();
  const { switchProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'themes' | 'cuentas' | 'roles' | 'sedes' | 'system'>('themes');

  // Estado para lista de responsables asignados a cada uno de los 5 perfiles SIIL
  const [assignedUsersList, setAssignedUsersList] = useState<Record<string, Array<{ id: string; name: string; email: string; department: string; phone: string }>>>(() => {
    try {
      const saved = localStorage.getItem('siil_assigned_profile_users_list_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      '1. Solicitantes': [
        { id: 'usr-1', name: 'Dra. María Elena Garza', email: 'mgarza@salud.gob.mx', department: 'Jurisdicción Sanitaria VI Irapuato', phone: '462 555 0142' },
        { id: 'usr-2', name: 'Dr. Carlos Alberto Soto', email: 'csoto@salud.gob.mx', department: 'Hospital Comunitario Abasolo', phone: '429 555 0199' },
      ],
      '2. Responsables de almacén': [
        { id: 'usr-3', name: 'Ing. Roberto Carlos Mendoza', email: 'rmendoza@fundacioncarlosslim.org', department: 'Almacén Central SIIL', phone: '55 5250 8011' },
      ],
      '3. Coordinadores y validadores': [
        { id: 'usr-4', name: 'Dra. Sofía Valenzuela R.', email: 'svalenzuela@fundacioncarlosslim.org', department: 'Dirección Médica y Validación', phone: '55 5250 8022' },
      ],
      '4. Responsables de logística': [
        { id: 'usr-5', name: 'Lic. Alejandro Morales Cruz', email: 'amorales@fundacioncarlosslim.org', department: 'Área de Logística y Distribución', phone: '55 5250 8033' },
      ],
      '5. Administradores SIIL': [
        { id: 'usr-6', name: 'Ing. Enrique Juárez Mora', email: 'ejmora@fundacioncarlosslim.org', department: 'Administración General SIIL', phone: '55 5250 8000' },
      ],
    };
  });

  const [addingProfileKey, setAddingProfileKey] = useState<string | null>(null);
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', department: '', phone: '' });
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleOpenAddUser = (profileTitle: string) => {
    setAddingProfileKey(profileTitle);
    setNewUserForm({ name: '', email: '', department: '', phone: '' });
  };

  const handleSaveNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingProfileKey) return;
    const currentList = assignedUsersList[addingProfileKey] || [];
    const newUser = {
      id: `usr-${Date.now()}`,
      ...newUserForm,
    };
    const updatedList = [...currentList, newUser];
    const updatedRecord = {
      ...assignedUsersList,
      [addingProfileKey]: updatedList,
    };
    setAssignedUsersList(updatedRecord);
    try {
      localStorage.setItem('siil_assigned_profile_users_list_v2', JSON.stringify(updatedRecord));
    } catch {
      // ignore
    }
    setSuccessToast(`Responsable [${newUser.name}] agregado exitosamente al perfil [${addingProfileKey}]`);
    setAddingProfileKey(null);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleRemoveUser = (profileTitle: string, userId: string) => {
    const currentList = assignedUsersList[profileTitle] || [];
    const updatedList = currentList.filter(u => u.id !== userId);
    const updatedRecord = {
      ...assignedUsersList,
      [profileTitle]: updatedList,
    };
    setAssignedUsersList(updatedRecord);
    try {
      localStorage.setItem('siil_assigned_profile_users_list_v2', JSON.stringify(updatedRecord));
    } catch {
      // ignore
    }
    setSuccessToast(`Responsable eliminado del perfil [${profileTitle}]`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleSimulateUser = (profileTitle: string, userObj: { name: string; email: string; department: string }) => {
    switchProfile(profileTitle, {
      name: userObj.name,
      email: userObj.email,
      department: userObj.department,
    });
    navigate('dashboard');
  };

  // Definición de las dos tarjetas visuales requeridas
  const themeCards = [
    {
      id: 'original' as const,
      name: 'Claro Institucional',
      subtitle: 'Estilo clásico FCS',
      icon: Sun,
      description: 'Aspecto limpio y diáfano con azul institucional FCS, fondos blancos nítidos y lectura equilibrada.',
      bgClass: 'bg-white',
      borderClass: 'border-slate-300',
      badgeClass: 'bg-sky-50 text-[#0B2340] border-sky-200',
      colors: [
        { label: 'Fondo', hex: '#ffffff', border: true },
        { label: 'Fondo Secundario', hex: '#f1f5f9', border: true },
        { label: 'Azul FCS', hex: '#0B2340', border: false },
        { label: 'Texto', hex: '#0f172a', border: false },
        { label: 'Bordes', hex: '#cbd5e1', border: false },
        { label: 'Selección', hex: '#bae6fd', border: false },
      ],
    },
    {
      id: 'dark' as const,
      name: 'Oscuro',
      subtitle: 'Contraste nocturno',
      icon: Moon,
      description: 'Paleta nocturna de alta concentración para entornos con iluminación reducida o trabajo en campo.',
      bgClass: 'bg-[#0b1329]',
      borderClass: 'border-slate-700',
      badgeClass: 'bg-slate-800 text-sky-400 border-slate-700',
      colors: [
        { label: 'Fondo', hex: '#0b1329', border: true },
        { label: 'Fondo Secundario', hex: '#111e38', border: true },
        { label: 'Azul Acento', hex: '#8FBFE3', border: false },
        { label: 'Texto', hex: '#f8fafc', border: false },
        { label: 'Bordes', hex: '#1e293b', border: false },
        { label: 'Resaltado', hex: '#14365C', border: false },
      ],
    },
  ];

  // Tokens de Claro Institucional para la tabla resumen
  const colorTokens = [
    { prop: 'Fondo Principal', variable: '--theme-fondo', hex: '#ffffff', role: 'Fondo de la vista y cuerpo general' },
    { prop: 'Fondo Secundario', variable: '--theme-fondo-secundario', hex: '#f1f5f9', role: 'Tarjetas KPI, cabeceras de tabla, paneles de filtros' },
    { prop: 'Color Institucional', variable: '--theme-principal', hex: '#0B2340', role: 'Botones de acción, enlaces activos, badges primarios' },
    { prop: 'Texto Primario', variable: '--theme-texto-principal', hex: '#0f172a', role: 'Encabezados, títulos de tickets e IDs' },
    { prop: 'Texto Secundario', variable: '--theme-texto-secundario', hex: '#334155', role: 'Descripciones, fechas, subtítulos y contadores' },
    { prop: 'Bordes', variable: '--theme-borde', hex: '#cbd5e1', role: 'Separadores de filas, recuadros y bordes de inputs' },
    { prop: 'Selección', variable: '::selection', hex: '#bae6fd', role: 'Resaltado de texto seleccionado' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-[var(--theme-superficie)] border border-[var(--theme-borde)] rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-[#0B2340] dark:bg-sky-950/40 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
              <Settings className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Configuración
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-xs font-mono text-slate-500">
                  /administracion
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-white tracking-tight">
                Administración del Sistema
              </h1>
              <p className="mt-2 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                Configuración general de parámetros, personalización de temas institucionales, perfiles y conectores del SIIL.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            Regresar al Dashboard
          </button>
        </div>

        {/* Status Notice */}
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-xl border-amber-100 dark:border-amber-900/30">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Módulo en fase de estructuración base (Versión 1.0.0)
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300/90 mt-0.5">
                La subsección de Temas y Apariencia se encuentra activa y conectada directamente al contexto del ThemeProvider.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-medium text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/50 px-2.5 py-1 rounded-md self-start sm:self-auto flex-shrink-0">
            Versión 1.0.0
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('themes')}
          className={`flex shrink-0 whitespace-nowrap items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'themes'
              ? 'bg-[#0B2340] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Temas y Apariencia</span>
        </button>

        <button
          onClick={() => setActiveTab('cuentas')}
          className={`flex shrink-0 whitespace-nowrap items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'cuentas'
              ? 'bg-[#0B2340] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Cuentas de acceso</span>
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          className={`flex shrink-0 whitespace-nowrap items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'roles'
              ? 'bg-[#0B2340] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Perfiles de Usuarios SIIL</span>
        </button>

        <button
          onClick={() => setActiveTab('sedes')}
          className={`flex shrink-0 whitespace-nowrap items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'sedes'
              ? 'bg-[#0B2340] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Sedes y Almacenes</span>
        </button>

        <button
          onClick={() => setActiveTab('system')}
          className={`flex shrink-0 whitespace-nowrap items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'system'
              ? 'bg-[#0B2340] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Parámetros Globales</span>
        </button>
      </div>

      {activeTab === 'cuentas' && <CuentasAccesoPanel />}

      {/* SUBSECCIÓN: Temas y Apariencia */}
      {activeTab === 'themes' && (
        <section className="bg-[var(--theme-superficie)] border border-[var(--theme-borde)] rounded-2xl p-6 sm:p-8 shadow-xs space-y-8">
          {/* Header de la subsección */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#0B2340]" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Temas y Apariencia
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Haz clic sobre cualquiera de las tarjetas para aplicar instantáneamente el tema a toda la plataforma a través de ThemeProvider.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-50 dark:bg-slate-800/80 px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              <Eye className="w-4 h-4 text-[#0B2340]" />
              <span>Atributo DOM:</span>
              <span className="font-mono font-semibold text-[#0B2340]">
                [data-theme="{theme}"]
              </span>
            </div>
          </div>

          {/* Dos tarjetas visuales ('Claro Institucional' y 'Oscuro') */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {themeCards.map((card) => {
              const isSelected = theme === card.id;
              const Icon = card.icon;

              return (
                <div
                  key={card.id}
                  onClick={() => setTheme(card.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setTheme(card.id);
                    }
                  }}
                  className={`group relative cursor-pointer rounded-2xl border p-6 transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#0B2340] bg-sky-50/30 dark:bg-sky-950/20 shadow-md ring-2 ring-[#0B2340]'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50'
                  }`}
                  aria-label={`Seleccionar tema ${card.name}`}
                  aria-pressed={isSelected}
                >
                  <div className="space-y-4">
                    {/* Header de la tarjeta */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm shadow-xs ${
                            card.id === 'original'
                              ? 'bg-sky-100 text-[#0B2340]'
                              : 'bg-slate-800 text-sky-400'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{card.name}</span>
                          </h3>
                          <p className="text-xs text-slate-500 font-medium">
                            {card.subtitle}
                          </p>
                        </div>
                      </div>

                      {isSelected ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B2340] text-white text-xs font-semibold shadow-xs">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Activo</span>
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-400 group-hover:text-[#0B2340] transition-colors">
                          Aplicar tema
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {card.description}
                    </p>

                    {/* Previsualización visual de la interfaz */}
                    <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pb-2 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Previsualización de Interfaz
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          UI Mockup
                        </span>
                      </div>

                      {/* Mini mockup elements */}
                      <div className="flex items-center gap-2 pt-1">
                        <div
                          className="h-6 px-2.5 rounded-md text-[11px] font-medium flex items-center justify-center shadow-xs"
                          style={{
                            backgroundColor: card.id === 'original' ? '#0B2340' : '#8FBFE3',
                            color: card.id === 'original' ? '#ffffff' : '#0f172a',
                          }}
                        >
                          Botón Primario
                        </div>
                        <div
                          className="h-6 px-2.5 rounded-md text-[11px] font-medium flex items-center justify-center border"
                          style={{
                            backgroundColor: card.id === 'original' ? '#f1f5f9' : '#111e38',
                            color: card.id === 'original' ? '#0f172a' : '#f8fafc',
                            borderColor: card.id === 'original' ? '#cbd5e1' : '#1e293b',
                          }}
                        >
                          Tarjeta / Panel
                        </div>
                      </div>
                    </div>

                    {/* Previsualización de Colores (Palette Swatches) */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Previsualización de Colores:
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {card.colors.map((color, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-white/70 dark:bg-slate-950/50"
                          >
                            <span
                              className={`w-4 h-4 rounded-md flex-shrink-0 shadow-xs ${
                                color.border ? 'border border-slate-300 dark:border-slate-700' : ''
                              }`}
                              style={{ backgroundColor: color.hex }}
                              title={`${color.label}: ${color.hex}`}
                            />
                            <div className="min-w-0 leading-tight">
                              <p className="text-[10px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                                {color.label}
                              </p>
                              <p className="text-[9px] font-mono text-slate-400 truncate">
                                {color.hex}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Footer de acción de la tarjeta */}
                  <div className="mt-5 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 text-[11px]">
                      {isSelected ? 'Tema actualmente aplicado' : 'Haz clic para aplicar'}
                    </span>
                    <span className="font-semibold text-xs text-[#0B2340] group-hover:underline">
                      {isSelected ? 'Seleccionado' : 'Seleccionar'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tabla Resumen de Colores de la paleta oficial Claro Institucional */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0B2340]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Tabla Resumen de Colores · Claro Institucional
              </h3>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Propiedad</th>
                    <th className="py-3 px-4">Variable CSS</th>
                    <th className="py-3 px-4">Código Hex / Muestra</th>
                    <th className="py-3 px-4">Rol en la Interfaz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {colorTokens.map((token) => (
                    <tr
                      key={token.variable}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {token.prop}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#0B2340]">
                        {token.variable}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/10 shadow-xs"
                            style={{ backgroundColor: token.hex }}
                          />
                          {token.hex}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {token.role}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SUBSECCIÓN: Perfiles de Usuarios SIIL */}
      {activeTab === 'roles' && (
        <div className="bg-[var(--theme-superficie)] border border-[var(--theme-borde)] rounded-2xl p-6 sm:p-8 shadow-xs space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-lg">
                <Shield className="w-5 h-5 text-[#0B2340]" />
                <h2>Perfiles de Usuarios SIIL</h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Clasificación institucional oficial del Sistema Integral de Inventario y Logística (SIIL) para gobernanza de accesos, permisos operativos y trazabilidad de funciones.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-950/50 text-[#0B2340] dark:text-sky-400 border border-sky-200 dark:border-sky-800 text-xs font-semibold">
              5 Perfiles Oficiales SIIL
            </span>
          </div>

          {/* Tarjetas reutilizables para los 5 Perfiles SIIL */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: '1. Solicitantes',
                subtitle: 'Unidades Operativas y Sedes',
                description: 'Personal operativo encargado de solicitar insumos y dar seguimiento a sus requerimientos de abasto en campo.',
                scope: 'Unidades médicas, centros de salud y sedes operativas de Fundación Carlos Slim',
                icon: Building2,
                functions: [
                  'Registran solicitudes de insumos.',
                  'Consultan el avance de sus solicitudes.',
                  'Consultan sus envíos y entregas.',
                  'Confirman la recepción de pedidos.',
                ],
              },
              {
                title: '2. Responsables de almacén',
                subtitle: 'Gestión Física y Existencias',
                description: 'Control físico de almacenes, entradas, salidas, trazabilidad de lotes y preparación de pedidos autorizados.',
                scope: 'Almacén Central SIIL y Almacenes Satelitales de Sedes',
                icon: Layers,
                functions: [
                  'Consultan y actualizan existencias.',
                  'Registran ingresos de inventario.',
                  'Gestionan lotes, series y caducidades.',
                  'Preparan pedidos autorizados.',
                  'Consultan el Catálogo Maestro.',
                  'Registran movimientos y ajustes permitidos.',
                ],
              },
              {
                title: '3. Coordinadores y validadores',
                subtitle: 'Validación y Dictamen Logístico',
                description: 'Revisión técnica, validación de disponibilidad y autorización o dictamen de solicitudes de abasto.',
                scope: 'Dirección Médica y Coordinación Operativa SIIL',
                icon: Shield,
                functions: [
                  'Revisan solicitudes.',
                  'Validan disponibilidad de inventario.',
                  'Emiten dictámenes logísticos.',
                  'Autorizan solicitudes.',
                  'Rechazan solicitudes con justificación.',
                  'Devuelven solicitudes para corrección.',
                  'Consultan bitácoras de autorización.',
                ],
              },
              {
                title: '4. Responsables de logística',
                subtitle: 'Despacho y Cadena de Suministro',
                description: 'Coordinación de empaque, asignación de guías de paquetería, transportistas y seguimiento en ruta.',
                scope: 'Área de Logística y Distribución SIIL',
                icon: Sliders,
                functions: [
                  'Generan órdenes de preparación.',
                  'Coordinan el surtido y empaque.',
                  'Registran guías y transportistas.',
                  'Confirman despachos.',
                  'Actualizan el seguimiento del envío.',
                  'Registran incidencias logísticas.',
                  'Gestionan entregas y recepciones.',
                ],
              },
              {
                title: '5. Administradores SIIL',
                subtitle: 'Control Integral y Gobernanza',
                description: 'Administración total del sistema, gestión de usuarios, perfiles, catálogos, parámetros globales y auditoría.',
                scope: 'Administración General del Sistema SIIL',
                icon: Settings,
                functions: [
                  'Tienen control integral del sistema.',
                  'Gestionan usuarios y perfiles.',
                  'Configuran permisos.',
                  'Administran catálogos, almacenes y sedes.',
                  'Configuran parámetros globales.',
                  'Consultan auditoría y bitácoras.',
                  'Pueden realizar acciones administrativas y autorizar bajas cuando corresponda.',
                ],
              },
            ].map((profile, idx) => {
              const Icon = profile.icon;
              const assignedList = assignedUsersList[profile.title] || [];
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-6 flex flex-col justify-between space-y-4 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#0B2340] dark:bg-sky-950 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        Perfil institucional SIIL
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {profile.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        {profile.subtitle}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {profile.description}
                    </p>

                    {/* Lista de Responsables Asignados */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          Responsables ({assignedList.length}):
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenAddUser(profile.title)}
                          className="inline-flex items-center gap-1 text-[#0B2340] hover:underline font-semibold text-[11px]"
                        >
                          <span>+ Agregar</span>
                        </button>
                      </div>

                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {assignedList.length === 0 ? (
                          <p className="text-[11px] text-slate-400 italic p-2 bg-white dark:bg-slate-950 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center">
                            Sin responsables asignados.
                          </p>
                        ) : (
                          assignedList.map((usr) => (
                            <div
                              key={usr.id}
                              className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-2xs"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                    {usr.name}
                                  </p>
                                  <p className="text-[10px] text-slate-500 truncate">
                                    {usr.email}
                                  </p>
                                  <p className="text-[10px] text-slate-400 truncate">
                                    {usr.department} {usr.phone ? `· ${usr.phone}` : ''}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleSimulateUser(profile.title, usr)}
                                    className="px-2 py-1 bg-sky-50 dark:bg-sky-950 text-[#0B2340] hover:bg-sky-100 rounded text-[10px] font-semibold transition-colors"
                                    title="Simular sesión como este usuario"
                                  >
                                    Simular
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveUser(profile.title, usr.id)}
                                    className="px-1.5 py-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded text-[10px] font-semibold transition-colors"
                                    title="Quitar responsable"
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                        Funciones Principales:
                      </span>
                      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
                        {profile.functions.map((fn, fIdx) => (
                          <li key={fIdx} className="leading-snug">
                            {fn}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block truncate" title={profile.scope}>
                      Ámbito: {profile.scope}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Toast Notification */}
          {successToast && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center justify-between">
              <span>{successToast}</span>
              <button onClick={() => setSuccessToast(null)} className="text-emerald-600 hover:text-emerald-900">×</button>
            </div>
          )}

          {/* Modal de Agregar Responsable */}
          {addingProfileKey && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Agregar Nuevo Responsable
                    </h3>
                    <p className="text-xs text-slate-500">
                      Perfil: <strong className="text-[#0B2340]">{addingProfileKey}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => setAddingProfileKey(null)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleSaveNewUser} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Nombre Completo</label>
                    <input
                      type="text"
                      required
                      value={newUserForm.name}
                      onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                      placeholder="Ej. Dr. Juan Pérez Gómez"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Correo Electrónico Institucional</label>
                    <input
                      type="email"
                      required
                      value={newUserForm.email}
                      onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                      placeholder="ejemplo@fundacioncarlosslim.org"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Departamento / Sede</label>
                    <input
                      type="text"
                      required
                      value={newUserForm.department}
                      onChange={(e) => setNewUserForm({ ...newUserForm, department: e.target.value })}
                      placeholder="Ej. Almacén Central / Jurisdicción"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Teléfono / Celular de Oficina</label>
                    <input
                      type="text"
                      value={newUserForm.phone}
                      onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                      placeholder="Ej. 55 1234 5678"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
                    />
                  </div>

                  <div className="pt-3 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setAddingProfileKey(null)}
                      className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white font-bold shadow-xs"
                    >
                      Guardar Responsable
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Matriz de Permisos */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#0B2340]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Matriz de Permisos por Perfil SIIL
              </h3>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Perfil Institucional SIIL</th>
                    <th className="py-3 px-4 text-center">Lectura</th>
                    <th className="py-3 px-4 text-center">Creación</th>
                    <th className="py-3 px-4 text-center">Edición</th>
                    <th className="py-3 px-4 text-center">Autorización</th>
                    <th className="py-3 px-4 text-center">Administración</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {[
                    { name: '1. Solicitantes', p: { r: true, c: true, e: false, a: false, adm: false } },
                    { name: '2. Responsables de almacén', p: { r: true, c: true, e: true, a: false, adm: false } },
                    { name: '3. Coordinadores y validadores', p: { r: true, c: true, e: true, a: true, adm: false } },
                    { name: '4. Responsables de logística', p: { r: true, c: true, e: true, a: true, adm: false } },
                    { name: '5. Administradores SIIL', p: { r: true, c: true, e: true, a: true, adm: true } },
                  ].map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {row.name}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {row.p.r ? <span className="text-emerald-600 font-bold">✔</span> : <span className="text-slate-300">·</span>}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {row.p.c ? <span className="text-emerald-600 font-bold">✔</span> : <span className="text-slate-300">·</span>}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {row.p.e ? <span className="text-emerald-600 font-bold">✔</span> : <span className="text-slate-300">·</span>}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {row.p.a ? <span className="text-emerald-600 font-bold">✔</span> : <span className="text-slate-300">·</span>}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {row.p.adm ? <span className="text-emerald-600 font-bold">✔</span> : <span className="text-slate-300">·</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sedes' && (
        <div className="bg-[var(--theme-superficie)] border border-[var(--theme-borde)] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-[#0f172a] dark:text-white font-semibold">
            <Building2 className="w-5 h-5 text-[#0B2340]" />
            <h2>Catálogo de Sedes Operativas y Almacenes</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Estructura base para la parametrización de almacenes centrales, almacenes satelitales y centros de atención comunitaria de Fundación Carlos Slim.
          </p>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-500 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
            <span>
              La carga y sincronización de sedes operativas se habilitará en la versión 0.2.0 al integrar el Catálogo Maestro de Ubicaciones.
            </span>
          </div>
        </div>
      )}

      {activeTab === 'system' && (
        <div className="bg-[var(--theme-superficie)] border border-[var(--theme-borde)] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-[#0f172a] dark:text-white font-semibold">
            <Sliders className="w-5 h-5 text-[#0B2340]" />
            <h2>Parámetros Globales del Sistema</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Configuración de folios, prefijos de guías, límites de reorden y reglas de caducidad institucional.
          </p>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-500 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
            <span>
              Parámetros bloqueados en modo de sólo lectura en la versión 1.0.0.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
