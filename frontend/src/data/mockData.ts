import {
  CanonicalProduct,
  SupplierCatalog,
  ReviewQueueItem,
  KnowledgeDocument,
  MarketplaceConnection,
  CatalogMetrics,
} from '../types';

export const mockCatalogs: SupplierCatalog[] = [
  {
    id: 'cat-101',
    name: 'Nordic Apparel Spring Supplier Catalog 2026',
    fileName: 'nordic_apparel_spring_2026.xlsx',
    fileType: 'XLSX',
    totalProducts: 250,
    processedProducts: 250,
    status: 'NEEDS_REVIEW',
    healthScore: 92,
    readyCount: 220,
    reviewCount: 20,
    blockedCount: 10,
    marketplace: 'Amazon',
    lastUpdated: '2026-08-25 14:30',
  },
  {
    id: 'cat-102',
    name: 'ApexTech Consumer Electronics Spec Sheets',
    fileName: 'apex_electronics_docs.pdf',
    fileType: 'PDF',
    totalProducts: 250,
    processedProducts: 250,
    status: 'COMPLETED',
    healthScore: 96,
    readyCount: 240,
    reviewCount: 8,
    blockedCount: 2,
    marketplace: 'Shopify',
    lastUpdated: '2026-08-24 11:15',
  },
  {
    id: 'cat-103',
    name: 'Lumina Home Living Master SKU Inventory',
    fileName: 'lumina_home_inventory.csv',
    fileType: 'CSV',
    totalProducts: 250,
    processedProducts: 250,
    status: 'NEEDS_REVIEW',
    healthScore: 84,
    readyCount: 210,
    reviewCount: 25,
    blockedCount: 15,
    marketplace: 'Walmart',
    lastUpdated: '2026-08-26 09:45',
  },
  {
    id: 'cat-104',
    name: 'Vanguard Audio Hardware Spec & Manuals',
    fileName: 'vanguard_audio_manuals.zip',
    fileType: 'ZIP',
    totalProducts: 250,
    processedProducts: 250,
    status: 'NEEDS_REVIEW',
    healthScore: 78,
    readyCount: 180,
    reviewCount: 50,
    blockedCount: 20,
    marketplace: 'eBay',
    lastUpdated: '2026-08-26 12:00',
  },
];

// Helper to generate 1,000 realistic products with varied categories and confidence scores
const categories = ['Clothing & Apparel', 'Consumer Electronics', 'Home & Kitchen', 'Fashion Accessories'];
const brands = ['NordicWear', 'ApexTech', 'LuminaLiving', 'VanguardAudio', 'UrbanEdge', 'AeroMotion'];

export const generate1000Products = (): CanonicalProduct[] => {
  const products: CanonicalProduct[] = [];

  for (let i = 1; i <= 1000; i++) {
    const category = categories[(i - 1) % categories.length];
    const brand = brands[(i - 1) % brands.length];
    const catalogObj = mockCatalogs[(i - 1) % mockCatalogs.length];
    
    const isLowConfidence = i % 15 === 0;
    const isMediumConfidence = i % 6 === 0 && !isLowConfidence;
    const confidence = isLowConfidence ? 48 + (i % 20) : isMediumConfidence ? 74 + (i % 18) : 94 + (i % 6);
    
    const hasIssue = isLowConfidence || i % 12 === 0;
    const validationStatus = isLowConfidence ? 'REVIEW_REQUIRED' : hasIssue ? 'WARNING' : 'PASS';

    let title = `${brand} Premium Item ${i}`;
    let sku = `${brand.substring(0, 3).toUpperCase()}-${2000 + i}`;
    
    if (category === 'Clothing & Apparel') {
      title = `${brand} Ultra-Comfort ${['Organic Cotton T-Shirt', 'Merino Wool Hoodie', 'Waterproof Trail Jacket', 'Stretch Denim Jeans'][i % 4]} (Model ${i})`;
    } else if (category === 'Consumer Electronics') {
      title = `${brand} ProNoise ${['Active Noise Cancelling Headphones', 'Wireless Earbuds X', 'Smart Bluetooth Speaker', 'Magnetic Fast Charger 65W'][i % 4]}`;
    } else if (category === 'Home & Kitchen') {
      title = `${brand} Minimalist ${['Ceramic Pour-Over Coffee Maker', 'Ergonomic Memory Foam Pillow', 'Stainless Steel Thermal Flask', 'Smart LED Desk Lamp'][i % 4]}`;
    } else {
      title = `${brand} Genuine Leather ${['Slim Minimalist Wallet', 'Polarized UV Sunglasses', 'Chronograph Quartz Watch', 'Travel Laptop Backpack 25L'][i % 4]}`;
    }

    products.push({
      id: `prod-${1000 + i}`,
      sku: sku,
      title: title,
      category: category,
      brand: brand,
      price: Number((19.99 + (i * 7.5) % 200).toFixed(2)),
      currency: 'USD',
      stock: 50 + (i * 13) % 450,
      description: `Engineered for high performance and daily utility. Grounded specification parsed from manufacturer technical documentation for ${title}. Features precision craftsmanship, durable materials, and full warranty coverage.`,
      bulletPoints: [
        `PREMIUM MATERIALS: Built using high-grade materials verified by manufacturer spec doc page ${1 + (i % 5)}.`,
        `OPTIMIZED PERFORMANCE: Tested and compliant with Amazon and Walmart catalog attributes.`,
        `WARRANTY INCLUDED: Backed by ${brand} 2-Year Manufacturer Limited Warranty.`
      ],
      attributes: {
        material: {
          key: 'material',
          label: 'Material',
          value: isLowConfidence ? 'Unspecified Cotton Blend' : category.includes('Apparel') ? '100% Organic Cotton' : 'Anodized Aluminum / ABS',
          isMandatory: true,
          aiMeta: {
            fieldKey: 'material',
            fieldName: 'Material',
            originalValue: 'Cotton Blend / Unspecified',
            aiValue: category.includes('Apparel') ? '100% Organic Cotton' : 'Anodized Aluminum / ABS',
            confidence: confidence,
            confidenceLevel: confidence >= 90 ? 'high' : confidence >= 70 ? 'medium' : 'low',
            status: isLowConfidence ? 'REVIEW_NEEDED' : 'VERIFIED',
            source: {
              documentId: 'doc-spec-01',
              documentName: catalogObj.fileName,
              page: 1 + (i % 8),
              extractedSnippet: `Section 3.2 Material Composition: Primary chassis consists of certified ${category.includes('Apparel') ? '100% Organic Cotton' : 'Anodized Aluminum'}.`,
              relevanceScore: 0.94
            },
            reasoning: `Extracted directly from manufacturer spec sheet page ${1 + (i % 8)}.`
          }
        },
        color: {
          key: 'color',
          label: 'Color',
          value: ['Matte Black', 'Navy Blue', 'Charcoal Gray', 'Olive Green'][i % 4],
          isMandatory: true,
          aiMeta: {
            fieldKey: 'color',
            fieldName: 'Color',
            aiValue: ['Matte Black', 'Navy Blue', 'Charcoal Gray', 'Olive Green'][i % 4],
            confidence: 96,
            confidenceLevel: 'high',
            status: 'VERIFIED'
          }
        },
        warranty: {
          key: 'warranty',
          label: 'Warranty',
          value: '2-Year Manufacturer Warranty',
          isMandatory: false,
          aiMeta: {
            fieldKey: 'warranty',
            fieldName: 'Warranty',
            aiValue: '2-Year Manufacturer Warranty',
            confidence: 91,
            confidenceLevel: 'high',
            status: 'VERIFIED'
          }
        }
      },
      variants: [
        {
          id: `var-${i}-1`,
          sku: `${sku}-BLK-S`,
          title: `${title} - Black / S`,
          attributes: { Color: 'Black', Size: 'S' },
          price: Number((19.99 + (i * 7.5) % 200).toFixed(2)),
          stock: 25
        },
        {
          id: `var-${i}-2`,
          sku: `${sku}-BLK-M`,
          title: `${title} - Black / M`,
          attributes: { Color: 'Black', Size: 'M' },
          price: Number((19.99 + (i * 7.5) % 200).toFixed(2)),
          stock: 45
        }
      ],
      overallConfidence: confidence,
      validationStatus: validationStatus,
      marketplaceStatuses: {
        Amazon: confidence > 75 ? 'READY' : 'BLOCKED',
        Shopify: 'READY',
        Walmart: confidence > 85 ? 'READY' : 'BLOCKED',
        eBay: 'READY'
      },
      sources: [
        {
          documentId: 'doc-spec-01',
          documentName: catalogObj.fileName,
          page: 1 + (i % 8),
          extractedSnippet: `Official specification document for ${brand} catalog release. Verified compliant.`,
          relevanceScore: 0.96
        }
      ],
      validationIssuesCount: hasIssue ? (isLowConfidence ? 2 : 1) : 0,
      updatedAt: `2026-08-26 10:${(10 + i) % 60}`,
      catalogId: catalogObj.id,
      catalogName: catalogObj.name,
      imageUrl: `https://images.unsplash.com/photo-${1500000000000 + (i * 98765) % 80000000}?auto=format&fit=crop&w=400&q=80`
    });
  }

  return products;
};

export const mockProductsList = generate1000Products();

export const mockMetrics: CatalogMetrics = {
  totalProducts: 1000,
  readyProducts: 850,
  needsReviewProducts: 103,
  blockedProducts: 47,
  publishedProducts: 810,
  automationRate: 91.4,
  humanInterventionRate: 8.6,
  avgProcessingTimeSec: 4.2,
  estimatedHoursSaved: 120.8,
  confidenceDistribution: {
    high: 85,
    medium: 10,
    low: 5,
  },
};

export const mockReviewQueue: ReviewQueueItem[] = [
  {
    id: 'rev-201',
    productId: 'prod-1007',
    productName: 'ApexTech Ultra-Comfort Wireless Earbuds X',
    sku: 'APE-2007',
    category: 'Consumer Electronics',
    fieldKey: 'material',
    fieldName: 'Material Composition',
    currentValue: 'Unspecified Plastics',
    aiSuggestion: 'Recycled Polycarbonate & Anodized Aluminum',
    confidence: 62,
    confidenceLevel: 'low',
    issueReason: 'Material cannot be 100% verified from catalog image alone. PDF spec sheet page 4 lists dual composite.',
    severity: 'CRITICAL',
    sources: [
      {
        documentId: 'doc-pdf-99',
        documentName: 'apex_electronics_docs.pdf',
        page: 4,
        extractedSnippet: 'Earbud casing utilizes high-durability recycled polycarbonate with touch-conductive anodized aluminum caps.',
        relevanceScore: 0.88
      }
    ],
    suggestedOptions: ['Recycled Polycarbonate & Anodized Aluminum', 'ABS Plastic', 'Silicone & Aluminum'],
    createdAt: '2026-08-26 11:20'
  },
  {
    id: 'rev-202',
    productId: 'prod-1014',
    productName: 'NordicWear Waterproof Trail Jacket (Model 14)',
    sku: 'NOR-2014',
    category: 'Clothing & Apparel',
    fieldKey: 'waterproof_rating',
    fieldName: 'Waterproof Rating (mm)',
    currentValue: 'Missing',
    aiSuggestion: '20,000mm Hydrostatic Head',
    confidence: 58,
    confidenceLevel: 'low',
    issueReason: 'Amazon clothing category requires explicit numeric hydrostatic head rating for "Waterproof" claim.',
    severity: 'CRITICAL',
    sources: [
      {
        documentId: 'doc-nordic-02',
        documentName: 'nordic_apparel_spring_2026.xlsx',
        page: 2,
        extractedSnippet: 'Shell tested according to ISO 811 standard yielding 20,000mm water column resistance.',
        relevanceScore: 0.91
      }
    ],
    suggestedOptions: ['20,000mm Hydrostatic Head', '10,000mm Hydrostatic Head', 'Water Resistant (DWR Only)'],
    createdAt: '2026-08-26 11:45'
  },
  {
    id: 'rev-203',
    productId: 'prod-1021',
    productName: 'LuminaLiving Stainless Steel Thermal Flask',
    sku: 'LUM-2021',
    category: 'Home & Kitchen',
    fieldKey: 'capacity_unit',
    fieldName: 'Capacity Unit Standardization',
    currentValue: '750ml / 25oz',
    aiSuggestion: '25 fl oz (750 mL)',
    confidence: 79,
    confidenceLevel: 'medium',
    issueReason: 'Walmart marketplace listing policy mandates fluid ounces to be specified before metric units in USA catalog.',
    severity: 'WARNING',
    sources: [
      {
        documentId: 'doc-wm-rule-05',
        documentName: 'walmart_listing_guidelines_2026.pdf',
        page: 12,
        extractedSnippet: 'Rule 4.1: Volume units must present Imperial fluid ounces first followed by metric millilitres in parentheses.',
        relevanceScore: 0.97
      }
    ],
    suggestedOptions: ['25 fl oz (750 mL)', '750 mL (25 fl oz)', '750 mL'],
    createdAt: '2026-08-26 12:05'
  }
];

export const mockKnowledgeDocs: KnowledgeDocument[] = [
  {
    id: 'kb-01',
    title: 'Amazon US E-Commerce Listing & Category Rules 2026',
    type: 'MARKETPLACE_RULES',
    status: 'INDEXED',
    chunkCount: 142,
    updatedAt: '2026-08-20',
    fileSize: '4.2 MB'
  },
  {
    id: 'kb-02',
    title: 'Nordic Apparel Brand Identity & Grounded Claims Guide',
    type: 'BRAND_GUIDELINES',
    status: 'INDEXED',
    chunkCount: 68,
    updatedAt: '2026-08-15',
    fileSize: '1.8 MB'
  },
  {
    id: 'kb-03',
    title: 'Walmart Seller Center Product Data Standards v8.4',
    type: 'MARKETPLACE_RULES',
    status: 'INDEXED',
    chunkCount: 95,
    updatedAt: '2026-08-22',
    fileSize: '3.1 MB'
  },
  {
    id: 'kb-04',
    title: 'ApexTech Hardware Technical Manual & Warranty Terms',
    type: 'PRODUCT_MANUAL',
    status: 'INDEXED',
    chunkCount: 110,
    updatedAt: '2026-08-10',
    fileSize: '6.5 MB'
  }
];

export const mockMarketplaces: MarketplaceConnection[] = [
  {
    id: 'mp-1',
    type: 'Amazon',
    name: 'Amazon US Seller Central',
    isConnected: true,
    activeListings: 1840,
    pendingSync: 45,
    lastSyncAt: '2026-08-26 13:00',
    accountEmail: 'seller-ops@nordic-apex.com'
  },
  {
    id: 'mp-2',
    type: 'Shopify',
    name: 'Shopify Main Flagship Store',
    isConnected: true,
    activeListings: 2450,
    pendingSync: 12,
    lastSyncAt: '2026-08-26 13:15',
    accountEmail: 'shopify-admin@nordic-apex.com'
  },
  {
    id: 'mp-3',
    type: 'Walmart',
    name: 'Walmart Marketplace US',
    isConnected: true,
    activeListings: 980,
    pendingSync: 110,
    lastSyncAt: '2026-08-25 18:30',
    accountEmail: 'walmart-ops@nordic-apex.com'
  },
  {
    id: 'mp-4',
    type: 'eBay',
    name: 'eBay Global Outlet Store',
    isConnected: false,
    activeListings: 0,
    pendingSync: 0,
    lastSyncAt: 'Never',
    accountEmail: 'unconnected@nordic-apex.com'
  }
];
