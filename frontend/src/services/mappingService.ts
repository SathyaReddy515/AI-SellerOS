import { fetchApi } from './apiClient';
import { MarketplaceType } from '../types';

export const mappingService = {
  getMappings: async (projectId: string, channel?: MarketplaceType): Promise<any[]> => {
    const qs = channel ? `?channel=${encodeURIComponent(channel)}` : '';
    return fetchApi<any[]>(`/projects/${projectId}/mappings${qs}`);
  },

  createMapping: async (projectId: string, mapping: Record<string, any>): Promise<any> => {
    return fetchApi<any>(`/projects/${projectId}/mappings`, {
      method: 'POST',
      body: JSON.stringify(mapping),
    });
  },

  updateMapping: async (projectId: string, mappingId: string, updates: Record<string, any>): Promise<any> => {
    return fetchApi<any>(`/projects/${projectId}/mappings/${mappingId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  deleteMapping: async (projectId: string, mappingId: string): Promise<{ status: string }> => {
    return fetchApi<{ status: string }>(`/projects/${projectId}/mappings/${mappingId}`, {
      method: 'DELETE',
    });
  },

  getMappingHistory: async (projectId: string): Promise<any[]> => {
    return fetchApi<any[]>(`/projects/${projectId}/mappings/history`);
  },
};
