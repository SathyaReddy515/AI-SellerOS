import React from 'react';
import { mockMetrics } from '../data/mockData';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarChart3, Clock, Zap, ShieldCheck, Activity } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const confidenceData = [
    { name: 'High Confidence (≥90%)', value: 78, color: '#10b981' },
    { name: 'Needs Review (70-90%)', value: 16, color: '#f59e0b' },
    { name: 'Low Confidence (<70%)', value: 6, color: '#ef4444' },
  ];

  const latencyData = [
    { stage: 'Doc Parse', timeMs: 420 },
    { stage: 'Extraction', timeMs: 850 },
    { stage: 'Classification', timeMs: 310 },
    { stage: 'RAG Retrieval', timeMs: 640 },
    { stage: 'Validation', timeMs: 180 },
  ];

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">Catalog Health & AI Telemetry</h1>
          <p className="text-xs text-text-muted mt-0.5">
            Observability metrics covering extraction latency, confidence distributions, and human review rates.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-surface">
          <span className="text-xs font-medium text-text-muted">Automation Efficiency Rate</span>
          <p className="text-3xl font-extrabold text-ai-purple font-mono mt-1">91.4%</p>
          <span className="text-xs text-emerald-400 mt-1 block">8.6% routed to HITL review</span>
        </div>
        <div className="p-5 rounded-2xl border border-border bg-surface">
          <span className="text-xs font-medium text-text-muted">Avg Processing Latency</span>
          <p className="text-3xl font-extrabold text-emerald-400 font-mono mt-1">4.2s / SKU</p>
          <span className="text-xs text-text-muted mt-1 block">Parallel vector chunking</span>
        </div>
        <div className="p-5 rounded-2xl border border-border bg-surface">
          <span className="text-xs font-medium text-text-muted">Catalog Health Index</span>
          <p className="text-3xl font-extrabold text-emerald-400 font-mono mt-1">87 / 100</p>
          <span className="text-xs text-emerald-400 mt-1 block">Amazon & Walmart compliant</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Confidence Distribution Donut Chart */}
        <div className="p-6 rounded-2xl border border-border bg-surface space-y-4">
          <div className="flex items-center space-x-2 border-b border-border pb-3">
            <PieChart className="w-4 h-4 text-ai-purple" />
            <h2 className="text-sm font-semibold text-text-primary">AI Confidence Score Distribution</h2>
          </div>

          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={confidenceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {confidenceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-bold">
              High: 78%
            </div>
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono font-bold">
              Medium: 16%
            </div>
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 font-mono font-bold">
              Low: 6%
            </div>
          </div>
        </div>

        {/* Latency Breakdown Bar Chart */}
        <div className="p-6 rounded-2xl border border-border bg-surface space-y-4">
          <div className="flex items-center space-x-2 border-b border-border pb-3">
            <Activity className="w-4 h-4 text-ai-purple" />
            <h2 className="text-sm font-semibold text-text-primary">Pipeline Stage Latency (ms)</h2>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencyData}>
                <XAxis dataKey="stage" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip />
                <Bar dataKey="timeMs" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs text-text-muted text-center">
            Extraction and RAG semantic chunking constitute 60% of total pipeline latency.
          </p>
        </div>
      </div>
    </div>
  );
};
