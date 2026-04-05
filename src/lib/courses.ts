import { apiFetch } from './api';
import type { Course } from '@/types';

export async function getCourses(): Promise<Course[]> {
  const response = await apiFetch<{ success: boolean; data: Course[] }>('/courses');
  return response.data;
}

export async function getCourseById(id: string): Promise<Course> {
  const response = await apiFetch<{ success: boolean; data: Course }>(`/courses/${id}`);
  return response.data;
}
