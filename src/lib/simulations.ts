import { apiFetch } from './api';
import type { Simulation } from '@/types';

export async function getSimulations(): Promise<Simulation[]> {
  return apiFetch<Simulation[]>('/simulations');
}

export async function getSimulationById(id: string): Promise<Simulation> {
  return apiFetch<Simulation>(`/simulations/${id}`);
}

export async function startSimulation(id: string): Promise<{ success: boolean; message: string }> {
  return apiFetch(`/simulations/${id}/start`, { method: 'POST' });
}

export async function completeSimulation(id: string): Promise<{ success: boolean; message: string }> {
  return apiFetch(`/simulations/${id}/complete`, { method: 'POST' });
}
