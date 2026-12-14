/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserSessionData {
  token: string;
  userId: string;
  userName: string;
  userPhoto?: string | null;
  email: string;
  role?: string;
  permissions?: string[];
}

export type EstadoCuenta = 'Pendiente' | 'Aprobada' | 'Rechazada';
export type RolSiil = 'Administrador' | 'Colaborador' | 'Lector';

export interface CuentaSiil {
  email: string;
  nombre: string;
  userId: string;
  estado: EstadoCuenta;
  rol: RolSiil | null;
  solicitadaEn: string;
  resueltaEn?: string;
  resueltaPor?: string;
  motivo?: string;
}

/** Datos de una cuenta que inició sesión pero aún no ha sido aprobada. */
export interface CuentaPendienteInfo {
  estado: EstadoCuenta;
  nombre: string;
  email: string;
  solicitadaEn: string;
  motivo?: string | null;
}

export class CuentaPendienteError extends Error {
  info: CuentaPendienteInfo;
  constructor(message: string, info: CuentaPendienteInfo) {
    super(message);
    this.name = 'CuentaPendienteError';
    this.info = info;
  }
}

const STORAGE_KEYS = {
  TOKEN: 'fcs_auth_token',
  EMAIL: 'fcs_auth_email',
  ID: 'fcs_auth_id',
  NAME: 'fcs_auth_name',
  PHOTO: 'fcs_auth_photo',
  ROLE: 'fcs_auth_role',
};

export const AuthService = {
  getStoredSession(): UserSessionData | null {
    if (typeof window === 'undefined') return null;
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const email = localStorage.getItem(STORAGE_KEYS.EMAIL);
    const userId = localStorage.getItem(STORAGE_KEYS.ID);
    const userName = localStorage.getItem(STORAGE_KEYS.NAME) || 'Usuario';
    const userPhoto = localStorage.getItem(STORAGE_KEYS.PHOTO);
    const role = localStorage.getItem(STORAGE_KEYS.ROLE) || undefined;

    if (!token || !email) return null;
    return { token, email, userId: userId || '', userName, userPhoto, role };
  },

  saveSession(session: UserSessionData) {
    localStorage.setItem(STORAGE_KEYS.TOKEN, session.token);
    localStorage.setItem(STORAGE_KEYS.EMAIL, session.email);
    localStorage.setItem(STORAGE_KEYS.ID, session.userId);
    localStorage.setItem(STORAGE_KEYS.NAME, session.userName);
    if (session.userPhoto) {
      localStorage.setItem(STORAGE_KEYS.PHOTO, session.userPhoto);
    } else {
      localStorage.removeItem(STORAGE_KEYS.PHOTO);
    }
    if (session.role) {
      localStorage.setItem(STORAGE_KEYS.ROLE, session.role);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ROLE);
    }
  },

  clearSession() {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.EMAIL);
    localStorage.removeItem(STORAGE_KEYS.ID);
    localStorage.removeItem(STORAGE_KEYS.NAME);
    localStorage.removeItem(STORAGE_KEYS.PHOTO);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
  },

  async login(email: string, password: string): Promise<UserSessionData> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 403 && data.cuentaPendiente) {
      throw new CuentaPendienteError(data.error || 'Cuenta pendiente de aprobación.', {
        estado: data.estado || 'Pendiente',
        nombre: data.nombre || email,
        email: data.email || email,
        solicitadaEn: data.solicitadaEn || new Date().toISOString(),
        motivo: data.motivo || null,
      });
    }
    if (!res.ok || !data.success || !data.token) {
      throw new Error(data.error || 'Credenciales inválidas en SIIL');
    }

    const session: UserSessionData = {
      token: data.token,
      userId: String(data.userId || data.user_id),
      userName: data.userName || data.user_name || 'Usuario',
      userPhoto: data.userPhoto || null,
      email: data.email,
      role: data.role,
    };

    this.saveSession(session);
    return session;
  },

  async validateSession(
    token: string
  ): Promise<{ isValid: boolean; user?: any; role?: string; error?: string }> {
    try {
      const res = await fetch('/api/auth/validate-session', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success === true) {
        return {
          isValid: true,
          user: data.user,
          role: data.role || data.user?.role,
        };
      }
      return { isValid: false, error: data.error || 'Sesión no verificada.' };
    } catch {
      return { isValid: false, error: 'Error de conexión con el validador de sesión.' };
    }
  },

  async logout(): Promise<void> {
    try {
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {
      // ignore
    }
    this.clearSession();
  },

  async autorizarBajaEnServidor(
    solicitudId: string,
    token: string,
    observaciones?: string
  ): Promise<{ success: boolean; error?: string; data?: any }> {
    try {
      const res = await fetch(`/api/inventario/bajas/${solicitudId}/autorizar`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ observaciones }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || (res.status === 403 ? 'Acceso denegado: Privilegios insuficientes (HTTP 403).' : 'Error al autorizar baja en servidor.'),
        };
      }

      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error de red al autorizar baja.' };
    }
  },

  async rechazarBajaEnServidor(
    solicitudId: string,
    token: string,
    motivoRechazo?: string
  ): Promise<{ success: boolean; error?: string; data?: any }> {
    try {
      const res = await fetch(`/api/inventario/bajas/${solicitudId}/rechazar`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ motivoRechazo }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || (res.status === 403 ? 'Acceso denegado: Privilegios insuficientes (HTTP 403).' : 'Error al rechazar baja en servidor.'),
        };
      }

      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error de red al rechazar baja.' };
    }
  },

  async listarCuentas(token: string): Promise<CuentaSiil[]> {
    const res = await fetch('/api/admin/cuentas', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) throw new Error(data.error || 'No se pudieron cargar las cuentas.');
    return data.cuentas as CuentaSiil[];
  },

  async resolverCuenta(
    token: string,
    accion: 'aprobar' | 'rechazar',
    payload: { email: string; rol?: RolSiil; motivo?: string }
  ): Promise<CuentaSiil> {
    const res = await fetch(`/api/admin/cuentas/${accion}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) throw new Error(data.error || 'No se pudo actualizar la cuenta.');
    return data.cuenta as CuentaSiil;
  },
};