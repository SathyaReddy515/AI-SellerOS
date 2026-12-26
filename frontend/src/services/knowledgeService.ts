import { fetchApi } from './apiClient';

export interface RAGQueryResponse {
  answer: string;
  confidence: number;
  citations: Array<{
    documentId: string;
    documentName: string;
    page: number;
    extractedSnippet: string;
    relevanceScore: number;
  }>;
}

export const knowledgeService = {
  getKnowledgeDocuments: async (projectId?: string | null): Promise<any[]> => {
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return fetchApi<any[]>(`/knowledge${qs}`);
  },

  queryKnowledgeBase: async (
    query: string,
    collection: string = 'ALL',
    projectId?: string | null
  ): Promise<RAGQueryResponse> => {
    return fetchApi<RAGQueryResponse>('/knowledge/query', {
      method: 'POST',
      body: JSON.stringify({ query, collection, projectId }),
    });
  },

  deleteKnowledgeDocument: async (id: string, projectId?: string | null): Promise<{ status: string }> => {
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return fetchApi<{ status: string }>(`/knowledge/${id}${qs}`, {
      method: 'DELETE',
    });
  },
};
