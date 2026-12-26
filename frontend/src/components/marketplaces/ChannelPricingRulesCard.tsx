import React, { useState, useEffect, useRef } from 'react';
import {
  DollarSign,
  TrendingUp,
  Percent,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info,
  RotateCcw,
  Save,
  ShieldCheck
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { useProject } from '../../context/ProjectContext';

interface PricingRule {
  channel: 'Amazon' | 'Shopify' | 'Walmart' | 'eBay';
  markupPercent: number;
  fixedShippingBuffer: number;
  roundingRule: '.99' | '.95' | '.97' | '.00';
  minFloorPrice: number;
  channelFeePercent: number;
  isActive: boolean;
}

const DEFAULT_PRICING_RULES: Record<string, PricingRule> = {
  Amazon: {
    channel: 'Amazon',
    markupPercent: 18,
    fixedShippingBuffer: 3.50,
    roundingRule: '.99',
    minFloorPrice: 19.99,
    channelFeePercent: 15.0,
    isActive: true,
  },
  Shopify: {
    channel: 'Shopify',
    markupPercent: -10,
    fixedShippingBuffer: 0.00,
    roundingRule: '.00',
    minFloorPrice: 15.00,
    channelFeePercent: 2.9,
    isActive: true,
  },
  Walmart: {
    channel: 'Walmart',
    markupPercent: 8,
    fixedShippingBuffer: 2.80,
    roundingRule: '.97',
    minFloorPrice: 18.97,
    channelFeePercent: 12.0,
    isActive: true,
  },
  eBay: {
    channel: 'eBay',
    markupPercent: 12,
    fixedShippingBuffer: 4.50,
    roundingRule: '.95',
    minFloorPrice: 17.95,
    channelFeePercent: 13.25,
    isActive: true,
  },
};

export const ChannelPricingRulesCard: React.FC = () => {
  const { activeProjectId } = useProject();
  const [selectedChannel, setSelectedChannel] = useState<'Amazon' | 'Shopify' | 'Walmart' | 'eBay'>('Amazon');
  const [hasSaved, setHasSaved] = useState(false);

  const loadRules = (projId: string | null): Record<string, PricingRule> => {
    if (projId) {
      const saved = localStorage.getItem(`ai_selleros_pricing_${projId}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.Amazon) return parsed;
        } catch (e) {}
      }
    }
    return DEFAULT_PRICING_RULES;
  };

  const [rules, setRules] = useState<Record<string, PricingRule>>(() => loadRules(activeProjectId));
  const loadedProjectRef = useRef<string | null>(activeProjectId);

  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current !== activeProjectId) {
      loadedProjectRef.current = activeProjectId;
      setRules(loadRules(activeProjectId));
      setHasSaved(false);
    }
  }, [activeProjectId]);

  const currentRule = rules[selectedChannel];

  // Benchmark calculation based on a $30.00 factory baseline cost
  const baselineFactoryCost = 15.00;
  const sampleMSRP = 34.99;
  
  const rawPrice = sampleMSRP * (1 + currentRule.markupPercent / 100) + currentRule.fixedShippingBuffer;
  const roundedBase = Math.floor(rawPrice);
  const cents = parseFloat(currentRule.roundingRule);
  const finalCalculatedPrice = Math.max(currentRule.minFloorPrice, roundedBase + cents);

  const channelFeeAmount = (finalCalculatedPrice * (currentRule.channelFeePercent / 100));
  const estimatedShippingCost = 4.20; // Average volumetric parcel
  const estimatedProfit = finalCalculatedPrice - baselineFactoryCost - channelFeeAmount - estimatedShippingCost;
  const profitMarginPercent = ((estimatedProfit / finalCalculatedPrice) * 100).toFixed(1);

  const handleUpdate = (field: keyof PricingRule, value: any) => {
    setRules((prev) => ({
      ...prev,
      [selectedChannel]: {
        ...prev[selectedChannel],
        [field]: value,
      },
    }));
    setHasSaved(false);
  };

  const handleSave = () => {
    if (activeProjectId) {
      localStorage.setItem(`ai_selleros_pricing_${activeProjectId}`, JSON.stringify(rules));
    }
    setHasSaved(true);
    setTimeout(() => setHasSaved(false), 3000);
  };

  return (
    <Card className="border-border shadow-md">
      <CardHeader className="border-b border-border bg-surface-elevated/40 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <CardTitle className="text-base">Channel Pricing & Margin Rules Engine</CardTitle>
                <Badge variant="purple" className="text-[10px]">Real-Time Margin Guard</Badge>
              </div>
              <CardDescription className="text-xs">
                Dynamically adjust prices per channel to account for referral fees, dimensional carrier surcharges, and psychological rounding.
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="glow"
              size="sm"
              onClick={handleSave}
              className="text-xs gap-1.5 shadow-glow-ai"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{hasSaved ? 'Rules Saved!' : 'Apply Pricing Rules'}</span>
            </Button>
          </div>
        </div>

        {/* Channel Selector Pills */}
        <div className="flex items-center space-x-2 pt-3">
          {(['Amazon', 'Shopify', 'Walmart', 'eBay'] as const).map((ch) => (
            <button
              key={ch}
              onClick={() => setSelectedChannel(ch)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                selectedChannel === ch
                  ? 'border-accent bg-accent text-white shadow-xs'
                  : 'border-border bg-surface text-text-secondary hover:border-accent/40'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Configuration Inputs */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Markup % */}
              <div className="p-4 rounded-xl border border-border bg-surface-elevated space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">Referral Fee Markup</span>
                  <span className="font-mono font-bold text-accent">
                    {currentRule.markupPercent > 0 ? `+${currentRule.markupPercent}%` : `${currentRule.markupPercent}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-20"
                  max="40"
                  step="1"
                  value={currentRule.markupPercent}
                  onChange={(e) => handleUpdate('markupPercent', parseFloat(e.target.value))}
                  className="w-full accent-accent cursor-pointer"
                />
                <span className="text-[10px] text-text-muted block">
                  Offset {currentRule.channelFeePercent}% {selectedChannel} marketplace commission
                </span>
              </div>

              {/* Fixed Shipping Buffer */}
              <div className="p-4 rounded-xl border border-border bg-surface-elevated space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">Logistics / DIM Buffer</span>
                  <span className="font-mono font-bold text-accent">
                    +${currentRule.fixedShippingBuffer.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={currentRule.fixedShippingBuffer}
                  onChange={(e) => handleUpdate('fixedShippingBuffer', parseFloat(e.target.value))}
                  className="w-full accent-accent cursor-pointer"
                />
                <span className="text-[10px] text-text-muted block">
                  Carrier volumetric padding against penalty chargebacks
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Rounding Rule */}
              <div className="p-4 rounded-xl border border-border bg-surface-elevated space-y-2">
                <span className="text-xs font-semibold text-text-primary block">Price Ending Rule</span>
                <div className="grid grid-cols-4 gap-2">
                  {(['.99', '.95', '.97', '.00'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => handleUpdate('roundingRule', r)}
                      className={`py-1.5 rounded-lg border text-xs font-mono font-bold transition-all ${
                        currentRule.roundingRule === r
                          ? 'border-accent bg-accent text-white'
                          : 'border-border bg-surface text-text-secondary hover:border-accent/40'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-text-muted block">
                  Retail psychological pricing convention for {selectedChannel}
                </span>
              </div>

              {/* Minimum Floor Price */}
              <div className="p-4 rounded-xl border border-border bg-surface-elevated space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">Minimum Price Floor</span>
                  <span className="font-mono font-bold text-emerald-600">${currentRule.minFloorPrice.toFixed(2)}</span>
                </div>
                <input
                  type="number"
                  step="0.5"
                  value={currentRule.minFloorPrice}
                  onChange={(e) => handleUpdate('minFloorPrice', parseFloat(e.target.value) || 0)}
                  className="w-full bg-surface border border-border rounded-lg px-3 py-1.5 text-xs font-mono text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <span className="text-[10px] text-text-muted block">
                  Prevents loss leaders on high-commission channels
                </span>
              </div>
            </div>
          </div>

          {/* Right: Real-Time Unit Economics Calculator */}
          <div className="lg:col-span-5 p-5 rounded-2xl border border-accent/30 bg-accent/5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-accent/20">
                <span className="font-bold text-xs uppercase tracking-wider text-accent flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  Estimated Unit Economics
                </span>
                <Badge variant="success" className="text-[10px] font-mono">
                  {profitMarginPercent}% Margin
                </Badge>
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary">Sample Canonical MSRP:</span>
                  <span className="font-mono font-semibold text-text-primary">${sampleMSRP.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center text-accent font-bold">
                  <span>Calculated {selectedChannel} Price:</span>
                  <span className="font-mono text-base">${finalCalculatedPrice.toFixed(2)}</span>
                </div>

                <div className="pt-2 border-t border-accent/15 space-y-1.5 text-[11px] text-text-muted">
                  <div className="flex justify-between">
                    <span>- Baseline Factory COGS:</span>
                    <span className="font-mono text-text-secondary">-${baselineFactoryCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>- {selectedChannel} Fee ({currentRule.channelFeePercent}%):</span>
                    <span className="font-mono text-text-secondary">-${channelFeeAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>- Carrier DIM Shipping (FedEx/UPS):</span>
                    <span className="font-mono text-text-secondary">-${estimatedShippingCost.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-surface border border-accent/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-text-muted uppercase tracking-wider block">Net Net Profit / Unit</span>
                <span className="text-base font-extrabold text-emerald-600 font-mono">
                  +${estimatedProfit.toFixed(2)}
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-600 font-mono">
                Safe Margin
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

