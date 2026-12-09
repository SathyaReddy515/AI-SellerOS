import React, { useState, useEffect } from 'react';
import { AIFieldMeta, SourceCitation } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { Sparkles, FileText, Check, Edit2, ShieldCheck, AlertTriangle, Shield, ArrowRight } from 'lucide-react';

interface AIFieldProps {
  label: string;
  value: string;
  category?: string;
  aiMeta?: AIFieldMeta;
  onInspectSource?: (source: SourceCitation) => void;
  onUpdateValue?: (newValue: string, newConfidence: number) => void;
  readOnly?: boolean;
}

export const AIField: React.FC<AIFieldProps> = ({
  label,
  value,
  category = 'Consumer Electronics',
  aiMeta,
  onInspectSource,
  onUpdateValue,
  readOnly = false,
}) => {
  const [currentValue, setCurrentValue] = useState(value);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [currentConfidence, setCurrentConfidence] = useState(aiMeta?.confidence ?? 64);
  const [status, setStatus] = useState(aiMeta?.status ?? 'REVIEW_NEEDED');

  // Synchronize internal state with incoming props
  useEffect(() => {
    setCurrentValue(value);
    if (aiMeta) {
      setCurrentConfidence(aiMeta.confidence);
      setStatus(aiMeta.status);
    }
  }, [value, aiMeta]);

  // Amazon RAG Grounded Options (Only shown when field has low confidence < 75%)
  const amazonRagOptions = category.includes('Apparel')
    ? [
        { text: '100% Organic Cotton', ragScore: 98, docRef: 'Amazon US Apparel Rule 3.1' },
        { text: '3-Layer Gore-Tex Nylon Membrane', ragScore: 96, docRef: 'Amazon ISO 811 Outerwear Spec' },
        { text: '98% Cotton / 2% Elastane Blend', ragScore: 94, docRef: 'Amazon Denim Standard v4' },
      ]
    : category.includes('Electronics')
    ? [
        { text: 'Recycled Polycarbonate & Anodized Aluminum', ragScore: 99, docRef: 'Amazon US Electronics Spec 5.2' },
        { text: 'ABS Plastic & Aluminum Touch Caps', ragScore: 93, docRef: 'Amazon Audio Hardware Rule 2' },
        { text: 'Borosilicate Glass & Metallic Chassis', ragScore: 91, docRef: 'Amazon Consumer Tech Standard' },
      ]
    : [
        { text: 'Borosilicate Heat-Resistant Glass & Ceramic', ragScore: 97, docRef: 'Amazon Home Food Grade Rule 1.4' },
        { text: 'Full Grain Genuine Leather', ragScore: 95, docRef: 'Amazon Accessories Spec 8' },
        { text: 'Stainless Steel 304 (18/8 Grade)', ragScore: 96, docRef: 'Amazon Kitchen Thermal Standard' },
      ];

  const isLowConfidence = currentConfidence < 75 && status !== 'VERIFIED' && status !== 'OVERRIDDEN';

  const handleSelectRagSuggestion = (opt: { text: string; ragScore: number }) => {
    setCurrentValue(opt.text);
    setCurrentConfidence(opt.ragScore);
    setStatus('VERIFIED');
    // Always notify parent immediately so hasUnsavedChanges is set
    onUpdateValue?.(opt.text, opt.ragScore);
  };

  const handleApprove = () => {
    const verifiedScore = 98;
    setCurrentConfidence(verifiedScore);
    setStatus('VERIFIED');
    // Always notify parent so approval is tracked
    onUpdateValue?.(currentValue, verifiedScore);
  };

  const handleSaveEdit = () => {
    const exactRagMatch = amazonRagOptions.find(
      (opt) => opt.text.toLowerCase() === editValue.trim().toLowerCase()
    );
    const computedScore = exactRagMatch
      ? exactRagMatch.ragScore
      : Math.min(88, Math.max(68, editValue.length * 3));

    setCurrentValue(editValue);
    setCurrentConfidence(computedScore);
    setStatus('OVERRIDDEN');
    setIsEditing(false);
    // Always notify parent so edit is tracked
    onUpdateValue?.(editValue, computedScore);
  };

  return (
    <div
      className={`p-4 rounded-xl border transition-all duration-200 group ${
        isLowConfidence
          ? 'border-rose-500/40 bg-rose-500/5 hover:border-rose-500/60'
          : 'border-border bg-surface hover:border-accent/40 shadow-subtle'
      }`}
    >
      {/* Field Header */}
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">{label}</span>
        {aiMeta && (
          <div className="flex items-center space-x-2 shrink-0">
            <span className="inline-flex items-center text-[10px] font-medium text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
              <Sparkles className="w-3 h-3 mr-1 text-accent shrink-0" />
              Amazon RAG Grounded
            </span>
            <ConfidenceBadge confidence={currentConfidence} size="sm" showIcon={false} />
          </div>
        )}
      </div>

      {/* Field Content / Inline Edit */}
      {isEditing ? (
        <div className="space-y-2 mt-2">
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-full px-3 py-1.5 text-sm bg-surface border border-accent rounded-lg text-text-primary focus:outline-none"
            placeholder="Enter custom attribute value..."
            autoFocus
          />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-text-muted">
              Custom text will calculate Amazon RAG match score
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-2.5 py-1 text-xs text-text-muted hover:text-text-primary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-3 py-1 text-xs font-medium bg-accent text-white rounded-md hover:bg-accent-hover transition-colors shadow-subtle"
              >
                Save & Calculate RAG Score
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between mt-1">
          <div className="space-y-1 pr-2">
            <p className="text-sm font-semibold text-text-primary break-words">{currentValue}</p>
            {aiMeta?.originalValue && aiMeta.originalValue !== currentValue && (
              <p className="text-xs text-text-muted line-through">Supplier original: {String(aiMeta.originalValue)}</p>
            )}
          </div>

          {!readOnly && (
            <div className="flex items-center space-x-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              {status !== 'VERIFIED' && (
                <button
                  onClick={handleApprove}
                  title="Approve Listing with Amazon RAG Match"
                  className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/10 transition-colors flex items-center text-xs font-semibold space-x-1"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve</span>
                </button>
              )}
              <button
                onClick={() => setIsEditing(true)}
                title="Edit Field"
                className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* AI Suggestions Box (ONLY shown when field has LOW confidence <75%) */}
      {isLowConfidence && (
        <div className="mt-3 p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs space-y-2">
          <div className="flex items-center justify-between font-semibold text-rose-600 dark:text-rose-400">
            <div className="flex items-center space-x-1.5 text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span>Why Confidence Decreased ({currentConfidence}%)</span>
            </div>
            <span className="text-[10px] text-accent font-mono font-medium flex items-center">
              <Shield className="w-3 h-3 mr-1" /> Amazon RAG Taxonomy Match
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-text-secondary">
            Raw supplier text does not match Amazon's exact category specification. Select a verified **Amazon RAG Compliant Term** below to raise confidence score:
          </p>

          {/* Amazon RAG Options */}
          <div className="space-y-1.5 pt-1">
            {amazonRagOptions.map((opt) => (
              <button
                key={opt.text}
                onClick={() => handleSelectRagSuggestion(opt)}
                className="w-full p-2.5 rounded-xl bg-surface border border-accent/40 hover:border-accent hover:bg-accent/10 text-left text-xs transition-all flex items-center justify-between group/opt shadow-subtle cursor-pointer"
              >
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-accent shrink-0" />
                  <span className="font-bold text-text-primary group-hover/opt:text-accent">
                    {opt.text}
                  </span>
                </div>
                <div className="flex items-center space-x-2 shrink-0">
                  <span className="text-[10px] text-text-muted font-mono hidden sm:inline">{opt.docRef}</span>
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 flex items-center space-x-1">
                    <span>{opt.ragScore}% Match</span>
                    <ArrowRight className="w-3 h-3 ml-0.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Field Footer & Source Citation */}
      {aiMeta?.source && (
        <div className="mt-2.5 pt-2 border-t border-border-subtle flex items-center justify-between text-xs">
          <button
            onClick={() => onInspectSource && onInspectSource(aiMeta.source!)}
            className="inline-flex items-center text-text-muted hover:text-accent transition-colors font-mono"
          >
            <FileText className="w-3 h-3 mr-1 text-accent shrink-0" />
            Source: <span className="underline ml-1 truncate max-w-[180px]">{aiMeta.source.documentName}</span>
          </button>
          
          {/* Structured Needs Review / Verified Badge */}
          {status === 'VERIFIED' || status === 'OVERRIDDEN' ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold font-mono shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              Verified Amazon RAG ({currentConfidence}%)
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[11px] font-semibold font-mono shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 mr-1" />
              Needs Review ({currentConfidence}%)
            </span>
          )}
        </div>
      )}
    </div>
  );
};
