export type UserRole = 'Administrador' | 'Colaborador' | 'Lector' | 'Administrador del Sistema SIIL' | 'Operador Institucional SIIL' | string;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  institution: string;
  avatarInitial?: string;
  photoUrl?: string | null;
  token?: string;
}

export type AuthState = any;
export type AuthContextType = any;

