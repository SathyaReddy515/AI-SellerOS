import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
  approveReview: (taskId: string, overrideValue?: string) => Promise<void>;
  rejectReview: (taskId: string, reason?: string) => Promise<void>;
  bulkApproveReviews: (taskIds: string[]) => Promise<void>;
  reopenReview: (reviewRecordId: string, type: 'accepted' | 'rejected') => Promise<void>;
  refreshQueue: () => void;
}

const ReviewContext = createContext<ReviewContextType | undefined>(undefined);

export const ReviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeProjectId, refreshProjectMetrics } = useProject();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load project-scoped pending review tasks
  const [pendingQueue, setPendingQueue] = useState<ReviewQueueItem[]>(() => {
    if (!activeProjectId) return [];
    const saved = localStorage.getItem(`ai_selleros_reviews_${activeProjectId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved reviews:', e);
      }
    }
    // Seed default project 1 with initial queue items, other projects with empty or custom
    if (activeProjectId === 'proj-nordic-01') {
      return mockReviewQueue;
    }
    if (activeProjectId === 'proj-apex-02') {
      return mockReviewQueue.slice(0, 2);
    }
    return [];
  });

  // Load project-scoped accepted records
  const [acceptedList, setAcceptedList] = useState<AcceptedReviewRecord[]>(() => {
    if (!activeProjectId) return [];
    const saved = localStorage.getItem(`ai_selleros_accepted_${activeProjectId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    // Initial sample accepted records
    return [
      {
        id: `acc-init-${activeProjectId}-1`,
        projectId: activeProjectId,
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
        id: `acc-init-${activeProjectId}-2`,
        projectId: activeProjectId,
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
  });

  // Load project-scoped rejected records
  const [rejectedList, setRejectedList] = useState<RejectedReviewRecord[]>(() => {
    if (!activeProjectId) return [];
    const saved = localStorage.getItem(`ai_selleros_rejected_${activeProjectId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: `rej-init-${activeProjectId}-1`,
        projectId: activeProjectId,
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
  });

  // Load project-scoped review history
  const [reviewHistory, setReviewHistory] = useState<ReviewHistoryItem[]>(() => {
    if (!activeProjectId) return [];
    const saved = localStorage.getItem(`ai_selleros_history_${activeProjectId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: `hist-${activeProjectId}-1`,
        projectId: activeProjectId,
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
        id: `hist-${activeProjectId}-2`,
        projectId: activeProjectId,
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
  });

  // Dynamic reload when activeProjectId changes
  useEffect(() => {
    if (!activeProjectId) return;

    // Load queue
    const savedQueue = localStorage.getItem(`ai_selleros_reviews_${activeProjectId}`);
    if (savedQueue) {
      try {
        setPendingQueue(JSON.parse(savedQueue));
      } catch (e) {
        setPendingQueue([]);
      }
    } else {
      const initial = activeProjectId === 'proj-nordic-01' ? mockReviewQueue : [];
      setPendingQueue(initial);
      localStorage.setItem(`ai_selleros_reviews_${activeProjectId}`, JSON.stringify(initial));
    }

    // Load accepted
    const savedAccepted = localStorage.getItem(`ai_selleros_accepted_${activeProjectId}`);
    if (savedAccepted) {
      try {
        setAcceptedList(JSON.parse(savedAccepted));
      } catch (e) {
        setAcceptedList([]);
      }
    } else {
      setAcceptedList([]);
    }

    // Load rejected
    const savedRejected = localStorage.getItem(`ai_selleros_rejected_${activeProjectId}`);
    if (savedRejected) {
      try {
        setRejectedList(JSON.parse(savedRejected));
      } catch (e) {
        setRejectedList([]);
      }
    } else {
      setRejectedList([]);
    }

    // Load history
    const savedHistory = localStorage.getItem(`ai_selleros_history_${activeProjectId}`);
    if (savedHistory) {
      try {
        setReviewHistory(JSON.parse(savedHistory));
      } catch (e) {
        setReviewHistory([]);
      }
    } else {
      setReviewHistory([]);
    }
  }, [activeProjectId]);

  // Sync state changes to project-isolated localStorage
  useEffect(() => {
    if (activeProjectId) {
      localStorage.setItem(`ai_selleros_reviews_${activeProjectId}`, JSON.stringify(pendingQueue));
      if (refreshProjectMetrics) refreshProjectMetrics(activeProjectId);
    }
  }, [pendingQueue, activeProjectId, refreshProjectMetrics]);

  useEffect(() => {
    if (activeProjectId) {
      localStorage.setItem(`ai_selleros_accepted_${activeProjectId}`, JSON.stringify(acceptedList));
    }
  }, [acceptedList, activeProjectId]);

  useEffect(() => {
    if (activeProjectId) {
      localStorage.setItem(`ai_selleros_rejected_${activeProjectId}`, JSON.stringify(rejectedList));
    }
  }, [rejectedList, activeProjectId]);

  useEffect(() => {
    if (activeProjectId) {
      localStorage.setItem(`ai_selleros_history_${activeProjectId}`, JSON.stringify(reviewHistory));
    }
  }, [reviewHistory, activeProjectId]);

  const approveReview = useCallback(
    async (taskId: string, overrideValue?: string) => {
      if (!activeProjectId) return;
      setIsProcessing(true);
      setError(null);

      try {
        const itemToApprove = pendingQueue.find((item) => item.id === taskId);
        if (!itemToApprove) {
          throw new Error(`Review task ${taskId} not found in pending queue.`);
        }

        const approvedVal = overrideValue || itemToApprove.aiSuggestion;
        const now = new Date().toISOString();
        const readableTime = 'Just now';

        // 1. Remove from pending queue immediately
        setPendingQueue((prev) => prev.filter((item) => item.id !== taskId));

        // 2. Add to accepted list
        const acceptedRecord: AcceptedReviewRecord = {
          id: `acc-${Date.now()}`,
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
          approvedAt: readableTime,
          approvedBy: 'Catalog Operator',
        };
        setAcceptedList((prev) => [acceptedRecord, ...prev]);

        // 3. Add to audit history
        const historyRecord: ReviewHistoryItem = {
          id: `hist-${Date.now()}`,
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
          reviewedAt: readableTime,
        };
        setReviewHistory((prev) => [historyRecord, ...prev]);

        // 4. Update the canonical product record in project storage if present
        try {
          const productsKey = `ai_selleros_products_${activeProjectId}`;
          const currentProducts: CanonicalProduct[] = JSON.parse(localStorage.getItem(productsKey) || '[]');
          const updatedProducts = currentProducts.map((p) => {
            if (p.id === itemToApprove.productId || p.sku === itemToApprove.sku) {
              return {
                ...p,
                validationStatus: 'PASS' as const,
                overallConfidence: Math.max(p.overallConfidence, 96),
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
        } catch (e) {
          console.warn('Product sync note:', e);
        }

        // 5. Fire background backend API call if server is reachable
        reviewService.approveReviewTask(taskId).catch(() => {
          // Graceful fallback to client-side persistence
        });
      } catch (err: any) {
        setError(err.message || 'Failed to approve review task');
      } finally {
        setIsProcessing(false);
      }
    },
    [activeProjectId, pendingQueue]
  );

  const rejectReview = useCallback(
    async (taskId: string, reason?: string) => {
      if (!activeProjectId) return;
      setIsProcessing(true);
      setError(null);

      try {
        const itemToReject = pendingQueue.find((item) => item.id === taskId);
        if (!itemToReject) {
          throw new Error(`Review task ${taskId} not found in pending queue.`);
        }

        const readableTime = 'Just now';

        // 1. Remove from pending queue immediately
        setPendingQueue((prev) => prev.filter((item) => item.id !== taskId));

        // 2. Add to rejected list
        const rejectedRecord: RejectedReviewRecord = {
          id: `rej-${Date.now()}`,
          projectId: activeProjectId,
          reviewTaskId: itemToReject.id,
          productId: itemToReject.productId,
          productName: itemToReject.productName,
          sku: itemToReject.sku,
          fieldKey: itemToReject.fieldKey,
          fieldName: itemToReject.fieldName,
          originalValue: itemToReject.currentValue,
          rejectedAiValue: itemToReject.aiSuggestion,
          reason: reason || 'Rejected by operator: supplier original specification retained.',
          rejectedAt: readableTime,
          rejectedBy: 'Catalog Operator',
        };
        setRejectedList((prev) => [rejectedRecord, ...prev]);

        // 3. Add to audit history
        const historyRecord: ReviewHistoryItem = {
          id: `hist-${Date.now()}`,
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
          reason: reason || 'Operator rejected AI suggestion; retained supplier original value.',
          reviewedBy: 'Catalog Operator',
          reviewedAt: readableTime,
        };
        setReviewHistory((prev) => [historyRecord, ...prev]);

        // 4. Update the canonical product record in project storage
        try {
          const productsKey = `ai_selleros_products_${activeProjectId}`;
          const currentProducts: CanonicalProduct[] = JSON.parse(localStorage.getItem(productsKey) || '[]');
          const updatedProducts = currentProducts.map((p) => {
            if (p.id === itemToReject.productId || p.sku === itemToReject.sku) {
              return {
                ...p,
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
        } catch (e) {
          console.warn('Product sync note:', e);
        }

        // 5. Fire background backend API call if server is reachable
        reviewService.rejectReviewTask(taskId, reason).catch(() => {});
      } catch (err: any) {
        setError(err.message || 'Failed to reject review task');
      } finally {
        setIsProcessing(false);
      }
    },
    [activeProjectId, pendingQueue]
  );

  const bulkApproveReviews = useCallback(
    async (taskIds: string[]) => {
      for (const id of taskIds) {
        await approveReview(id);
      }
    },
    [approveReview]
  );

  const reopenReview = useCallback(
    async (recordId: string, type: 'accepted' | 'rejected') => {
      if (!activeProjectId) return;

      if (type === 'accepted') {
        const record = acceptedList.find((r) => r.id === recordId);
        if (!record) return;

        // Recreate review queue item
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
          createdAt: 'Just now',
        };

        setAcceptedList((prev) => prev.filter((r) => r.id !== recordId));
        setPendingQueue((prev) => [reopenedItem, ...prev]);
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
          createdAt: 'Just now',
        };

        setRejectedList((prev) => prev.filter((r) => r.id !== recordId));
        setPendingQueue((prev) => [reopenedItem, ...prev]);
      }
    },
    [activeProjectId, acceptedList, rejectedList]
  );

  const refreshQueue = useCallback(() => {
    if (!activeProjectId) return;
    const savedQueue = localStorage.getItem(`ai_selleros_reviews_${activeProjectId}`);
    if (savedQueue) {
      try {
        setPendingQueue(JSON.parse(savedQueue));
      } catch (e) {}
    }
  }, [activeProjectId]);

  return (
    <ReviewContext.Provider
      value={{
        pendingQueue,
        acceptedList,
        rejectedList,
        reviewHistory,
        isProcessing,
        error,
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

