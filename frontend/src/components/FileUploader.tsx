import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, Loader2, FileText, Download, Store } from 'lucide-react';
import { ProcessingStage, MarketplaceType } from '../types';
import { useCatalogContext } from '../context/CatalogContext';

interface FileUploaderProps {
  onProcessingComplete?: () => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onProcessingComplete }) => {
  const { addUploadedCatalog } = useCatalogContext();
  const [targetMarketplace, setTargetMarketplace] = useState<MarketplaceType>('Amazon');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStage, setCurrentStage] = useState<ProcessingStage>('Upload');
  const [progressPercent, setProgressPercent] = useState(0);

  const stages: ProcessingStage[] = [
    'Upload',
    'Document Processing',
    'Product Extraction',
    'Classification',
    'AI Enrichment',
    'Validation',
    'Review',
  ];

  const handleSimulateProcessing = (selectedFile: File) => {
    setFile(selectedFile);
    setIsProcessing(true);
    setProgressPercent(10);
    setCurrentStage('Document Processing');

    setTimeout(() => {
      setProgressPercent(35);
      setCurrentStage('Product Extraction');
    }, 1000);

    setTimeout(() => {
      setProgressPercent(60);
      setCurrentStage('Classification');
    }, 2000);

    setTimeout(() => {
      setProgressPercent(82);
      setCurrentStage('AI Enrichment');
    }, 3000);

    setTimeout(() => {
      setProgressPercent(95);
      setCurrentStage('Validation');
    }, 4000);

    setTimeout(() => {
      setProgressPercent(100);
      setCurrentStage('Complete');
      setIsProcessing(false);
      // Persist uploaded file with chosen target marketplace into global catalog context
      addUploadedCatalog(selectedFile, targetMarketplace);
      if (onProcessingComplete) onProcessingComplete();
    }, 4800);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleSimulateProcessing(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleSimulateProcessing(e.target.files[0]);
    }
  };

  return (
    <div className="p-6 rounded-2xl border border-border bg-surface space-y-6 shadow-subtle">
      {/* Upload Dropzone & Marketplace Selector */}
      {!isProcessing && currentStage !== 'Complete' && (
        <div className="space-y-4">
          {/* Target Marketplace Selection Bar */}
          <div className="p-4 rounded-xl border border-accent/30 bg-accent/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <Store className="w-4 h-4 text-accent" />
              <div>
                <span className="font-bold text-text-primary block">Select Target Marketplace Destination</span>
                <span className="text-[11px] text-text-muted">AI Document processing will retrieve RAG rules for this marketplace</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <select
                value={targetMarketplace}
                onChange={(e) => setTargetMarketplace(e.target.value as MarketplaceType)}
                className="px-3 py-2 bg-surface border border-accent rounded-xl text-text-primary text-xs font-semibold focus:outline-none shadow-subtle cursor-pointer"
              >
                <option value="Amazon">Amazon US Seller Central</option>
                <option value="Shopify">Shopify Flagship Store</option>
                <option value="Walmart">Walmart Marketplace US</option>
                <option value="eBay">eBay Global Outlet Store</option>
              </select>
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="border-2 border-dashed border-border hover:border-accent rounded-2xl p-8 text-center bg-surface-elevated/40 hover:bg-accent/5 transition-all duration-200 cursor-pointer group"
          >
            <input
              type="file"
              id="file-upload-input"
              onChange={handleFileSelect}
              className="hidden"
              accept=".csv,.xlsx,.pdf,.docx,.zip"
            />
            <label htmlFor="file-upload-input" className="cursor-pointer space-y-4 block">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto text-accent group-hover:scale-105 transition-transform">
                <UploadCloud className="w-7 h-7" />
              </div>
              <div>
                <p className="text-base font-semibold text-text-primary">
                  Drop your supplier catalog or document here
                </p>
                <p className="text-xs text-text-muted mt-1">
                  Target Destination: <span className="font-semibold text-accent">{targetMarketplace}</span> • Supports CSV, XLSX, PDF, DOCX, Product Images (Max 250MB)
                </p>
              </div>
              <div className="inline-flex items-center px-4 py-2 bg-accent text-white text-xs font-semibold rounded-xl hover:bg-accent-hover transition-colors shadow-subtle">
                Browse Supplier Files
              </div>
            </label>
          </div>

          {/* Sample Demo Catalogs Bar */}
          <div className="p-3.5 rounded-xl border border-border bg-surface-elevated flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-accent" />
              <span className="font-semibold text-text-primary">Need a sample supplier catalog for your demo?</span>
            </div>
            <div className="flex items-center space-x-2">
              <a
                href="/sample_documents/nordic_apparel_supplier_catalog_2026.pdf"
                download="nordic_apparel_supplier_catalog_2026.pdf"
                className="px-3 py-1.5 bg-surface border border-border hover:border-accent text-accent text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Sample PDF Catalog</span>
              </a>
              <a
                href="/sample_documents/sample_supplier_catalog.csv"
                download="sample_supplier_catalog.csv"
                className="px-3 py-1.5 bg-surface border border-border hover:border-accent text-text-primary text-xs font-medium rounded-lg transition-colors flex items-center space-x-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Pipeline Progress View */}
      {(isProcessing || currentStage === 'Complete') && (
        <div className="space-y-6">
          {/* File info header */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface-elevated">
            <div className="flex items-center space-x-3">
              <FileText className="w-6 h-6 text-accent" />
              <div>
                <p className="text-sm font-semibold text-text-primary">{file?.name || 'nordic_apparel_supplier_catalog_2026.pdf'}</p>
                <p className="text-xs text-text-muted">Target Marketplace: <span className="font-semibold text-accent">{targetMarketplace}</span> • Size: {(file ? (file.size / 1024).toFixed(1) : '4.8')} KB</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-accent">{progressPercent}%</span>
          </div>

          {/* Overall Progress Bar */}
          <div className="w-full bg-surface-elevated rounded-full h-2 overflow-hidden border border-border">
            <div
              className="bg-gradient-to-r from-accent to-sky-400 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Pipeline Stage Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
            {stages.map((stage, idx) => {
              const isStageDone =
                currentStage === 'Complete' ||
                stages.indexOf(currentStage) > idx;
              const isStageCurrent = currentStage === stage;

              return (
                <div
                  key={stage}
                  className={`p-2.5 rounded-xl border text-xs font-medium text-center flex flex-col items-center justify-center space-y-1.5 transition-all ${
                    isStageDone
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                      : isStageCurrent
                      ? 'bg-accent/10 border-accent/50 text-accent animate-pulse-subtle'
                      : 'bg-surface-elevated/40 border-border text-text-muted opacity-60'
                  }`}
                >
                  {isStageDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : isStageCurrent ? (
                    <Loader2 className="w-4 h-4 text-accent animate-spin" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-text-muted/40 text-[10px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                  )}
                  <span className="text-[11px] leading-tight font-mono">{stage}</span>
                </div>
              );
            })}
          </div>

          {currentStage === 'Complete' && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Extraction Complete! Products parsed, classified, and grounded for {targetMarketplace}.</span>
              </div>
              <button
                onClick={() => {
                  setFile(null);
                  setCurrentStage('Upload');
                }}
                className="px-3 py-1 bg-surface border border-border text-text-primary rounded-lg hover:bg-surface-elevated transition-colors font-sans text-xs font-normal"
              >
                Upload Another File
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
