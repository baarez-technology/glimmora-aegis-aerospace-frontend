import { apiFetch } from './api';
import type { User } from '@/types';

export async function listUsers(params?: { role?: string }): Promise<User[]> {
  const query = new URLSearchParams(params as any).toString();
  return apiFetch<User[]>(`/users${query ? `?${query}` : ''}`);
}

export async function getUserById(id: string): Promise<User> {
  return apiFetch<User>(`/users/${id}`);
}

export async function createUser(data: Partial<User>): Promise<User> {
  return apiFetch<User>('/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  return apiFetch<User>(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteUser(id: string): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/users/${id}`, { method: 'DELETE' });
}
