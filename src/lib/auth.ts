import type { User, Session } from '@/types';
import { apiFetch } from './api';

const SESSION_KEY = 'iaf_training_session';

export interface LoginCredentials {
  email: string;
  password: string;
}

export async function login(credentials: LoginCredentials): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const response = await apiFetch<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // The server returns the token and user on success (HTTP 200)
    if (response && response.token) {
      const session: Session & { token: string } = {
        user: response.user,
        isAuthenticated: true,
        token: response.token,
      };
      
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { success: true, user: response.user };
    }
    
    return { success: false, error: 'Invalid response from server' };
  } catch (error: any) {
    return { success: false, error: error.message || 'Login failed' };
  }
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY);
}

let cachedSession: Session | null = null;
let cachedRawSession: string | null = null;

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null;
  
  const rawSession = localStorage.getItem(SESSION_KEY);
  if (!rawSession) {
    cachedSession = null;
    cachedRawSession = null;
    return null;
  }
  
  if (rawSession === cachedRawSession) {
    return cachedSession;
  }
  
  try {
    cachedSession = JSON.parse(rawSession) as Session;
    cachedRawSession = rawSession;
    return cachedSession;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  const session = getSession();
  return session?.isAuthenticated ?? false;
}

export function getCurrentUser(): User | null {
  const session = getSession();
  return session?.user ?? null;
}

export function hasRole(role: User['role'] | User['role'][]): boolean {
  const user = getCurrentUser();
  if (!user) return false;
  
  if (Array.isArray(role)) {
    return role.includes(user.role);
  }
  
  return user.role === role;
}

export function requireAuth(): User | null {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = '/login';
    return null;
  }
  return user;
}

export function requireRole(role: User['role'] | User['role'][]): User | null {
  const user = requireAuth();
  if (!user) return null;
  
  if (!hasRole(role)) {
    window.location.href = '/unauthorized';
    return null;
  }
  
  return user;
}
