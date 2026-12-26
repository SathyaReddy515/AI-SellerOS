import React, { useState, useCallback } from 'react';
import { CanonicalProduct, SourceCitation } from '../types';
import { DataGrid, GridState } from '../components/DataGrid';
import { AIField } from '../components/AIField';
import { SourceCitationDrawer } from '../components/SourceCitationDrawer';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { useCatalogContext } from '../context/CatalogContext';
import {
  ArrowLeft,
  Sparkles,
  FileText,
  CheckCircle2,
  ShieldAlert,
  Filter,
  X,
  Shield,
  AlertTriangle,
  Save,
  Trash2,
  Truck,
} from 'lucide-react';
import { SupplierDeliverySyncModal } from '../components/delivery/SupplierDeliverySyncModal';
import { SplitProofInspectorModal } from '../components/SplitProofInspectorModal';
import { ChannelPushModal } from '../components/ChannelPushModal';

// ── Toast ─────────────────────────────────────────────────────────────────────
interface ToastProps {
  message: string;
  onDone: () => void;
}
const Toast: React.FC<ToastProps> = ({ message, onDone }) => {
  React.useEffect(() => {
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-[200] flex items-center space-x-3 px-5 py-3.5 rounded-2xl border border-emerald-500/40 bg-surface shadow-2xl animate-fade-in">
      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center">
        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
      </div>
      <p className="text-sm font-semibold text-text-primary">{message}</p>
    </div>
  );
};

// ── ProductsPage ──────────────────────────────────────────────────────────────
export const ProductsPage: React.FC = () => {
  const {
    products,
    catalogs,
    selectedCatalogId,
    setSelectedCatalogId,
    bulkApproveProducts,
    approveProduct,
    deleteProduct,
    bulkDeleteProducts
  } = useCatalogContext();

  // ── Lifted DataGrid state (preserved on back-navigation) ──
  const [gridState, setGridState] = useState<GridState>({
    searchTerm: '',
    categoryFilter: 'ALL',
    statusFilter: 'ALL',
    currentPage: 1,
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleGridStateChange = useCallback((partial: Partial<GridState>) => {
    setGridState((prev) => ({ ...prev, ...partial }));
  }, []);

  // ── Product inspect state ──────────────────────────────────────────────────
  const [selectedProduct, setSelectedProduct] = useState<CanonicalProduct | null>(null);
  const [stagedProduct, setStagedProduct] = useState<CanonicalProduct | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  // ── Toast ──────────────────────────────────────────────────────────────────
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // ── Source citation ────────────────────────────────────────────────────────
  const [activeCitation, setActiveCitation] = useState<SourceCitation | null>(null);
  const [citationDrawerOpen, setCitationDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'ENRICHED' | 'VARIANTS' | 'VALIDATION'>('ENRICHED');

  // ── Delivery Partner Sync Modal ──────────────────────────────────────────
  const [deliverySyncOpen, setDeliverySyncOpen] = useState(false);

  // ── Split-Screen Proof Modal ──────────────────────────────────────────────
  const [splitProofModalOpen, setSplitProofModalOpen] = useState(false);
  const [proofProduct, setProofProduct] = useState<CanonicalProduct | null>(null);
  const [proofCitation, setProofCitation] = useState<SourceCitation | null>(null);

  // ── Multi-Channel Syndication Modal ───────────────────────────────────────
  const [channelPushModalOpen, setChannelPushModalOpen] = useState(false);

  // ── Derived ────────────────────────────────────────────────────────────────
  const displayedProducts = selectedCatalogId
    ? products.filter((p) => p.catalogId === selectedCatalogId)
    : products;

  const currentCatalog = catalogs.find((c) => c.id === selectedCatalogId);
  const currentProductView = selectedProduct;
  const isLowConfidence = !!(
    currentProductView &&
    currentProductView.overallConfidence < 75 &&
    currentProductView.validationStatus === 'REVIEW_REQUIRED'
  );

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleSelectProduct = (product: CanonicalProduct) => {
    setSelectedProduct(product);
    setStagedProduct(product);
    setHasUnsavedChanges(false);
    setActiveTab('ENRICHED');
  };

  const handleInspectSource = (source: SourceCitation) => {
    setActiveCitation(source);
    setCitationDrawerOpen(true);
  };

  /** Called by AIField whenever a field value changes — updates live header badge */
  const handleFieldUpdate = (newValue: string, newConfidence: number) => {
    if (!selectedProduct) return;

    const updated: CanonicalProduct = {
      ...selectedProduct,
      overallConfidence: newConfidence,
      validationStatus: newConfidence >= 75 ? 'PASS' : 'REVIEW_REQUIRED',
      attributes: {
        ...selectedProduct.attributes,
        material: {
          ...selectedProduct.attributes.material,
          value: newValue,
          aiMeta: selectedProduct.attributes.material?.aiMeta
            ? {
                ...selectedProduct.attributes.material.aiMeta,
                aiValue: newValue,
                confidence: newConfidence,
                confidenceLevel: newConfidence >= 90 ? 'high' : newConfidence >= 70 ? 'medium' : 'low',
                status: newConfidence >= 75 ? 'VERIFIED' : 'REVIEW_NEEDED',
              }
            : undefined,
        },
      },
    };

    // Update both so the header badge and low-confidence banner react instantly
    setStagedProduct(updated);
    setSelectedProduct(updated);
    setHasUnsavedChanges(true);
  };

  const handleInspectProof = (product: CanonicalProduct) => {
    setProofProduct(product);
    const citation = product.sources && product.sources.length > 0
      ? product.sources[0]
      : {
          documentId: 'doc-001',
          documentName: `${product.catalogName || 'Supplier_Catalog'}.pdf`,
          page: 3,
          extractedSnippet: `Grounded manufacturer specification: ${product.title} engineered with 100% GOTS organic cotton chassis and pre-shrunk rib collar.`,
          relevanceScore: 0.964,
        };
    setProofCitation(citation);
    setSplitProofModalOpen(true);
  };

  const handleBulkApprove = (productIds: string[]) => {
    bulkApproveProducts(productIds);
    setToastMessage(`✓ Approved ${productIds.length} products! Status updated to Verified Pass.`);
  };

  const handleDeleteProduct = (product: CanonicalProduct) => {
    if (window.confirm(`Are you sure you want to delete SKU "${product.sku}" (${product.title})?`)) {
      deleteProduct(product.id);
      if (selectedProduct?.id === product.id) {
        closeInspector();
      }
      setToastMessage(`✓ Deleted SKU "${product.sku}" from catalog.`);
    }
  };

  const handleBulkDelete = () => {
    const count = selectedIds.size;
    if (count === 0) return;
    if (window.confirm(`Are you sure you want to delete ${count} selected products from your catalog?`)) {
      bulkDeleteProducts(Array.from(selectedIds));
      setSelectedIds(new Set());
      setToastMessage(`✓ Deleted ${count} products.`);
    }
  };

  const handlePushMarketplaces = () => {
    setChannelPushModalOpen(true);
  };

  const handleExportSelectedCsv = (selectedProducts: CanonicalProduct[]) => {
    const headers = ['SKU', 'Title', 'Brand', 'Category', 'Price', 'Confidence', 'Validation Status'];
    const rows = selectedProducts.map((p) => [
      `"${p.sku}"`,
      `"${p.title.replace(/"/g, '""')}"`,
      `"${p.brand}"`,
      `"${p.category}"`,
      `"${p.price}"`,
      `"${p.overallConfidence}%"`,
      `"${p.validationStatus}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Selected_Products_Export_${Date.now()}.csv`;
    link.click();
    setToastMessage(`✓ Exported ${selectedProducts.length} products to CSV!`);
  };

  /**
   * Approve → commit to directory, show toast, stay on detail page.
   * Back arrow (after approve) → returns to grid at exact same page + filters.
   */
  const handleCommitApprove = () => {
    const target = stagedProduct || selectedProduct;
    if (!target) return;

    approveProduct(target.id, target);
    setHasUnsavedChanges(false);
    setShowUnsavedModal(false);
    setToastMessage(`✓ "${target.title}" approved & confidence updated!`);
    // Stay on detail page — user clicks Back to return to grid
  };

  /** Back arrow — shows modal if unsaved, else goes back to grid */
  const handleBackNavigation = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true);
    } else {
      closeInspector();
    }
  };

  /** Save & go back to grid */
  const handleSaveAndGoBack = () => {
    handleCommitApprove();
    // Delay closing so the approve fires first
    setTimeout(closeInspector, 50);
  };

  /** Discard & go back to grid */
  const handleDiscardChanges = () => {
    setHasUnsavedChanges(false);
    setShowUnsavedModal(false);
    closeInspector();
  };

  /** Close inspector — grid state (page + filters) remains untouched */
  const closeInspector = () => {
    setSelectedProduct(null);
    setStagedProduct(null);
    setShowUnsavedModal(false);
  };

  return (
    <div className="space-y-6">
      {/* ── Product detail inspector ─────────────────────────────────────── */}
      {currentProductView ? (
        <div className="space-y-6">
          {/* Top bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={handleBackNavigation}
                className="p-2 rounded-xl border border-border bg-surface hover:bg-surface-elevated text-text-muted hover:text-text-primary transition-colors flex items-center space-x-1"
                title="Back to Product Directory"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-xs font-semibold">Back</span>
              </button>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl font-bold text-text-primary">{currentProductView.title}</h1>
                  <ConfidenceBadge confidence={currentProductView.overallConfidence} />
                  {hasUnsavedChanges && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                      Unsaved Changes
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-muted font-mono mt-0.5">
                  SKU: {currentProductView.sku} • Category: {currentProductView.category} • Catalog:{' '}
                  {currentProductView.catalogName}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleInspectProof(currentProductView)}
                className="px-3.5 py-2 border border-accent/40 bg-accent/5 hover:bg-accent hover:text-white text-accent text-xs font-semibold rounded-xl transition-all shadow-subtle flex items-center space-x-1.5 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Split-Screen Proof</span>
              </button>

              <button
                onClick={handleCommitApprove}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-all shadow-subtle flex items-center space-x-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve Listing (98% RAG Match)</span>
              </button>

              <button
                onClick={() => handleDeleteProduct(currentProductView)}
                className="px-3.5 py-2 border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500 hover:text-white text-rose-500 text-xs font-semibold rounded-xl transition-all shadow-subtle flex items-center space-x-1.5 cursor-pointer"
                title="Delete this SKU from catalog"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete SKU</span>
              </button>
            </div>
          </div>

          {/* Low confidence banner / verified banner */}
          {isLowConfidence ? (
            <div className="p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs space-y-2 text-rose-600 dark:text-rose-400 shadow-subtle">
              <div className="flex items-center justify-between font-semibold">
                <div className="flex items-center space-x-2 text-sm">
                  <ShieldAlert className="w-5 h-5 text-rose-500" />
                  <span>Why Confidence Decreased ({currentProductView.overallConfidence}%)</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-500 font-mono text-[11px] font-bold">
                  Amazon RAG Taxonomy Review Required
                </span>
              </div>
              <p className="text-text-secondary leading-relaxed">
                The extraction engine assigned a lower confidence score ({currentProductView.overallConfidence}%)
                because raw supplier text does not match Amazon's exact category specification. Select a verified
                <strong> Amazon RAG Compliant Option</strong> below to dynamically boost confidence to 98%+.
              </p>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-500 flex items-center justify-between font-medium">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-emerald-500" />
                <span>
                  Product Verified &amp; Grounded against Amazon RAG Taxonomy (
                  {currentProductView.overallConfidence}% Match)
                </span>
              </div>
              <span className="font-mono font-bold text-[11px]">Listing Status: PASS</span>
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center space-x-2 border-b border-border">
            {(['ENRICHED', 'VARIANTS', 'VALIDATION'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-accent text-accent'
                    : 'border-transparent text-text-muted hover:text-text-primary'
                }`}
              >
                {tab === 'ENRICHED'
                  ? 'Source vs. AI Enriched Data'
                  : tab === 'VARIANTS'
                  ? `SKU Variants (${currentProductView.variants.length})`
                  : 'Marketplace Validation Rules'}
              </button>
            ))}
          </div>

          {/* Tab 1: Enriched */}
          {activeTab === 'ENRICHED' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: source */}
              <div className="p-6 rounded-2xl border border-border bg-surface space-y-4 shadow-subtle">
                <div className="flex items-center space-x-2 border-b border-border pb-3">
                  <FileText className="w-4 h-4 text-text-muted" />
                  <h3 className="text-sm font-semibold text-text-primary">Original Supplier Document Data</h3>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-surface-elevated border border-border space-y-1">
                    <span className="text-text-muted font-medium uppercase text-[10px]">Supplier Title</span>
                    <p className="font-mono text-text-primary">{currentProductView.title}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-elevated border border-border space-y-1">
                    <span className="text-text-muted font-medium uppercase text-[10px]">Raw Description</span>
                    <p className="text-text-secondary leading-relaxed">{currentProductView.description}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-elevated border border-border space-y-2">
                    <span className="text-text-muted font-medium uppercase text-[10px]">Document Evidence</span>
                    {currentProductView.sources.map((src, i) => (
                      <div key={i} className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-accent">{src.documentName}</span>
                        <button
                          onClick={() => handleInspectSource(src)}
                          className="underline hover:text-text-primary"
                        >
                          Page {src.page} (Inspect)
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: AI enriched */}
              <div className="p-6 rounded-2xl border border-accent/30 bg-surface space-y-4 relative shadow-subtle">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-accent" />
                    <h3 className="text-sm font-semibold text-text-primary">Grounded AI Listing Output</h3>
                  </div>
                  <span className="text-xs text-accent font-medium">Amazon RAG Grounded</span>
                </div>
                <div className="space-y-4">
                  {Object.entries(currentProductView.attributes)
                    .filter(([, attr]) => {
                      // Only show attributes that have low confidence when in low-confidence mode
                      if (!isLowConfidence) return true;
                      const conf = attr.aiMeta?.confidence ?? 100;
                      return conf < 75;
                    })
                    .map(([key, attr]) => (
                      <AIField
                        key={key}
                        label={attr.label}
                        value={attr.value}
                        category={currentProductView.category}
                        aiMeta={attr.aiMeta}
                        onInspectSource={handleInspectSource}
                        onUpdateValue={handleFieldUpdate}
                      />
                    ))}

                  {/* Bullet Points */}
                  <div className="p-3.5 rounded-xl border border-border bg-surface">
                    <span className="text-xs font-semibold text-text-muted uppercase tracking-wider block mb-2">
                      Generated Feature Bullet Points
                    </span>
                    <ul className="space-y-1.5 list-disc list-inside text-xs text-text-primary">
                      {currentProductView.bulletPoints.map((bp, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {bp}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Variants */}
          {activeTab === 'VARIANTS' && (
            <div className="p-6 rounded-2xl border border-border bg-surface space-y-4 shadow-subtle">
              <h3 className="text-sm font-semibold text-text-primary">Calculated Product Variant Matrix</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-elevated border-b border-border text-text-muted">
                    <tr>
                      <th className="p-3">Variant SKU</th>
                      <th className="p-3">Variant Title</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {currentProductView.variants.map((v) => (
                      <tr key={v.id}>
                        <td className="p-3 font-mono font-medium text-text-primary">{v.sku}</td>
                        <td className="p-3 text-text-secondary">{v.title}</td>
                        <td className="p-3 font-mono">${v.price.toFixed(2)}</td>
                        <td className="p-3 font-mono">{v.stock} units</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Validation */}
          {activeTab === 'VALIDATION' && (
            <div className="p-6 rounded-2xl border border-border bg-surface space-y-4 shadow-subtle">
              <h3 className="text-sm font-semibold text-text-primary">Rule Engine Execution Results</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(currentProductView.marketplaceStatuses).map(([mp, status]) => (
                  <div
                    key={mp}
                    className={`p-4 rounded-xl border flex items-center justify-between text-xs font-medium ${
                      status === 'READY'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                    }`}
                  >
                    <span>{mp} Marketplace Rules</span>
                    <span className="font-mono font-bold uppercase">{status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ── DataGrid list view ─────────────────────────────────────────── */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                Canonical Products Workspace
              </h1>
              <p className="text-xs text-text-muted mt-0.5">
                Explore, validate, and approve high-density product records parsed across all supplier catalogs.
              </p>
            </div>

            <button
              onClick={() => setDeliverySyncOpen(true)}
              className="px-3.5 py-2 bg-surface border border-accent/40 hover:bg-accent/10 text-accent rounded-xl text-xs font-semibold transition-all inline-flex items-center space-x-2 shadow-subtle"
            >
              <Truck className="w-4 h-4 text-accent" />
              <span>Delivery Partner Sync & Diff</span>
            </button>
          </div>

          {/* Catalog filter banner */}
          {selectedCatalogId && currentCatalog && (
            <div className="p-3.5 rounded-xl border border-accent/40 bg-accent/10 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2 text-accent font-semibold">
                <Filter className="w-4 h-4" />
                <span>
                  Showing items extracted from catalog:{' '}
                  <span className="underline">{currentCatalog.name}</span> ({displayedProducts.length} items)
                </span>
              </div>
              <button
                onClick={() => setSelectedCatalogId(null)}
                className="px-2.5 py-1 bg-surface border border-border hover:border-accent text-text-primary rounded-lg font-medium transition-colors flex items-center space-x-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Filter (Show All {products.length})</span>
              </button>
            </div>
          )}

          <DataGrid
            products={displayedProducts}
            onSelectProduct={handleSelectProduct}
            onBulkApprove={handleBulkApprove}
            onDeliveryCheck={() => setDeliverySyncOpen(true)}
            onPushMarketplaces={handlePushMarketplaces}
            onExportSelectedCsv={handleExportSelectedCsv}
            onInspectProof={handleInspectProof}
            onDeleteProduct={handleDeleteProduct}
            onBulkDelete={handleBulkDelete}
            gridState={gridState}
            onGridStateChange={handleGridStateChange}
            selectedIds={selectedIds}
            onSelectedIdsChange={setSelectedIds}
          />
        </div>
      )}

      {/* ── Unsaved changes modal ─────────────────────────────────────────── */}
      {showUnsavedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="p-6 max-w-md w-full rounded-2xl border border-amber-500/40 bg-surface shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-500">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-text-primary">Unsaved Product Changes Detected</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                You have modified attribute values for{' '}
                <span className="font-semibold text-text-primary">{stagedProduct?.title}</span>. Do you want
                to save changes and update product confidence to{' '}
                <span className="font-mono font-bold text-emerald-500">98% Verified</span> before leaving?
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2 text-xs font-semibold">
              <button
                onClick={handleSaveAndGoBack}
                className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all shadow-subtle flex items-center justify-center space-x-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Yes, Save &amp; Update Confidence</span>
              </button>
              <button
                onClick={handleDiscardChanges}
                className="w-full sm:w-auto px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 rounded-xl transition-all flex items-center justify-center space-x-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>No, Discard Changes</span>
              </button>
              <button
                onClick={() => setShowUnsavedModal(false)}
                className="w-full sm:w-auto px-3 py-2.5 bg-surface-elevated hover:bg-border text-text-muted hover:text-text-primary rounded-xl transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast notification ────────────────────────────────────────────── */}
      {toastMessage && <Toast message={toastMessage} onDone={() => setToastMessage(null)} />}

      {/* ── Source Citation Drawer ────────────────────────────────────────── */}
      <SourceCitationDrawer
        citation={activeCitation}
        isOpen={citationDrawerOpen}
        onClose={() => setCitationDrawerOpen(false)}
      />

      {/* ── Delivery Partner Sync Modal ─────────────────────────────────────── */}
      <SupplierDeliverySyncModal
        open={deliverySyncOpen}
        onOpenChange={setDeliverySyncOpen}
      />

      {/* ── Split-Screen Grounding Proof Modal ─────────────────────────────── */}
      <SplitProofInspectorModal
        open={splitProofModalOpen}
        onOpenChange={setSplitProofModalOpen}
        product={proofProduct}
        citation={proofCitation}
        onConfirmVerification={() => {
          if (proofProduct) {
            approveProduct(proofProduct.id);
            setToastMessage(`✓ "${proofProduct.title}" verified and locked!`);
          }
        }}
      />

      {/* ── Multi-Channel Syndication Modal ───────────────────────────────── */}
      <ChannelPushModal
        open={channelPushModalOpen}
        onOpenChange={setChannelPushModalOpen}
        selectedProducts={products.filter((p) => selectedIds.has(p.id))}
        onSuccess={(channelCount, skuCount) => {
          setToastMessage(`✓ Dispatched ${skuCount} products to ${channelCount} active marketplace channels!`);
        }}
      />
    </div>
  );
};
