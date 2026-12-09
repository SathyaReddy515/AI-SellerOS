import React from 'react';
import { SourceCitation } from '../types';
import { X, FileText, ExternalLink, CheckCircle, ShieldCheck } from 'lucide-react';

interface SourceCitationDrawerProps {
  citation: SourceCitation | null;
  isOpen: boolean;
  onClose: () => void;
  fieldName?: string;
}

export const SourceCitationDrawer: React.FC<SourceCitationDrawerProps> = ({
  citation,
  isOpen,
  onClose,
  fieldName,
}) => {
  if (!isOpen || !citation) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end">
      <div
        className="w-full max-w-md bg-surface border-l border-border h-full shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out"
        role="dialog"
        aria-modal="true"
        aria-labelledby="source-drawer-title"
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface-elevated">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-ai-purple" />
            <h3 id="source-drawer-title" className="text-sm font-semibold text-text-primary">
              Source Evidence Inspection
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-text-muted hover:text-text-primary hover:bg-border transition-colors"
            aria-label="Close inspection drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {fieldName && (
            <div className="bg-ai-glow p-3 rounded-lg border border-ai-purple/30">
              <span className="text-xs text-ai-purple font-medium uppercase tracking-wider block">Target AI Field</span>
              <span className="text-sm font-semibold text-text-primary">{fieldName}</span>
            </div>
          )}

          {/* Document Metadata Card */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Document Details</h4>
            <div className="p-4 rounded-xl border border-border bg-surface-elevated space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">Document Name:</span>
                <span className="text-xs font-medium text-text-primary font-mono">{citation.documentName}</span>
              </div>
              {citation.page && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">Page Location:</span>
                  <span className="text-xs font-medium text-text-primary">Page {citation.page}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">RAG Semantic Match Score:</span>
                <span className="text-xs font-semibold text-emerald-400 font-mono">
                  {(citation.relevanceScore * 100).toFixed(1)}% match
                </span>
              </div>
            </div>
          </div>

          {/* Extracted Evidence Passage */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Grounding Passage</h4>
            <div className="p-4 rounded-xl border border-ai-purple/30 bg-ai-purple/5 text-sm text-text-primary font-mono leading-relaxed relative">
              <div className="absolute top-2 right-2 text-ai-purple opacity-40">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <p>"{citation.extractedSnippet}"</p>
            </div>
          </div>

          {/* Verification Callout */}
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-300 space-y-1">
            <div className="flex items-center space-x-1.5 font-medium">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Grounded Verification Guarantee</span>
            </div>
            <p className="text-emerald-400/80">
              This field was validated against official supplier documentation to prevent unsupported AI claims.
            </p>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-border bg-surface-elevated flex justify-between items-center">
          <span className="text-xs text-text-muted">Doc ID: {citation.documentId}</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-accent text-white text-xs font-medium rounded-lg hover:bg-accent-hover transition-colors"
          >
            Done Inspecting
          </button>
        </div>
      </div>
    </div>
  );
};
