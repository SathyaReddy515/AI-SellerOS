import { fetchApi } from './apiClient';
import { Project, ProjectType } from '../types';

export const projectService = {
  listProjects: async (filters?: { status?: string; type?: string; q?: string }): Promise<Project[]> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.q) params.append('q', filters.q);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return fetchApi<Project[]>(`/projects${qs}`);
  },

  getProject: async (projectId: string): Promise<Project> => {
    return fetchApi<Project>(`/projects/${projectId}`);
  },

  createProject: async (input: {
    name: string;
    description?: string;
    type: ProjectType;
    industry?: string;
    icon?: string;
    color?: string;
  }): Promise<Project> => {
    return fetchApi<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  updateProject: async (projectId: string, updates: Partial<Project>): Promise<Project> => {
    return fetchApi<Project>(`/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  duplicateProject: async (projectId: string): Promise<Project> => {
    return fetchApi<Project>(`/projects/${projectId}/duplicate`, {
      method: 'POST',
    });
  },

  archiveProject: async (projectId: string): Promise<Project> => {
    return fetchApi<Project>(`/projects/${projectId}/archive`, {
      method: 'POST',
    });
  },

  markOpened: async (projectId: string): Promise<Project> => {
    return fetchApi<Project>(`/projects/${projectId}/open`, {
      method: 'POST',
    });
  },

  deleteProject: async (projectId: string): Promise<{ status: string }> => {
    return fetchApi<{ status: string }>(`/projects/${projectId}`, {
      method: 'DELETE',
    });
  },
};
