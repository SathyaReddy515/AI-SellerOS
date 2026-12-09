import { fetchApi } from './apiClient';
import { SupplierCatalog } from '../types';

export const catalogService = {
  getCatalogs: async (): Promise<SupplierCatalog[]> => {
    return fetchApi<SupplierCatalog[]>('/catalogs');
  },

  uploadCatalog: async (file: File, marketplace: string = 'Amazon'): Promise<{ jobId: string; catalogId: string; status: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('marketplace', marketplace);

    const token = localStorage.getItem('auth_token');
    const response = await fetch('http://localhost:8080/api/v1/catalogs/new/upload', {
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
};
