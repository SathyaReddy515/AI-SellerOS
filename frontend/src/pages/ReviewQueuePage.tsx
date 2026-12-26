import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  FileText,
  ArrowRight,
  Filter,
  Check,
  RotateCcw,
  Clock,
  User,
  History,
  Sparkles,
  AlertTriangle,
  ChevronRight,
  Search,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { SourceCitationDrawer } from '../components/SourceCitationDrawer';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { useReview } from '../context/ReviewContext';
import { useProject } from '../context/ProjectContext';
import { SourceCitation, ReviewQueueItem } from '../types';

interface ReviewQueuePageProps {
  initialTab?: 'pending' | 'accepted' | 'rejected' | 'history';
}

export const ReviewQueuePage: React.FC<ReviewQueuePageProps> = ({ initialTab = 'pending' }) => {
  const { activeProject } = useProject();
  const {
    pendingQueue,
    acceptedList,
    rejectedList,
    reviewHistory,
    approveReview,
    rejectReview,
    bulkApproveReviews,
    reopenReview,
    isProcessing,
    error,
    clearError,
  } = useReview();

  const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'rejected' | 'history'>(initialTab);

  // Sync tab when sidebar navigation changes initialTab
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [activeCitation, setActiveCitation] = useState<SourceCitation | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING'>('ALL');

  // Inline edit state for overriding values
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editOverrideValue, setEditOverrideValue] = useState<string>('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleApprove = async (item: ReviewQueueItem, override?: string) => {
    await approveReview(item.id, override);
    setEditingTaskId(null);
    showToast(`✓ Approved ${item.fieldName} for SKU "${item.sku}". Product updated & moved to Accepted.`);
  };

  const handleReject = async (item: ReviewQueueItem) => {
    await rejectReview(item.id, 'Operator rejected AI suggestion; retained supplier original specification.');
    showToast(`✕ Rejected AI value for SKU "${item.sku}". Recorded in Rejected collection.`);
  };

  const handleBulkApprove = async () => {
    const ids = pendingQueue.map((item) => item.id);
    await bulkApproveReviews(ids);
    showToast(`✓ Bulk approved all ${ids.length} pending review items!`);
  };

  const filteredPending = pendingQueue.filter((item) => {
    const matchesSearch =
      item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.fieldName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === 'ALL' || item.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-2xl border border-emerald-500/40 bg-surface shadow-2xl animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="text-xs font-semibold text-text-primary">{toastMessage}</span>
        </div>
      )}

      {/* Error Alert Banner */}
      {error && (
        <div className="p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
          <button onClick={clearError} className="underline font-semibold ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="p-6 rounded-3xl border border-border bg-gradient-to-br from-surface to-accent/5 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <h1 className="text-xl font-bold tracking-tight text-text-primary">
              Human-in-the-Loop AI Review & Decision Station
            </h1>
            <Badge variant="purple" className="text-xs">
              Project: {activeProject?.name || 'Active Workspace'}
            </Badge>
          </div>
          <p className="text-xs text-text-muted">
            All approvals, overrides, and rejections are persisted directly to the project database. Decisions permanently remove items from pending queues.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          {activeTab === 'pending' && pendingQueue.length > 0 && (
            <Button
              variant="glow"
              size="sm"
              onClick={handleBulkApprove}
              disabled={isProcessing}
              className="text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Bulk Approve All ({pendingQueue.length})</span>
            </Button>
          )}

          <div className="px-3.5 py-1.5 rounded-xl border border-border bg-surface text-xs font-medium font-mono text-text-secondary">
            {acceptedList.length} Accepted • {rejectedList.length} Rejected
          </div>
        </div>
      </div>

      {/* 2. Workflow Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-border pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 ${
            activeTab === 'pending'
              ? 'bg-accent text-white shadow-glow-ai'
              : 'bg-surface border border-border text-text-muted hover:text-text-primary'
          }`}
        >
          <span>Pending Review Queue</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${activeTab === 'pending' ? 'bg-white/20 text-white' : 'bg-rose-500/10 text-rose-500 font-bold'}`}>
            {pendingQueue.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('accepted')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 ${
            activeTab === 'accepted'
              ? 'bg-accent text-white shadow-glow-ai'
              : 'bg-surface border border-border text-text-muted hover:text-text-primary'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>Accepted Products</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${activeTab === 'accepted' ? 'bg-white/20 text-white' : 'bg-surface-elevated text-text-muted'}`}>
            {acceptedList.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('rejected')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 ${
            activeTab === 'rejected'
              ? 'bg-accent text-white shadow-glow-ai'
              : 'bg-surface border border-border text-text-muted hover:text-text-primary'
          }`}
        >
          <XCircle className="w-3.5 h-3.5 text-rose-500" />
          <span>Rejected Products</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${activeTab === 'rejected' ? 'bg-white/20 text-white' : 'bg-surface-elevated text-text-muted'}`}>
            {rejectedList.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 ${
            activeTab === 'history'
              ? 'bg-accent text-white shadow-glow-ai'
              : 'bg-surface border border-border text-text-muted hover:text-text-primary'
          }`}
        >
          <History className="w-3.5 h-3.5 text-accent" />
          <span>Review Audit History</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${activeTab === 'history' ? 'bg-white/20 text-white' : 'bg-surface-elevated text-text-muted'}`}>
            {reviewHistory.length}
          </span>
        </button>
      </div>

      {/* 3. TAB CONTENT */}

      {/* TAB 1: PENDING REVIEW QUEUE */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative min-w-[260px]">
              <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search pending reviews, SKU, field..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-border bg-surface text-xs text-text-primary focus:outline-none focus:border-accent"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-text-muted">Severity:</span>
              <div className="flex rounded-xl border border-border bg-surface p-0.5 text-xs">
                {(['ALL', 'CRITICAL', 'WARNING'] as const).map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setSeverityFilter(sev)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                      severityFilter === sev ? 'bg-accent text-white' : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredPending.length === 0 ? (
            <div className="p-12 text-center rounded-3xl border border-border bg-surface space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h2 className="text-base font-bold text-text-primary">Review Queue Cleared!</h2>
              <p className="text-xs text-text-muted max-w-sm mx-auto">
                No items require human verification for project "{activeProject?.name}". All catalog attributes meet straight-through confidence thresholds.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPending.map((item) => {
                const isEditing = editingTaskId === item.id;

                return (
                  <div
                    key={item.id}
                    className="p-6 rounded-2xl border border-border bg-surface hover:border-accent/40 transition-all space-y-4 shadow-subtle"
                  >
                    {/* Top Item Info Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                            {item.severity}
                          </span>
                          <h3 className="text-sm font-semibold text-text-primary">{item.productName}</h3>
                        </div>
                        <p className="text-xs text-text-muted font-mono">
                          SKU: {item.sku} • Category: {item.category} • Field: <strong className="text-text-primary">{item.fieldName}</strong>
                        </p>
                      </div>
                      <ConfidenceBadge confidence={item.confidence} level={item.confidenceLevel} />
                    </div>

                    {/* Reason For Escalation */}
                    <div className="p-3.5 rounded-xl bg-surface-elevated border border-border text-xs text-text-primary space-y-1">
                      <span className="text-[10px] font-semibold text-rose-500 uppercase tracking-wider block">
                        Why AI Escalated This Attribute
                      </span>
                      <p className="text-text-secondary leading-relaxed">{item.issueReason}</p>
                    </div>

                    {/* Actionable Comparison Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Current / Supplier Value */}
                      <div className="p-4 rounded-xl border border-border bg-surface-elevated/40 space-y-1">
                        <span className="text-[10px] font-semibold text-text-muted uppercase">Supplier Original Value</span>
                        <p className="font-mono text-text-primary font-medium">{item.currentValue || 'Unspecified / Missing'}</p>
                      </div>

                      {/* AI Grounded Suggestion / Override Form */}
                      <div className="p-4 rounded-xl border border-accent/30 bg-accent/5 space-y-2">
                        <span className="text-[10px] font-semibold text-accent uppercase block">
                          AI RAG Suggested Value
                        </span>

                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editOverrideValue}
                              onChange={(e) => setEditOverrideValue(e.target.value)}
                              className="w-full p-2 rounded-lg border border-accent bg-surface font-mono text-text-primary text-xs"
                            />
                            <div className="flex items-center space-x-2">
                              <Button
                                size="xs"
                                variant="glow"
                                onClick={() => handleApprove(item, editOverrideValue)}
                                className="bg-accent text-white"
                              >
                                Save & Approve Override
                              </Button>
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => setEditingTaskId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="font-mono text-accent font-semibold">{item.aiSuggestion}</p>
                        )}
                      </div>
                    </div>

                    {/* Citation & Action Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
                      {item.sources && item.sources.length > 0 ? (
                        <button
                          onClick={() => {
                            setActiveCitation(item.sources[0]);
                            setDrawerOpen(true);
                          }}
                          className="inline-flex items-center space-x-1.5 text-xs text-accent hover:underline font-mono"
                        >
                          <FileText className="w-4 h-4" />
                          <span>Inspect Evidence: {item.sources[0].documentName} (Page {item.sources[0].page})</span>
                        </button>
                      ) : (
                        <span className="text-text-muted text-xs">Extracted via Multimodal Document Pipeline</span>
                      )}

                      <div className="flex items-center space-x-2 ml-auto">
                        {!isEditing && (
                          <button
                            onClick={() => {
                              setEditingTaskId(item.id);
                              setEditOverrideValue(item.aiSuggestion);
                            }}
                            className="px-3 py-1.5 rounded-xl border border-border bg-surface hover:bg-surface-elevated text-text-muted hover:text-text-primary text-xs transition-colors"
                          >
                            Edit Manually
                          </button>
                        )}

                        <button
                          onClick={() => handleReject(item)}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-xl border border-border bg-surface-elevated hover:bg-red-500/10 hover:text-red-600 text-text-primary text-xs font-medium transition-colors"
                        >
                          Reject Suggestion
                        </button>

                        <button
                          onClick={() => handleApprove(item)}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-xl bg-accent hover:bg-accent/90 text-white text-xs font-semibold transition-colors flex items-center space-x-1.5 shadow-sm"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Approve AI Value</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACCEPTED PRODUCTS */}
      {activeTab === 'accepted' && (
        <Card className="border-border shadow-md">
          <CardHeader className="border-b border-border bg-surface-elevated/40 pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Accepted & Validated Products ({acceptedList.length})</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Products with approved AI attribute extractions and passed compliance checks
                </CardDescription>
              </div>
              <Badge variant="success" className="text-[10px]">
                Ready for Channels
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {acceptedList.length === 0 ? (
              <div className="p-12 text-center text-text-muted text-xs">
                No products have been accepted yet. Approve pending review items to populate this list.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface-elevated border-b border-border text-text-muted font-medium">
                    <tr>
                      <th className="p-3">Product SKU & Title</th>
                      <th className="p-3">Approved Field</th>
                      <th className="p-3">Original Value</th>
                      <th className="p-3">Approved Value</th>
                      <th className="p-3">Verified By</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {acceptedList.map((rec) => (
                      <tr key={rec.id} className="hover:bg-surface-elevated/50 transition-colors">
                        <td className="p-3">
                          <span className="font-bold text-text-primary block line-clamp-1">{rec.productName}</span>
                          <span className="font-mono text-[10px] text-text-muted">{rec.sku}</span>
                        </td>
                        <td className="p-3 font-semibold text-text-primary">{rec.fieldName}</td>
                        <td className="p-3 font-mono text-text-muted line-clamp-1">{rec.originalValue || 'Unspecified'}</td>
                        <td className="p-3 font-mono text-emerald-600 font-semibold">{rec.approvedValue}</td>
                        <td className="p-3 text-text-muted">
                          <span className="block text-[11px] text-text-secondary">{rec.approvedBy}</span>
                          <span className="block text-[10px]">{rec.approvedAt}</span>
                        </td>
                        <td className="p-3 text-right">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => {
                              reopenReview(rec.id, 'accepted');
                              showToast(`Reopened "${rec.sku}" for re-review in Pending Queue`);
                            }}
                            className="gap-1 text-[11px]"
                            title="Reopen item into Pending Review Queue"
                          >
                            <RotateCcw className="w-3 h-3 text-accent" />
                            <span>Re-Review</span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* TAB 3: REJECTED PRODUCTS */}
      {activeTab === 'rejected' && (
        <Card className="border-border shadow-md">
          <CardHeader className="border-b border-border bg-surface-elevated/40 pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-500" />
                  <span>Rejected Products & Overrides ({rejectedList.length})</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  AI suggestions rejected by catalog operator; original supplier specifications retained
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-[10px] text-rose-500 border-rose-500/30">
                Supplier Value Preserved
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {rejectedList.length === 0 ? (
              <div className="p-12 text-center text-text-muted text-xs">
                No rejected products. All evaluated items were accepted.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface-elevated border-b border-border text-text-muted font-medium">
                    <tr>
                      <th className="p-3">Product SKU & Title</th>
                      <th className="p-3">Field</th>
                      <th className="p-3">Retained Original</th>
                      <th className="p-3">Rejected AI Value</th>
                      <th className="p-3">Rejection Reason</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rejectedList.map((rec) => (
                      <tr key={rec.id} className="hover:bg-surface-elevated/50 transition-colors">
                        <td className="p-3">
                          <span className="font-bold text-text-primary block line-clamp-1">{rec.productName}</span>
                          <span className="font-mono text-[10px] text-text-muted">{rec.sku}</span>
                        </td>
                        <td className="p-3 font-semibold text-text-primary">{rec.fieldName}</td>
                        <td className="p-3 font-mono text-emerald-600 font-semibold">{rec.originalValue || 'Retained'}</td>
                        <td className="p-3 font-mono text-rose-500 line-clamp-1 line-through">{rec.rejectedAiValue}</td>
                        <td className="p-3 text-text-muted text-[11px] max-w-[200px] line-clamp-2">{rec.reason}</td>
                        <td className="p-3 text-right">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => {
                              reopenReview(rec.id, 'rejected');
                              showToast(`Reopened "${rec.sku}" for re-evaluation in Pending Queue`);
                            }}
                            className="gap-1 text-[11px]"
                          >
                            <RotateCcw className="w-3 h-3 text-accent" />
                            <span>Re-Evaluate</span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* TAB 4: REVIEW AUDIT HISTORY */}
      {activeTab === 'history' && (
        <Card className="border-border shadow-md">
          <CardHeader className="border-b border-border bg-surface-elevated/40 pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <History className="w-4 h-4 text-accent" />
                  <span>Human-in-the-Loop Audit Trail ({reviewHistory.length} Decisions)</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Immutable chronological audit record of all operator actions, overrides, and approvals
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-[10px]">
                Tamper-Evident Ledger
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {reviewHistory.length === 0 ? (
              <div className="p-12 text-center text-text-muted text-xs">
                No review history recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface-elevated border-b border-border text-text-muted font-medium">
                    <tr>
                      <th className="p-3">Timestamp</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">Product / SKU</th>
                      <th className="p-3">Attribute</th>
                      <th className="p-3">Resolved Value</th>
                      <th className="p-3">Operator</th>
                      <th className="p-3">Audit Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {reviewHistory.map((h) => (
                      <tr key={h.id} className="hover:bg-surface-elevated/50 transition-colors">
                        <td className="p-3 font-mono text-[11px] text-text-muted">{h.reviewedAt}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                              h.action === 'APPROVED'
                                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                                : h.action === 'REJECTED'
                                ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                : 'bg-purple-500/10 text-purple-600 border border-purple-500/20'
                            }`}
                          >
                            {h.action}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-text-primary block line-clamp-1">{h.productName}</span>
                          <span className="font-mono text-[10px] text-text-muted">{h.sku}</span>
                        </td>
                        <td className="p-3 font-medium text-text-primary">{h.fieldName}</td>
                        <td className="p-3 font-mono text-accent font-semibold">{h.resolvedValue}</td>
                        <td className="p-3 text-text-secondary">{h.reviewedBy}</td>
                        <td className="p-3 text-text-muted text-[11px] max-w-[220px] line-clamp-1">{h.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Source Citation Inspection Drawer */}
      <SourceCitationDrawer
        citation={activeCitation}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};
