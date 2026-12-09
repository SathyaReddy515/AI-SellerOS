import { fetchApi } from './apiClient';

export interface MarketplaceStatus {
  id: string;
  name: string;
  status: string;
  syncedProducts: number;
  lastSync: string;
}

export const marketplaceService = {
  getMarketplaceStatuses: async (): Promise<MarketplaceStatus[]> => {
    return fetchApi<MarketplaceStatus[]>('/marketplaces');
  },

  mapSchema: async (marketplaceId: string, canonicalProduct: any): Promise<any> => {
    return fetchApi<any>(`/marketplaces/${marketplaceId}/map`, {
      method: 'POST',
      body: JSON.stringify(canonicalProduct),
    });
  },

  exportFeed: async (marketplaceId: string): Promise<any> => {
    return fetchApi<any>(`/marketplaces/${marketplaceId}/export`);
  },
};
