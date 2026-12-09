import React, { useState } from 'react';
import { Package, FileText, CheckCircle2, AlertTriangle, ArrowUpRight, Truck, Download, Radio, Layers, Trash2 } from 'lucide-react';
import { FileUploader } from '../components/FileUploader';
import { useCatalogContext } from '../context/CatalogContext';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { SupplierDeliverySyncModal } from '../components/delivery/SupplierDeliverySyncModal';

interface CatalogsPageProps {
  onNavigate: (pageId: string) => void;
}

export const CatalogsPage: React.FC<CatalogsPageProps> = ({ onNavigate }) => {
  const { catalogs, setSelectedCatalogId, deleteCatalog } = useCatalogContext();
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [activeCatalogSync, setActiveCatalogSync] = useState<{ id: string; name: string }>({
    id: 'cat-demo-001',
    name: 'Nordic Apparel Supplier Catalog 2026',
  });

  const handleInspectCatalog = (catalogId: string) => {
    setSelectedCatalogId(catalogId);
    onNavigate('products');
  };

  const handleDeleteCatalog = (catalogId: string, catalogName: string) => {
    if (window.confirm(`Are you sure you want to delete catalog "${catalogName}" and all associated products?`)) {
      deleteCatalog(catalogId);
    }
  };

  const handleOpenDeliverySync = (catalog: { id: string; name: string }) => {
    setActiveCatalogSync(catalog);
    setSyncModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Title Header with Delivery Partner Sync Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">Supplier Catalogs & Ingestion</h1>
            <Badge variant="premium">Delivery Partner Sync Ready</Badge>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Upload raw CSV, XLSX, PDF spec sheets, docx or image archives for automated document AI extraction.
          </p>
        </div>

        {/* Quick Launch Delivery Partner Sync Center */}
        <Button
          variant="glow"
          onClick={() =>
            handleOpenDeliverySync({
              id: catalogs[0]?.id || 'cat-001',
              name: catalogs[0]?.name || 'Nordic Apparel Supplier Catalog 2026',
            })
          }
          className="shadow-subtle gap-2 text-xs"
        >
          <Truck className="w-4 h-4 text-sky-200" />
          <span>Delivery Partner Sync & Diff</span>
        </Button>
      </div>

      {/* Supplier Feedback Loop Informational Card */}
      <div className="p-4 rounded-2xl border border-accent/30 bg-gradient-to-r from-surface via-surface-elevated to-accent/5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs shadow-subtle">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center text-accent shrink-0 mt-0.5">
            <Radio className="w-4 h-4 text-accent animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-text-primary flex items-center space-x-2">
              <span>Delivery Partner Reconciliation Loop Active</span>
              <Badge variant="success" className="text-[10px] py-0">Amazon FBA • Walmart WFS • FedEx</Badge>
            </h3>
            <p className="text-text-muted text-[11px] mt-0.5 leading-relaxed">
              Once raw supplier files are reviewed, delivery partners enrich billing weights, FNSKU/GTIN barcodes, and packaging rules. Suppliers receive updated data via downloadable reconciliation feeds, visual diffs, and automated ERP webhooks.
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            handleOpenDeliverySync({
              id: catalogs[0]?.id || 'cat-001',
              name: catalogs[0]?.name || 'Nordic Apparel Supplier Catalog 2026',
            })
          }
          className="px-3 py-1.5 rounded-xl border border-accent/40 bg-surface hover:bg-accent hover:text-white text-accent font-semibold text-xs shrink-0 transition-all flex items-center space-x-1.5"
        >
          <span>Open Reconciliation Center</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* File Drag & Drop Ingestion Component */}
      <FileUploader />

      {/* Existing Ingested Catalogs Table */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-subtle">
        <div className="p-4 border-b border-border bg-surface-elevated flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-primary flex items-center space-x-2">
            <Package className="w-4 h-4 text-accent" />
            <span>Ingested Catalogs ({catalogs.length})</span>
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-elevated/50 text-text-muted font-medium uppercase tracking-wider border-b border-border">
              <tr>
                <th className="p-3">Catalog Name & File</th>
                <th className="p-3">Type</th>
                <th className="p-3">Products</th>
                <th className="p-3">Health Score</th>
                <th className="p-3">Status</th>
                <th className="p-3">Marketplace</th>
                <th className="p-3">Last Updated</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {catalogs.map((cat) => (
                <tr key={cat.id} className="hover:bg-surface-elevated/70 transition-colors">
                  <td className="p-3 font-medium">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-4 h-4 text-accent shrink-0" />
                      <div>
                        <p className="text-text-primary font-semibold">{cat.name}</p>
                        <p className="text-text-muted font-mono text-[11px]">{cat.fileName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-md font-mono bg-surface-elevated border border-border text-text-muted">
                      {cat.fileType}
                    </span>
                  </td>
                  <td className="p-3 font-mono font-semibold text-text-primary">
                    {cat.totalProducts.toLocaleString()}
                  </td>
                  <td className="p-3">
                    <span className="font-mono font-bold text-emerald-500">{cat.healthScore} / 100</span>
                  </td>
                  <td className="p-3">
                    {cat.status === 'COMPLETED' ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 whitespace-nowrap inline-flex items-center">
                        Completed
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 whitespace-nowrap inline-flex items-center space-x-1 shrink-0">
                        <span>Needs Review</span>
                        <span className="font-mono font-bold">({cat.reviewCount})</span>
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-text-secondary">{cat.marketplace}</td>
                  <td className="p-3 text-text-muted font-mono">{cat.lastUpdated}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleOpenDeliverySync({ id: cat.id, name: cat.name })}
                        className="px-2.5 py-1 rounded-lg border border-border bg-surface hover:border-accent hover:text-accent text-text-secondary text-xs font-semibold transition-all inline-flex items-center space-x-1"
                        title="View Delivery Partner Diff & Export Feeds"
                      >
                        <Truck className="w-3.5 h-3.5 text-accent" />
                        <span>Delivery Diff</span>
                      </button>

                      <button
                        onClick={() => handleInspectCatalog(cat.id)}
                        className="px-3 py-1 bg-accent hover:bg-accent-hover text-white rounded-lg text-xs font-semibold transition-colors inline-flex items-center space-x-1 shadow-subtle"
                      >
                        <span>Inspect Products ({cat.totalProducts})</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteCatalog(cat.id, cat.name)}
                        className="p-1.5 rounded-lg text-text-muted hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        title="Delete Catalog"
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
      </div>

      {/* Supplier Delivery Partner Sync & Reconciliation Modal */}
      <SupplierDeliverySyncModal
        open={syncModalOpen}
        onOpenChange={setSyncModalOpen}
        catalogId={activeCatalogSync.id}
        catalogName={activeCatalogSync.name}
      />
    </div>
  );
};
