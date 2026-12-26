import { fetchApi } from './apiClient';
import { CanonicalProduct } from '../types';

export const productService = {
  getProducts: async (
    projectId?: string | null,
    status?: string,
    catalogId?: string
  ): Promise<CanonicalProduct[]> => {
    const params = new URLSearchParams();
    if (projectId) params.append('projectId', projectId);
    if (status) params.append('status', status);
    if (catalogId) params.append('catalogId', catalogId);
    const query = params.toString() ? `?${params.toString()}` : '';

    return fetchApi<CanonicalProduct[]>(`/products${query}`);
  },

  getProductById: async (id: string, projectId?: string | null): Promise<CanonicalProduct> => {
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return fetchApi<CanonicalProduct>(`/products/${id}${qs}`);
  },

  approveProduct: async (id: string, projectId?: string | null): Promise<CanonicalProduct> => {
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return fetchApi<CanonicalProduct>(`/products/${id}/approve${qs}`, {
      method: 'POST',
    });
  },

  bulkApproveProducts: async (
    productIds: string[],
    projectId?: string | null
  ): Promise<{ approvedCount: number }> => {
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return fetchApi<{ approvedCount: number }>(`/products/bulk-approve${qs}`, {
      method: 'POST',
      body: JSON.stringify({ productIds }),
    });
  },

  deleteProduct: async (id: string, projectId?: string | null): Promise<{ status: string }> => {
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return fetchApi<{ status: string }>(`/products/${id}${qs}`, {
      method: 'DELETE',
    });
  },
};
