/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BarChart3,
  Boxes,
  FileText,
  Truck,
  ClipboardCheck,
  Download,
  Eye,
  Filter,
  type LucideIcon,
} from 'lucide-react';

/* ─── Estilos base ─── */

const TARJETA = 'rounded-3xl border border-[#DDE5EC] bg-white dark:border-white/10 dark:bg-[#10304F]';
const TITULO = 'siil-display text-xl text-[#0E2A47] dark:text-white';
const TEXTO = 'text-[#3F5366] dark:text-white/75';
const TENUE = 'text-[#4A5D70] dark:text-white/62';

/* ─── Tipos de reporte ─── */

interface TipoReporte {
  id: string;
  nombre: string;
  descripcion: string;
  icon: LucideIcon;
  indicadores: { etiqueta: string; valor: string }[];
}

const TIPOS_REPORTE: TipoReporte[] = [
  {
    id: 'inventario',
    nombre: 'Inventario',
    descripcion: 'Existencias por bodega, productos próximos a vencer, movimientos de entrada y salida.',
    icon: Boxes,
    indicadores: [
      { etiqueta: 'Productos activos', valor: '1,256' },
      { etiqueta: 'Por vencer', valor: '23' },
    ],
  },
  {
    id: 'solicitudes',
    nombre: 'Solicitudes',
    descripcion: 'Estatus de pedidos, tiempos de respuesta promedio, volumen por periodo y programa.',
    icon: FileText,
    indicadores: [
      { etiqueta: 'Este mes', valor: '84' },
      { etiqueta: 'Tiempo promedio', valor: '3.2 d' },
    ],
  },
  {
    id: 'envios-entregas',
    nombre: 'Envíos y entregas',
    descripcion: 'Cumplimiento de entregas, tiempos de tránsito, guías por transportista y destino.',
    icon: Truck,
    indicadores: [
      { etiqueta: 'Cumplimiento', valor: '92%' },
      { etiqueta: 'Tránsito promedio', valor: '4.1 d' },
    ],
  },
  {
    id: 'validacion',
    nombre: 'Validación',
    descripcion: 'Dictámenes emitidos, tasas de aprobación y rechazo, tiempos de resolución por autoridad.',
    icon: ClipboardCheck,
    indicadores: [
      { etiqueta: 'Aprobados', valor: '78%' },
      { etiqueta: 'Rechazados', valor: '15%' },
    ],
  },
];

/* ─── Datos de filtros ─── */

const ENTIDADES = [
  'Todas las entidades',
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche',
  'Chiapas', 'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima',
  'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo',
  'Jalisco', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca',
  'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa',
  'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas',
];

const PROGRAMAS = [
  'Todos los programas',
  'Salud para todos',
  'Programa cardiovascular',
  'Programa oncológico',
  'Programa de diabetes',
  'Programa de vacunación',
];

const PERIODOS = [
  'Último mes',
  'Último trimestre',
  'Último semestre',
  'Último año',
  'Personalizado',
];

const FORMATOS = ['PDF', 'Excel (.xlsx)', 'CSV'];

/* ─── Componentes ─── */

const SelectFiltro: React.FC<{ etiqueta: string; opciones: string[]; valor: string; onChange: (v: string) => void }> = ({
  etiqueta, opciones, valor, onChange,
}) => {
  const id = `filtro-${etiqueta.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={`text-xs font-medium ${TENUE}`}>{etiqueta}</label>
      <select
        id={id}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-[#DDE5EC] bg-white px-3 py-2 text-sm text-[#0E2A47] outline-none transition hover:border-[#8BB8E8] focus:border-[#2E72B5] focus:ring-2 focus:ring-[#2E72B5]/20 dark:border-white/10 dark:bg-[#0B1F36] dark:text-white dark:hover:border-white/20 dark:focus:border-[#5BA3D9]"
      >
        {opciones.map((op) => (
          <option key={op} value={op}>{op}</option>
        ))}
      </select>
    </div>
  );
};

const TarjetaReporte: React.FC<{
  tipo: TipoReporte;
  seleccionado: boolean;
  onClick: () => void;
}> = ({ tipo, seleccionado, onClick }) => {
  const Icon = tipo.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={seleccionado}
      className={`${TARJETA} w-full cursor-pointer p-5 text-left transition-all hover:shadow-md ${
        seleccionado
          ? 'ring-2 ring-[#2E72B5] dark:ring-[#5BA3D9]'
          : ''
      }`}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E8F2FA] text-[#2E72B5] dark:bg-[#8CC8F2]/14 dark:text-[#8CC8F2]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mb-1 text-sm font-semibold text-[#0E2A47] dark:text-white">{tipo.nombre}</h3>
      <p className={`mb-4 text-xs leading-relaxed ${TEXTO}`}>{tipo.descripcion}</p>
      <div className="flex gap-4 border-t border-[#DDE5EC] pt-3 dark:border-white/10">
        {tipo.indicadores.map((ind) => (
          <div key={ind.etiqueta} className="flex-1">
            <p className="text-lg font-semibold text-[#0E2A47] dark:text-white">{ind.valor}</p>
            <p className={`text-[11px] ${TENUE}`}>{ind.etiqueta}</p>
          </div>
        ))}
      </div>
    </button>
  );
};

/* ─── Página principal ─── */

export const ReportesPage: React.FC = () => {
  const [tipoSeleccionado, setTipoSeleccionado] = useState('inventario');
  const [entidad, setEntidad] = useState(ENTIDADES[0]);
  const [programa, setPrograma] = useState(PROGRAMAS[0]);
  const [periodo, setPeriodo] = useState(PERIODOS[0]);
  const [formato, setFormato] = useState(FORMATOS[0]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E8F2FA] text-[#2E72B5] dark:bg-[#8CC8F2]/14 dark:text-[#8CC8F2]">
          <BarChart3 className="h-5 w-5" />
        </div>
        <div>
          <h1 className={TITULO}>Reportes</h1>
          <p className={`text-sm ${TEXTO}`}>Genera reportes analíticos por tipo, entidad y programa</p>
        </div>
      </div>

      {/* Filtros */}
      <div className={`${TARJETA} p-5`}>
        <div className="mb-3 flex items-center gap-2">
          <Filter className={`h-4 w-4 ${TENUE}`} />
          <span className={`text-xs font-semibold uppercase tracking-wider ${TENUE}`}>Filtros</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectFiltro etiqueta="Entidad federativa" opciones={ENTIDADES} valor={entidad} onChange={setEntidad} />
          <SelectFiltro etiqueta="Programa" opciones={PROGRAMAS} valor={programa} onChange={setPrograma} />
          <SelectFiltro etiqueta="Periodo" opciones={PERIODOS} valor={periodo} onChange={setPeriodo} />
          <SelectFiltro etiqueta="Formato de exportación" opciones={FORMATOS} valor={formato} onChange={setFormato} />
        </div>
      </div>

      {/* Tipos de reporte */}
      <div>
        <h2 className={`mb-4 text-sm font-semibold uppercase tracking-wider ${TENUE}`}>Tipo de reporte</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {TIPOS_REPORTE.map((tipo) => (
            <TarjetaReporte
              key={tipo.id}
              tipo={tipo}
              seleccionado={tipoSeleccionado === tipo.id}
              onClick={() => setTipoSeleccionado(tipo.id)}
            />
          ))}
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          disabled
          title="Próximamente"
          className={`flex items-center gap-2 rounded-2xl border border-[#DDE5EC] px-5 py-2.5 text-sm font-medium ${TEXTO} transition hover:bg-[#F5F8FB] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5`}
        >
          <Eye className="h-4 w-4" />
          Vista previa
        </button>
        <button
          type="button"
          disabled
          title="Próximamente"
          className="flex items-center gap-2 rounded-2xl bg-[#1B3A5C] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#244B73] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#5BA3D9] dark:text-[#0B1F36] dark:hover:bg-[#7AB8E4]"
        >
          <Download className="h-4 w-4" />
          Generar reporte
        </button>
      </div>
    </div>
  );
};
