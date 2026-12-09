import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Bot,
  Truck,
  Store,
  ShieldCheck,
  Zap,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
  Terminal,
  Activity,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface AgentProfile {
  id: string;
  name: string;
  role: string;
  model: string;
  status: 'active' | 'processing' | 'standby';
  description: string;
  metrics: string;
  icon: any;
  color: string;
  sampleLog: string[];
}

export const AIAgentShowcase: React.FC = () => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('agent-extract');
  const [simulatedLogs, setSimulatedLogs] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  const agents: AgentProfile[] = [
    {
      id: 'agent-extract',
      name: 'Multimodal Extraction Agent',
      role: 'OCR, Table Grounding & Attribute Normalization',
      model: 'Vision-LLM v2.4 + pgvector RAG',
      status: 'active',
      description: 'Ingests messy scanned factory PDF invoices, Chinese packing manifests, and chaotic multi-sheet Excel files. Normalizes titles, fabric specs, and materials with immutable source coordinates.',
      metrics: '99.4% Field Accuracy',
      icon: Cpu,
      color: 'from-blue-500 to-indigo-600',
      sampleLog: [
        '[13:20:01] ⚡ Extraction Agent initialized for doc #INV-8921-CN.pdf',
        '[13:20:02] 📄 PDF parsed: 4 pages, 2 embedded tables, 1 CAD schematic',
        '[13:20:02] 🔍 OCR confidence: 99.1% across 48 key-value attribute pairs',
        '[13:20:03] 🧠 pgvector RAG retrieved Brand Style Guide #BG-402 (<320ms)',
        '[13:20:03] ✅ Normalized Title: "NordicWear Organic Cotton Crewneck T-Shirt"',
        '[13:20:04] 📍 Grounded Citation locked: [Page 3, Line 14, BoundingBox: {x: 120, y: 450}]',
        '[13:20:04] 🎯 Straight-Through Confidence: 98.4% (Direct Pass, No HITL Escalation)'
      ]
    },
    {
      id: 'agent-carrier',
      name: 'Carrier & Logistics Audit Agent',
      role: 'Volumetric Billing & Packaging Tier Auditor',
      model: 'Logistics-Rules Engine + DIM Weight Validator',
      status: 'active',
      description: 'Calculates dimensional weight against FedEx, UPS, and DHL formulas ((L*W*H)/5000 or (L*W*H)/139). Prevents carrier chargebacks, assigns packaging tiers, and generates barcode manifests.',
      metrics: '0 Carrier Penalties',
      icon: Truck,
      color: 'from-amber-500 to-orange-500',
      sampleLog: [
        '[13:20:05] 📦 Logistics Agent auditing single unit: 28 x 22 x 3 cm',
        '[13:20:05] ⚖️ Actual weight: 0.24 kg | Volumetric DIM weight: 0.37 kg',
        '[13:20:06] ⚠️ Carrier billing tier set to Volumetric (0.37 kg) to prevent chargebacks',
        '[13:20:06] 📦 Master Carton validated: 40 x 30 x 20 cm | 50 units | Gross: 12.0 kg',
        '[13:20:07] 🏷️ GS1-128 / UPC-A 00840291847120 barcode generated',
        '[13:20:07] ✅ FedEx Ground & UPS Standard rate manifest verified'
      ]
    },
    {
      id: 'agent-feed',
      name: 'Marketplace Feed Architect',
      role: 'Omnichannel Schema & Taxonomy Synthesizer',
      model: 'Channel-Taxonomy Mapper v4.1',
      status: 'active',
      description: 'Transforms canonical catalog data into native schemas for Amazon SP-API, Shopify Plus GraphQL Admin, Walmart Item Spec 4.2, and eBay REST Inventory without manual spreadsheet formatting.',
      metrics: '4 Channels in 60s',
      icon: Store,
      color: 'from-emerald-500 to-teal-600',
      sampleLog: [
        '[13:20:08] 🌐 Feed Architect converting Master SKU-8402 to omnichannel feeds',
        '[13:20:08] 🛒 Amazon SP-API: Flat File v4.1 mapped to node "Apparel.Shirt.1040658"',
        '[13:20:09] 🛍️ Shopify Plus: GraphQL Admin 2026-04 created 2 variant metafields',
        '[13:20:09] 🏬 Walmart Marketplace: Item Spec 4.2 validated with 100% attribute match',
        '[13:20:10] 🏪 eBay REST: Inventory aspect definitions and shipping policies applied',
        '[13:20:10] 🚀 Feeds staged and ready for 1-Click syndication dispatch'
      ]
    },
    {
      id: 'agent-hitl',
      name: 'HITL Governance & Audit Agent',
      role: 'Continuous Confidence Gating & Exception Routing',
      model: 'Safety-Guard & Discrepancy Detector',
      status: 'active',
      description: 'Continuously monitors field confidence scores. If confidence drops below 70% or packaging dimension ratios diverge, the item is safely quarantined into the Human Review Queue.',
      metrics: '99.9% Safety Guard',
      icon: ShieldCheck,
      color: 'from-purple-500 to-pink-600',
      sampleLog: [
        '[13:20:11] 🛡️ HITL Governance Agent evaluating 48 product attributes',
        '[13:20:11] 📊 Attribute confidence scores: Min 94.2%, Avg 98.1%, Max 99.8%',
        '[13:20:12] 🔎 Verifying zero Hallucination: All fields grounded to source PDF lines',
        '[13:20:12] 🔒 Audit stamp applied: Verification Hash #v24_981a4b',
        '[13:20:13] 🏁 Catalog batch approved for production deployment'
      ]
    }
  ];

  const current = agents.find((a) => a.id === selectedAgentId) || agents[0];

  useEffect(() => {
    setSimulatedLogs(current.sampleLog);
  }, [selectedAgentId]);

  const handleRunSimulation = () => {
    setIsSimulating(true);
    setSimulatedLogs([]);
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < current.sampleLog.length) {
        setSimulatedLogs((prev) => [...prev, current.sampleLog[idx]]);
        idx++;
      } else {
        clearInterval(interval);
        setIsSimulating(false);
      }
    }, 350);
  };

  return (
    <div className="space-y-8">
      {/* 4 Agent Profile Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {agents.map((agent) => {
          const isSelected = agent.id === selectedAgentId;
          const Icon = agent.icon;
          return (
            <button
              key={agent.id}
              onClick={() => setSelectedAgentId(agent.id)}
              className={`p-4 rounded-2xl text-left transition-all border flex flex-col justify-between ${
                isSelected
                  ? 'border-accent bg-accent/5 shadow-md scale-[1.02]'
                  : 'border-border bg-surface hover:border-accent/40 hover:bg-surface-elevated'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-tr ${agent.color} shadow-xs`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[10px] text-emerald-600 font-mono font-bold uppercase">
                      Active
                    </span>
                  </div>
                </div>

                <h4 className="font-bold text-xs sm:text-sm text-text-primary line-clamp-1">
                  {agent.name}
                </h4>
                <p className="text-[11px] text-text-muted mt-1 line-clamp-2">
                  {agent.role}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[10px]">
                <span className="font-bold text-accent font-mono">{agent.metrics}</span>
                <span className="text-text-muted font-mono">{agent.model.split(' ')[0]}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Agent Detail & Live Execution Console */}
      <div className="rounded-2xl border border-border bg-surface shadow-xl overflow-hidden">
        {/* Top bar */}
        <div className="bg-surface-elevated px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-tr ${current.color}`}
            >
              {React.createElement(current.icon, { className: 'w-5 h-5' })}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-sm text-text-primary">{current.name}</span>
                <Badge variant="purple" className="text-[10px]">{current.model}</Badge>
              </div>
              <span className="text-xs text-text-muted">{current.role}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRunSimulation}
              disabled={isSimulating}
              className="text-xs font-semibold gap-1.5"
            >
              <Play className="w-3.5 h-3.5 text-accent" />
              <span>{isSimulating ? 'Executing Pipeline...' : 'Run Live Trace'}</span>
            </Button>
          </div>
        </div>

        {/* Console & Description Split */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Agent Overview & Impact */}
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider block mb-1">
                Autonomous Mission
              </span>
              <p className="text-xs text-text-muted leading-relaxed">
                {current.description}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-surface-elevated space-y-2 text-xs">
              <span className="font-bold text-text-primary block">Demonstrated Impact:</span>
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Primary KPI:</span>
                <span className="font-bold font-mono text-accent">{current.metrics}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Hallucination Risk:</span>
                <span className="font-bold font-mono text-emerald-600">0.0% (Grounded Citations)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Inference Latency:</span>
                <span className="font-bold font-mono text-text-primary">&lt;450ms / SKU</span>
              </div>
            </div>
          </div>

          {/* Right: Live Execution Log Terminal */}
          <div className="lg:col-span-2 rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs flex flex-col justify-between min-h-[240px] shadow-inner border border-slate-800">
            <div>
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800 text-[11px] text-slate-400">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Agent Execution Trace • {current.id}</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-emerald-400 font-bold">STREAMING</span>
                </div>
              </div>

              <div className="space-y-1.5 overflow-y-auto max-h-[190px]">
                {simulatedLogs.map((log, i) => (
                  <div key={i} className="leading-relaxed text-slate-300">
                    {log}
                  </div>
                ))}
                {isSimulating && (
                  <div className="text-emerald-400 flex items-center gap-1.5 animate-pulse mt-2">
                    <span>Agent analyzing multimodal tokens...</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
              <span>Model Provider: Enterprise Azure OpenAI / Anthropic</span>
              <span>pgvector RAG Grounded</span>
            </div>
          </div>
        </div>

        {/* 4 Impact Stat Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-border bg-surface-elevated/40 divide-x divide-border text-center py-4">
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-accent font-mono">98.4%</div>
            <div className="text-[11px] text-text-muted">Faster Time-to-Market</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 font-mono">0</div>
            <div className="text-[11px] text-text-muted">Carrier Billing Penalties</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-blue-600 font-mono">99.2%</div>
            <div className="text-[11px] text-text-muted">Marketplace Acceptance</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-purple-600 font-mono">10,000+</div>
            <div className="text-[11px] text-text-muted">SKUs Batch Capacity</div>
          </div>
        </div>
      </div>
    </div>
  );
};

