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
  getKnowledgeDocuments: async (): Promise<any[]> => {
    return fetchApi<any[]>('/knowledge');
  },

  queryKnowledgeBase: async (query: string, collection: string = 'ALL'): Promise<RAGQueryResponse> => {
    return fetchApi<RAGQueryResponse>('/knowledge/query', {
      method: 'POST',
      body: JSON.stringify({ query, collection }),
    });
  },
};
