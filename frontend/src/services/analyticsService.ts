import { fetchApi } from './apiClient';
import { CatalogMetrics, CanonicalProduct, ReviewQueueItem } from '../types';
import { mockMetrics, mockProductsList, mockReviewQueue } from '../data/mockData';

export const analyticsService = {
  async getDashboardMetrics(): Promise<CatalogMetrics> {
    try {
      return await fetchApi<CatalogMetrics>('/analytics/dashboard');
    } catch {
      return mockMetrics;
    }
  },
};

export const productService = {
  async getProducts(): Promise<CanonicalProduct[]> {
    try {
      return await fetchApi<CanonicalProduct[]>('/products');
    } catch {
      return mockProductsList;
    }
  },
};

export const reviewService = {
  async getReviewQueue(): Promise<ReviewQueueItem[]> {
    try {
      return await fetchApi<ReviewQueueItem[]>('/reviews');
    } catch {
      return mockReviewQueue;
    }
  },
};
