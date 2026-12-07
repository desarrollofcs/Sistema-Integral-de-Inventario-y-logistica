/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { BACKEND_ROLE_REGISTRY, SiilRole } from './authConfig';

/**
 * Registro de cuentas de acceso a SIIL.
 * Toda persona que inicia sesión con credenciales válidas queda registrada como
 * "Pendiente" hasta que un Administrador apruebe su cuenta y le asigne un rol.
 * Se persiste en un archivo JSON del servidor (fuera de src/ y del cliente).
 */

export type EstadoCuenta = 'Pendiente' | 'Aprobada' | 'Rechazada';

export interface CuentaSiil {
  email: string;
  nombre: string;
  userId: string;
  estado: EstadoCuenta;
  rol: SiilRole | null;
  solicitadaEn: string;
  resueltaEn?: string;
  resueltaPor?: string;
  motivo?: string;
}

const ROLES_VALIDOS: SiilRole[] = ['Administrador', 'Colaborador', 'Lector'];

export const esRolValido = (rol: unknown): rol is SiilRole =>
  typeof rol === 'string' && (ROLES_VALIDOS as string[]).includes(rol);

const archivo = () =>
  process.env.SIIL_CUENTAS_FILE || path.resolve(process.cwd(), 'data', 'cuentas.json');

let cache: Record<string, CuentaSiil> | null = null;

const normalizar = (email: string) => (email || '').trim().toLowerCase();

function cargar(): Record<string, CuentaSiil> {
  if (cache) return cache;
  let datos: Record<string, CuentaSiil> = {};
  try {
    datos = JSON.parse(fs.readFileSync(archivo(), 'utf-8'));
  } catch {
    datos = {};
  }
  // Las cuentas institucionales registradas en el backend nacen aprobadas,
  // para que siempre exista al menos un Administrador que pueda aprobar a los demás.
  const ahora = new Date().toISOString();
  for (const [email, rol] of Object.entries(BACKEND_ROLE_REGISTRY)) {
    if (!datos[email]) {
      datos[email] = {
        email,
        nombre: email,
        userId: `usr-${email.split('@')[0]}`,
        estado: 'Aprobada',
        rol,
        solicitadaEn: ahora,
        resueltaEn: ahora,
        resueltaPor: 'Registro institucional',
      };
    }
  }
  cache = datos;
  return datos;
}

function guardar() {
  if (!cache) return;
  const destino = archivo();
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, JSON.stringify(cache, null, 2), 'utf-8');
}

export const CuentasStore = {
  obtener(email: string): CuentaSiil | null {
    return cargar()[normalizar(email)] || null;
  },

  listar(): CuentaSiil[] {
    return Object.values(cargar()).sort((a, b) => b.solicitadaEn.localeCompare(a.solicitadaEn));
  },

  /** Registra la cuenta como Pendiente si es la primera vez que inicia sesión. */
  registrarAcceso(email: string, nombre: string, userId: string): CuentaSiil {
    const datos = cargar();
    const clave = normalizar(email);
    const existente = datos[clave];
    if (existente) {
      if (nombre && existente.nombre === existente.email) existente.nombre = nombre;
      guardar();
      return existente;
    }
    const nueva: CuentaSiil = {
      email: clave,
      nombre: nombre || clave,
      userId,
      estado: 'Pendiente',
      rol: null,
      solicitadaEn: new Date().toISOString(),
    };
    datos[clave] = nueva;
    guardar();
    return nueva;
  },

  aprobar(email: string, rol: SiilRole, porEmail: string): CuentaSiil | null {
    const cuenta = cargar()[normalizar(email)];
    if (!cuenta) return null;
    cuenta.estado = 'Aprobada';
    cuenta.rol = rol;
    cuenta.resueltaEn = new Date().toISOString();
    cuenta.resueltaPor = porEmail;
    delete cuenta.motivo;
    guardar();
    return cuenta;
  },

  rechazar(email: string, porEmail: string, motivo?: string): CuentaSiil | null {
    const cuenta = cargar()[normalizar(email)];
    if (!cuenta) return null;
    cuenta.estado = 'Rechazada';
    cuenta.rol = null;
    cuenta.resueltaEn = new Date().toISOString();
    cuenta.resueltaPor = porEmail;
    cuenta.motivo = motivo || undefined;
    guardar();
    return cuenta;
  },

  /** Solo para pruebas automatizadas. */
  _reiniciarCache() {
    cache = null;
  },
};
