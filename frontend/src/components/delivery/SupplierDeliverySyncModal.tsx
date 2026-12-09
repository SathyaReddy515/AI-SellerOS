import React, { useState } from 'react';
import { Dialog } from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { DeliveryReconciliationItem, WebhookDispatchLog, DeliveryComplianceStatus } from '../../types/delivery';
import { initialDeliveryReconciliationItems } from '../../data/deliveryMockData';
import {
  Truck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Download,
  FileSpreadsheet,
  Send,
  Radio,
  Layers,
  Box,
  Scale,
  Barcode,
  Check,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Info,
  X,
} from 'lucide-react';

interface SupplierDeliverySyncModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalogName?: string;
  catalogId?: string;
}

export const SupplierDeliverySyncModal: React.FC<SupplierDeliverySyncModalProps> = ({
  open,
  onOpenChange,
  catalogName = 'Nordic Apparel Supplier Catalog 2026',
  catalogId = 'cat-demo-001',
}) => {
  const [activeTab, setActiveTab] = useState<string>('diff');
  const [items, setItems] = useState<DeliveryReconciliationItem[]>(initialDeliveryReconciliationItems);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isExporting, setIsExporting] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('https://erp.nordicsupplier.com/api/v1/catalog-reconciliation');
  const [webhookLogs, setWebhookLogs] = useState<WebhookDispatchLog[]>([
    {
      id: 'log-01',
      timestamp: 'Just now',
      event: 'catalog.delivery_partner.reviewed.v1',
      targetUrl: 'https://erp.nordicsupplier.com/api/v1/catalog-reconciliation',
      status: 200,
      payloadSnippet: '{"catalog_id": "cat-demo-001", "total_sku": 6, "delivery_approved": 4, "pending": 2}',
    },
  ]);

  // Counts
  const approvedCount = items.filter((i) => i.status === 'APPROVED').length;
  const adjustedCount = items.filter((i) => i.status === 'CARRIER_ADJUSTED').length;
  const actionRequiredCount = items.filter((i) => i.status === 'ACTION_REQUIRED').length;

  const filteredItems = items.filter((item) => {
    if (statusFilter === 'ALL') return true;
    return item.status === statusFilter;
  });

  // Resolve an exception item
  const handleResolveException = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            status: 'APPROVED',
            isResolved: true,
            discrepancyNote: 'Compliance document verified & cleared by delivery partner.',
            actionRequired: undefined,
          };
        }
        return item;
      })
    );
  };

  // Generate and download real CSV reconciliation file
  const handleDownloadCsv = () => {
    setIsExporting(true);
    setTimeout(() => {
      const headers = [
        'Supplier SKU',
        'Product Title',
        'Category',
        'Raw Declared Dimensions',
        'Carrier Validated Dimensions',
        'Raw Weight',
        'Carrier Billing Weight',
        'Delivery Partner',
        'Shipping Tier',
        'Carrier Barcode (FNSKU/GTIN)',
        'Packaging Requirement',
        'Delivery Status',
        'Discrepancy Notes',
      ];

      const rows = items.map((i) => [
        `"${i.sku}"`,
        `"${i.title.replace(/"/g, '""')}"`,
        `"${i.category}"`,
        `"${i.rawDimensions}"`,
        `"${i.enrichedDimensions}"`,
        `"${i.rawWeight}"`,
        `"${i.enrichedWeight}"`,
        `"${i.deliveryPartner}"`,
        `"${i.shippingTier}"`,
        `"${i.carrierBarcode}"`,
        `"${i.packagingRequirement.replace(/"/g, '""')}"`,
        `"${i.status}"`,
        `"${(i.discrepancyNote || '').replace(/"/g, '""')}"`,
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `Supplier_Reconciliation_Report_${catalogId}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsExporting(false);
    }, 600);
  };

  // Simulate Webhook Dispatch to Supplier ERP
  const handleDispatchWebhook = () => {
    setIsDispatching(true);
    setTimeout(() => {
      const newLog: WebhookDispatchLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        event: 'delivery.partner.compliance.completed.v1',
        targetUrl: webhookUrl,
        status: 200,
        payloadSnippet: JSON.stringify({
          event: 'catalog.delivery_validated',
          catalog_id: catalogId,
          timestamp: new Date().toISOString(),
          delivery_partner_summary: {
            total_items: items.length,
            approved: items.filter((i) => i.status === 'APPROVED').length,
            carrier_adjusted: items.filter((i) => i.status === 'CARRIER_ADJUSTED').length,
            action_required: items.filter((i) => i.status === 'ACTION_REQUIRED').length,
          },
        }),
      };
      setWebhookLogs((prev) => [newLog, ...prev]);
      setIsDispatching(false);
    }, 800);
  };

  const statusBadges: Record<DeliveryComplianceStatus, { label: string; variant: 'success' | 'warning' | 'destructive' }> = {
    APPROVED: { label: 'Carrier Approved', variant: 'success' },
    CARRIER_ADJUSTED: { label: 'Dimensions Adjusted', variant: 'warning' },
    ACTION_REQUIRED: { label: 'Action Required', variant: 'destructive' },
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-4xl p-0 overflow-hidden">
      {/* Brand Header */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-600 p-6 text-white relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white font-bold">
              <Truck className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-tight">
                  Supplier Delivery Partner Sync & Reconciliation
                </span>
                <Badge variant="outline" className="text-white border-white/30 text-[10px] py-0">
                  Live Sync
                </Badge>
              </div>
              <p className="text-xs text-blue-100 font-medium mt-0.5">
                Target: {catalogName} • Validated for Amazon FBA, Walmart WFS & FedEx/UPS Freight
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownloadCsv}
              isLoading={isExporting}
              className="text-xs bg-white text-blue-800 hover:bg-blue-50 border-0 font-semibold shadow-subtle gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV Feed</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 w-full mb-6">
            <TabsTrigger value="diff" className="flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Visual Diff ({items.length})</span>
            </TabsTrigger>
            <TabsTrigger value="export" className="flex items-center space-x-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Feeds</span>
            </TabsTrigger>
            <TabsTrigger value="webhook" className="flex items-center space-x-1.5">
              <Send className="w-3.5 h-3.5" />
              <span>ERP Webhook</span>
            </TabsTrigger>
            <TabsTrigger value="exceptions" className="flex items-center space-x-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>Action Items ({actionRequiredCount})</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: VISUAL DIFF VIEWER (Supplier Raw vs Delivery Partner Validated) */}
          <TabsContent value="diff" className="space-y-4">
            {/* Filter pills & metrics */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-text-muted font-medium">Filter by Status:</span>
                <button
                  onClick={() => setStatusFilter('ALL')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    statusFilter === 'ALL'
                      ? 'bg-accent text-white shadow-subtle'
                      : 'bg-surface-elevated text-text-secondary hover:text-text-primary'
                  }`}
                >
                  All ({items.length})
                </button>
                <button
                  onClick={() => setStatusFilter('APPROVED')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    statusFilter === 'APPROVED'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-surface-elevated text-emerald-600 hover:bg-emerald-500/10'
                  }`}
                >
                  Approved ({approvedCount})
                </button>
                <button
                  onClick={() => setStatusFilter('CARRIER_ADJUSTED')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    statusFilter === 'CARRIER_ADJUSTED'
                      ? 'bg-amber-600 text-white'
                      : 'bg-surface-elevated text-amber-600 hover:bg-amber-500/10'
                  }`}
                >
                  Carrier Adjusted ({adjustedCount})
                </button>
                <button
                  onClick={() => setStatusFilter('ACTION_REQUIRED')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    statusFilter === 'ACTION_REQUIRED'
                      ? 'bg-red-600 text-white'
                      : 'bg-surface-elevated text-red-600 hover:bg-red-500/10'
                  }`}
                >
                  Action Required ({actionRequiredCount})
                </button>
              </div>

              <div className="text-xs text-text-muted font-medium flex items-center space-x-1.5">
                <Info className="w-3.5 h-3.5 text-accent" />
                <span>Showing changes applied by delivery partner fulfillment engines.</span>
              </div>
            </div>

            {/* Reconciliation Comparison List */}
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-border bg-surface hover:border-accent/40 transition-all space-y-3 shadow-subtle"
                >
                  {/* Item Topbar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/70 pb-2.5">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-accent">{item.sku}</span>
                        <span className="text-xs text-text-muted">• {item.category}</span>
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {item.deliveryPartner}
                        </Badge>
                      </div>
                      <h4 className="text-sm font-bold text-text-primary mt-0.5">{item.title}</h4>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <Badge variant={statusBadges[item.status].variant}>
                        {statusBadges[item.status].label}
                      </Badge>
                    </div>
                  </div>

                  {/* Attribute Comparison Grid: Supplier Raw vs Enriched */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {/* Left: Supplier Raw Input */}
                    <div className="p-3 rounded-lg border border-border/80 bg-surface-elevated/40 space-y-2">
                      <div className="flex items-center justify-between text-text-muted font-semibold text-[11px]">
                        <span>Supplier Declared Specs</span>
                        <span className="text-[10px] font-mono">Raw File</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-text-muted block text-[10px]">Dimensions:</span>
                          <span className="font-mono font-medium text-text-primary">{item.rawDimensions}</span>
                        </div>
                        <div>
                          <span className="text-text-muted block text-[10px]">Actual Weight:</span>
                          <span className="font-mono font-medium text-text-primary">{item.rawWeight}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Delivery Partner Enriched & Carrier Validated */}
                    <div className="p-3 rounded-lg border border-accent/30 bg-accent/5 space-y-2">
                      <div className="flex items-center justify-between text-accent font-semibold text-[11px]">
                        <span>Delivery Partner Verified Specs</span>
                        <span className="text-[10px] font-mono bg-accent/15 px-1 rounded">Carrier Sync</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-text-muted block text-[10px]">Fulfillment Dimensions:</span>
                          <span className="font-mono font-bold text-text-primary">{item.enrichedDimensions}</span>
                        </div>
                        <div>
                          <span className="text-text-muted block text-[10px]">Carrier Billing Weight:</span>
                          <span className="font-mono font-bold text-accent">{item.enrichedWeight}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Fulfillment Specs & Discrepancy Note */}
                  <div className="bg-surface-elevated p-2.5 rounded-lg border border-border text-[11px] space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <Barcode className="w-3.5 h-3.5 text-accent" />
                        <span className="font-mono font-semibold text-text-primary">{item.carrierBarcode}</span>
                        <span className="text-text-muted">| Tier: <strong>{item.shippingTier}</strong></span>
                      </div>
                      <div className="text-text-muted">
                        Prep: <span className="font-medium text-text-secondary">{item.packagingRequirement}</span>
                      </div>
                    </div>
                    {item.discrepancyNote && (
                      <p className="text-text-muted text-[10px] pt-1 border-t border-border/60">
                        <strong>Partner Notice:</strong> {item.discrepancyNote}
                      </p>
                    )}
                  </div>

                  {/* Action Button for Blocked Items */}
                  {item.status === 'ACTION_REQUIRED' && !item.isResolved && (
                    <div className="pt-1 flex items-center justify-between">
                      <span className="text-xs text-red-600 font-medium flex items-center space-x-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                        <span>{item.actionRequired}</span>
                      </span>
                      <Button
                        size="xs"
                        variant="glow"
                        onClick={() => handleResolveException(item.id)}
                        className="text-xs"
                      >
                        Resolve & Approve for Shipping →
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          {/* TAB 2: EXPORT FEEDS (CSV / EXCEL / PDF) */}
          <TabsContent value="export" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center space-x-2">
                  <FileSpreadsheet className="w-4 h-4 text-accent" />
                  <span>Download Supplier Reconciliation Feed</span>
                </CardTitle>
                <CardDescription>
                  This file provides suppliers with the exact delivery partner modifications, approved barcodes, packaging labels, and billing weights for their inventory records.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-xl border border-border bg-surface-elevated space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-text-primary">
                        Master Reconciliation Feed (`.CSV` Format)
                      </h4>
                      <p className="text-[11px] text-text-muted">
                        Includes all 13 reconciled columns: Supplier SKU, Raw Declared vs Carrier Enriched Dimensions & Weights, FNSKU, Shipping Tier, and Packaging Preps.
                      </p>
                    </div>
                    <Button
                      variant="glow"
                      size="sm"
                      onClick={handleDownloadCsv}
                      isLoading={isExporting}
                      className="gap-1.5 shadow-subtle shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Reconciliation Report</span>
                    </Button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-border bg-surface-elevated flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-text-primary">
                      Delivery Partner Warehouse Manifest & Pallet Spec (`.PDF`)
                    </h4>
                    <p className="text-[11px] text-text-muted">
                      Printable master carton labels and inbound freight prep guidelines for warehouse packing teams.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadCsv}
                    className="gap-1.5 shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Manifest Spec</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: REAL-TIME ERP WEBHOOK DISPATCHER */}
          <TabsContent value="webhook" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center space-x-2">
                  <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
                  <span>Real-Time Supplier ERP / PIM Webhook Synchronization</span>
                </CardTitle>
                <CardDescription>
                  Automatically dispatches enriched delivery partner metadata directly to the supplier's ERP (SAP, NetSuite, Shopify, or custom warehouse PIM).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5 text-xs">
                  <label className="font-semibold text-text-secondary">Supplier Webhook Callback URL</label>
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface font-mono text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                    <Button
                      variant="glow"
                      size="sm"
                      onClick={handleDispatchWebhook}
                      isLoading={isDispatching}
                      className="gap-1.5 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Webhook Now</span>
                    </Button>
                  </div>
                </div>

                {/* Dispatch Logs */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
                    Recent Webhook Dispatch Log
                  </span>
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {webhookLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl border border-border bg-surface-elevated font-mono text-[11px] space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-emerald-600 font-bold flex items-center space-x-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            <span>HTTP {log.status} OK</span>
                          </span>
                          <span className="text-text-muted text-[10px]">{log.timestamp}</span>
                        </div>
                        <div className="text-text-secondary truncate">
                          Event: <span className="text-accent">{log.event}</span> ➔ {log.targetUrl}
                        </div>
                        <pre className="p-2 rounded bg-surface border border-border text-[10px] text-text-muted overflow-x-auto">
                          {log.payloadSnippet}
                        </pre>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: DELIVERY EXCEPTIONS & ACTION ITEMS */}
          <TabsContent value="exceptions" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <CardTitle className="text-base">Delivery Partner Action Items</CardTitle>
                  </div>
                  <Badge variant={actionRequiredCount === 0 ? 'success' : 'destructive'}>
                    {actionRequiredCount === 0 ? 'All Exceptions Cleared' : `${actionRequiredCount} Action Items Pending`}
                  </Badge>
                </div>
                <CardDescription>
                  These items were flagged by delivery partner automated audits (e.g. Lithium battery SDS, fragile drop test certificate, oversized pallet warning).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {items
                  .filter((i) => i.status === 'ACTION_REQUIRED')
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-bold text-red-600">{item.sku}</span>
                          <span className="text-xs text-text-primary font-semibold">{item.title}</span>
                        </div>
                        <p className="text-xs text-text-secondary mt-1">{item.discrepancyNote}</p>
                        <p className="text-xs font-bold text-red-600 mt-1">
                          Required: {item.actionRequired}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        variant="glow"
                        onClick={() => handleResolveException(item.id)}
                        className="shrink-0 text-xs"
                      >
                        <Check className="w-3.5 h-3.5 mr-1" />
                        <span>Verify & Clear Exception</span>
                      </Button>
                    </div>
                  ))}

                {actionRequiredCount === 0 && (
                  <div className="text-center py-8 space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                    <h4 className="font-bold text-text-primary text-sm">All Delivery Partner Exceptions Resolved!</h4>
                    <p className="text-xs text-text-muted max-w-sm mx-auto">
                      All products in this catalog now comply with Amazon FBA, Walmart WFS, and FedEx carrier packaging specifications.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Dialog>
  );
};

