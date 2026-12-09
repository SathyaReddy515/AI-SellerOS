import React, { useState } from 'react';
import {
  X,
  Store,
  Key,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Lock,
  Globe,
  Radio,
  Sliders,
  Check
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface ChannelConnectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  channel: 'Amazon' | 'Shopify' | 'Walmart' | 'eBay';
}

export const ChannelConnectionModal: React.FC<ChannelConnectionModalProps> = ({
  open,
  onOpenChange,
  channel,
}) => {
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'success' | 'error'; message: string; latency: number } | null>(null);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);

  if (!open) return null;

  const handleTestConnection = () => {
    setIsTesting(true);
    setTestResult(null);

    setTimeout(() => {
      setIsTesting(false);
      setTestResult({
        status: 'success',
        message: `Authenticated with ${channel} API Gateway successfully.`,
        latency: 148,
      });
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="px-6 py-4 bg-surface-elevated border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-sm text-text-primary">
                  {channel} API & Authentication Gateway
                </h3>
                <Badge variant="outline" className="text-[10px] font-mono">
                  OAuth 2.0 / SP-API
                </Badge>
              </div>
              <span className="text-[11px] text-text-muted">
                Manage credentials, sync schedule, and endpoint rate limits.
              </span>
            </div>
          </div>

          <button
            onClick={() => onOpenChange(false)}
            className="p-1 rounded-lg text-text-muted hover:text-text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          {/* Connection State Banner */}
          <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 block text-xs">
                  Connected & Production Ready
                </span>
                <span className="text-[10px] text-text-muted">
                  Last successful token rotation: Today at 04:00 UTC
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="xs"
              onClick={handleTestConnection}
              disabled={isTesting}
              className="gap-1 text-[11px]"
            >
              <RefreshCw className={`w-3 h-3 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Pinging...' : 'Test Ping'}</span>
            </Button>
          </div>

          {testResult && (
            <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{testResult.message}</span>
              </div>
              <span className="font-mono text-[11px] font-bold">{testResult.latency}ms latency</span>
            </div>
          )}

          {/* Form Fields based on channel */}
          <div className="space-y-3 pt-1">
            {channel === 'Amazon' && (
              <>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Selling Partner API Region</label>
                  <select className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary">
                    <option>North America (NA) - us-east-1</option>
                    <option>Europe (EU) - eu-west-1</option>
                    <option>Far East (FE) - ap-northeast-1</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">LWA Client App ID</label>
                  <input
                    type="text"
                    defaultValue="amzn1.application-oa2-client.9840291a4b"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Seller Merchant Token</label>
                  <input
                    type="password"
                    defaultValue="A2N89410941B"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary"
                  />
                </div>
              </>
            )}

            {channel === 'Shopify' && (
              <>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Shopify Store Domain</label>
                  <input
                    type="text"
                    defaultValue="nordic-wear-flagship.myshopify.com"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Admin API Access Token (shpat_...)</label>
                  <input
                    type="password"
                    defaultValue="shpat_981203984019283019283"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary"
                  />
                </div>
              </>
            )}

            {channel === 'Walmart' && (
              <>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Walmart Client ID</label>
                  <input
                    type="text"
                    defaultValue="wmt-seller-client-9812401"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Client Secret</label>
                  <input
                    type="password"
                    defaultValue="••••••••••••••••••••••••••••••••"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary"
                  />
                </div>
              </>
            )}

            {channel === 'eBay' && (
              <>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">eBay Developer App ID (Client ID)</label>
                  <input
                    type="text"
                    defaultValue="NordicWe-SellerOS-PRD-89402"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">User OAuth Token</label>
                  <input
                    type="password"
                    defaultValue="v^1.1#i^1#r^1#I^3#p^3#f^0#t^H4sIAAAAAAAAA"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono text-text-primary"
                  />
                </div>
              </>
            )}
          </div>

          {/* Sync Toggles */}
          <div className="pt-2 border-t border-border space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-text-primary block">Automatic Catalog Feed Sync</span>
                <span className="text-[10px] text-text-muted">Push verified changes to {channel} every 4 hours</span>
              </div>
              <input
                type="checkbox"
                checked={autoSyncEnabled}
                onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                className="w-4 h-4 accent-accent cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-surface-elevated border-t border-border flex items-center justify-between text-xs">
          <span className="text-[10px] text-text-muted flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            AES-256 Vault Encrypted
          </span>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="glow"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs shadow-glow-ai"
            >
              Save Credentials
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

