import { fetchApi } from './apiClient';

export interface ReviewTaskItem {
  id: string;
  projectId?: string;
  productId: string;
  fieldKey: string;
  fieldName: string;
  originalValue?: string;
  aiValue: string;
  confidence: number;
  confidenceLevel: string;
  status: string;
  decisionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

const withProjectParam = (path: string, projectId?: string | null) => {
  if (!projectId) return path;
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}projectId=${encodeURIComponent(projectId)}`;
};

export const reviewService = {
  getReviewQueue: async (status: string = 'PENDING', projectId?: string | null): Promise<ReviewTaskItem[]> => {
    return fetchApi<ReviewTaskItem[]>(withProjectParam(`/reviews?status=${encodeURIComponent(status)}`, projectId));
  },

  getReviewHistory: async (projectId: string): Promise<any[]> => {
    return fetchApi<any[]>(`/reviews/history?projectId=${encodeURIComponent(projectId)}`);
  },

  approveReviewTask: async (
    id: string,
    projectId?: string | null,
    overrideValue?: string
  ): Promise<ReviewTaskItem> => {
    return fetchApi<ReviewTaskItem>(withProjectParam(`/reviews/${id}/approve`, projectId), {
      method: 'POST',
      body: JSON.stringify(overrideValue ? { overrideValue } : {}),
    });
  },

  rejectReviewTask: async (
    id: string,
    projectId?: string | null,
    reason?: string
  ): Promise<ReviewTaskItem> => {
    return fetchApi<ReviewTaskItem>(withProjectParam(`/reviews/${id}/reject`, projectId), {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  reopenReviewTask: async (id: string, projectId?: string | null): Promise<ReviewTaskItem> => {
    return fetchApi<ReviewTaskItem>(withProjectParam(`/reviews/${id}/reopen`, projectId), {
      method: 'POST',
    });
  },
};
