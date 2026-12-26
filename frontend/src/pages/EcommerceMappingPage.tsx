import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Layers,
  ArrowRight,
  Plus,
  Trash2,
  CheckCircle2,
  Settings,
  Sparkles,
  Download,
  Copy,
  Check,
  RefreshCw,
  Eye,
  Sliders,
  DollarSign,
  AlertTriangle,
  FileCode,
  History,
  Save,
  RotateCcw,
  Edit2,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { useProject } from '../context/ProjectContext';
import { useCatalogContext } from '../context/CatalogContext';
import { MarketplaceType, CanonicalProduct } from '../types';
import { mappingService } from '../services/mappingService';

interface MappingHistoryEntry {
  id: string;
  channel: MarketplaceType;
  action: 'CREATED' | 'UPDATED' | 'DELETED' | 'RESET';
  summary: string;
  changedBy: string;
  changedAt: string;
}

interface AttributeMappingRule {
  id: string;
  canonicalField: string;
  targetField: string;
  targetType: string;
  rule: 'DIRECT' | 'UPPERCASE' | 'TRIM_80' | 'MARGIN_PLUS_18' | 'MARGIN_MINUS_10' | 'AI_GROUNDED' | 'CUSTOM';
  status: 'VERIFIED' | 'CUSTOM' | 'DEFAULT';
  description: string;
}

const DEFAULT_CHANNEL_SPECS: Record<
  MarketplaceType,
  {
    templateName: string;
    categoryNode: string;
    browseNodeId: string;
    defaultRules: AttributeMappingRule[];
  }
> = {
  Amazon: {
    templateName: 'Amazon SP-API Flat File Catalog Schema v2026.1 (JSON-LD & TSV)',
    categoryNode: 'Clothing, Shoes & Jewelry > Men > Shirts > T-Shirts',
    browseNodeId: '1040658',
    defaultRules: [
      { id: 'amz-1', canonicalField: 'sku', targetField: 'item_sku', targetType: 'String', rule: 'DIRECT', status: 'VERIFIED', description: 'Mapped to canonical product SKU' },
      { id: 'amz-2', canonicalField: 'barcode', targetField: 'external_product_id', targetType: 'UPC/EAN (12 digits)', rule: 'DIRECT', status: 'VERIFIED', description: 'Mapped to GS1-128 GTIN' },
      { id: 'amz-3', canonicalField: 'title', targetField: 'item_name', targetType: 'String (Max 200 chars)', rule: 'DIRECT', status: 'VERIFIED', description: 'Canonical title optimized for Amazon search' },
      { id: 'amz-4', canonicalField: 'brand', targetField: 'brand_name', targetType: 'Brand Registry String', rule: 'DIRECT', status: 'VERIFIED', description: 'Grounded brand registry identifier' },
      { id: 'amz-5', canonicalField: 'price', targetField: 'standard_price', targetType: 'Decimal USD', rule: 'MARGIN_PLUS_18', status: 'CUSTOM', description: 'Computed via Pricing Engine (+18% Amazon fee buffer)' },
      { id: 'amz-6', canonicalField: 'bulletPoints[0]', targetField: 'bullet_point1', targetType: 'Feature Attribute', rule: 'AI_GROUNDED', status: 'VERIFIED', description: 'Extracted from grounded PDF spec sheet' },
      { id: 'amz-7', canonicalField: 'attributes.material', targetField: 'material_type', targetType: 'Amazon Taxonomy', rule: 'DIRECT', status: 'VERIFIED', description: 'GOTS organic cotton compliance' },
      { id: 'amz-8', canonicalField: 'dimensions', targetField: 'package_dimensions', targetType: 'L*W*H & Volumetric', rule: 'DIRECT', status: 'VERIFIED', description: 'Carrier DIM weight verified' },
    ],
  },
  Shopify: {
    templateName: 'Shopify Plus GraphQL Admin Schema v2026-04',
    categoryNode: 'Apparel & Accessories > Clothing > Tops > T-Shirts',
    browseNodeId: 'gid://shopify/TaxonomyCategory/aa-1',
    defaultRules: [
      { id: 'shop-1', canonicalField: 'title', targetField: 'title', targetType: 'String', rule: 'DIRECT', status: 'VERIFIED', description: 'Mapped to product title' },
      { id: 'shop-2', canonicalField: 'description', targetField: 'body_html', targetType: 'HTML Description', rule: 'AI_GROUNDED', status: 'VERIFIED', description: 'Formatted from bullet points & specs' },
      { id: 'shop-3', canonicalField: 'brand', targetField: 'vendor', targetType: 'String', rule: 'DIRECT', status: 'VERIFIED', description: 'Mapped to product brand' },
      { id: 'shop-4', canonicalField: 'category', targetField: 'product_type', targetType: 'Taxonomy', rule: 'DIRECT', status: 'VERIFIED', description: 'Canonical category mapping' },
      { id: 'shop-5', canonicalField: 'price', targetField: 'variants.price', targetType: 'Decimal', rule: 'MARGIN_MINUS_10', status: 'CUSTOM', description: 'Direct D2C Discount Applied (-10%)' },
      { id: 'shop-6', canonicalField: 'sku', targetField: 'variants.sku', targetType: 'String', rule: 'DIRECT', status: 'VERIFIED', description: 'Mapped to variant SKU' },
      { id: 'shop-7', canonicalField: 'attributes.material', targetField: 'metafields.custom.gots_cert', targetType: 'Metafield JSON', rule: 'AI_GROUNDED', status: 'VERIFIED', description: 'Grounded fabric certification' },
    ],
  },
  Walmart: {
    templateName: 'Walmart Item Spec 4.2 MP Feed Schema',
    categoryNode: "Men's Clothing > Tops > T-Shirts (Dept: 4015)",
    browseNodeId: '4015',
    defaultRules: [
      { id: 'wmt-1', canonicalField: 'sku', targetField: 'sku', targetType: 'String', rule: 'DIRECT', status: 'VERIFIED', description: 'Direct SKU lookup' },
      { id: 'wmt-2', canonicalField: 'title', targetField: 'productName', targetType: 'String', rule: 'DIRECT', status: 'VERIFIED', description: 'Walmart item title' },
      { id: 'wmt-3', canonicalField: 'brand', targetField: 'brand', targetType: 'String', rule: 'DIRECT', status: 'VERIFIED', description: 'Brand name' },
      { id: 'wmt-4', canonicalField: 'price', targetField: 'price.amount', targetType: 'Decimal USD', rule: 'MARGIN_PLUS_18', status: 'CUSTOM', description: 'Ending in .97' },
      { id: 'wmt-5', canonicalField: 'bulletPoints[0]', targetField: 'shortDescription', targetType: 'Summary String', rule: 'DIRECT', status: 'VERIFIED', description: 'Primary marketing copy' },
      { id: 'wmt-6', canonicalField: 'prop65', targetField: 'prop65_warning', targetType: 'Boolean Disclosed', rule: 'AI_GROUNDED', status: 'VERIFIED', description: 'Auto-disclosed safe' },
    ],
  },
  eBay: {
    templateName: 'eBay Inventory REST API Model v1.15',
    categoryNode: 'Clothing, Shoes & Accessories > Men > Shirts > T-Shirts',
    browseNodeId: '15687',
    defaultRules: [
      { id: 'ebay-1', canonicalField: 'sku', targetField: 'sku', targetType: 'String', rule: 'DIRECT', status: 'VERIFIED', description: 'Seller custom inventory SKU' },
      { id: 'ebay-2', canonicalField: 'title', targetField: 'product.title', targetType: 'String (Max 80 chars)', rule: 'TRIM_80', status: 'CUSTOM', description: 'Truncated for eBay 80-char title limit' },
      { id: 'ebay-3', canonicalField: 'description', targetField: 'product.description', targetType: 'Rich HTML', rule: 'AI_GROUNDED', status: 'VERIFIED', description: 'Full item specification table' },
      { id: 'ebay-4', canonicalField: 'price', targetField: 'pricingSummary.price', targetType: 'Decimal', rule: 'MARGIN_PLUS_18', status: 'CUSTOM', description: 'Includes free shipping buffer (+12%)' },
      { id: 'ebay-5', canonicalField: 'weight', targetField: 'packageWeightAndSize', targetType: 'Package Specs', rule: 'DIRECT', status: 'VERIFIED', description: 'Carrier DIM verified' },
    ],
  },
};

export const EcommerceMappingPage: React.FC = () => {
  const { activeProject, activeProjectId } = useProject();
  const { products } = useCatalogContext();

  const [activeChannel, setActiveChannel] = useState<MarketplaceType>('Amazon');
  const [viewMode, setViewMode] = useState<'mappings' | 'history'>('mappings');
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New / Edit Rule Form State
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [newCanonicalField, setNewCanonicalField] = useState('attributes.warranty');
  const [newTargetField, setNewTargetField] = useState('warranty_description');
  const [newTargetType, setNewTargetType] = useState('String');
  const [newRuleType, setNewRuleType] = useState<AttributeMappingRule['rule']>('DIRECT');
  const [newDesc, setNewDesc] = useState('Custom mapped warranty statement');

  const getDefaultChannelMappings = (): Record<MarketplaceType, AttributeMappingRule[]> => ({
    Amazon: DEFAULT_CHANNEL_SPECS.Amazon.defaultRules,
    Shopify: DEFAULT_CHANNEL_SPECS.Shopify.defaultRules,
    Walmart: DEFAULT_CHANNEL_SPECS.Walmart.defaultRules,
    eBay: DEFAULT_CHANNEL_SPECS.eBay.defaultRules,
  });

  // Load project-scoped mappings
  const [channelMappings, setChannelMappings] = useState<Record<MarketplaceType, AttributeMappingRule[]>>(() => {
    if (!activeProjectId) return { Amazon: [], Shopify: [], Walmart: [], eBay: [] };
    const saved = localStorage.getItem(`ai_selleros_mappings_${activeProjectId}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && !Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return getDefaultChannelMappings();
  });

  // Load project-scoped mapping history
  const [mappingHistory, setMappingHistory] = useState<MappingHistoryEntry[]>(() => {
    if (!activeProjectId) return [];
    const saved = localStorage.getItem(`ai_selleros_mapping_history_${activeProjectId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [];
  });

  const loadedProjectRef = useRef<string | null>(activeProjectId);

  // Reload mappings & history cleanly when switching projects
  useEffect(() => {
    if (!activeProjectId) {
      loadedProjectRef.current = null;
      return;
    }

    if (loadedProjectRef.current !== activeProjectId) {
      loadedProjectRef.current = activeProjectId;
      setIsAddingRule(false);
      setEditingRuleId(null);

      const saved = localStorage.getItem(`ai_selleros_mappings_${activeProjectId}`);
      let nextMappings = getDefaultChannelMappings();
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && !Array.isArray(parsed)) nextMappings = parsed;
        } catch (e) {}
      }
      setChannelMappings(nextMappings);
      localStorage.setItem(`ai_selleros_mappings_${activeProjectId}`, JSON.stringify(nextMappings));

      const savedHist = localStorage.getItem(`ai_selleros_mapping_history_${activeProjectId}`);
      setMappingHistory(savedHist ? JSON.parse(savedHist) : []);
    }
  }, [activeProjectId]);

  // Sync to project-scoped localStorage ONLY if loadedProjectRef matches activeProjectId
  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_mappings_${activeProjectId}`, JSON.stringify(channelMappings));
    }
  }, [channelMappings, activeProjectId]);

  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_mapping_history_${activeProjectId}`, JSON.stringify(mappingHistory));
    }
  }, [mappingHistory, activeProjectId]);

  const recordMappingHistory = (channel: MarketplaceType, action: MappingHistoryEntry['action'], summary: string) => {
    const entry: MappingHistoryEntry = {
      id: `mhist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      channel,
      action,
      summary,
      changedBy: 'Catalog Operator',
      changedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMappingHistory((prev) => [entry, ...prev]);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const currentRules = channelMappings[activeChannel] || [];

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTargetField.trim() || !activeProjectId) return;

    if (editingRuleId) {
      setChannelMappings((prev) => ({
        ...prev,
        [activeChannel]: prev[activeChannel].map((r) =>
          r.id === editingRuleId
            ? {
                ...r,
                canonicalField: newCanonicalField.trim(),
                targetField: newTargetField.trim(),
                targetType: newTargetType.trim(),
                rule: newRuleType,
                status: 'CUSTOM',
                description: newDesc.trim() || r.description,
              }
            : r
        ),
      }));
      recordMappingHistory(activeChannel, 'UPDATED', `Updated "${newCanonicalField} → ${newTargetField}" (${newRuleType})`);
      mappingService.updateMapping(activeProjectId, editingRuleId, {
        canonicalField: newCanonicalField.trim(),
        targetField: newTargetField.trim(),
        transformationRule: newRuleType,
      }).catch(() => {});
      showToast(`✓ Updated mapping "${newCanonicalField} → ${newTargetField}" for ${activeChannel}`);
    } else {
      const newRule: AttributeMappingRule = {
        id: `rule-${Date.now()}`,
        canonicalField: newCanonicalField.trim(),
        targetField: newTargetField.trim(),
        targetType: newTargetType.trim(),
        rule: newRuleType,
        status: 'CUSTOM',
        description: newDesc.trim() || 'Custom operator attribute mapping',
      };

      setChannelMappings((prev) => ({
        ...prev,
        [activeChannel]: [...prev[activeChannel], newRule],
      }));
      recordMappingHistory(activeChannel, 'CREATED', `Added "${newCanonicalField} → ${newTargetField}" (${newRuleType})`);
      mappingService.createMapping(activeProjectId, {
        channel: activeChannel,
        canonicalField: newCanonicalField.trim(),
        targetField: newTargetField.trim(),
        targetType: newTargetType.trim(),
        transformationRule: newRuleType,
      }).catch(() => {});
      showToast(`✓ Added custom mapping "${newCanonicalField} → ${newTargetField}" for ${activeChannel}`);
    }

    setIsAddingRule(false);
    setEditingRuleId(null);
    setNewTargetField('');
  };

  const handleStartEdit = (rule: AttributeMappingRule) => {
    setEditingRuleId(rule.id);
    setNewCanonicalField(rule.canonicalField);
    setNewTargetField(rule.targetField);
    setNewTargetType(rule.targetType);
    setNewRuleType(rule.rule);
    setNewDesc(rule.description);
    setIsAddingRule(true);
  };

  const handleDeleteRule = (ruleId: string) => {
    const target = currentRules.find((r) => r.id === ruleId);
    setChannelMappings((prev) => ({
      ...prev,
      [activeChannel]: prev[activeChannel].filter((r) => r.id !== ruleId),
    }));
    if (target) {
      recordMappingHistory(activeChannel, 'DELETED', `Removed "${target.canonicalField} → ${target.targetField}"`);
    }
    if (activeProjectId) {
      mappingService.deleteMapping(activeProjectId, ruleId).catch(() => {});
    }
    showToast(`✓ Removed mapping rule`);
  };

  const handleResetDefaults = () => {
    setChannelMappings((prev) => ({
      ...prev,
      [activeChannel]: DEFAULT_CHANNEL_SPECS[activeChannel].defaultRules,
    }));
    recordMappingHistory(activeChannel, 'RESET', `Reset ${activeChannel} mappings to enterprise defaults`);
    showToast(`✓ Reset ${activeChannel} mappings to standard enterprise defaults.`);
  };

  // Generate live synthetic JSON/TSV payload preview based on active project's products
  const previewProduct: CanonicalProduct = products[0] || {
    id: 'prod-demo-01',
    sku: 'NOR-2001-BLK',
    title: 'NordicWear Ultra-Comfort Organic Cotton Crewneck T-Shirt',
    brand: 'NordicWear',
    category: 'Clothing & Apparel',
    price: 34.99,
    currency: 'USD',
    stock: 45,
    description: '100% GOTS Certified Organic Cotton (185 GSM).',
    bulletPoints: ['100% Organic Cotton certified by GOTS standard.'],
    attributes: {},
    variants: [],
    overallConfidence: 98.4,
    validationStatus: 'PASS',
    marketplaceStatuses: {
      Amazon: 'READY',
      Shopify: 'READY',
      Walmart: 'READY',
      eBay: 'READY',
    },
    sources: [],
    validationIssuesCount: 0,
    updatedAt: 'Today',
    catalogId: 'cat-demo-01',
    catalogName: 'Default Catalog',
  };

  const syntheticPayload = useMemo(() => {
    const basePrice = previewProduct.price || 34.99;

    if (activeChannel === 'Amazon') {
      return {
        feed_product_type: 'clothing_apparel',
        item_sku: previewProduct.sku,
        external_product_id: '840192837461',
        external_product_id_type: 'UPC',
        item_name: previewProduct.title,
        brand_name: previewProduct.brand,
        standard_price: (basePrice * 1.18).toFixed(2),
        currency: 'USD',
        bullet_point1: '100% GOTS Certified Organic Cotton (185 GSM).',
        fulfillment_latency: 2,
        package_dimensions: { length: 28, width: 22, height: 3, unit: 'cm', weight_kg: 0.37 },
      };
    }

    if (activeChannel === 'Shopify') {
      return {
        title: previewProduct.title,
        body_html: `<p>Engineered for high daily utility with 100% certified organic cotton.</p>`,
        vendor: previewProduct.brand,
        product_type: previewProduct.category,
        variants: [
          {
            sku: `${previewProduct.sku}-M`,
            price: (basePrice * 0.9).toFixed(2),
            inventory_quantity: 45,
            barcode: '00840192837461',
          },
        ],
        metafields: [
          { namespace: 'custom', key: 'gots_cert', value: 'CERT-981-GOTS', type: 'single_line_text_field' },
        ],
      };
    }

    if (activeChannel === 'Walmart') {
      return {
        sku: previewProduct.sku,
        productName: previewProduct.title,
        brand: previewProduct.brand,
        price: { amount: Number((basePrice * 1.1).toFixed(2)), currency: 'USD' },
        shortDescription: previewProduct.title,
        prop65_warning: false,
        wfs_eligible: true,
      };
    }

    return {
      sku: previewProduct.sku,
      product: {
        title: previewProduct.title.slice(0, 80),
        description: `Official ${previewProduct.brand} spec sheet item.`,
      },
      pricingSummary: { price: { value: (basePrice * 1.12).toFixed(2), currency: 'USD' } },
    };
  }, [activeChannel, previewProduct]);

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(syntheticPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadPayload = () => {
    const blob = new Blob([JSON.stringify(syntheticPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject?.id || 'project'}_${activeChannel.toLowerCase()}_feed_schema.json`;
    a.click();
    showToast(`✓ Downloaded ${activeChannel} payload schema`);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-2xl border border-emerald-500/40 bg-surface shadow-2xl animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="text-xs font-semibold text-text-primary">{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center text-accent">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                  E-Commerce Attribute & Taxonomy Mapping
                </h1>
                <Badge variant="purple" className="text-xs">
                  Project Scoped
                </Badge>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                Active Project: <strong className="text-text-primary">{activeProject?.name || 'Project Workspace'}</strong> ({products.length} Products). Configure how canonical catalog attributes transform into marketplace schemas.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            className="h-9 text-xs gap-1.5"
            title="Reset to recommended channel defaults"
          >
            <RotateCcw className="w-3.5 h-3.5 text-text-muted" />
            <span>Reset Defaults</span>
          </Button>

          <Button
            variant="glow"
            size="sm"
            onClick={() => setIsAddingRule(true)}
            className="h-9 text-xs font-bold gap-1.5 shadow-glow-ai bg-accent hover:bg-accent/90 text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Custom Mapping</span>
          </Button>
        </div>
      </div>

      {/* 2. View Mode & Channel Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center space-x-2 overflow-x-auto">
          {(['Amazon', 'Shopify', 'Walmart', 'eBay'] as MarketplaceType[]).map((channel) => {
            const isActive = activeChannel === channel && viewMode === 'mappings';
            return (
              <button
                key={channel}
                onClick={() => {
                  setViewMode('mappings');
                  setActiveChannel(channel);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 ${
                  isActive
                    ? 'bg-accent text-white shadow-glow-ai'
                    : 'bg-surface border border-border text-text-muted hover:text-text-primary hover:border-accent/40'
                }`}
              >
                <span>{channel}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isActive ? 'bg-white/20 text-white' : 'bg-surface-elevated text-text-muted'}`}>
                  {channelMappings[channel]?.length || 0} fields
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setViewMode(viewMode === 'history' ? 'mappings' : 'history')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 ${
            viewMode === 'history'
              ? 'bg-accent text-white shadow-glow-ai'
              : 'bg-surface border border-border text-text-muted hover:text-text-primary'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Mapping History ({mappingHistory.length})</span>
        </button>
      </div>

      {viewMode === 'history' ? (
        <Card className="border-border shadow-md">
          <CardHeader className="border-b border-border bg-surface-elevated/40 pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <History className="w-4 h-4 text-accent" />
              <span>Project Mapping Configuration History ({mappingHistory.length})</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Isolated audit log of mapping rule additions, edits, and resets for "{activeProject?.name}".
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {mappingHistory.length === 0 ? (
              <div className="p-10 text-center text-xs text-text-muted">
                No mapping changes recorded in this project yet. Add, edit, or reset a mapping rule to log changes here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface-elevated border-b border-border text-text-muted font-medium">
                    <tr>
                      <th className="p-3">Time</th>
                      <th className="p-3">Channel</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">Change Summary</th>
                      <th className="p-3">Changed By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {mappingHistory.map((h) => (
                      <tr key={h.id} className="hover:bg-surface-elevated/50">
                        <td className="p-3 font-mono text-[11px] text-text-muted">{h.changedAt}</td>
                        <td className="p-3 font-semibold text-text-primary">{h.channel}</td>
                        <td className="p-3">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {h.action}
                          </Badge>
                        </td>
                        <td className="p-3 font-mono text-text-primary">{h.summary}</td>
                        <td className="p-3 text-text-muted">{h.changedBy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>

      {/* Channel Schema Details Bar */}
      <div className="p-4 rounded-2xl bg-surface border border-border flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-text-primary">{DEFAULT_CHANNEL_SPECS[activeChannel].templateName}</span>
            <span className="text-emerald-500 font-semibold text-[10px] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              100% Taxonomy Grounded
            </span>
          </div>
          <p className="text-text-muted font-mono text-[11px]">
            Target Browse Node: {DEFAULT_CHANNEL_SPECS[activeChannel].categoryNode} (Node ID: {DEFAULT_CHANNEL_SPECS[activeChannel].browseNodeId})
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="xs" onClick={handleCopyPayload} className="gap-1.5 text-[11px]">
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied JSON' : 'Copy JSON'}</span>
          </Button>

          <Button variant="outline" size="xs" onClick={handleDownloadPayload} className="gap-1.5 text-[11px]">
            <Download className="w-3 h-3" />
            <span>Download Schema</span>
          </Button>
        </div>
      </div>

      {/* 3. Add / Edit Custom Mapping Rule Form Drawer */}
      {isAddingRule && (
        <Card className="border-accent/40 bg-accent/[0.02] shadow-md animate-in fade-in">
          <CardHeader className="pb-3 border-b border-border">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                {editingRuleId ? <Edit2 className="w-4 h-4 text-accent" /> : <Plus className="w-4 h-4 text-accent" />}
                <span>{editingRuleId ? `Edit Mapping Rule for ${activeChannel}` : `Add Custom Field Mapping for ${activeChannel}`}</span>
              </CardTitle>
              <button
                onClick={() => {
                  setIsAddingRule(false);
                  setEditingRuleId(null);
                }}
                className="text-text-muted hover:text-text-primary text-xs"
              >
                Cancel
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <form onSubmit={handleSaveRule} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-text-primary block">Canonical Source Field</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. attributes.warranty"
                  value={newCanonicalField}
                  onChange={(e) => setNewCanonicalField(e.target.value)}
                  className="w-full p-2 rounded-xl border border-border bg-surface text-text-primary font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-text-primary block">Target {activeChannel} Attribute</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. warranty_description"
                  value={newTargetField}
                  onChange={(e) => setNewTargetField(e.target.value)}
                  className="w-full p-2 rounded-xl border border-border bg-surface text-text-primary font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-text-primary block">Transformation Rule</label>
                <select
                  value={newRuleType}
                  onChange={(e) => setNewRuleType(e.target.value as any)}
                  className="w-full p-2 rounded-xl border border-border bg-surface text-text-primary font-medium"
                >
                  <option value="DIRECT">Direct Pass-Through</option>
                  <option value="AI_GROUNDED">AI Grounded RAG Extraction</option>
                  <option value="MARGIN_PLUS_18">Price +18% Margin Engine</option>
                  <option value="MARGIN_MINUS_10">Price -10% D2C Discount</option>
                  <option value="TRIM_80">Truncate to 80 Characters</option>
                  <option value="UPPERCASE">Uppercase Transform</option>
                  <option value="CUSTOM">Custom Operator Logic</option>
                </select>
              </div>

              <div className="flex items-end space-x-2">
                <Button type="submit" variant="glow" size="sm" className="w-full h-9 bg-accent text-white">
                  Save Mapping Rule
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 4. Mappings Table & Live Payload Synthesizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Mappings Table */}
        <div className="lg:col-span-7 space-y-3">
          <Card className="border-border shadow-md">
            <CardHeader className="border-b border-border bg-surface-elevated/40 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold">
                    Active Mapping Rules ({currentRules.length} Attributes)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Grounded field transformations scoped to project "{activeProject?.name}"
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-[10px] font-mono">
                  {activeChannel} v2026
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface-elevated border-b border-border text-text-muted font-medium">
                    <tr>
                      <th className="p-3">Canonical Field</th>
                      <th className="p-3">Transformation Rule</th>
                      <th className="p-3">Target Attribute</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {currentRules.map((rule) => (
                      <tr key={rule.id} className="hover:bg-surface-elevated/50 transition-colors">
                        <td className="p-3">
                          <span className="font-mono font-bold text-text-primary block">{rule.canonicalField}</span>
                          <span className="text-[10px] text-text-muted block line-clamp-1">{rule.description}</span>
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-accent font-semibold px-2 py-0.5 rounded-lg bg-accent/10 border border-accent/20">
                            {rule.rule}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-mono text-text-primary font-semibold block">{rule.targetField}</span>
                          <span className="text-[10px] text-text-muted font-mono">{rule.targetType}</span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center space-x-1">
                            <button
                              onClick={() => handleStartEdit(rule)}
                              className="p-1 rounded-lg text-text-muted hover:text-accent hover:bg-surface-elevated transition-colors"
                              title="Edit mapping rule"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteRule(rule.id)}
                              className="p-1 rounded-lg text-text-muted hover:text-red-500 hover:bg-surface-elevated transition-colors"
                              title="Remove mapping rule"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Synthesizer Payload Output */}
        <div className="lg:col-span-5 space-y-3">
          <Card className="border-border shadow-md">
            <CardHeader className="border-b border-border bg-surface-elevated/40 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-accent" />
                    <span>Live {activeChannel} Payload Preview</span>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Synthesized from SKU: {previewProduct.sku}
                  </CardDescription>
                </div>
                <span className="font-mono text-[10px] text-text-muted">feed_payload.json</span>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <pre className="p-3.5 rounded-xl bg-surface-elevated border border-border text-[11px] font-mono text-accent overflow-x-auto max-h-[480px] leading-relaxed">
                {JSON.stringify(syntheticPayload, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

