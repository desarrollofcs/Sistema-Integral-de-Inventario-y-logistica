/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContextType, AuthState, UserProfile } from '../types/auth';
import { AuthService, UserSessionData } from '../services/authService';

const DEMO_USER: UserProfile = {
  id: 'usr-admin-001',
  name: 'Enrique Juárez Mora',
  email: 'ejmora@fundacioncarlosslim.org',
  role: 'Administrador del Sistema SIIL',
  institution: 'Fundación Carlos Slim',
  department: 'Dirección de Operaciones y Logística',
  avatarInitial: 'EJ',
  photoUrl: null,
};

/**
 * Determina el rol autorizado utilizando el rol formal provisto por el servidor / JWT.
 * Principio de menor privilegio: si no se especifica rol verificado, asigna 'Operador Institucional SIIL'.
 */
export const resolveVerifiedRole = (
  email: string,
  sessionRole?: string
): { role: string; department: string; institution: string } => {
  // El rol lo asigna un Administrador en el servidor; el cliente nunca lo eleva por su cuenta.
  void email;

  if (sessionRole && sessionRole.trim()) {
    return {
      role: sessionRole.trim(),
      department: 'Dirección de Operaciones y Logística',
      institution: 'Fundación Carlos Slim · Salud Inteligente',
    };
  }

  return {
    role: 'Operador Institucional SIIL',
    department: 'Operaciones de Campo y Abasto',
    institution: 'Fundación Carlos Slim · Salud Inteligente',
  };
};

export const isSystemAdmin = (user: UserProfile | null): boolean => {
  return (
    user?.role === 'Administrador del Sistema SIIL' ||
    user?.role === 'Administrador'
  );
};

export const canAuthorizeBajas = (user: UserProfile | null): boolean => {
  return isSystemAdmin(user);
};

export const canEditInventory = (user: UserProfile | null): boolean => {
  return (
    isSystemAdmin(user) ||
    user?.role === 'Colaborador' ||
    user?.role === 'Operador Institucional SIIL'
  );
};

const STORAGE_KEY = 'siil_auth_state_v011_enrique_juarez';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>(() => {
    try {
      // 1. Check for stored Salud Inteligente official session
      const stored = AuthService.getStoredSession();
      if (stored && stored.token) {
        const initials = stored.userName
          ? stored.userName
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map(n => n[0].toUpperCase())
              .join('')
          : 'SI';

        const roleInfo = resolveVerifiedRole(stored.email, stored.role);

        return {
          isAuthenticated: true,
          isVerifiedSession: false, // Permanecerá como no verificada hasta que el servidor responda
          authMode: 'salud_inteligente',
          sessionStartedAt: new Date().toISOString(),
          user: {
            id: stored.userId || 'usr-fcs',
            name: stored.userName,
            email: stored.email,
            role: roleInfo.role,
            institution: roleInfo.institution,
            department: roleInfo.department,
            avatarInitial: initials || 'SI',
            photoUrl: stored.userPhoto || null,
            token: stored.token,
          },
        };
      }

      // 2. Check for demo session in localStorage
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.isAuthenticated) {
          return {
            ...parsed,
            isVerifiedSession: parsed.authMode === 'salud_inteligente' ? Boolean(parsed.isVerifiedSession) : false,
            user: parsed.user || DEMO_USER,
          };
        }
        return parsed;
      }
    } catch {
      // fallback
    }
    return {
      isAuthenticated: false,
      isVerifiedSession: false,
      user: null,
      authMode: 'demo',
    };
  });

  // Background cryptographic token validity and role verification on mount
  useEffect(() => {
    const stored = AuthService.getStoredSession();
    if (stored && stored.token) {
      AuthService.validateSession(stored.token).then((validation) => {
        if (!validation.isValid) {
          console.warn('[SIIL Auth] Sesión expirada o firma criptográfica inválida. Cerrando sesión.');
          AuthService.clearSession();
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {
            // ignore
          }
          setAuthState({
            isAuthenticated: false,
            isVerifiedSession: false,
            user: null,
            authMode: 'demo',
          });
        } else {
          const verifiedRole = validation.role || validation.user?.role;
          setAuthState((prev: AuthState) => {
            if (!prev.user) return prev;
            const updatedRole = verifiedRole || prev.user.role;
            console.info(`[SIIL Auth] Criptográficamente confirmada por servidor. Rol verificado: ${updatedRole}`);
            return {
              ...prev,
              isAuthenticated: true,
              isVerifiedSession: true, // Confirmado por servidor
              authMode: 'salud_inteligente',
              user: {
                ...prev.user,
                role: updatedRole,
              },
            };
          });
        }
      });
    } else if (authState.authMode === 'salud_inteligente' && (!authState.user?.token)) {
      // Si no hay token de producción, cerrar la sesión de producción
      AuthService.clearSession();
      setAuthState({
        isAuthenticated: false,
        isVerifiedSession: false,
        user: null,
        authMode: 'demo',
      });
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(authState));
    } catch {
      // ignore
    }
  }, [authState]);

  const loginSaludInteligente = (session: UserSessionData) => {
    AuthService.saveSession(session);
    const initials = session.userName
      ? session.userName
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map(n => n[0].toUpperCase())
          .join('')
      : 'SI';

    const roleInfo = resolveVerifiedRole(session.email, session.role);

    const profile: UserProfile = {
      id: session.userId || 'usr-fcs',
      name: session.userName,
      email: session.email,
      role: roleInfo.role,
      institution: roleInfo.institution,
      department: roleInfo.department,
      avatarInitial: initials || 'SI',
      photoUrl: session.userPhoto || null,
      token: session.token,
    };

    setAuthState({
      isAuthenticated: true,
      user: profile,
      authMode: 'salud_inteligente',
      sessionStartedAt: new Date().toISOString(),
    });
  };

  const loginDemo = () => {
    setAuthState({
      isAuthenticated: true,
      user: DEMO_USER,
      authMode: 'demo',
      sessionStartedAt: new Date().toISOString(),
    });
  };

  const switchProfile = (roleName: string, customUser?: { name: string; email: string; department: string }) => {
    const initials = customUser?.name
      ? customUser.name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0].toUpperCase()).join('')
      : 'SI';
    const profile: UserProfile = {
      id: `usr-${roleName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      name: customUser?.name || `Responsable de ${roleName}`,
      email: customUser?.email || `${roleName.toLowerCase().replace(/[^a-z0-9]/g, '')}@fundacioncarlosslim.org`,
      role: roleName,
      department: customUser?.department || 'Dirección de Operaciones SIIL',
      institution: 'Fundación Carlos Slim · Salud Inteligente',
      avatarInitial: initials || 'SI',
      photoUrl: null,
    };
    setAuthState({
      isAuthenticated: true,
      user: profile,
      authMode: 'demo',
      sessionStartedAt: new Date().toISOString(),
    });
  };

  const logout = () => {
    AuthService.clearSession();
    localStorage.removeItem(STORAGE_KEY);
    setAuthState({
      isAuthenticated: false,
      user: null,
      authMode: 'demo',
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        loginDemo,
        loginSaludInteligente,
        switchProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
