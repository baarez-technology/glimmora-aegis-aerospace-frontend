import { apiFetch } from './api';
import type { AnalyticsData, TraineeProgress } from '@/types';

export interface AnalyticsSummary {
  totalTrainees: number;
  avgReadiness: number;
  totalSimHours: number;
  completedSims: number;
  activeSessions: number;
  simulationsToday: number;
}

export interface AnalyticsResponse {
  summary: AnalyticsSummary;
  charts: AnalyticsData;
}

export interface TraineeAnalytics {
  readinessScore: number;
  overallProgress: number;
  simulationHours: number;
  skills: TraineeProgress['skills'];
  recentActivity: TraineeProgress['recentActivity'];
}

export async function getFullAnalytics(): Promise<AnalyticsResponse> {
  return apiFetch<AnalyticsResponse>('/analytics');
}

export async function getTraineeAnalytics(): Promise<TraineeAnalytics> {
  return apiFetch<TraineeAnalytics>('/analytics/trainee');
}
