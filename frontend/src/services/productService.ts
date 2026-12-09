import { fetchApi } from './apiClient';
import { CanonicalProduct } from '../types';

export const productService = {
  getProducts: async (status?: string, catalogId?: string): Promise<CanonicalProduct[]> => {
    let query = '';
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (catalogId) params.append('catalogId', catalogId);
    if (params.toString()) query = `?${params.toString()}`;

    return fetchApi<CanonicalProduct[]>(`/products${query}`);
  },

  getProductById: async (id: string): Promise<CanonicalProduct> => {
    return fetchApi<CanonicalProduct>(`/products/${id}`);
  },

  approveProduct: async (id: string): Promise<CanonicalProduct> => {
    return fetchApi<CanonicalProduct>(`/products/${id}/approve`, {
      method: 'POST',
    });
  },

  bulkApproveProducts: async (productIds: string[]): Promise<{ approvedCount: number }> => {
    return fetchApi<{ approvedCount: number }>('/products/bulk-approve', {
      method: 'POST',
      body: JSON.stringify({ productIds }),
    });
  },
};
