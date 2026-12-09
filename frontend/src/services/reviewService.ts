import { fetchApi } from './apiClient';

export interface ReviewTaskItem {
  id: string;
  productId: string;
  fieldKey: string;
  fieldName: string;
  originalValue?: string;
  aiValue: string;
  confidence: number;
  confidenceLevel: string;
  status: string;
}

export const reviewService = {
  getReviewQueue: async (status: string = 'PENDING'): Promise<ReviewTaskItem[]> => {
    return fetchApi<ReviewTaskItem[]>(`/reviews?status=${status}`);
  },

  approveReviewTask: async (id: string): Promise<ReviewTaskItem> => {
    return fetchApi<ReviewTaskItem>(`/reviews/${id}/approve`, {
      method: 'POST',
    });
  },

  rejectReviewTask: async (id: string, overrideValue?: string): Promise<ReviewTaskItem> => {
    return fetchApi<ReviewTaskItem>(`/reviews/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ overrideValue }),
    });
  },
};
