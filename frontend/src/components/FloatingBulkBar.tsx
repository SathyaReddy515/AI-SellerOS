import React, { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  CheckCircle2,
  Truck,
  Store,
  Download,
  X,
  Sparkles,
  Layers,
  ArrowRight,
  RotateCcw,
  Trash2,
} from 'lucide-react';

interface FloatingBulkBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkApprove: () => void;
  onDeliveryCheck: () => void;
  onPushMarketplaces: () => void;
  onExportCsv: () => void;
  onBulkDelete?: () => void;
}

export const FloatingBulkBar: React.FC<FloatingBulkBarProps> = ({
  selectedCount,
  onClearSelection,
  onBulkApprove,
  onDeliveryCheck,
  onPushMarketplaces,
  onExportCsv,
  onBulkDelete,
}) => {
  if (selectedCount < 2) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5 duration-200">
      <div className="flex items-center space-x-3 px-4 py-3 rounded-2xl border border-accent/40 bg-surface/95 backdrop-blur-md shadow-2xl text-text-primary ring-1 ring-accent/20">
        {/* Selection Count Pill */}
        <div className="flex items-center space-x-2 pl-1 pr-3 border-r border-border">
          <div className="w-7 h-7 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center text-accent font-bold text-xs">
            {selectedCount}
          </div>
          <span className="text-xs font-bold whitespace-nowrap">
            SKUs Selected
          </span>
        </div>

        {/* Action 1: Bulk Approve */}
        <Button
          size="sm"
          variant="glow"
          onClick={onBulkApprove}
          className="text-xs font-semibold gap-1.5 h-8 px-3 shadow-subtle"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-white" />
          <span>Quick Approve</span>
        </Button>

        {/* Action 2: Delivery Partner Check */}
        <Button
          size="sm"
          variant="outline"
          onClick={onDeliveryCheck}
          className="text-xs font-semibold gap-1.5 h-8 px-3 hover:bg-surface-elevated"
        >
          <Truck className="w-3.5 h-3.5 text-accent" />
          <span className="hidden sm:inline">Carrier Audit</span>
        </Button>

        {/* Action 3: Push to Marketplaces */}
        <Button
          size="sm"
          variant="outline"
          onClick={onPushMarketplaces}
          className="text-xs font-semibold gap-1.5 h-8 px-3 hover:bg-surface-elevated"
        >
          <Store className="w-3.5 h-3.5 text-sky-500" />
          <span className="hidden sm:inline">Push Channels</span>
        </Button>

        {/* Action 4: Export CSV */}
        <Button
          size="sm"
          variant="ghost"
          onClick={onExportCsv}
          className="text-xs font-semibold gap-1.5 h-8 px-2.5 text-text-secondary hover:text-text-primary"
          title="Export selected items to CSV"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Export</span>
        </Button>

        {/* Action 5: Bulk Delete */}
        {onBulkDelete && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onBulkDelete}
            className="text-xs font-semibold gap-1.5 h-8 px-2.5 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
            title="Delete selected SKUs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Delete</span>
          </Button>
        )}

        {/* Deselect / Dismiss Button */}
        <button
          onClick={onClearSelection}
          className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors ml-1"
          title="Deselect all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

