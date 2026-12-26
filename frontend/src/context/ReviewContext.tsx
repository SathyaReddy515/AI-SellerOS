import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ReviewQueueItem, ReviewHistoryItem, CanonicalProduct } from '../types';
import { mockReviewQueue } from '../data/mockData';
import { useProject } from './ProjectContext';
import { reviewService } from '../services/reviewService';

export interface AcceptedReviewRecord {
  id: string;
  projectId: string;
  reviewTaskId: string;
  productId: string;
  productName: string;
  sku: string;
  fieldKey: string;
  fieldName: string;
  originalValue?: string;
  approvedValue: string;
  confidence: number;
  approvedAt: string;
  approvedBy: string;
}

export interface RejectedReviewRecord {
  id: string;
  projectId: string;
  reviewTaskId: string;
  productId: string;
  productName: string;
  sku: string;
  fieldKey: string;
  fieldName: string;
  originalValue?: string;
  rejectedAiValue: string;
  reason?: string;
  rejectedAt: string;
  rejectedBy: string;
}

interface ReviewContextType {
  pendingQueue: ReviewQueueItem[];
  acceptedList: AcceptedReviewRecord[];
  rejectedList: RejectedReviewRecord[];
  reviewHistory: ReviewHistoryItem[];
  isProcessing: boolean;
  error: string | null;
  clearError: () => void;
  approveReview: (taskId: string, overrideValue?: string) => Promise<void>;
  rejectReview: (taskId: string, reason?: string) => Promise<void>;
  bulkApproveReviews: (taskIds: string[]) => Promise<void>;
  reopenReview: (reviewRecordId: string, type: 'accepted' | 'rejected') => Promise<void>;
  refreshQueue: () => void;
}

const ReviewContext = createContext<ReviewContextType | undefined>(undefined);

const seedPendingQueue = (projectId: string | null): ReviewQueueItem[] => {
  if (!projectId) return [];
  const saved = localStorage.getItem(`ai_selleros_reviews_${projectId}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {}
  }
  if (projectId === 'proj-nordic-01') {
    localStorage.setItem(`ai_selleros_reviews_${projectId}`, JSON.stringify(mockReviewQueue));
    return mockReviewQueue;
  }
  if (projectId === 'proj-apex-02') {
    const subset = mockReviewQueue.slice(0, 2);
    localStorage.setItem(`ai_selleros_reviews_${projectId}`, JSON.stringify(subset));
    return subset;
  }
  return [];
};

const seedAcceptedList = (projectId: string | null): AcceptedReviewRecord[] => {
  if (!projectId) return [];
  const saved = localStorage.getItem(`ai_selleros_accepted_${projectId}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {}
  }
  if (projectId === 'proj-nordic-01') {
    const seed: AcceptedReviewRecord[] = [
      {
        id: `acc-init-${projectId}-1`,
        projectId,
        reviewTaskId: 'rev-prev-01',
        productId: 'prod-prev-01',
        productName: 'NordicWear Recycled Polyester Parka',
        sku: 'NOR-PARK-01',
        fieldKey: 'waterproof_rating',
        fieldName: 'Waterproof Rating',
        originalValue: 'Water Resistant',
        approvedValue: '10,000mm Hydrostatic Head (ISO 811)',
        confidence: 96,
        approvedAt: 'Today at 09:15',
        approvedBy: 'Alex Morgan (Catalog Lead)',
      },
      {
        id: `acc-init-${projectId}-2`,
        projectId,
        reviewTaskId: 'rev-prev-02',
        productId: 'prod-prev-02',
        productName: 'NordicWear Merino Wool Baselayer Top',
        sku: 'NOR-MER-02',
        fieldKey: 'country_of_origin',
        fieldName: 'Country of Origin',
        originalValue: 'Imported',
        approvedValue: 'Vietnam (ISO 3166-2: VN)',
        confidence: 98,
        approvedAt: 'Yesterday at 16:40',
        approvedBy: 'Alex Morgan (Catalog Lead)',
      },
    ];
    localStorage.setItem(`ai_selleros_accepted_${projectId}`, JSON.stringify(seed));
    return seed;
  }
  return [];
};

const seedRejectedList = (projectId: string | null): RejectedReviewRecord[] => {
  if (!projectId) return [];
  const saved = localStorage.getItem(`ai_selleros_rejected_${projectId}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {}
  }
  if (projectId === 'proj-nordic-01') {
    const seed: RejectedReviewRecord[] = [
      {
        id: `rej-init-${projectId}-1`,
        projectId,
        reviewTaskId: 'rev-prev-03',
        productId: 'prod-prev-03',
        productName: 'Generic Supplier Accessory Kit',
        sku: 'GEN-ACC-99',
        fieldKey: 'hazardous_material_flag',
        fieldName: 'Lithium Battery Disclosures',
        originalValue: 'No battery',
        rejectedAiValue: 'UN 3481 Cell Disclosed',
        reason: 'Confirmed supplier packaging carries no lithium cells or batteries.',
        rejectedAt: 'Yesterday at 11:20',
        rejectedBy: 'Alex Morgan (Catalog Lead)',
      },
    ];
    localStorage.setItem(`ai_selleros_rejected_${projectId}`, JSON.stringify(seed));
    return seed;
  }
  return [];
};

const seedHistoryList = (projectId: string | null): ReviewHistoryItem[] => {
  if (!projectId) return [];
  const saved = localStorage.getItem(`ai_selleros_history_${projectId}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {}
  }
  if (projectId === 'proj-nordic-01') {
    const seed: ReviewHistoryItem[] = [
      {
        id: `hist-${projectId}-1`,
        projectId,
        reviewTaskId: 'rev-prev-01',
        productId: 'prod-prev-01',
        productName: 'NordicWear Recycled Polyester Parka',
        sku: 'NOR-PARK-01',
        fieldKey: 'waterproof_rating',
        fieldName: 'Waterproof Rating',
        action: 'APPROVED',
        previousValue: 'Water Resistant',
        resolvedValue: '10,000mm Hydrostatic Head (ISO 811)',
        reason: 'Verified against supplier lab certificate PDF Page 4.',
        reviewedBy: 'Alex Morgan',
        reviewedAt: 'Today at 09:15',
      },
      {
        id: `hist-${projectId}-2`,
        projectId,
        reviewTaskId: 'rev-prev-03',
        productId: 'prod-prev-03',
        productName: 'Generic Supplier Accessory Kit',
        sku: 'GEN-ACC-99',
        fieldKey: 'hazardous_material_flag',
        fieldName: 'Lithium Battery Disclosures',
        action: 'REJECTED',
        previousValue: 'No battery',
        resolvedValue: 'No battery (Retained)',
        reason: 'Confirmed supplier packaging carries no lithium cells or batteries.',
        reviewedBy: 'Alex Morgan',
        reviewedAt: 'Yesterday at 11:20',
      },
    ];
    localStorage.setItem(`ai_selleros_history_${projectId}`, JSON.stringify(seed));
    return seed;
  }
  return [];
};

export const ReviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeProjectId, refreshProjectMetrics } = useProject();
  const queryClient = useQueryClient();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pendingQueue, setPendingQueue] = useState<ReviewQueueItem[]>(() => seedPendingQueue(activeProjectId));
  const [acceptedList, setAcceptedList] = useState<AcceptedReviewRecord[]>(() => seedAcceptedList(activeProjectId));
  const [rejectedList, setRejectedList] = useState<RejectedReviewRecord[]>(() => seedRejectedList(activeProjectId));
  const [reviewHistory, setReviewHistory] = useState<ReviewHistoryItem[]>(() => seedHistoryList(activeProjectId));

  // Ref guards to avoid cross-project write leaks and duplicate concurrent accept/reject
  const loadedProjectRef = useRef<string | null>(activeProjectId);
  const inFlightIdsRef = useRef<Set<string>>(new Set());

  const refreshQueue = useCallback(() => {
    if (!activeProjectId) return;
    setPendingQueue(seedPendingQueue(activeProjectId));
    setAcceptedList(seedAcceptedList(activeProjectId));
    setRejectedList(seedRejectedList(activeProjectId));
    setReviewHistory(seedHistoryList(activeProjectId));
  }, [activeProjectId]);

  // Reload all review collections cleanly when switching projects
  useEffect(() => {
    if (!activeProjectId) {
      loadedProjectRef.current = null;
      setPendingQueue([]);
      setAcceptedList([]);
      setRejectedList([]);
      setReviewHistory([]);
      return;
    }

    if (loadedProjectRef.current !== activeProjectId) {
      loadedProjectRef.current = activeProjectId;
      inFlightIdsRef.current.clear();
      setError(null);
      refreshQueue();
    }
  }, [activeProjectId, refreshQueue]);

  // Listen for new review tasks enqueued by CatalogContext uploads
  useEffect(() => {
    const onReviewsUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      if (!detail?.projectId || detail.projectId === activeProjectId) {
        refreshQueue();
      }
    };
    window.addEventListener('selleros:reviews-updated', onReviewsUpdated);
    return () => window.removeEventListener('selleros:reviews-updated', onReviewsUpdated);
  }, [activeProjectId, refreshQueue]);

  // Persist to project-isolated storage ONLY when loadedProjectRef matches activeProjectId
  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_reviews_${activeProjectId}`, JSON.stringify(pendingQueue));
      refreshProjectMetrics(activeProjectId);
    }
  }, [pendingQueue, activeProjectId, refreshProjectMetrics]);

  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_accepted_${activeProjectId}`, JSON.stringify(acceptedList));
      refreshProjectMetrics(activeProjectId);
    }
  }, [acceptedList, activeProjectId, refreshProjectMetrics]);

  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_rejected_${activeProjectId}`, JSON.stringify(rejectedList));
      refreshProjectMetrics(activeProjectId);
    }
  }, [rejectedList, activeProjectId, refreshProjectMetrics]);

  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_history_${activeProjectId}`, JSON.stringify(reviewHistory));
    }
  }, [reviewHistory, activeProjectId]);

  const invalidateProjectQueries = useCallback(() => {
    if (!activeProjectId) return;
    queryClient.invalidateQueries({ queryKey: ['reviews', activeProjectId] });
    queryClient.invalidateQueries({ queryKey: ['products', activeProjectId] });
    queryClient.invalidateQueries({ queryKey: ['projects'] });
  }, [activeProjectId, queryClient]);

  const approveReview = useCallback(
    async (taskId: string, overrideValue?: string) => {
      if (!activeProjectId) return;
      // Prevent duplicate concurrent accept/reject operations
      if (inFlightIdsRef.current.has(taskId)) return;

      const itemToApprove = pendingQueue.find((item) => item.id === taskId);
      if (!itemToApprove) {
        setError(`Review task "${taskId}" has already been resolved or removed.`);
        return;
      }

      inFlightIdsRef.current.add(taskId);
      setIsProcessing(true);
      setError(null);

      try {
        const approvedVal = overrideValue || itemToApprove.aiSuggestion;
        const readableTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // 1. Persisted synchronous update to project storage BEFORE React state update so navigation cannot lose state
        const nextPending = pendingQueue.filter((item) => item.id !== taskId);
        const acceptedRecord: AcceptedReviewRecord = {
          id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          projectId: activeProjectId,
          reviewTaskId: itemToApprove.id,
          productId: itemToApprove.productId,
          productName: itemToApprove.productName,
          sku: itemToApprove.sku,
          fieldKey: itemToApprove.fieldKey,
          fieldName: itemToApprove.fieldName,
          originalValue: itemToApprove.currentValue,
          approvedValue: approvedVal,
          confidence: Math.max(itemToApprove.confidence, 96),
          approvedAt: `Today at ${readableTime}`,
          approvedBy: 'Catalog Operator',
        };
        const historyRecord: ReviewHistoryItem = {
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          projectId: activeProjectId,
          reviewTaskId: itemToApprove.id,
          productId: itemToApprove.productId,
          productName: itemToApprove.productName,
          sku: itemToApprove.sku,
          fieldKey: itemToApprove.fieldKey,
          fieldName: itemToApprove.fieldName,
          action: overrideValue ? 'EDITED' : 'APPROVED',
          previousValue: itemToApprove.currentValue,
          resolvedValue: approvedVal,
          reason: overrideValue ? `Manually modified to "${approvedVal}"` : 'Approved AI suggested grounded value',
          reviewedBy: 'Catalog Operator',
          reviewedAt: `Today at ${readableTime}`,
        };

        const nextAccepted = [acceptedRecord, ...acceptedList];
        const nextHistory = [historyRecord, ...reviewHistory];

        localStorage.setItem(`ai_selleros_reviews_${activeProjectId}`, JSON.stringify(nextPending));
        localStorage.setItem(`ai_selleros_accepted_${activeProjectId}`, JSON.stringify(nextAccepted));
        localStorage.setItem(`ai_selleros_history_${activeProjectId}`, JSON.stringify(nextHistory));

        // 2. Update React states atomically
        setPendingQueue(nextPending);
        setAcceptedList(nextAccepted);
        setReviewHistory(nextHistory);

        // 3. Update canonical product record in project storage & notify CatalogContext
        try {
          const productsKey = `ai_selleros_products_${activeProjectId}`;
          const currentProducts: CanonicalProduct[] = JSON.parse(localStorage.getItem(productsKey) || '[]');
          const updatedProducts = currentProducts.map((p) => {
            if (p.id === itemToApprove.productId || p.sku === itemToApprove.sku) {
              return {
                ...p,
                validationStatus: 'PASS' as const,
                overallConfidence: Math.max(p.overallConfidence, 96),
                validationIssuesCount: 0,
                attributes: {
                  ...p.attributes,
                  [itemToApprove.fieldKey]: {
                    ...(p.attributes?.[itemToApprove.fieldKey] || {
                      key: itemToApprove.fieldKey,
                      label: itemToApprove.fieldName,
                      isMandatory: true,
                    }),
                    value: approvedVal,
                    aiMeta: {
                      ...(p.attributes?.[itemToApprove.fieldKey]?.aiMeta || {
                        fieldKey: itemToApprove.fieldKey,
                        fieldName: itemToApprove.fieldName,
                        originalValue: itemToApprove.currentValue,
                      }),
                      aiValue: approvedVal,
                      status: 'VERIFIED' as const,
                      confidence: 98,
                      confidenceLevel: 'high' as const,
                    },
                  },
                },
              };
            }
            return p;
          });
          localStorage.setItem(productsKey, JSON.stringify(updatedProducts));
          window.dispatchEvent(new CustomEvent('selleros:products-updated', { detail: { projectId: activeProjectId } }));
        } catch (e) {
          console.warn('Product sync note:', e);
        }

        // 4. Sync with backend DB and invalidate React Query caches
        reviewService.approveReviewTask(taskId, activeProjectId, overrideValue).catch(() => {});
        invalidateProjectQueries();
      } catch (err: any) {
        setError(err.message || 'Failed to approve review task');
      } finally {
        inFlightIdsRef.current.delete(taskId);
        setIsProcessing(false);
      }
    },
    [activeProjectId, pendingQueue, acceptedList, reviewHistory, invalidateProjectQueries]
  );

  const rejectReview = useCallback(
    async (taskId: string, reason?: string) => {
      if (!activeProjectId) return;
      if (inFlightIdsRef.current.has(taskId)) return;

      const itemToReject = pendingQueue.find((item) => item.id === taskId);
      if (!itemToReject) {
        setError(`Review task "${taskId}" has already been resolved or removed.`);
        return;
      }

      inFlightIdsRef.current.add(taskId);
      setIsProcessing(true);
      setError(null);

      try {
        const readableTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const rejectReason = reason || 'Rejected by operator: supplier original specification retained.';

        const nextPending = pendingQueue.filter((item) => item.id !== taskId);
        const rejectedRecord: RejectedReviewRecord = {
          id: `rej-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          projectId: activeProjectId,
          reviewTaskId: itemToReject.id,
          productId: itemToReject.productId,
          productName: itemToReject.productName,
          sku: itemToReject.sku,
          fieldKey: itemToReject.fieldKey,
          fieldName: itemToReject.fieldName,
          originalValue: itemToReject.currentValue,
          rejectedAiValue: itemToReject.aiSuggestion,
          reason: rejectReason,
          rejectedAt: `Today at ${readableTime}`,
          rejectedBy: 'Catalog Operator',
        };
        const historyRecord: ReviewHistoryItem = {
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          projectId: activeProjectId,
          reviewTaskId: itemToReject.id,
          productId: itemToReject.productId,
          productName: itemToReject.productName,
          sku: itemToReject.sku,
          fieldKey: itemToReject.fieldKey,
          fieldName: itemToReject.fieldName,
          action: 'REJECTED',
          previousValue: itemToReject.currentValue,
          resolvedValue: itemToReject.currentValue || 'Rejected',
          reason: rejectReason,
          reviewedBy: 'Catalog Operator',
          reviewedAt: `Today at ${readableTime}`,
        };

        const nextRejected = [rejectedRecord, ...rejectedList];
        const nextHistory = [historyRecord, ...reviewHistory];

        localStorage.setItem(`ai_selleros_reviews_${activeProjectId}`, JSON.stringify(nextPending));
        localStorage.setItem(`ai_selleros_rejected_${activeProjectId}`, JSON.stringify(nextRejected));
        localStorage.setItem(`ai_selleros_history_${activeProjectId}`, JSON.stringify(nextHistory));

        setPendingQueue(nextPending);
        setRejectedList(nextRejected);
        setReviewHistory(nextHistory);

        // Update canonical product status & notify CatalogContext
        try {
          const productsKey = `ai_selleros_products_${activeProjectId}`;
          const currentProducts: CanonicalProduct[] = JSON.parse(localStorage.getItem(productsKey) || '[]');
          const updatedProducts = currentProducts.map((p) => {
            if (p.id === itemToReject.productId || p.sku === itemToReject.sku) {
              return {
                ...p,
                validationStatus: 'WARNING' as const,
                attributes: {
                  ...p.attributes,
                  [itemToReject.fieldKey]: {
                    ...(p.attributes?.[itemToReject.fieldKey] || {
                      key: itemToReject.fieldKey,
                      label: itemToReject.fieldName,
                      isMandatory: true,
                    }),
                    value: itemToReject.currentValue || p.attributes?.[itemToReject.fieldKey]?.value || '',
                    aiMeta: {
                      ...(p.attributes?.[itemToReject.fieldKey]?.aiMeta || {
                        fieldKey: itemToReject.fieldKey,
                        fieldName: itemToReject.fieldName,
                      }),
                      status: 'REJECTED' as const,
                      confidence: 50,
                      confidenceLevel: 'low' as const,
                    },
                  },
                },
              };
            }
            return p;
          });
          localStorage.setItem(productsKey, JSON.stringify(updatedProducts));
          window.dispatchEvent(new CustomEvent('selleros:products-updated', { detail: { projectId: activeProjectId } }));
        } catch (e) {
          console.warn('Product sync note:', e);
        }

        reviewService.rejectReviewTask(taskId, activeProjectId, rejectReason).catch(() => {});
        invalidateProjectQueries();
      } catch (err: any) {
        setError(err.message || 'Failed to reject review task');
      } finally {
        inFlightIdsRef.current.delete(taskId);
        setIsProcessing(false);
      }
    },
    [activeProjectId, pendingQueue, rejectedList, reviewHistory, invalidateProjectQueries]
  );

  const bulkApproveReviews = useCallback(
    async (taskIds: string[]) => {
      if (!activeProjectId || taskIds.length === 0) return;
      for (const id of taskIds) {
        await approveReview(id);
      }
    },
    [activeProjectId, approveReview]
  );

  const reopenReview = useCallback(
    async (recordId: string, type: 'accepted' | 'rejected') => {
      if (!activeProjectId) return;
      const readableTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (type === 'accepted') {
        const record = acceptedList.find((r) => r.id === recordId);
        if (!record) return;

        const reopenedItem: ReviewQueueItem = {
          id: record.reviewTaskId || `rev-${Date.now()}`,
          productId: record.productId,
          productName: record.productName,
          sku: record.sku,
          category: 'Reopened Item',
          fieldKey: record.fieldKey,
          fieldName: record.fieldName,
          currentValue: record.originalValue,
          aiSuggestion: record.approvedValue,
          confidence: record.confidence,
          confidenceLevel: 'medium',
          issueReason: 'Reopened for secondary operator verification.',
          severity: 'WARNING',
          sources: [],
          createdAt: `Today at ${readableTime}`,
        };

        const nextAccepted = acceptedList.filter((r) => r.id !== recordId);
        const nextPending = [reopenedItem, ...pendingQueue];
        localStorage.setItem(`ai_selleros_accepted_${activeProjectId}`, JSON.stringify(nextAccepted));
        localStorage.setItem(`ai_selleros_reviews_${activeProjectId}`, JSON.stringify(nextPending));

        setAcceptedList(nextAccepted);
        setPendingQueue(nextPending);
        reviewService.reopenReviewTask(reopenedItem.id, activeProjectId).catch(() => {});
      } else {
        const record = rejectedList.find((r) => r.id === recordId);
        if (!record) return;

        const reopenedItem: ReviewQueueItem = {
          id: record.reviewTaskId || `rev-${Date.now()}`,
          productId: record.productId,
          productName: record.productName,
          sku: record.sku,
          category: 'Reopened Item',
          fieldKey: record.fieldKey,
          fieldName: record.fieldName,
          currentValue: record.originalValue,
          aiSuggestion: record.rejectedAiValue,
          confidence: 60,
          confidenceLevel: 'low',
          issueReason: `Previously rejected: ${record.reason || 'Reopened for re-evaluation.'}`,
          severity: 'WARNING',
          sources: [],
          createdAt: `Today at ${readableTime}`,
        };

        const nextRejected = rejectedList.filter((r) => r.id !== recordId);
        const nextPending = [reopenedItem, ...pendingQueue];
        localStorage.setItem(`ai_selleros_rejected_${activeProjectId}`, JSON.stringify(nextRejected));
        localStorage.setItem(`ai_selleros_reviews_${activeProjectId}`, JSON.stringify(nextPending));

        setRejectedList(nextRejected);
        setPendingQueue(nextPending);
        reviewService.reopenReviewTask(reopenedItem.id, activeProjectId).catch(() => {});
      }

      invalidateProjectQueries();
    },
    [activeProjectId, acceptedList, rejectedList, pendingQueue, invalidateProjectQueries]
  );

  return (
    <ReviewContext.Provider
      value={{
        pendingQueue,
        acceptedList,
        rejectedList,
        reviewHistory,
        isProcessing,
        error,
        clearError: () => setError(null),
        approveReview,
        rejectReview,
        bulkApproveReviews,
        reopenReview,
        refreshQueue,
      }}
    >
      {children}
    </ReviewContext.Provider>
  );
};

export const useReview = () => {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error('useReview must be used within a ReviewProvider');
  }
  return context;
};
