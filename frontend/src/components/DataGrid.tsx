import React, { useState, useEffect } from 'react';
import { CanonicalProduct, MarketplaceType } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { FloatingBulkBar } from './FloatingBulkBar';
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  FileText,
  Truck,
  ShieldCheck,
  Barcode,
  Layers,
  Sparkles,
  ExternalLink,
  Trash2,
} from 'lucide-react';

export interface GridState {
  searchTerm: string;
  categoryFilter: string;
  statusFilter: string;
  currentPage: number;
}

interface DataGridProps {
  products: CanonicalProduct[];
  onSelectProduct: (product: CanonicalProduct) => void;
  onBulkApprove?: (productIds: string[]) => void;
  onDeliveryCheck?: () => void;
  onPushMarketplaces?: () => void;
  onExportSelectedCsv?: (products: CanonicalProduct[]) => void;
  onInspectProof?: (product: CanonicalProduct) => void;
  onDeleteProduct?: (product: CanonicalProduct) => void;
  onBulkDelete?: () => void;
  // Controlled state lifted up to ProductsPage so it survives navigation
  gridState: GridState;
  onGridStateChange: (state: Partial<GridState>) => void;
  selectedIds: Set<string>;
  onSelectedIdsChange: (ids: Set<string>) => void;
}

export const DataGrid: React.FC<DataGridProps> = ({
  products,
  onSelectProduct,
  onBulkApprove,
  onDeliveryCheck,
  onPushMarketplaces,
  onExportSelectedCsv,
  onInspectProof,
  onDeleteProduct,
  onBulkDelete,
  gridState,
  onGridStateChange,
  selectedIds,
  onSelectedIdsChange,
}) => {
  const { searchTerm, categoryFilter, statusFilter, currentPage } = gridState;
  const pageSize = 12;
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Filter products based on search term, category, and validation status
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === 'ALL' || product.category === categoryFilter;

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'PASS' && product.validationStatus === 'PASS') ||
      (statusFilter === 'WARNING' && product.validationStatus === 'WARNING') ||
      (statusFilter === 'REVIEW' && product.validationStatus === 'REVIEW_REQUIRED');

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;

  // Clamp current page when filtered count changes
  useEffect(() => {
    if (currentPage > totalPages) {
      onGridStateChange({ currentPage: 1 });
    }
  }, [totalPages]);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const toggleSelectAll = () => {
    if (selectedIds.size === paginatedProducts.length && paginatedProducts.length > 0) {
      onSelectedIdsChange(new Set());
    } else {
      onSelectedIdsChange(new Set(paginatedProducts.map((p) => p.id)));
    }
  };

  const toggleSelectOne = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    onSelectedIdsChange(newSelected);
  };

  const toggleRowExpansion = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedRowId((prev) => (prev === id ? null : id));
  };

  const handleBulkApproveClick = () => {
    if (onBulkApprove && selectedIds.size > 0) {
      onBulkApprove(Array.from(selectedIds));
      onSelectedIdsChange(new Set());
    }
  };

  const handleExportSelected = () => {
    if (onExportSelectedCsv) {
      const selectedProducts = products.filter((p) => selectedIds.has(p.id));
      onExportSelectedCsv(selectedProducts);
    }
  };

  return (
    <div className="space-y-4 relative">
      {/* Search, Filter Bar & Bulk Operations Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl border border-border bg-surface shadow-subtle">
        <div className="flex items-center space-x-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onGridStateChange({ searchTerm: e.target.value, currentPage: 1 })}
              placeholder="Search by Title, SKU, or Brand..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-surface-elevated border border-border rounded-xl text-text-primary focus:outline-none focus:border-accent transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1">
            <Filter className="w-3.5 h-3.5 text-text-muted" />
            <select
              value={categoryFilter}
              onChange={(e) => onGridStateChange({ categoryFilter: e.target.value, currentPage: 1 })}
              className="px-3 py-1.5 text-xs bg-surface-elevated border border-border rounded-xl text-text-primary focus:outline-none focus:border-accent cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              <option value="Clothing & Apparel">Clothing & Apparel</option>
              <option value="Consumer Electronics">Consumer Electronics</option>
              <option value="Home & Kitchen">Home & Kitchen</option>
              <option value="Fashion Accessories">Fashion Accessories</option>
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => onGridStateChange({ statusFilter: e.target.value, currentPage: 1 })}
            className="px-3 py-1.5 text-xs bg-surface-elevated border border-border rounded-xl text-text-primary focus:outline-none focus:border-accent cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="PASS">Verified Pass</option>
            <option value="WARNING">Minor Warnings</option>
            <option value="REVIEW">Review Required</option>
          </select>
        </div>
      </div>

      {/* Main Data Table with Progressive Disclosure */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-subtle">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-elevated/80 text-text-muted font-semibold uppercase tracking-wider border-b border-border">
              <tr>
                <th className="p-3 w-10 text-center">
                  <button onClick={toggleSelectAll} className="focus:outline-none">
                    {selectedIds.size === paginatedProducts.length && paginatedProducts.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-accent inline" />
                    ) : (
                      <Square className="w-4 h-4 text-text-muted inline" />
                    )}
                  </button>
                </th>
                <th className="p-3 w-8"></th>
                <th className="p-3">Product Name & SKU</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Confidence</th>
                <th className="p-3">Validation Status</th>
                <th className="p-3">Marketplace Readiness</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-text-muted">
                    No products match your search or filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((product) => {
                  const isSelected = selectedIds.has(product.id);
                  const isExpanded = expandedRowId === product.id;
                  const firstCitation = product.sources && product.sources.length > 0 ? product.sources[0] : null;

                  return (
                    <React.Fragment key={product.id}>
                      <tr
                        onClick={() => onSelectProduct(product)}
                        className={`hover:bg-surface-elevated/70 cursor-pointer transition-colors ${
                          isSelected ? 'bg-accent/5' : ''
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="p-3 text-center" onClick={(e) => toggleSelectOne(product.id, e)}>
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-accent inline" />
                          ) : (
                            <Square className="w-4 h-4 text-text-muted inline" />
                          )}
                        </td>

                        {/* Inline Progressive Disclosure Toggle */}
                        <td className="p-3 text-center" onClick={(e) => toggleRowExpansion(product.id, e)}>
                          <button
                            className="p-1 rounded-md text-text-muted hover:text-accent hover:bg-surface-elevated transition-colors"
                            title="Toggle fulfillment & grounding details"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 text-accent" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>

                        {/* Name & SKU */}
                        <td className="p-3 font-medium">
                          <div className="flex items-center space-x-3">
                            <div className="w-9 h-9 rounded-lg bg-surface-elevated border border-border overflow-hidden shrink-0 flex items-center justify-center font-mono text-[10px] text-text-muted font-bold">
                              {product.brand.substring(0, 3)}
                            </div>
                            <div>
                              <p className="text-text-primary font-semibold line-clamp-1">{product.title}</p>
                              <p className="text-text-muted font-mono text-[11px]">{product.sku}</p>
                            </div>
                          </div>
                        </td>

                        <td className="p-3 text-text-secondary">{product.category}</td>
                        <td className="p-3 font-mono font-medium text-text-primary">
                          ${product.price.toFixed(2)}
                        </td>

                        <td className="p-3">
                          <ConfidenceBadge confidence={product.overallConfidence} size="sm" />
                        </td>

                        <td className="p-3">
                          {product.validationStatus === 'PASS' && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 whitespace-nowrap inline-flex items-center">
                              Verified Pass
                            </span>
                          )}
                          {product.validationStatus === 'WARNING' && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 border border-amber-500/20 text-amber-400 whitespace-nowrap inline-flex items-center">
                              Minor Warning
                            </span>
                          )}
                          {product.validationStatus === 'REVIEW_REQUIRED' && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-rose-500/10 border border-rose-500/20 text-rose-400 whitespace-nowrap inline-flex items-center">
                              Review Required
                            </span>
                          )}
                        </td>

                        {/* Marketplace dots */}
                        <td className="p-3">
                          <div className="flex items-center space-x-1.5">
                            {(['Amazon', 'Shopify', 'Walmart', 'eBay'] as MarketplaceType[]).map((mp) => {
                              let dotColor = 'bg-emerald-500 border-emerald-400/50 shadow-[0_0_8px_rgba(16,185,129,0.4)]';
                              let titleStatus = 'READY';

                              if (product.validationStatus === 'REVIEW_REQUIRED' || product.overallConfidence < 75) {
                                if (mp === 'Amazon' || mp === 'Walmart') {
                                  dotColor = 'bg-rose-500 border-rose-400/50 shadow-[0_0_8px_rgba(244,63,94,0.4)]';
                                  titleStatus = 'BLOCKED';
                                } else if (mp === 'eBay') {
                                  dotColor = 'bg-amber-500 border-amber-400/50 shadow-[0_0_8px_rgba(245,158,11,0.4)]';
                                  titleStatus = 'WARNING';
                                }
                              } else if (product.validationStatus === 'WARNING' && mp === 'Amazon') {
                                dotColor = 'bg-amber-500 border-amber-400/50 shadow-[0_0_8px_rgba(245,158,11,0.4)]';
                                titleStatus = 'WARNING';
                              }

                              return (
                                <span
                                  key={mp}
                                  title={`${mp}: ${titleStatus} (${product.overallConfidence}%)`}
                                  className={`w-2.5 h-2.5 rounded-full border transition-colors ${dotColor}`}
                                />
                              );
                            })}
                          </div>
                        </td>

                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            {onInspectProof && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onInspectProof(product);
                                }}
                                className="px-2.5 py-1 border border-accent/30 bg-accent/5 hover:bg-accent hover:text-white text-accent rounded-lg text-xs font-semibold transition-all inline-flex items-center space-x-1"
                                title="Inspect Split-Screen Grounding Proof"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span className="hidden xl:inline">Proof</span>
                              </button>
                            )}

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectProduct(product);
                              }}
                              className="px-3 py-1 bg-surface-elevated hover:bg-border text-text-primary rounded-lg text-xs font-medium transition-colors"
                            >
                              Inspect
                            </button>

                            {onDeleteProduct && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteProduct(product);
                                }}
                                className="p-1.5 rounded-lg text-text-muted hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                                title="Delete SKU"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Progressive Disclosure Inline Expansion Drawer */}
                      {isExpanded && (
                        <tr className="bg-surface-elevated/40 border-b border-border animate-in fade-in duration-150">
                          <td colSpan={9} className="p-4 pl-12 pr-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs bg-surface p-3.5 rounded-xl border border-border shadow-inner">
                              {/* Fulfillment Specs */}
                              <div className="space-y-1">
                                <span className="text-[10px] text-text-muted uppercase font-bold flex items-center space-x-1">
                                  <Truck className="w-3.5 h-3.5 text-accent" />
                                  <span>Fulfillment & Packaging</span>
                                </span>
                                <div className="text-[11px] font-semibold text-text-primary">
                                  Tier: Standard Parcel • 0.38 kg Billing Wt
                                </div>
                                <div className="text-[11px] font-mono text-text-muted">
                                  FNSKU: X003921FA9 • Box: 11.2 x 8.5 x 1.2 in
                                </div>
                              </div>

                              {/* Document Grounding Excerpt */}
                              <div className="space-y-1">
                                <span className="text-[10px] text-text-muted uppercase font-bold flex items-center space-x-1">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                                  <span>Source Grounding Evidence</span>
                                </span>
                                <p className="text-[11px] text-text-secondary italic line-clamp-2">
                                  "{firstCitation?.extractedSnippet || 'Verified from manufacturer technical specification sheet.'}"
                                </p>
                                <span className="text-[10px] text-accent font-mono block">
                                  {firstCitation?.documentName || 'Supplier_Catalog.pdf'} • Page {firstCitation?.page || 3}
                                </span>
                              </div>

                              {/* Quick Actions */}
                              <div className="flex flex-col justify-between items-start md:items-end">
                                <span className="text-[10px] text-text-muted uppercase font-bold">
                                  Direct Verification
                                </span>
                                <div className="flex items-center space-x-2 mt-2">
                                  {onInspectProof && (
                                    <button
                                      onClick={() => onInspectProof(product)}
                                      className="px-2.5 py-1 rounded-lg bg-accent text-white text-[11px] font-semibold hover:bg-accent-hover transition-colors flex items-center space-x-1 shadow-subtle"
                                    >
                                      <FileText className="w-3 h-3" />
                                      <span>Split-Screen Proof</span>
                                    </button>
                                  )}
                                  <button
                                    onClick={() => onSelectProduct(product)}
                                    className="px-2.5 py-1 rounded-lg border border-border bg-surface text-text-secondary hover:text-text-primary text-[11px] font-medium transition-colors"
                                  >
                                    Full Editor →
                                  </button>

                                  {onDeleteProduct && (
                                    <button
                                      onClick={() => onDeleteProduct(product)}
                                      className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500 hover:text-white text-rose-500 text-[11px] font-semibold transition-colors flex items-center space-x-1"
                                      title="Delete SKU"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      <span>Delete SKU</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* DataGrid Footer & Pagination */}
        <div className="p-4 border-t border-border bg-surface-elevated flex items-center justify-between text-xs text-text-muted">
          <span>
            Showing {filteredProducts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, filteredProducts.length)} of {filteredProducts.length} items
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onGridStateChange({ currentPage: Math.max(1, currentPage - 1) })}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-border bg-surface disabled:opacity-40 hover:bg-surface-elevated transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-text-primary">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => onGridStateChange({ currentPage: Math.min(totalPages, currentPage + 1) })}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-border bg-surface disabled:opacity-40 hover:bg-surface-elevated transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* FLOATING BULK ACTION STICKY DOCK */}
      <FloatingBulkBar
        selectedCount={selectedIds.size}
        onClearSelection={() => onSelectedIdsChange(new Set())}
        onBulkApprove={handleBulkApproveClick}
        onDeliveryCheck={onDeliveryCheck || (() => {})}
        onPushMarketplaces={onPushMarketplaces || (() => {})}
        onExportCsv={handleExportSelected}
        onBulkDelete={onBulkDelete}
      />
    </div>
  );
};
