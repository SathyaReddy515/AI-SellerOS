import React, { useState } from 'react';
import {
  X,
  Send,
  Store,
  CheckCircle2,
  RefreshCw,
  Zap,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Layers,
  DollarSign
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CanonicalProduct } from '../types';

interface ChannelPushModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedProducts: CanonicalProduct[];
  onSuccess: (channelCount: number, skuCount: number, channelList: string[]) => void;
}

export const ChannelPushModal: React.FC<ChannelPushModalProps> = ({
  open,
  onOpenChange,
  selectedProducts,
  onSuccess,
}) => {
  const [selectedChannels, setSelectedChannels] = useState<{ [key: string]: boolean }>({
    Amazon: true,
    Shopify: true,
    Walmart: true,
    eBay: false,
  });

  const [isPushing, setIsPushing] = useState(false);
  const [pushProgress, setPushProgress] = useState(0);
  const [pushPhase, setPushPhase] = useState<string>('');

  if (!open) return null;

  const activeChannelCount = Object.values(selectedChannels).filter(Boolean).length;

  const toggleChannel = (ch: string) => {
    setSelectedChannels((prev) => ({
      ...prev,
      [ch]: !prev[ch],
    }));
  };

  const handleStartPush = () => {
    if (activeChannelCount === 0 || isPushing) return;

    setIsPushing(true);
    setPushProgress(15);
    setPushPhase('Validating Canonical Attributes & Category Nodes...');

    setTimeout(() => {
      setPushProgress(45);
      setPushPhase('Synthesizing Amazon SP-API & Shopify GraphQL Schemas...');
    }, 700);

    setTimeout(() => {
      setPushProgress(80);
      setPushPhase('Dispatching Authenticated REST/GraphQL Feeds...');
    }, 1400);

    setTimeout(() => {
      setPushProgress(100);
      setPushPhase('Feeds Accepted by Marketplace Gateways (200 OK)');
      setTimeout(() => {
        setIsPushing(false);
        onOpenChange(false);
        const channelList = Object.keys(selectedChannels).filter((k) => selectedChannels[k]);
        onSuccess(activeChannelCount, selectedProducts.length, channelList);
      }, 600);
    }, 2100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="px-6 py-4 bg-surface-elevated border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-sky-400 flex items-center justify-center text-white shadow-glow-ai">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-base text-text-primary">
                  1-Click Multi-Channel Syndication Dispatch
                </h3>
                <Badge variant="purple" className="text-[10px]">
                  {selectedProducts.length} SKUs Selected
                </Badge>
              </div>
              <span className="text-xs text-text-muted">
                Push canonical catalog directly to active marketplace feeds.
              </span>
            </div>
          </div>

          <button
            onClick={() => onOpenChange(false)}
            disabled={isPushing}
            className="p-1 rounded-lg text-text-muted hover:text-text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-xs">
          {/* Target Channel Cards Selection */}
          <div className="space-y-2">
            <span className="font-semibold text-text-primary block">
              Select Target Marketplace Gateways:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: 'Amazon', spec: 'SP-API Flat File v4.1', badge: 'Active' },
                { name: 'Shopify', spec: 'GraphQL Admin 2026', badge: 'Live Sync' },
                { name: 'Walmart', spec: 'Item Spec 4.2', badge: 'WFS Ready' },
                { name: 'eBay', spec: 'Inventory REST v1', badge: 'Standard' },
              ].map((m) => {
                const isSelected = selectedChannels[m.name];
                return (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => toggleChannel(m.name)}
                    disabled={isPushing}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-accent bg-accent/5 shadow-xs'
                        : 'border-border bg-surface-elevated opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-text-primary">{m.name}</span>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="accent-accent cursor-pointer"
                      />
                    </div>
                    <span className="text-[10px] text-text-muted font-mono block">{m.spec}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Syndication Preview Specs */}
          <div className="p-4 rounded-xl border border-border bg-surface-elevated space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-text-primary">Syndication Summary</span>
              <span className="text-accent font-mono font-bold">
                {selectedProducts.length * activeChannelCount} Total Feed Records
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px] text-text-secondary">
              <div className="p-2.5 rounded-lg bg-surface border border-border">
                <span className="text-text-muted block text-[10px]">CARRIER DIMENSIONAL AUDIT</span>
                <span className="font-semibold text-emerald-600">✓ 100% Volumetric Weights Applied</span>
              </div>
              <div className="p-2.5 rounded-lg bg-surface border border-border">
                <span className="text-text-muted block text-[10px]">PRICING MARGIN RULES</span>
                <span className="font-semibold text-accent">✓ Channel Commission Buffers Active</span>
              </div>
            </div>
          </div>

          {/* Progress Bar (during push) */}
          {isPushing && (
            <div className="p-4 rounded-xl border border-accent/30 bg-accent/5 space-y-2 animate-in fade-in">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-accent flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  {pushPhase}
                </span>
                <span className="font-mono text-accent">{pushProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-border overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${pushProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-surface-elevated border-t border-border flex items-center justify-between text-xs">
          <span className="text-text-muted text-[11px]">
            Targeting {activeChannelCount} channels for {selectedProducts.length} products
          </span>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isPushing}
              className="text-xs"
            >
              Cancel
            </Button>

            <Button
              variant="glow"
              size="sm"
              onClick={handleStartPush}
              disabled={activeChannelCount === 0 || isPushing}
              className="text-xs gap-1.5 shadow-glow-ai"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isPushing ? 'Broadcasting...' : `Push to ${activeChannelCount} Channels`}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

