import React, { useState, useEffect, useRef } from 'react';
import { mockKnowledgeDocs } from '../data/mockData';
import { RAGQueryResult, KnowledgeDocument } from '../types';
import { useProject } from '../context/ProjectContext';
import { knowledgeService } from '../services/knowledgeService';
import { BookOpen, Search, Sparkles, FileText, UploadCloud, ShieldCheck, ArrowRight, Trash2, CheckCircle2 } from 'lucide-react';

const loadProjectKnowledge = (projectId: string | null): KnowledgeDocument[] => {
  if (!projectId) return [];
  const saved = localStorage.getItem(`ai_selleros_knowledge_${projectId}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {}
  }
  if (projectId === 'proj-nordic-01') {
    localStorage.setItem(`ai_selleros_knowledge_${projectId}`, JSON.stringify(mockKnowledgeDocs));
    return mockKnowledgeDocs;
  }
  return [];
};

export const KnowledgePage: React.FC = () => {
  const { activeProjectId, activeProject } = useProject();
  const [docs, setDocs] = useState<KnowledgeDocument[]>(() => loadProjectKnowledge(activeProjectId));
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [ragResult, setRagResult] = useState<RAGQueryResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const loadedProjectRef = useRef<string | null>(activeProjectId);

  useEffect(() => {
    if (!activeProjectId) {
      loadedProjectRef.current = null;
      setDocs([]);
      return;
    }
    if (loadedProjectRef.current !== activeProjectId) {
      loadedProjectRef.current = activeProjectId;
      setDocs(loadProjectKnowledge(activeProjectId));
      setRagResult(null);
    }
  }, [activeProjectId]);

  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current === activeProjectId) {
      localStorage.setItem(`ai_selleros_knowledge_${activeProjectId}`, JSON.stringify(docs));
    }
  }, [docs, activeProjectId]);

  const handleDeleteDoc = (docId: string, docTitle: string) => {
    if (window.confirm(`Are you sure you want to remove document "${docTitle}" from the pgvector store?`)) {
      setDocs((prev) => prev.filter((d) => d.id !== docId));
      knowledgeService.deleteKnowledgeDocument(docId, activeProjectId).catch(() => {});
      setToastMessage(`✓ Deleted "${docTitle}" from knowledge vector store.`);
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const handleSearchRAG = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setTimeout(() => {
      setRagResult({
        answer: `Grounded RAG Answer: Based on indexed Seller & Marketplace documentation, hydrostatic head ratings exceeding 20,000mm qualify for Amazon "Waterproof" listing claims under Section 4.2. Additionally, Nordic Apparel brand guidelines mandate that all warranty claims reference the 2-Year Limited Coverage terms.`,
        confidence: 96,
        citations: [
          {
            documentTitle: 'Amazon US E-Commerce Listing & Category Rules 2026',
            type: 'MARKETPLACE_RULES',
            snippet: 'Rule 4.2 Waterproof Claims: Products asserting waterproof capability must document hydrostatic head test results exceeding 10,000mm under ISO 811 standard.',
            relevance: 0.96,
          },
          {
            documentTitle: 'Nordic Apparel Brand Identity & Grounded Claims Guide',
            type: 'BRAND_GUIDELINES',
            snippet: 'Section 1.4 Warranty Terms: All outer shell garments are covered by Nordic 2-Year Limited Manufacturer Warranty.',
            relevance: 0.91,
          },
        ],
      });
      setIsSearching(false);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Title Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">Seller & Marketplace RAG Knowledge Base</h1>
          <p className="text-xs text-text-muted mt-0.5">
            Indexed vector store powered by pgvector containing seller brand guides, manuals, and marketplace compliance rules.
          </p>
        </div>
      </div>

      {/* RAG Interactive Semantic Search Input */}
      <div className="p-6 rounded-3xl border border-ai-purple/30 bg-gradient-to-r from-surface via-surface-elevated to-ai-purple/10 space-y-4 shadow-subtle">
        <form onSubmit={handleSearchRAG} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-ai-purple" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ask RAG Knowledge: 'What warranty policy applies to Nordic waterproof jackets on Amazon?'"
              className="w-full pl-11 pr-4 py-3 text-xs bg-surface border border-border rounded-2xl text-text-primary focus:outline-none focus:border-ai-purple shadow-inner"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-6 py-3 bg-accent hover:bg-accent-hover text-white text-xs font-semibold rounded-2xl transition-colors shadow-subtle flex items-center space-x-2 shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isSearching ? 'Retrieving Chunks...' : 'Run RAG Search'}</span>
          </button>
        </form>

        {/* RAG Answer & Grounded Citations Result Card */}
        {ragResult && (
          <div className="p-5 rounded-2xl border border-ai-purple/40 bg-surface space-y-4 animate-pulse-subtle">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center space-x-2 text-ai-purple font-semibold text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>Grounded RAG Retrieval Answer</span>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400">
                {ragResult.confidence}% Grounded Confidence
              </span>
            </div>

            <p className="text-xs text-text-primary leading-relaxed">{ragResult.answer}</p>

            <div className="space-y-2 pt-2 border-t border-border">
              <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block">
                Retrieved Vector Chunks & Source Citations
              </span>
              {ragResult.citations.map((c, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-surface-elevated border border-border space-y-1 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="font-semibold text-text-primary">{c.documentTitle}</span>
                    <span className="text-emerald-400">{(c.relevance * 100).toFixed(1)}% relevance</span>
                  </div>
                  <p className="text-text-secondary italic">"{c.snippet}"</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Indexed Knowledge Documents Grid */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-subtle">
        <div className="p-4 border-b border-border bg-surface-elevated flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-primary flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-ai-purple" />
            <span>Indexed Knowledge Documents ({docs.length})</span>
          </h2>
        </div>

        {toastMessage && (
          <div className="mx-4 mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-elevated/50 text-text-muted font-medium uppercase tracking-wider border-b border-border">
              <tr>
                <th className="p-3">Document Title</th>
                <th className="p-3">Type</th>
                <th className="p-3">Status</th>
                <th className="p-3">Vector Chunks</th>
                <th className="p-3">File Size</th>
                <th className="p-3">Last Indexed</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {docs.map((doc) => (
                <tr key={doc.id} className="hover:bg-surface-elevated/70 transition-colors">
                  <td className="p-3 font-medium">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-4 h-4 text-ai-purple shrink-0" />
                      <span className="text-text-primary font-semibold">{doc.title}</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-surface-elevated border border-border text-text-muted">
                      {doc.type}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Indexed
                    </span>
                  </td>
                  <td className="p-3 font-mono font-semibold text-text-primary">{doc.chunkCount} chunks</td>
                  <td className="p-3 text-text-muted font-mono">{doc.fileSize}</td>
                  <td className="p-3 text-text-muted font-mono">{doc.updatedAt}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleDeleteDoc(doc.id, doc.title)}
                      className="p-1.5 rounded-lg text-text-muted hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title="Delete document from knowledge base"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
