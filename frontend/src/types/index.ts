export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type ValidationStatus = 'PASS' | 'WARNING' | 'FAIL' | 'REVIEW_REQUIRED';
export type MarketplaceType = 'Amazon' | 'Shopify' | 'Walmart' | 'eBay';
export type ProcessingStage = 'Upload' | 'Document Processing' | 'Product Extraction' | 'Classification' | 'AI Enrichment' | 'Validation' | 'Review' | 'Complete';

export interface SourceCitation {
  documentId: string;
  documentName: string;
  page?: number;
  extractedSnippet: string;
  relevanceScore: number;
}

export interface AIFieldMeta {
  fieldKey: string;
  fieldName: string;
  originalValue?: string | number | string[];
  aiValue: string | number | string[];
  confidence: number; // 0 - 100
  confidenceLevel: ConfidenceLevel;
  status: 'VERIFIED' | 'REVIEW_NEEDED' | 'OVERRIDDEN' | 'REJECTED';
  source?: SourceCitation;
  reasoning?: string;
  suggestedAlternatives?: string[];
}

export interface ProductAttribute {
  key: string;
  label: string;
  value: string;
  unit?: string;
  isMandatory: boolean;
  aiMeta?: AIFieldMeta;
}

export interface ProductVariant {
  id: string;
  sku: string;
  title: string;
  attributes: Record<string, string>;
  price: number;
  stock: number;
  barcode?: string;
}

export interface CanonicalProduct {
  id: string;
  sku: string;
  title: string;
  category: string;
  brand: string;
  price: number;
  currency: string;
  stock: number;
  description: string;
  bulletPoints: string[];
  attributes: Record<string, ProductAttribute>;
  variants: ProductVariant[];
  overallConfidence: number; // 0 - 100
  validationStatus: ValidationStatus;
  marketplaceStatuses: Record<MarketplaceType, 'READY' | 'PUBLISHED' | 'BLOCKED' | 'NOT_CONFIGURED'>;
  sources: SourceCitation[];
  validationIssuesCount: number;
  updatedAt: string;
  catalogId: string;
  catalogName: string;
  imageUrl?: string;
}

export interface SupplierCatalog {
  id: string;
  name: string;
  fileName: string;
  fileType: 'CSV' | 'XLSX' | 'PDF' | 'DOCX' | 'ZIP';
  totalProducts: number;
  processedProducts: number;
  status: 'INGESTING' | 'PROCESSING' | 'COMPLETED' | 'NEEDS_REVIEW' | 'FAILED';
  healthScore: number; // 0 - 100
  readyCount: number;
  reviewCount: number;
  blockedCount: number;
  marketplace: MarketplaceType;
  lastUpdated: string;
}

export interface ReviewQueueItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  fieldKey: string;
  fieldName: string;
  currentValue?: string;
  aiSuggestion: string;
  confidence: number;
  confidenceLevel: ConfidenceLevel;
  issueReason: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  sources: SourceCitation[];
  suggestedOptions?: string[];
  createdAt: string;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  type: 'MARKETPLACE_RULES' | 'BRAND_GUIDELINES' | 'PRODUCT_MANUAL' | 'WARRANTY' | 'FAQ';
  status: 'INDEXED' | 'PROCESSING' | 'FAILED';
  chunkCount: number;
  updatedAt: string;
  fileSize: string;
}

export interface RAGQueryResult {
  answer: string;
  confidence: number;
  citations: {
    documentTitle: string;
    type: string;
    snippet: string;
    relevance: number;
  }[];
}

export interface MarketplaceConnection {
  id: string;
  type: MarketplaceType;
  name: string;
  isConnected: boolean;
  activeListings: number;
  pendingSync: number;
  lastSyncAt: string;
  accountEmail: string;
}

export interface CatalogMetrics {
  totalProducts: number;
  readyProducts: number;
  needsReviewProducts: number;
  blockedProducts: number;
  publishedProducts: number;
  automationRate: number; // e.g. 88.4%
  humanInterventionRate: number; // e.g. 11.6%
  avgProcessingTimeSec: number;
  estimatedHoursSaved: number;
  confidenceDistribution: {
    high: number;
    medium: number;
    low: number;
  };
}

// Multi-Project Workspace Types
export type ProjectType = 'e-commerce' | 'product-research' | 'omnichannel-syndication' | 'supplier-catalog' | 'other';
export type ProjectStatus = 'ACTIVE' | 'ARCHIVED' | 'DRAFT';

export interface Project {
  id: string;
  name: string;
  description?: string;
  type: ProjectType;
  industry?: string;
  icon?: string;
  color?: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt?: string;
  metrics: {
    totalProducts: number;
    pendingReviews: number;
    acceptedProducts: number;
    rejectedProducts: number;
    catalogsCount: number;
    accuracyRate: number;
  };
}

export interface ReviewHistoryItem {
  id: string;
  projectId: string;
  reviewTaskId: string;
  productId: string;
  productName: string;
  sku: string;
  fieldKey: string;
  fieldName: string;
  action: 'APPROVED' | 'REJECTED' | 'EDITED';
  previousValue?: string;
  resolvedValue: string;
  reason?: string;
  reviewedBy: string;
  reviewedAt: string;
}

export interface EcommerceAttributeMapping {
  id: string;
  projectId: string;
  channel: MarketplaceType;
  canonicalField: string;
  targetField: string;
  targetFieldType: string;
  transformationRule: 'DIRECT' | 'UPPERCASE' | 'TRIM_80' | 'MARGIN_PLUS_18' | 'MARGIN_MINUS_10' | 'AI_EXTRACTED' | 'CUSTOM';
  customFormula?: string;
  isMandatory: boolean;
  status: 'MAPPED' | 'CUSTOM_RULE' | 'GROUNDED';
  lastModified: string;
}
