import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SupplierCatalog, CanonicalProduct, MarketplaceType } from '../types';
import { mockCatalogs, mockProductsList } from '../data/mockData';
import { useProject } from './ProjectContext';

interface CatalogContextType {
  catalogs: SupplierCatalog[];
  products: CanonicalProduct[];
  selectedCatalogId: string | null;
  setSelectedCatalogId: (catalogId: string | null) => void;
  addUploadedCatalog: (file: File, marketplace?: MarketplaceType) => void;
  approveProduct: (productId: string) => void;
  bulkApproveProducts: (productIds: string[]) => void;
  deleteProduct: (productId: string) => void;
  bulkDeleteProducts: (productIds: string[]) => void;
  deleteCatalog: (catalogId: string) => void;
  reloadProjectCatalog: () => void;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeProjectId, refreshProjectMetrics } = useProject();
  const [selectedCatalogId, setSelectedCatalogId] = useState<string | null>(null);

  // Load project-scoped products
  const [products, setProducts] = useState<CanonicalProduct[]>(() => {
    if (!activeProjectId) return [];
    const projectKey = `ai_selleros_products_${activeProjectId}`;
    const saved = localStorage.getItem(projectKey);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }

    // Default migration for initial project
    if (activeProjectId === 'proj-nordic-01') {
      const globalSaved = localStorage.getItem('ai_selleros_products_v3');
      if (globalSaved) {
        try {
          const parsed = JSON.parse(globalSaved);
          localStorage.setItem(projectKey, JSON.stringify(parsed));
          return parsed;
        } catch (e) {}
      }
      return mockProductsList.slice(0, 5);
    }

    if (activeProjectId === 'proj-apex-02') {
      return mockProductsList.slice(5, 23);
    }

    if (activeProjectId === 'proj-lumina-03') {
      return mockProductsList.slice(23, 31);
    }

    return [];
  });

  // Load project-scoped catalogs
  const [catalogs, setCatalogs] = useState<SupplierCatalog[]>(() => {
    if (!activeProjectId) return [];
    const projectKey = `ai_selleros_catalogs_${activeProjectId}`;
    const saved = localStorage.getItem(projectKey);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }

    if (activeProjectId === 'proj-nordic-01') {
      const globalSaved = localStorage.getItem('ai_selleros_catalogs_v3');
      if (globalSaved) {
        try {
          const parsed = JSON.parse(globalSaved);
          localStorage.setItem(projectKey, JSON.stringify(parsed));
          return parsed;
        } catch (e) {}
      }
      return mockCatalogs;
    }

    if (activeProjectId === 'proj-apex-02') {
      return [mockCatalogs[0], mockCatalogs[1]];
    }

    return [];
  });

  // Dynamic reload when switching active project
  useEffect(() => {
    if (!activeProjectId) return;

    const projectProductsKey = `ai_selleros_products_${activeProjectId}`;
    const savedProducts = localStorage.getItem(projectProductsKey);
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) {
        setProducts([]);
      }
    } else {
      if (activeProjectId === 'proj-nordic-01') {
        const globalSaved = localStorage.getItem('ai_selleros_products_v3');
        const initial = globalSaved ? JSON.parse(globalSaved) : mockProductsList.slice(0, 5);
        setProducts(initial);
        localStorage.setItem(projectProductsKey, JSON.stringify(initial));
      } else {
        setProducts([]);
        localStorage.setItem(projectProductsKey, JSON.stringify([]));
      }
    }

    const projectCatalogsKey = `ai_selleros_catalogs_${activeProjectId}`;
    const savedCatalogs = localStorage.getItem(projectCatalogsKey);
    if (savedCatalogs) {
      try {
        setCatalogs(JSON.parse(savedCatalogs));
      } catch (e) {
        setCatalogs([]);
      }
    } else {
      if (activeProjectId === 'proj-nordic-01') {
        const globalSaved = localStorage.getItem('ai_selleros_catalogs_v3');
        const initial = globalSaved ? JSON.parse(globalSaved) : mockCatalogs;
        setCatalogs(initial);
        localStorage.setItem(projectCatalogsKey, JSON.stringify(initial));
      } else {
        setCatalogs([]);
        localStorage.setItem(projectCatalogsKey, JSON.stringify([]));
      }
    }

    setSelectedCatalogId(null);
  }, [activeProjectId]);

  // Sync products to project-isolated storage
  useEffect(() => {
    if (activeProjectId) {
      localStorage.setItem(`ai_selleros_products_${activeProjectId}`, JSON.stringify(products));
      if (refreshProjectMetrics) refreshProjectMetrics(activeProjectId);
    }
  }, [products, activeProjectId, refreshProjectMetrics]);

  // Sync catalogs to project-isolated storage
  useEffect(() => {
    if (activeProjectId) {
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
      status: 'COMPLETED',
      healthScore: 96,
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

      newExtractedProducts.push({
        id: `prod-up-${newCatalogId}-${i}`,
        sku: `SKU-${fileExt}-${2000 + i}`,
        title: `Extracted ${file.name.replace(/\.[^/.]+$/, '')} Item #${i}`,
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
            value: i % 2 === 0 ? '100% Organic Cotton' : 'Anodized Aluminum',
            isMandatory: true,
            aiMeta: {
              fieldKey: 'material',
              fieldName: 'Material',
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
            sku: `SKU-${fileExt}-${2000 + i}-DEF`,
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
    }

    setCatalogs((prev) => [newCatalog, ...prev]);
    setProducts((prev) => [...newExtractedProducts, ...prev]);
  };

  const approveProduct = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, validationStatus: 'PASS', overallConfidence: Math.max(p.overallConfidence, 96) }
          : p
      )
    );
  };

  const bulkApproveProducts = (productIds: string[]) => {
    setProducts((prev) =>
      prev.map((p) =>
        productIds.includes(p.id)
          ? { ...p, validationStatus: 'PASS', overallConfidence: Math.max(p.overallConfidence, 96) }
          : p
      )
    );
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const bulkDeleteProducts = (productIds: string[]) => {
    setProducts((prev) => prev.filter((p) => !productIds.includes(p.id)));
  };

  const deleteCatalog = (catalogId: string) => {
    setCatalogs((prev) => prev.filter((c) => c.id !== catalogId));
    setProducts((prev) => prev.filter((p) => p.catalogId !== catalogId));
    if (selectedCatalogId === catalogId) {
      setSelectedCatalogId(null);
    }
  };

  const reloadProjectCatalog = useCallback(() => {
    if (!activeProjectId) return;
    const projectProductsKey = `ai_selleros_products_${activeProjectId}`;
    const savedProducts = localStorage.getItem(projectProductsKey);
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) {}
    }
  }, [activeProjectId]);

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
