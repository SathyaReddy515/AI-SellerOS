import React, { useState, useEffect } from 'react';
import { mockMarketplaces, generate1000Products } from '../data/mockData';
import {
  Store,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  ArrowRight,
  Download,
  Settings,
  Eye,
  Sliders,
  DollarSign,
  Layers,
  Send,
  Zap,
  ShieldCheck,
  FileText,
  Copy,
  Check,
  Package,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { StorefrontPreviewModal } from '../components/marketplaces/StorefrontPreviewModal';
import { ChannelPricingRulesCard } from '../components/marketplaces/ChannelPricingRulesCard';
import { FeedSubmissionLogsCard, FeedSubmissionLog } from '../components/marketplaces/FeedSubmissionLogsCard';
import { ChannelConnectionModal } from '../components/marketplaces/ChannelConnectionModal';
import { ChannelPushModal } from '../components/ChannelPushModal';
import { CanonicalProduct } from '../types';
import { useCatalogContext } from '../context/CatalogContext';

// Helper to generate realistic SP-API / GraphQL / MP feed payloads using supplier products
const generateFeedPayloads = (channel: string, items: CanonicalProduct[]) => {
  const count = items.length;
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);

  if (channel === 'Amazon') {
    const header = ['feed_product_type', 'item_sku', 'external_product_id', 'item_name', 'brand_name', 'standard_price', 'category', 'status'].join('\t');
    const rows = items.map((p) => {
      const price = ((p.price || 34.99) * 1.18).toFixed(2);
      const barcode = p.id.replace(/[^0-9]/g, '').padEnd(12, '8').slice(0, 12);
      return `clothing\t${p.sku || 'SKU-001'}\t${barcode}\t${(p.title || 'Product').replace(/[\t\n]/g, ' ')}\t${p.brand || 'Supplier'}\t${price}\t${p.category || 'Apparel'}\tIN_STOCK`;
    });
    return {
      id: `FEED-AMZ-2026-${randomSuffix}`,
      feedType: 'POST_PRODUCT_DATA (Flat File v4.1)',
      feedFileName: `amazon_sp_api_feed_${randomSuffix}.tsv`,
      rawPayloadSnippet: [header, ...rows].join('\n'),
    };
  }

  if (channel === 'Shopify') {
    const payload = {
      action: 'productCreateBatch',
      gateway: 'Shopify Plus GraphQL v2026-04',
      totalCount: count,
      products: items.map((p) => ({
        title: p.title,
        vendor: p.brand || 'Supplier Brand',
        productType: p.category || 'General',
        variants: [
          {
            sku: p.sku || 'SKU-001',
            price: ((p.price || 34.99) * 0.9).toFixed(2),
            inventoryQuantity: 50,
          },
        ],
      })),
    };
    return {
      id: `FEED-SHOP-2026-${randomSuffix}`,
      feedType: 'GraphQL productCreateBatch',
      feedFileName: `shopify_graphql_batch_${randomSuffix}.json`,
      rawPayloadSnippet: JSON.stringify(payload, null, 2),
    };
  }

  if (channel === 'Walmart') {
    const payload = {
      ItemFeedHeader: { version: '4.2', mart: 'WALMART_US', subcategory: 'standard' },
      Item: items.map((p) => ({
        sku: p.sku || 'SKU-001',
        productName: p.title,
        brand: p.brand || 'Supplier Brand',
        price: { amount: Number(((p.price || 34.99) * 1.1).toFixed(2)), currency: 'USD' },
        shortDescription: p.title,
        prop65_warning: false,
        wfs_eligible: true,
      })),
    };
    return {
      id: `FEED-WMT-2026-${randomSuffix}`,
      feedType: 'Item Spec 4.2 MP Feed',
      feedFileName: `walmart_spec_4_2_feed_${randomSuffix}.json`,
      rawPayloadSnippet: JSON.stringify(payload, null, 2),
    };
  }

  // eBay fallback
  const payload = {
    marketplaceId: 'EBAY_US',
    format: 'FIXED_PRICE',
    requests: items.map((p) => ({
      sku: p.sku || 'SKU-001',
      product: { title: p.title.slice(0, 80), description: p.title },
      pricingSummary: { price: { value: ((p.price || 34.99) * 1.12).toFixed(2), currency: 'USD' } },
    })),
  };
  return {
    id: `FEED-EBAY-2026-${randomSuffix}`,
    feedType: 'Inventory REST bulkCreateOrReplace',
    feedFileName: `ebay_inventory_payload_${randomSuffix}.json`,
    rawPayloadSnippet: JSON.stringify(payload, null, 2),
  };
};

export const MarketplacesPage: React.FC = () => {
  const { products } = useCatalogContext();
  const [selectedMapper, setSelectedMapper] = useState<'Amazon' | 'Shopify' | 'Walmart' | 'eBay'>('Amazon');
  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Track which products have been pushed by the user (persisted in localStorage)
  const [pushedProductIds, setPushedProductIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('ai_selleros_pushed_product_ids');
    if (saved) {
      try {
        return new Set(JSON.parse(saved));
      } catch (e) {}
    }
    return new Set();
  });

  // Feed Submission Logs state (persisted in localStorage)
  const [feedLogs, setFeedLogs] = useState<FeedSubmissionLog[]>(() => {
    const saved = localStorage.getItem('ai_selleros_feed_logs_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    // Default initial logs reflecting current products
    return [
      {
        id: 'FEED-AMZ-2026-9812',
        channel: 'Amazon',
        feedType: 'POST_PRODUCT_DATA (Flat File v4.1)',
        skuCount: products.length || 5,
        submittedAt: 'Today at 13:10',
        status: 'SUCCESS',
        errorsCount: 0,
        warningsCount: 0,
        feedFileName: 'amazon_sp_api_feed_9812.tsv',
        rawPayloadSnippet: 'feed_product_type\titem_sku\tstandard_price\tbrand_name\nclothing\tSKU-001\t34.99\tSupplier',
      },
      {
        id: 'FEED-SHOP-2026-8711',
        channel: 'Shopify',
        feedType: 'GraphQL productCreateBatch',
        skuCount: products.length || 5,
        submittedAt: 'Today at 12:45',
        status: 'SUCCESS',
        errorsCount: 0,
        warningsCount: 0,
        feedFileName: 'shopify_graphql_batch_8711.json',
        rawPayloadSnippet: '{"input": {"title": "Supplier Catalog Batch", "variants": [{"sku": "SKU-001", "price": "31.49"}]}}',
      },
      {
        id: 'FEED-WMT-2026-7643',
        channel: 'Walmart',
        feedType: 'Item Spec 4.2 MP Feed',
        skuCount: products.length || 5,
        submittedAt: 'Today at 11:30',
        status: 'WARNING',
        errorsCount: 0,
        warningsCount: 2,
        feedFileName: 'walmart_spec_4_2_feed_7643.json',
        rawPayloadSnippet: '{"ItemFeedHeader": {"version": "4.2"}, "Item": [{"sku": "SKU-001", "productName": "Supplier Catalog"}]}',
      },
      {
        id: 'FEED-EBAY-2026-6520',
        channel: 'eBay',
        feedType: 'Inventory REST bulkCreateOrReplace',
        skuCount: products.length || 5,
        submittedAt: 'Yesterday at 18:20',
        status: 'IN_PROGRESS',
        errorsCount: 0,
        warningsCount: 0,
        feedFileName: 'ebay_inventory_payload_6520.json',
        rawPayloadSnippet: '{"requests": [{"sku": "SKU-001", "marketplaceId": "EBAY_US", "price": {"value": "39.19"}}]}',
      },
    ];
  });

  // Sync feedLogs to localStorage
  useEffect(() => {
    localStorage.setItem('ai_selleros_feed_logs_v3', JSON.stringify(feedLogs));
  }, [feedLogs]);

  // Synchronize pushed batches when products are present so supplier's uploaded products appear in audit logs
  useEffect(() => {
    if (products.length > 0) {
      const hasCurrentBatch = feedLogs.some((l) => l.skuCount === products.length);
      if (!hasCurrentBatch) {
        // Prepend active feed logs with the exact uploaded products
        const activeFeedAmazon = generateFeedPayloads('Amazon', products);
        const activeFeedShopify = generateFeedPayloads('Shopify', products);
        const initialLogs: FeedSubmissionLog[] = [
          {
            id: activeFeedAmazon.id,
            channel: 'Amazon',
            feedType: activeFeedAmazon.feedType,
            skuCount: products.length,
            submittedAt: 'Just now',
            status: 'SUCCESS',
            errorsCount: 0,
            warningsCount: 0,
            feedFileName: activeFeedAmazon.feedFileName,
            rawPayloadSnippet: activeFeedAmazon.rawPayloadSnippet,
          },
          {
            id: activeFeedShopify.id,
            channel: 'Shopify',
            feedType: activeFeedShopify.feedType,
            skuCount: products.length,
            submittedAt: 'Just now',
            status: 'SUCCESS',
            errorsCount: 0,
            warningsCount: 0,
            feedFileName: activeFeedShopify.feedFileName,
            rawPayloadSnippet: activeFeedShopify.rawPayloadSnippet,
          },
        ];
        setFeedLogs((prev) => [...initialLogs, ...prev]);

        // Auto mark products as pushed
        const productIds = new Set(products.map((p) => p.id));
        setPushedProductIds(productIds);
        localStorage.setItem('ai_selleros_pushed_product_ids', JSON.stringify(Array.from(productIds)));
      }
    }
  }, [products]);

  // Modals state
  const [storefrontModalOpen, setStorefrontModalOpen] = useState(false);
  const [connectionModalOpen, setConnectionModalOpen] = useState(false);
  const [channelPushModalOpen, setChannelPushModalOpen] = useState(false);
  const [activeConnectionChannel, setActiveConnectionChannel] = useState<'Amazon' | 'Shopify' | 'Walmart' | 'eBay'>('Amazon');

  // Currently inspected product for storefront simulator and dynamic payload preview
  const currentInspectProduct = products[0] || {
    id: 'prod-001',
    sku: 'NOR-2001-BLK-M',
    title: 'NordicWear Ultra-Comfort Organic Cotton Crewneck T-Shirt',
    brand: 'NordicWear',
    category: 'Clothing & Apparel',
    price: 34.99,
    overallConfidence: 98.4,
    validationStatus: 'PASS',
    attributes: {
      material: {
        value: '100% GOTS Certified Organic Cotton (185 GSM)',
        confidence: 0.98,
        status: 'VERIFIED',
      },
    },
  };

  const [selectedProductForPreview, setSelectedProductForPreview] = useState<CanonicalProduct>(currentInspectProduct);

  // Sync selectedProductForPreview if products change
  useEffect(() => {
    if (products.length > 0 && (!selectedProductForPreview || !products.find((p) => p.id === selectedProductForPreview.id))) {
      setSelectedProductForPreview(products[0]);
    }
  }, [products]);

  const handlePushSingleProduct = (product: CanonicalProduct) => {
    setPushedProductIds((prev) => {
      const next = new Set([...prev, product.id]);
      localStorage.setItem('ai_selleros_pushed_product_ids', JSON.stringify(Array.from(next)));
      return next;
    });

    // Create dynamic single-SKU feed submission logs for Amazon and Shopify
    const targetChannels = ['Amazon', 'Shopify'];
    const newLogs: FeedSubmissionLog[] = targetChannels.map((ch) => {
      const { id, feedType, feedFileName, rawPayloadSnippet } = generateFeedPayloads(ch, [product]);
      return {
        id,
        channel: ch as any,
        feedType,
        skuCount: 1,
        submittedAt: 'Just now',
        status: 'SUCCESS',
        errorsCount: 0,
        warningsCount: 0,
        feedFileName,
        rawPayloadSnippet,
      };
    });

    setFeedLogs((prev) => [...newLogs, ...prev]);

    setToastMessage(`✓ Pushed SKU "${product.sku}" to Amazon & Shopify feeds. Audit log generated below.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleBulkPushSuccess = (channelCount: number, skuCount: number, channelList: string[]) => {
    const allIds = new Set(products.map((p) => p.id));
    setPushedProductIds(allIds);
    localStorage.setItem('ai_selleros_pushed_product_ids', JSON.stringify(Array.from(allIds)));

    // Generate new FeedSubmissionLogs for each selected channel with actual uploaded products
    const newLogs: FeedSubmissionLog[] = channelList.map((ch) => {
      const { id, feedType, feedFileName, rawPayloadSnippet } = generateFeedPayloads(ch, products);
      return {
        id,
        channel: ch as any,
        feedType,
        skuCount: products.length || skuCount,
        submittedAt: 'Just now',
        status: 'SUCCESS',
        errorsCount: 0,
        warningsCount: 0,
        feedFileName,
        rawPayloadSnippet,
      };
    });

    setFeedLogs((prev) => [...newLogs, ...prev]);

    setToastMessage(`✓ Successfully pushed ${products.length || skuCount} products to ${channelCount} active marketplace channels! New feed audit logs generated below.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleDeleteLog = (logId: string) => {
    setFeedLogs((prev) => prev.filter((l) => l.id !== logId));
  };

  const mapperSpecs = {
    Amazon: {
      template: 'Amazon SP-API Flat File Catalog v2026.1 (JSON-LD & TSV)',
      categoryNode: 'Clothing, Shoes & Jewelry > Men > Clothing > Shirts > T-Shirts (Browse Node: 1040658)',
      requiredFields: [
        { name: 'item_sku', type: 'String', status: 'Mapped to product.sku' },
        { name: 'external_product_id', type: 'UPC/EAN (12 digits)', status: 'Mapped to GS1-128 barcode' },
        { name: 'item_name', type: 'String (Max 200 chars)', status: 'Mapped to canonical.title' },
        { name: 'brand_name', type: 'Brand Registry String', status: 'Mapped to product.brand' },
        { name: 'standard_price', type: 'Decimal USD', status: 'Computed via Pricing Engine (+18%)' },
        { name: 'bullet_point1', type: 'Feature Attribute', status: 'Extracted from grounded PDF' },
        { name: 'package_dimensions', type: 'L*W*H & Volumetric', status: 'Carrier DIM weight verified' },
      ],
      samplePayload: {
        feed_product_type: 'shirt',
        item_sku: 'NOR-2001-BLK',
        external_product_id: '840192837461',
        external_product_id_type: 'UPC',
        item_name: 'NordicWear Ultra-Comfort Organic Cotton T-Shirt',
        brand_name: 'NordicWear',
        standard_price: '41.99',
        bullet_point1: '100% Organic Cotton certified by GOTS standard.',
        material_type: 'Cotton',
        fulfillment_center_id: 'AMAZON_NA',
        package_dimensions: { length: 28, width: 22, height: 3, unit: 'cm', dim_weight_kg: 0.37 }
      },
    },
    Shopify: {
      template: 'Shopify Plus GraphQL Admin Schema v2026-04',
      categoryNode: 'Apparel & Accessories > Clothing > Tops > T-Shirts (GID: gid://shopify/TaxonomyCategory/aa-1)',
      requiredFields: [
        { name: 'title', type: 'String', status: 'Mapped to canonical.title' },
        { name: 'body_html', type: 'HTML Description', status: 'Formatted from bullet points' },
        { name: 'vendor', type: 'String', status: 'Mapped to product.brand' },
        { name: 'product_type', type: 'Category Taxonomy', status: 'Mapped to canonical.category' },
        { name: 'variants.sku', type: 'String', status: 'Mapped to variant SKU' },
        { name: 'variants.price', type: 'Decimal', status: 'Direct D2C Discount Applied (-10%)' },
        { name: 'metafields', type: 'JSON Metafield Array', status: 'Grounded fabric certification' }
      ],
      samplePayload: {
        title: 'NordicWear Ultra-Comfort Organic Cotton T-Shirt',
        body_html: '<p>Engineered for high daily utility with 100% GOTS organic cotton.</p>',
        vendor: 'NordicWear',
        product_type: 'Apparel',
        tags: 'organic, cotton, t-shirt, carrier-verified',
        variants: [{ sku: 'NOR-2001-BLK-M', price: '31.49', inventory_quantity: 45, barcode: '00840192837461' }],
        metafields: [{ namespace: 'custom', key: 'gots_cert', value: 'CERT-981', type: 'single_line_text_field' }]
      },
    },
    Walmart: {
      template: 'Walmart Item Spec 4.2 MP Feed Schema',
      categoryNode: 'Men\'s Clothing > Tops > T-Shirts (Department: 4015)',
      requiredFields: [
        { name: 'sku', type: 'String', status: 'Mapped to product.sku' },
        { name: 'productName', type: 'String', status: 'Mapped to canonical.title' },
        { name: 'brand', type: 'String', status: 'Mapped to product.brand' },
        { name: 'price.amount', type: 'Decimal USD', status: 'Computed with .97 ending' },
        { name: 'shortDescription', type: 'Summary String', status: 'Mapped to bullet_point1' },
        { name: 'prop65_warning', type: 'Boolean Disclosed', status: 'Auto-disclosed safe' }
      ],
      samplePayload: {
        sku: 'NOR-2001-BLK',
        productName: 'NordicWear Ultra-Comfort Organic Cotton T-Shirt',
        brand: 'NordicWear',
        price: { amount: 37.97, currency: 'USD' },
        shortDescription: '100% Organic Cotton T-Shirt with carrier-compliant packaging.',
        prop65_warning: false,
        wfs_eligible: true
      },
    },
    eBay: {
      template: 'eBay Inventory REST API Model v1.15',
      categoryNode: 'Clothing, Shoes & Accessories > Men > Shirts > T-Shirts (Category ID: 15687)',
      requiredFields: [
        { name: 'sku', type: 'String', status: 'Mapped to product.sku' },
        { name: 'product.title', type: 'String (Max 80 chars)', status: 'Truncated for eBay title limits' },
        { name: 'product.description', type: 'Rich HTML', status: 'Grounded product specs' },
        { name: 'pricingSummary.price', type: 'Decimal', status: 'Free Shipping bundled (+12%)' },
        { name: 'packageWeightAndSize', type: 'Package Specs', status: 'FedEx/UPS DIM Weight applied' }
      ],
      samplePayload: {
        sku: 'NOR-2001-BLK',
        product: {
          title: 'NordicWear Organic Cotton T-Shirt Mens Black M',
          description: 'Official NordicWear GOTS certified crewneck t-shirt.'
        },
        pricingSummary: { price: { value: '39.19', currency: 'USD' } },
        packageWeightAndSize: { weight: { value: 0.37, unit: 'KILOGRAM' } }
      },
    },
  };

  const handleRunExport = () => {
    setIsExporting(true);
    setExportComplete(false);
    setTimeout(() => {
      setIsExporting(false);
      setExportComplete(true);

      // Trigger automatic client-side download of the formatted feed
      const payloadString = JSON.stringify(mapperSpecs[selectedMapper].samplePayload, null, 2);
      const blob = new Blob([payloadString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `canonical_to_${selectedMapper.toLowerCase()}_feed.json`;
      link.click();
    }, 1200);
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(mapperSpecs[selectedMapper].samplePayload, null, 2));
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2500);
  };

  const openConfigModal = (channel: 'Amazon' | 'Shopify' | 'Walmart' | 'eBay') => {
    setActiveConnectionChannel(channel);
    setConnectionModalOpen(true);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* 1. Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">
              Marketplace Hub & Omnichannel Mappers
            </h1>
            <Badge variant="premium" className="text-xs">
              Enterprise v2.4
            </Badge>
          </div>
          <p className="text-xs text-text-muted mt-1">
            Transform canonical catalogs into channel-compliant feeds for Amazon, Shopify, Walmart, and eBay with automated margin rules and live storefront simulation.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
          <Button
            variant="glow"
            size="sm"
            onClick={() => setChannelPushModalOpen(true)}
            className="h-9 text-xs font-semibold gap-1.5 shadow-glow-ai bg-accent hover:bg-accent/90 text-white px-3.5"
          >
            <Send className="w-3.5 h-3.5 text-white" />
            <span>Push Channels</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setStorefrontModalOpen(true)}
            className="h-9 text-xs font-semibold gap-1.5 px-3"
          >
            <Eye className="w-3.5 h-3.5 text-accent" />
            <span>Storefront Simulator</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRunExport}
            disabled={isExporting}
            className="h-9 text-xs font-semibold gap-1.5 px-3"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Exporting...' : `Export ${selectedMapper} Feed`}</span>
          </Button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-2xl border border-emerald-500/40 bg-surface shadow-2xl animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="text-xs font-semibold text-text-primary">{toastMessage}</span>
        </div>
      )}

      {/* 2. My Staged Catalog Products & Channel Publishing Status */}
      <Card className="border-border shadow-md">
        <CardHeader className="border-b border-border bg-surface-elevated/40 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <CardTitle className="text-base">
                    My Uploaded Catalog Products Staged for Marketplaces ({products.length} SKUs)
                  </CardTitle>
                  <Badge variant="purple" className="text-[10px]">
                    {pushedProductIds.size} Pushed • {Math.max(0, products.length - pushedProductIds.size)} Pending
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Here are your extracted products from your uploaded files. They are staged in your catalog and ready to be pushed to channels.
                </CardDescription>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="glow"
                size="sm"
                onClick={() => setChannelPushModalOpen(true)}
                className="text-xs font-semibold gap-1.5 shadow-glow-ai bg-accent hover:bg-accent/90 text-white"
              >
                <Send className="w-3.5 h-3.5 text-white" />
                <span>Push All {products.length} Products</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-surface-elevated border-b border-border text-text-muted font-medium">
                <tr>
                  <th className="p-3">SKU & Extracted Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">AI Confidence</th>
                  <th className="p-3">Base Price</th>
                  <th className="p-3">Amazon Price</th>
                  <th className="p-3">Shopify Price</th>
                  <th className="p-3">Channel Publishing Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-text-muted">
                      No products found. Please upload a supplier file on the Catalogs page first.
                    </td>
                  </tr>
                ) : (
                  products.slice(0, 15).map((p) => {
                    const isPushed = pushedProductIds.has(p.id);
                    const basePrice = p.price || 34.99;
                    const amzPrice = (basePrice * 1.18).toFixed(2);
                    const shopPrice = (basePrice * 0.9).toFixed(2);
                    return (
                      <tr key={p.id} className="hover:bg-surface-elevated/50 transition-colors">
                        <td className="p-3">
                          <div className="font-semibold text-text-primary line-clamp-1 max-w-[240px]">
                            {p.title}
                          </div>
                          <span className="font-mono text-[10px] text-text-muted">
                            {p.sku} {p.brand ? `• ${p.brand}` : ''}
                          </span>
                        </td>
                        <td className="p-3 text-text-muted">{p.category}</td>
                        <td className="p-3">
                          <Badge variant={p.overallConfidence >= 75 ? 'success' : 'outline'} className="text-[10px]">
                            {p.overallConfidence}%
                          </Badge>
                        </td>
                        <td className="p-3 font-mono font-semibold">${basePrice.toFixed(2)}</td>
                        <td className="p-3 font-mono text-accent font-bold">${amzPrice}</td>
                        <td className="p-3 font-mono text-emerald-600 font-semibold">${shopPrice}</td>
                        <td className="p-3">
                          {isPushed ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" />
                              Pushed to Channels
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                              Staged (Ready to Push)
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => {
                                setSelectedProductForPreview(p);
                                setStorefrontModalOpen(true);
                              }}
                              className="gap-1 text-[11px]"
                              title="Preview how this SKU looks on Amazon/Shopify"
                            >
                              <Eye className="w-3 h-3 text-accent" />
                              <span className="hidden sm:inline">Storefront</span>
                            </Button>
                            <Button
                              variant={isPushed ? 'outline' : 'glow'}
                              size="xs"
                              onClick={() => handlePushSingleProduct(p)}
                              className="gap-1 text-[11px]"
                            >
                              <Send className="w-3 h-3" />
                              <span>{isPushed ? 'Push Again' : 'Push SKU'}</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* 3. Integration Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mockMarketplaces.map((mp) => {
          const isSelected = selectedMapper === mp.type;
          return (
            <div
              key={mp.id}
              className={`p-5 rounded-2xl border bg-surface space-y-4 transition-all ${
                isSelected
                  ? 'border-accent shadow-md bg-accent/5'
                  : 'border-border hover:border-accent/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-text-primary">{mp.name}</span>
                </div>
                {mp.isConnected ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live Sync
                  </span>
                ) : (
                  <span className="text-[10px] text-text-muted bg-surface-elevated px-2 py-0.5 rounded-full border border-border">
                    Offline
                  </span>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-muted">Active Listings:</span>
                  <span className="font-mono text-text-primary font-bold">{mp.activeListings.toLocaleString()} SKUs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Pending Feeds:</span>
                  <span className="font-mono text-accent font-semibold">{mp.pendingSync} queued</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Last Feed Sync:</span>
                  <span className="text-text-secondary">{mp.lastSyncAt}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border">
                <button
                  onClick={() => setSelectedMapper(mp.type)}
                  className={`py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-accent text-white'
                      : 'bg-surface-elevated hover:bg-border text-text-primary'
                  }`}
                >
                  View Schema
                </button>
                <button
                  onClick={() => openConfigModal(mp.type)}
                  className="py-1.5 bg-surface-elevated hover:bg-border text-text-muted hover:text-text-primary text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Gateway</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Channel Pricing Rules & Margin Guard Engine */}
      <ChannelPricingRulesCard />

      {/* 4. Decoupled Canonical Mapper Preview & Taxonomy Validator */}
      <Card className="border-border shadow-md">
        <CardHeader className="border-b border-border bg-surface-elevated/40 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <CardTitle className="text-base">
                  Canonical Schema → {selectedMapper} Taxonomy Mapper
                </CardTitle>
                <Badge variant="purple" className="text-[10px]">
                  Decoupled Mappings
                </Badge>
              </div>
              <CardDescription className="text-xs mt-0.5">
                {mapperSpecs[selectedMapper].template}
              </CardDescription>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyPayload}
                className="text-xs gap-1.5"
              >
                {copiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPayload ? 'Copied Payload!' : 'Copy JSON'}</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setStorefrontModalOpen(true)}
                className="text-xs gap-1.5 text-accent border-accent/40"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Simulate {selectedMapper} Storefront</span>
              </Button>
            </div>
          </div>

          {/* Taxonomy Category Node Banner */}
          <div className="mt-3 p-3 rounded-xl bg-surface border border-accent/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-accent shrink-0" />
              <span className="text-text-muted">Mapped Channel Category Node:</span>
              <span className="font-semibold text-text-primary font-mono text-[11px]">
                {mapperSpecs[selectedMapper].categoryNode}
              </span>
            </div>
            <span className="text-emerald-600 font-semibold text-[10px] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              100% Taxonomy Matched
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {exportComplete && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs flex items-center justify-between animate-in fade-in">
              <div className="flex items-center space-x-2 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Export generated & downloaded! 2,985 products synthesized into {selectedMapper} native format.</span>
              </div>
              <span className="font-mono text-text-muted">canonical_to_{selectedMapper.toLowerCase()}_feed.json</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Required Fields List */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Mandatory Channel Attributes ({mapperSpecs[selectedMapper].requiredFields.length})
                </h3>
                <span className="text-[10px] text-emerald-600 font-semibold">All Grounded</span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border space-y-2">
                {mapperSpecs[selectedMapper].requiredFields.map((field) => (
                  <div key={field.name} className="p-2 rounded-lg bg-surface border border-border text-xs flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-text-primary">{field.name}</span>
                      <span className="text-[10px] text-text-muted block">{field.type}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-accent font-mono">
                      {field.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Transformed JSON Payload Output */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Transformed Native Feed Payload Preview
                </h3>
                <span className="text-[10px] text-text-muted font-mono">feed_schema.json</span>
              </div>

              <pre className="p-4 rounded-xl bg-surface-elevated border border-border text-xs font-mono text-accent overflow-x-auto max-h-[380px] leading-relaxed">
                {JSON.stringify(mapperSpecs[selectedMapper].samplePayload, null, 2)}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5. Feed Submission & Audit Trail Logs */}
      <FeedSubmissionLogsCard
        logs={feedLogs}
        onDeleteLog={handleDeleteLog}
        onPushChannels={() => setChannelPushModalOpen(true)}
      />

      {/* Storefront Simulator Modal */}
      <StorefrontPreviewModal
        open={storefrontModalOpen}
        onOpenChange={setStorefrontModalOpen}
        product={selectedProductForPreview}
        initialChannel={selectedMapper}
      />

      {/* Channel Connection & Gateway Modal */}
      <ChannelConnectionModal
        open={connectionModalOpen}
        onOpenChange={setConnectionModalOpen}
        channel={activeConnectionChannel}
      />

      {/* Multi-Channel Syndication Modal */}
      <ChannelPushModal
        open={channelPushModalOpen}
        onOpenChange={setChannelPushModalOpen}
        selectedProducts={products}
        onSuccess={handleBulkPushSuccess}
      />
    </div>
  );
};
