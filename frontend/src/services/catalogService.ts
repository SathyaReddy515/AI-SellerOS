import { fetchApi, API_BASE_URL } from './apiClient';
import { SupplierCatalog } from '../types';

export const catalogService = {
  getCatalogs: async (projectId?: string | null): Promise<SupplierCatalog[]> => {
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return fetchApi<SupplierCatalog[]>(`/catalogs${qs}`);
  },

  uploadCatalog: async (
    file: File,
    marketplace: string = 'Amazon',
    projectId?: string | null
  ): Promise<{ jobId: string; catalogId: string; status: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('marketplace', marketplace);
    if (projectId) formData.append('projectId', projectId);

    const token = localStorage.getItem('auth_token');
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    const response = await fetch(`${API_BASE_URL}/catalogs/new/upload${qs}`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload error: ${response.statusText}`);
    }

    return response.json();
  },

  deleteCatalog: async (catalogId: string, projectId?: string | null): Promise<{ status: string }> => {
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return fetchApi<{ status: string }>(`/catalogs/${catalogId}${qs}`, {
      method: 'DELETE',
    });
  },
};
