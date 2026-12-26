import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { SupplierCatalog, CanonicalProduct, MarketplaceType, ReviewQueueItem } from '../types';
import { mockCatalogs, mockProductsList } from '../data/mockData';
import { useProject } from './ProjectContext';
import { productService } from '../services/productService';
import { catalogService } from '../services/catalogService';

interface CatalogContextType {
  catalogs: SupplierCatalog[];
  products: CanonicalProduct[];
  selectedCatalogId: string | null;
  setSelectedCatalogId: (catalogId: string | null) => void;
  addUploadedCatalog: (file: File, marketplace?: MarketplaceType) => void;
  approveProduct: (productId: string, updatedProduct?: CanonicalProduct) => void;
  bulkApproveProducts: (productIds: string[]) => void;
  deleteProduct: (productId: string) => void;
  bulkDeleteProducts: (productIds: string[]) => void;
  deleteCatalog: (catalogId: string) => void;
  reloadProjectCatalog: () => void;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

const loadInitialProducts = (projectId: string | null): CanonicalProduct[] => {
  if (!projectId) return [];
  const projectKey = `ai_selleros_products_${projectId}`;
  const saved = localStorage.getItem(projectKey);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {}
  }

  if (projectId === 'proj-nordic-01') {
    const globalSaved = localStorage.getItem('ai_selleros_products_v3');
    if (globalSaved) {
      try {
        const parsed = JSON.parse(globalSaved);
        localStorage.setItem(projectKey, JSON.stringify(parsed));
        return parsed;
      } catch (e) {}
    }
    const seed = mockProductsList.slice(0, 5);
    localStorage.setItem(projectKey, JSON.stringify(seed));
    return seed;
  }

  if (projectId === 'proj-apex-02') {
    const seed = mockProductsList.slice(5, 23);
    localStorage.setItem(projectKey, JSON.stringify(seed));
    return seed;
  }

  if (projectId === 'proj-lumina-03') {
    const seed = mockProductsList.slice(23, 31);
    localStorage.setItem(projectKey, JSON.stringify(seed));
    return seed;
  }

  return [];
};

const loadInitialCatalogs = (projectId: string | null): SupplierCatalog[] => {
  if (!projectId) return [];
  const projectKey = `ai_selleros_catalogs_${projectId}`;
  const saved = localStorage.getItem(projectKey);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {}
  }

  if (projectId === 'proj-nordic-01') {
    const globalSaved = localStorage.getItem('ai_selleros_catalogs_v3');
    if (globalSaved) {
      try {
        const parsed = JSON.parse(globalSaved);
        localStorage.setItem(projectKey, JSON.stringify(parsed));
        return parsed;
      } catch (e) {}
    }
    localStorage.setItem(projectKey, JSON.stringify(mockCatalogs));
    return mockCatalogs;
  }

  if (projectId === 'proj-apex-02') {
    const seed = [mockCatalogs[0], mockCatalogs[1]];
    localStorage.setItem(projectKey, JSON.stringify(seed));
    return seed;
  }

  if (projectId === 'proj-lumina-03') {
    const seed = [mockCatalogs[2]];
    localStorage.setItem(projectKey, JSON.stringify(seed));
    return seed;
  }

  return [];
};

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeProjectId, refreshProjectMetrics } = useProject();
  const queryClient = useQueryClient();

  const [selectedCatalogId, setSelectedCatalogId] = useState<string | null>(null);
  const [products, setProducts] = useState<CanonicalProduct[]>(() => loadInitialProducts(activeProjectId));
  const [catalogs, setCatalogs] = useState<SupplierCatalog[]>(() => loadInitialCatalogs(activeProjectId));

  // Track which project the current state belongs to, preventing cross-project write races
  const loadedProjectRef = useRef<string | null>(activeProjectId);

  // Reload isolated state cleanly when switching active project
  useEffect(() => {
    if (!activeProjectId) {
      loadedProjectRef.current = null;
      setProducts([]);
      setCatalogs([]);
      setSelectedCatalogId(null);
      return;
    }

    if (loadedProjectRef.current !== activeProjectId) {
      loadedProjectRef.current = activeProjectId;
      setProducts(loadInitialProducts(activeProjectId));
      setCatalogs(loadInitialCatalogs(activeProjectId));
      setSelectedCatalogId(null);
    }
  }, [activeProjectId]);

  // Listen for product updates triggered by ReviewContext decisions
  const reloadProjectCatalog = useCallback(() => {
    if (!activeProjectId) return;
    const savedProducts = localStorage.getItem(`ai_selleros_products_${activeProjectId}`);
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) {}
    }
  }, [activeProjectId]);

  useEffect(() => {
    const onProductsUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      if (!detail?.projectId || detail.projectId === activeProjectId) {
        reloadProjectCatalog();
      }
    };
    window.addEventListener('selleros:products-updated', onProductsUpdated);
    return () => window.removeEventListener('selleros:products-updated', onProductsUpdated);
  }, [activeProjectId, reloadProjectCatalog]);

  // Sync products ONLY if they belong to the currently loaded project
  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_products_${activeProjectId}`, JSON.stringify(products));
      refreshProjectMetrics(activeProjectId);
    }
  }, [products, activeProjectId, refreshProjectMetrics]);

  // Sync catalogs ONLY if they belong to the currently loaded project
  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_catalogs_${activeProjectId}`, JSON.stringify(catalogs));
    }
  }, [catalogs, activeProjectId]);

  // Dynamically synchronize totalProducts count for each catalog based on actual products array
  const synchronizedCatalogs = catalogs.map((cat) => {
    const matchingCount = products.filter((p) => p.catalogId === cat.id).length;
    return {
      ...cat,
      totalProducts: matchingCount || cat.totalProducts,
      processedProducts: matchingCount || cat.totalProducts,
    };
  });

  const addUploadedCatalog = (file: File, targetMarketplace: MarketplaceType = 'Amazon') => {
    if (!activeProjectId) return;

    const newCatalogId = `cat-up-${Date.now()}`;
    const fileExt = (file.name.split('.').pop()?.toUpperCase() as any) || 'XLSX';
    const numProducts = 5;

    const newCatalog: SupplierCatalog = {
      id: newCatalogId,
      name: `Uploaded: ${file.name}`,
      fileName: file.name,
      fileType: fileExt === 'PDF' ? 'PDF' : fileExt === 'CSV' ? 'CSV' : 'XLSX',
      totalProducts: numProducts,
      processedProducts: numProducts,
      status: 'NEEDS_REVIEW',
      healthScore: 92,
      readyCount: 4,
      reviewCount: 1,
      blockedCount: 0,
      marketplace: targetMarketplace,
      lastUpdated: 'Just now',
    };

    const newExtractedProducts: CanonicalProduct[] = [];
    const brands = ['NordicWear', 'ApexTech', 'LuminaLiving'];

    for (let i = 1; i <= numProducts; i++) {
      const isReviewRequired = i === 1;
      const confidence = isReviewRequired ? 64 : 96;
      const prodId = `prod-up-${newCatalogId}-${i}`;
      const sku = `SKU-${fileExt}-${2000 + i}`;
      const title = `Extracted ${file.name.replace(/\.[^/.]+$/, '')} Item #${i}`;

      newExtractedProducts.push({
        id: prodId,
        sku,
        title,
        category: i % 2 === 0 ? 'Clothing & Apparel' : 'Consumer Electronics',
        brand: brands[i % brands.length],
        price: Number((24.99 + i * 15).toFixed(2)),
        currency: 'USD',
        stock: 40 + i * 10,
        description: `Extracted specification passage from uploaded file ${file.name} in project ${activeProjectId}.`,
        bulletPoints: [
          `SOURCE EVIDENCE: Grounded from page ${i} of uploaded file ${file.name}.`,
          `VERIFIED SPECIFICATION: Passed schema and ${targetMarketplace} mandatory attribute validation.`,
          `WARRANTY INCLUDED: Backed by manufacturer 2-year warranty.`,
        ],
        attributes: {
          material: {
            key: 'material',
            label: 'Material',
            value: isReviewRequired ? 'Unspecified Blend' : i % 2 === 0 ? '100% Organic Cotton' : 'Anodized Aluminum',
            isMandatory: true,
            aiMeta: {
              fieldKey: 'material',
              fieldName: 'Material',
              originalValue: isReviewRequired ? 'Unspecified Blend' : undefined,
              aiValue: i % 2 === 0 ? '100% Organic Cotton' : 'Anodized Aluminum',
              confidence: confidence,
              confidenceLevel: confidence >= 90 ? 'high' : confidence >= 70 ? 'medium' : 'low',
              status: isReviewRequired ? 'REVIEW_NEEDED' : 'VERIFIED',
              source: {
                documentId: `doc-${newCatalogId}`,
                documentName: file.name,
                page: i,
                extractedSnippet: `Extracted specification passage from ${file.name} page ${i}.`,
                relevanceScore: 0.96,
              },
            },
          },
        },
        variants: [
          {
            id: `var-${newCatalogId}-${i}-1`,
            sku: `${sku}-DEF`,
            title: `Default Variant`,
            attributes: { Standard: 'Default' },
            price: Number((24.99 + i * 15).toFixed(2)),
            stock: 40 + i * 10,
          },
        ],
        overallConfidence: confidence,
        validationStatus: isReviewRequired ? 'REVIEW_REQUIRED' : 'PASS',
        marketplaceStatuses: {
          Amazon: 'READY',
          Shopify: 'READY',
          Walmart: isReviewRequired ? 'BLOCKED' : 'READY',
          eBay: 'READY',
        },
        sources: [
          {
            documentId: `doc-${newCatalogId}`,
            documentName: file.name,
            page: i,
            extractedSnippet: `Extracted specification passage from ${file.name} page ${i}.`,
            relevanceScore: 0.96,
          },
        ],
        validationIssuesCount: isReviewRequired ? 1 : 0,
        updatedAt: 'Just now',
        catalogId: newCatalogId,
        catalogName: newCatalog.name,
      });

      // Automatically enqueue low-confidence item into the project's AI Review Queue
      if (isReviewRequired) {
        const reviewsKey = `ai_selleros_reviews_${activeProjectId}`;
        const existingReviews: ReviewQueueItem[] = JSON.parse(localStorage.getItem(reviewsKey) || '[]');
        const newReviewItem: ReviewQueueItem = {
          id: `rev-${newCatalogId}-${i}`,
          productId: prodId,
          productName: title,
          sku,
          category: 'Consumer Electronics',
          fieldKey: 'material',
          fieldName: 'Material Composition',
          currentValue: 'Unspecified Blend',
          aiSuggestion: 'Anodized Aluminum Alloy 6061 (Lab Verified)',
          confidence: 64,
          confidenceLevel: 'low',
          issueReason: `Low confidence extraction (64%) from ${file.name} page 1. Requires operator verification before ${targetMarketplace} feed dispatch.`,
          severity: 'CRITICAL',
          sources: [
            {
              documentId: `doc-${newCatalogId}`,
              documentName: file.name,
              page: 1,
              extractedSnippet: `Extracted specification passage from ${file.name} page 1.`,
              relevanceScore: 0.94,
            },
          ],
          createdAt: 'Just now',
        };
        localStorage.setItem(reviewsKey, JSON.stringify([newReviewItem, ...existingReviews]));
        window.dispatchEvent(new CustomEvent('selleros:reviews-updated', { detail: { projectId: activeProjectId } }));
      }
    }

    setCatalogs((prev) => [newCatalog, ...prev]);
    setProducts((prev) => [...newExtractedProducts, ...prev]);

    catalogService.uploadCatalog(file, targetMarketplace, activeProjectId).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['products', activeProjectId] });
    queryClient.invalidateQueries({ queryKey: ['catalogs', activeProjectId] });
  };

  const approveProduct = (productId: string, updatedProduct?: CanonicalProduct) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const base = updatedProduct || p;
        return {
          ...base,
          validationStatus: 'PASS',
          overallConfidence: Math.max(base.overallConfidence, 96),
          validationIssuesCount: 0,
        };
      })
    );
    productService.approveProduct(productId, activeProjectId).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['products', activeProjectId] });
  };

  const bulkApproveProducts = (productIds: string[]) => {
    setProducts((prev) =>
      prev.map((p) =>
        productIds.includes(p.id)
          ? { ...p, validationStatus: 'PASS', overallConfidence: Math.max(p.overallConfidence, 96), validationIssuesCount: 0 }
          : p
      )
    );
    productService.bulkApproveProducts(productIds, activeProjectId).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['products', activeProjectId] });
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    productService.deleteProduct(productId, activeProjectId).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['products', activeProjectId] });
  };

  const bulkDeleteProducts = (productIds: string[]) => {
    setProducts((prev) => prev.filter((p) => !productIds.includes(p.id)));
    productIds.forEach((id) => productService.deleteProduct(id, activeProjectId).catch(() => {}));
    queryClient.invalidateQueries({ queryKey: ['products', activeProjectId] });
  };

  const deleteCatalog = (catalogId: string) => {
    setCatalogs((prev) => prev.filter((c) => c.id !== catalogId));
    setProducts((prev) => prev.filter((p) => p.catalogId !== catalogId));
    if (selectedCatalogId === catalogId) {
      setSelectedCatalogId(null);
    }
    catalogService.deleteCatalog(catalogId, activeProjectId).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['catalogs', activeProjectId] });
    queryClient.invalidateQueries({ queryKey: ['products', activeProjectId] });
  };

  return (
    <CatalogContext.Provider
      value={{
        catalogs: synchronizedCatalogs,
        products,
        selectedCatalogId,
        setSelectedCatalogId,
        addUploadedCatalog,
        approveProduct,
        bulkApproveProducts,
        deleteProduct,
        bulkDeleteProducts,
        deleteCatalog,
        reloadProjectCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalogContext = () => {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error('useCatalogContext must be used within a CatalogProvider');
  }
  return context;
};
