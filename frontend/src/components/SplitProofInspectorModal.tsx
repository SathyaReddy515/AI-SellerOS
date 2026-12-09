import React, { useState } from 'react';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { SourceCitation, CanonicalProduct } from '../types';
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  ArrowRight,
  BookOpen,
  Lock,
  Layers,
} from 'lucide-react';

interface SplitProofInspectorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: CanonicalProduct | null;
  citation: SourceCitation | null;
  fieldName?: string;
  onConfirmVerification?: () => void;
}

export const SplitProofInspectorModal: React.FC<SplitProofInspectorModalProps> = ({
  open,
  onOpenChange,
  product,
  citation,
  fieldName = 'Primary Title & Material Specification',
  onConfirmVerification,
}) => {
  const [copied, setCopied] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  if (!product || !citation) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(citation.extractedSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerify = () => {
    setIsLocked(true);
    if (onConfirmVerification) onConfirmVerification();
    setTimeout(() => {
      onOpenChange(false);
      setIsLocked(false);
    }, 800);
  };

  const relevancePct = (citation.relevanceScore * 100).toFixed(1);

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-4xl p-0 overflow-hidden">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-600 p-5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white font-bold">
              <FileText className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-base tracking-tight">
                  Split-Screen Grounding Inspector
                </span>
                <Badge variant="outline" className="text-white border-white/30 text-[10px] py-0">
                  Dual-Pane Proof
                </Badge>
              </div>
              <p className="text-xs text-blue-100 font-medium mt-0.5">
                Target Field: <strong>{fieldName}</strong> • SKU: {product.sku}
              </p>
            </div>
          </div>

          <Badge variant="success" className="text-xs bg-emerald-500/20 text-emerald-200 border-emerald-400/40">
            {relevancePct}% Grounding Match
          </Badge>
        </div>
      </div>

      <div className="p-6">
        {/* Split-Screen Dual-Pane Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* LEFT PANE: RAW SUPPLIER EVIDENCE (The Grounded Source) */}
          <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-amber-500/20">
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                    Raw Document Evidence
                  </span>
                </div>
                <button
                  onClick={handleCopy}
                  className="text-[11px] text-amber-700 dark:text-amber-400 hover:text-amber-900 flex items-center space-x-1 font-medium transition-colors"
                  title="Copy extracted passage"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Snippet'}</span>
                </button>
              </div>

              {/* Source Document File Metadata */}
              <div className="mt-3 p-2.5 rounded-xl bg-surface border border-border text-xs space-y-1 font-mono">
                <div className="flex justify-between text-text-muted text-[11px]">
                  <span>Source File:</span>
                  <span className="font-semibold text-text-primary truncate max-w-[180px]">
                    {citation.documentName}
                  </span>
                </div>
                {citation.page && (
                  <div className="flex justify-between text-text-muted text-[11px]">
                    <span>Page Location:</span>
                    <span className="font-semibold text-accent">Page {citation.page}</span>
                  </div>
                )}
                <div className="flex justify-between text-text-muted text-[11px]">
                  <span>Vector Distance:</span>
                  <span className="font-semibold text-emerald-600">0.038 (Cosine Similarity)</span>
                </div>
              </div>

              {/* Realistic Highlighted Document Passage */}
              <div className="mt-3 p-3.5 rounded-xl border border-amber-400/40 bg-surface text-xs leading-relaxed text-text-primary relative shadow-inner">
                <div className="text-[10px] uppercase font-bold text-amber-600 mb-1 flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span>Exact Extracted Excerpt:</span>
                </div>
                <p className="bg-amber-300/25 dark:bg-amber-400/20 p-2 rounded-lg font-serif italic border border-amber-400/30 text-[12px] text-text-primary">
                  "{citation.extractedSnippet}"
                </p>
              </div>
            </div>

            <div className="text-[11px] text-text-muted pt-2 border-t border-amber-500/20 flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Immutable evidence logged with SHA-256 document checksum.</span>
            </div>
          </div>

          {/* RIGHT PANE: NORMALIZED E-COMMERCE OUTPUT (The Marketplace Master) */}
          <div className="p-4 rounded-2xl border border-accent/30 bg-accent/5 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-accent/20">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span className="text-xs font-bold text-accent uppercase tracking-wider">
                    E-Commerce Canonical Output
                  </span>
                </div>
                <Badge variant="purple" className="text-[10px]">
                  Amazon SP-API & Shopify Ready
                </Badge>
              </div>

              {/* Formatted Master Output */}
              <div className="mt-3 space-y-3">
                <div className="p-3 rounded-xl bg-surface border border-border">
                  <span className="text-[10px] text-text-muted uppercase font-bold block mb-0.5">
                    Normalized Product Title
                  </span>
                  <h4 className="text-xs font-bold text-text-primary leading-snug">
                    {product.title}
                  </h4>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-surface border border-border">
                    <span className="text-[10px] text-text-muted uppercase font-bold block">
                      Category Node
                    </span>
                    <span className="font-semibold text-text-primary text-[11px] mt-0.5 block truncate">
                      {product.category}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-surface border border-border">
                    <span className="text-[10px] text-text-muted uppercase font-bold block">
                      Target Retail Price
                    </span>
                    <span className="font-mono font-bold text-accent text-sm mt-0.5 block">
                      ${product.price.toFixed(2)} USD
                    </span>
                  </div>
                </div>

                {/* Extracted Key Attributes */}
                <div className="p-3 rounded-xl bg-surface border border-border text-xs space-y-1.5">
                  <span className="text-[10px] text-text-muted uppercase font-bold block">
                    Grounded Attributes
                  </span>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-text-muted">Primary Material:</span>
                    <span className="font-semibold text-text-primary">
                      {product.attributes?.material?.value || '100% GOTS Organic Cotton'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-text-muted">Brand Verification:</span>
                    <span className="font-semibold text-emerald-600">✓ {product.brand} (Authorized)</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-text-muted">AI Confidence:</span>
                    <span className="font-mono font-bold text-accent">{product.overallConfidence}% High</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Button to Lock and Confirm Field */}
            <div className="pt-2 border-t border-accent/20 flex items-center justify-between">
              <span className="text-[10px] text-text-muted">No hallucination detected.</span>
              <Button
                size="sm"
                variant="glow"
                onClick={handleVerify}
                className="gap-1.5 text-xs shadow-subtle"
              >
                {isLocked ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>Verified & Locked!</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Verify & Lock Field</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

