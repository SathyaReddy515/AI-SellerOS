import React from 'react';
import { useCatalogContext } from '../context/CatalogContext';
import { useProject } from '../context/ProjectContext';
import { useReview } from '../context/ReviewContext';
import {
  Sparkles,
  ShieldAlert,
  Clock,
  Zap,
  TrendingUp,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Layers,
  XCircle,
} from 'lucide-react';

interface DashboardPageProps {
  onNavigate: (pageId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { activeProject } = useProject();
  const { products, catalogs } = useCatalogContext();
  const { pendingQueue, acceptedList, rejectedList } = useReview();

  const totalProducts = products.length;
  const readyProducts = products.filter((p) => p.validationStatus === 'PASS').length;
  const needsReviewProducts = pendingQueue.length;
  const warningCount = Math.max(0, totalProducts - readyProducts - products.filter((p) => p.validationStatus === 'REVIEW_REQUIRED').length);

  const pct = (count: number) => (totalProducts > 0 ? ((count / totalProducts) * 100).toFixed(1) : '0.0');
  const readyPercent = pct(readyProducts);
  const warningPercent = pct(warningCount);
  const reviewPercent = pct(products.filter((p) => p.validationStatus === 'REVIEW_REQUIRED').length);

  // Dynamic hours saved: 8 min/product manual vs 45 sec/product AI = 7.25 min saved/product
  const hoursSaved = ((totalProducts * 7.25) / 60).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl border border-border bg-gradient-to-r from-surface via-surface-elevated to-accent/10 flex flex-wrap items-center justify-between gap-4 shadow-subtle">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold text-accent uppercase tracking-wider bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
              {activeProject?.type || 'Workspace'} • {activeProject?.status || 'ACTIVE'}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            {activeProject?.name || 'Project Workspace Overview'}
          </h1>
          <p className="text-xs text-text-muted">
            {activeProject?.description || 'Isolated project workspace'} — managing{' '}
            <span className="font-semibold text-text-primary">{totalProducts} active products</span> across{' '}
            <span className="font-semibold text-text-primary">{catalogs.length} supplier catalogs</span>.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={() => onNavigate('catalogs')}
            className="px-4 py-2.5 bg-accent text-white text-xs font-semibold rounded-xl hover:bg-accent-hover transition-colors shadow-subtle flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Upload Supplier Catalog</span>
          </button>
          <button
            onClick={() => onNavigate('ecommerce-mapping')}
            className="px-4 py-2.5 bg-surface border border-border hover:border-accent text-text-primary text-xs font-semibold rounded-xl transition-colors flex items-center space-x-2"
          >
            <Layers className="w-4 h-4 text-accent" />
            <span>E-commerce Mapping</span>
          </button>
          <button
            onClick={() => onNavigate('review-queue')}
            className="px-4 py-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-500/20 text-xs font-semibold rounded-xl transition-colors flex items-center space-x-2"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>AI Review ({needsReviewProducts})</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Catalog Products */}
        <div className="p-5 rounded-2xl border border-border bg-surface hover:border-accent/40 transition-all shadow-subtle">
          <div className="flex items-center justify-between text-text-muted mb-2">
            <span className="text-xs font-medium">Total Products</span>
            <Layers className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-extrabold text-text-primary font-mono">
            {totalProducts.toLocaleString()}
          </div>
          <p className="text-xs text-emerald-500 mt-1 flex items-center">
            <TrendingUp className="w-3.5 h-3.5 mr-1" /> Synchronized in Master Catalog
          </p>
        </div>

        {/* Ready & Verified */}
        <div className="p-5 rounded-2xl border border-border bg-surface hover:border-emerald-500/40 transition-all shadow-subtle">
          <div className="flex items-center justify-between text-text-muted mb-2">
            <span className="text-xs font-medium">Marketplace Ready</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-500 font-mono">
            {readyProducts.toLocaleString()}
          </div>
          <p className="text-xs text-text-muted mt-1">{readyPercent}% catalog completeness</p>
        </div>

        {/* Actionable Review Required */}
        <div
          onClick={() => onNavigate('review-queue')}
          className="p-5 rounded-2xl border border-rose-500/30 bg-rose-500/5 hover:border-rose-500/60 transition-all cursor-pointer group shadow-subtle"
        >
          <div className="flex items-center justify-between text-text-muted mb-2">
            <span className="text-xs font-semibold text-rose-500">Needs Attention</span>
            <AlertTriangle className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-extrabold text-rose-500 font-mono">
            {needsReviewProducts}
          </div>
          <p className="text-xs text-rose-500 mt-1 flex items-center font-medium">
            Escalated to Human Review <ArrowRight className="w-3 h-3 ml-1" />
          </p>
        </div>

        {/* Time Saved & Automation */}
        <div className="p-5 rounded-2xl border border-border bg-surface hover:border-accent/40 transition-all shadow-subtle">
          <div className="flex items-center justify-between text-text-muted mb-2">
            <span className="text-xs font-medium">Est. Hours Saved</span>
            <Clock className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-extrabold text-text-primary font-mono">
            {hoursSaved} hrs
          </div>
          <p className="text-xs text-accent mt-1 flex items-center font-medium">
            <Zap className="w-3.5 h-3.5 mr-1" /> 91.4% Automation Rate
          </p>
        </div>
      </div>

      {/* Health & Attention Required Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Catalog Health Breakdown */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-border bg-surface space-y-6 shadow-subtle">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="text-base font-semibold text-text-primary">Catalog Health Index</h2>
              <p className="text-xs text-text-muted">Overall listing quality score based on Amazon & Walmart validation rules</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-extrabold text-emerald-500 font-mono">92 / 100</span>
              <span className="text-xs text-text-muted block">Health Rating: Optimal</span>
            </div>
          </div>

          {/* Health Score Bars */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span className="text-emerald-500">Ready & Grounded ({readyProducts})</span>
                <span className="text-text-muted">{readyPercent}%</span>
              </div>
              <div className="w-full bg-surface-elevated rounded-full h-2.5 overflow-hidden border border-border">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${readyPercent}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span className="text-amber-500">Incomplete / Warnings ({warningCount})</span>
                <span className="text-text-muted">{warningPercent}%</span>
              </div>
              <div className="w-full bg-surface-elevated rounded-full h-2.5 overflow-hidden border border-border">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${warningPercent}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span className="text-rose-500">Escalated to Review ({needsReviewProducts})</span>
                <span className="text-text-muted">{reviewPercent}%</span>
              </div>
              <div className="w-full bg-surface-elevated rounded-full h-2.5 overflow-hidden border border-border">
                <div className="bg-rose-500 h-full rounded-full" style={{ width: `${reviewPercent}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border text-xs">
              <button
                onClick={() => onNavigate('accepted-products')}
                className="p-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 flex items-center justify-between transition-colors"
              >
                <span className="font-semibold text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Accepted ({acceptedList.length})
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('rejected-products')}
                className="p-3 rounded-xl border border-rose-500/25 bg-rose-500/5 hover:bg-rose-500/10 flex items-center justify-between transition-colors"
              >
                <span className="font-semibold text-rose-500 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" /> Rejected ({rejectedList.length})
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-rose-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Attention Required Callout */}
        <div className="p-6 rounded-2xl border border-rose-500/30 bg-surface flex flex-col justify-between space-y-4 shadow-subtle">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-rose-500">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="text-sm font-semibold">Attention Required</h3>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              {needsReviewProducts} items require human review before publishing to Amazon US due to low extraction confidence or missing mandatory attributes.
            </p>
            <div className="p-3 rounded-xl bg-surface-elevated border border-border space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-text-muted">Low Material Confidence:</span>
                <span className="font-mono text-rose-500 font-bold">1 SKU</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Missing Hydrostatic Rating:</span>
                <span className="font-mono text-amber-500 font-bold">1 SKU</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Unit Standardization:</span>
                <span className="font-mono text-text-primary">1 SKU</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('review-queue')}
            className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center space-x-2 shadow-subtle"
          >
            <span>Launch HITL Review Queue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
