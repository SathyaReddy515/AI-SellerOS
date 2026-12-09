import React, { useState } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Cpu,
  Layers,
  Truck,
  Store,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Package,
  QrCode,
  Zap,
  ChevronRight,
  Database,
  Eye
} from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';

interface StageDetail {
  id: number;
  badge: string;
  title: string;
  subtitle: string;
  icon: any;
  color: string;
  inputDescription: string;
  outputDescription: string;
  sampleInput: string;
  sampleOutput: { [key: string]: string };
  impactMetric: string;
  impactLabel: string;
}

export const InfographicWorkflow: React.FC = () => {
  const [activeStage, setActiveStage] = useState<number>(1);

  const stages: StageDetail[] = [
    {
      id: 1,
      badge: 'Step 01: Ingestion',
      title: 'Unstructured Factory Data Ingestion',
      subtitle: 'Upload multi-format PDFs, scans, packing lists, and messy Excel tables',
      icon: FileSpreadsheet,
      color: 'from-blue-500 to-cyan-500',
      inputDescription: 'Suppliers receive raw, messy files directly from manufacturers in diverse formats.',
      outputDescription: 'Document tokenizer & OCR engine normalizes byte streams and extracts tabular coordinates.',
      sampleInput: `FACTORY INVOICE #8921-CN
Item: NW-TEE-ORG-BLK-M-2026-REV
Fab: 100% Cttn GOTS cert #981
Box: 40*30*20cm, 50pcs, GW: 12.0KG
Wash: Cold wash, tumble dry low
Price: $8.40 FOB Shenzhen`,
      sampleOutput: {
        'Raw Document Type': 'Scanned PDF Spec Sheet (English/Chinese)',
        'Table Integrity': 'Preserved 8 rows, 6 columns via OCR',
        'Ingestion Time': '1.2 seconds',
        'Initial Status': 'Staged for LLM Grounding'
      },
      impactMetric: '100% Format Agnostic',
      impactLabel: 'Accepts PDF, XLSX, CSV, TIFF, PNG'
    },
    {
      id: 2,
      badge: 'Step 02: AI Extraction',
      title: 'Multimodal AI Extraction & Grounding',
      subtitle: 'Deep attribute extraction tied to immutable page & line citations',
      icon: Cpu,
      color: 'from-accent to-indigo-600',
      inputDescription: 'Raw extracted OCR text passes into LLM Multimodal Reasoning with pgvector domain rules.',
      outputDescription: 'Canonical product schema generated with strict line coordinates to eliminate hallucinations.',
      sampleInput: `Extracting: Title, Bullet Points, Universal Weight, Material
Cross-referencing: pgvector Brand Guidelines & Compliance Rules
Citation Coordinates: [DocID: INV-8921, Page: 3, Lines: 12-16]
Extraction Confidence: 98.4% (Passed >70% Straight-Through)`,
      sampleOutput: {
        'Canonical Title': 'NordicWear Organic Cotton Crewneck T-Shirt - Black, Medium',
        'Fabric Composition': '100% GOTS Certified Organic Cotton (185 GSM)',
        'Care Instructions': 'Machine wash cold, tumble dry low',
        'Proof Citation': 'Page 3, Line 14: Fabric cert #981 (Verified)'
      },
      impactMetric: '91.4% Straight-Through',
      impactLabel: 'Zero-touch automated catalog creation'
    },
    {
      id: 3,
      badge: 'Step 03: Carrier Logistics',
      title: 'Carrier & Dimensional Weight Audit',
      subtitle: 'Automated dimensional weight computation and packaging tier classification',
      icon: Truck,
      color: 'from-amber-500 to-orange-500',
      inputDescription: 'Factory carton dimensions evaluated against FedEx, UPS, and DHL billing formulas.',
      outputDescription: 'Calculates DIM weight, prevents billing chargebacks, and creates carrier-ready barcodes.',
      sampleInput: `Master Carton: 40 cm x 30 cm x 20 cm
Actual Gross Weight: 12.0 kg (50 units)
Single Unit Volume: 28 cm x 22 cm x 3 cm
DIM Weight Formula: (L x W x H) / 5000 = 4.80 kg volumetric
Result: Actual weight (12kg / 50 = 0.24kg) billed at 0.37kg DIM Weight`,
      sampleOutput: {
        'Individual Box': '28 x 22 x 3 cm (Gross: 240g)',
        'Carrier Billed Weight': '0.37 kg (Volumetric Tier)',
        'Carrier Compliance': 'FedEx Ground & UPS Standard Validated',
        'Carrier Barcode': 'GS1-128 / UPC-A 840291847120 Generated'
      },
      impactMetric: '0 Chargeback Penalties',
      impactLabel: 'Guaranteed carrier-compliant dimensions'
    },
    {
      id: 4,
      badge: 'Step 04: Syndication',
      title: '1-Click Multi-Channel Syndication',
      subtitle: 'Direct feeds formatted for Amazon SP-API, Shopify Plus, Walmart & eBay',
      icon: Store,
      color: 'from-emerald-500 to-teal-500',
      inputDescription: 'Canonical catalog mapped dynamically to individual channel schemas and taxonomy nodes.',
      outputDescription: 'Direct push to marketplace APIs, downloadable feed files, and ERP webhooks.',
      sampleInput: `Pushing Master SKU-8402 to:
1. Amazon: Flat File v4.1 (Apparel.Shirt category node 1040658)
2. Shopify Plus: GraphQL Admin 2026-04 (Variant Metafields)
3. Walmart: Item Spec 4.2 (GTIN: 00840291847120)
4. eBay: Inventory REST v1 (Aspects & Fulfillment)`,
      sampleOutput: {
        'Amazon Status': 'Feed #9021 Submitted (ASIN Ready)',
        'Shopify Status': 'Live Sync Active (2 Variants Published)',
        'Walmart Status': 'Item Spec 4.2 Validated (Score 100%)',
        'ERP Webhook': 'Dispatched payload to SAP / NetSuite'
      },
      impactMetric: '4 Channels in 60s',
      impactLabel: 'Pushed from one master catalog'
    }
  ];

  const current = stages.find((s) => s.id === activeStage) || stages[0];

  return (
    <div className="space-y-8">
      {/* Visual Pipeline Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stages.map((st) => {
          const isActive = st.id === activeStage;
          const Icon = st.icon;
          return (
            <button
              key={st.id}
              onClick={() => setActiveStage(st.id)}
              className={`p-4 rounded-2xl text-left transition-all border relative overflow-hidden flex flex-col justify-between ${
                isActive
                  ? 'border-accent bg-accent/5 shadow-md scale-[1.02]'
                  : 'border-border bg-surface hover:border-accent/40 hover:bg-surface-elevated'
              }`}
            >
              {isActive && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent to-sky-400" />
              )}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-tr ${st.color} shadow-xs`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <Badge variant={isActive ? 'default' : 'outline'} className="text-[10px]">
                    Step 0{st.id}
                  </Badge>
                </div>
                <h4 className="font-bold text-xs sm:text-sm text-text-primary line-clamp-1">
                  {st.title}
                </h4>
                <p className="text-[11px] text-text-muted mt-1 line-clamp-2">
                  {st.subtitle}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[10px]">
                <span className="font-bold text-accent font-mono">{st.impactMetric}</span>
                <span className="text-text-muted flex items-center gap-0.5">
                  View Specs
                  <ChevronRight className="w-3 h-3 text-accent" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Deep-Dive Interactive Stage Visualizer */}
      <div className="rounded-2xl border border-border bg-surface shadow-xl overflow-hidden">
        {/* Top bar */}
        <div className="bg-surface-elevated px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-white bg-gradient-to-tr ${current.color}`}
            >
              {React.createElement(current.icon, { className: 'w-4 h-4' })}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-sm text-text-primary">{current.title}</span>
                <Badge variant="premium" className="text-[10px]">{current.badge}</Badge>
              </div>
              <span className="text-xs text-text-muted">{current.subtitle}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="text-right">
              <span className="text-xs font-mono font-bold text-accent block">{current.impactMetric}</span>
              <span className="text-[10px] text-text-muted">{current.impactLabel}</span>
            </div>
          </div>
        </div>

        {/* Content Body: Dual Pane Simulation */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Input / Raw Process */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-text-muted" />
                Stage Input & Operations
              </span>
              <span className="text-[10px] text-text-muted font-mono">Unstructured Raw State</span>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              {current.inputDescription}
            </p>

            <div className="p-3.5 rounded-xl bg-surface-elevated border border-border font-mono text-[11px] text-text-secondary leading-relaxed overflow-x-auto whitespace-pre">
              {current.sampleInput}
            </div>
          </div>

          {/* Right: Output / Validated Canonical State */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Validated Output & Results
              </span>
              <span className="text-[10px] text-emerald-600 font-mono font-semibold">100% Normalized</span>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              {current.outputDescription}
            </p>

            <div className="space-y-2">
              {Object.entries(current.sampleOutput).map(([key, val]) => (
                <div
                  key={key}
                  className="p-3 rounded-xl border border-border bg-surface-elevated flex items-center justify-between text-xs"
                >
                  <span className="text-text-muted font-medium">{key}</span>
                  <span className="font-semibold text-text-primary text-right max-w-[65%] truncate">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="px-6 py-3 bg-accent/5 border-t border-accent/15 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 text-text-secondary">
            <Sparkles className="w-4 h-4 text-accent" />
            <span>
              All steps are executed with deterministic governance. No user data leaves your protected workspace.
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveStage(activeStage > 1 ? activeStage - 1 : 4)}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-border bg-surface hover:text-accent"
            >
              ← Previous Step
            </button>
            <button
              onClick={() => setActiveStage(activeStage < 4 ? activeStage + 1 : 1)}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-accent text-white hover:bg-accent/90"
            >
              Next Step →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

