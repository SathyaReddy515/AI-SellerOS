import React, { useState } from 'react';
import {
  X,
  Store,
  Star,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Package,
  ShoppingCart,
  Zap,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Info,
  DollarSign
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { CanonicalProduct } from '../../types';

interface StorefrontPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: CanonicalProduct;
  initialChannel?: 'Amazon' | 'Shopify' | 'Walmart' | 'eBay';
}

export const StorefrontPreviewModal: React.FC<StorefrontPreviewModalProps> = ({
  open,
  onOpenChange,
  product,
  initialChannel = 'Amazon',
}) => {
  const [selectedChannel, setSelectedChannel] = useState<'Amazon' | 'Shopify' | 'Walmart' | 'eBay'>(initialChannel);

  if (!open) return null;

  const basePrice = product.price || 34.99;
  const channelPricing = {
    Amazon: {
      price: (basePrice * 1.15).toFixed(2),
      fee: '15% Referral + $3.80 FBA',
      badge: 'Prime 1-Day Delivery',
      buyBoxBadge: 'Amazon\'s Choice',
    },
    Shopify: {
      price: (basePrice * 0.9).toFixed(2),
      fee: '2.9% D2C Payment Fee',
      badge: 'Direct from Brand',
      buyBoxBadge: 'Official Brand Store',
    },
    Walmart: {
      price: (basePrice * 1.08).toFixed(2),
      fee: '12% Marketplace Fee',
      badge: 'Free 2-day shipping on $35+',
      buyBoxBadge: 'Pro Seller Verified',
    },
    eBay: {
      price: (basePrice * 1.12).toFixed(2),
      fee: '13.25% Final Value Fee',
      badge: 'Fast \'N Free Guarantee',
      buyBoxBadge: 'Top Rated Plus',
    },
  };

  const currentInfo = channelPricing[selectedChannel];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="px-6 py-4 bg-surface-elevated border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-sky-400 flex items-center justify-center text-white shadow-glow-ai">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-bold text-text-primary">
                  Interactive Live Storefront Simulator
                </h2>
                <Badge variant="premium" className="text-[10px]">
                  Real-World Buyer Perspective
                </Badge>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                Simulating how shoppers experience SKU <span className="font-mono text-accent">{product.sku}</span> across top retail platforms.
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenChange(false)}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-border/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Channel Switcher Bar */}
        <div className="px-6 py-2.5 bg-surface border-b border-border flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center space-x-2">
            {(['Amazon', 'Shopify', 'Walmart', 'eBay'] as const).map((channel) => (
              <button
                key={channel}
                onClick={() => setSelectedChannel(channel)}
                className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  selectedChannel === channel
                    ? 'border-accent bg-accent text-white shadow-sm'
                    : 'border-border bg-surface-elevated text-text-secondary hover:border-accent/40'
                }`}
              >
                {channel === 'Amazon' && '📦 Amazon US'}
                {channel === 'Shopify' && '🛍️ Shopify Plus'}
                {channel === 'Walmart' && '🏬 Walmart WFS'}
                {channel === 'eBay' && '🏪 eBay Global'}
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center space-x-2 text-xs">
            <span className="text-text-muted">Channel Pricing:</span>
            <span className="font-bold text-accent font-mono">${currentInfo.price}</span>
            <Badge variant="outline" className="text-[10px] font-mono">{currentInfo.fee}</Badge>
          </div>
        </div>

        {/* Storefront Mockup Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Channel Specific Simulation Window */}
          {selectedChannel === 'Amazon' && (
            <div className="rounded-2xl border border-amber-500/30 bg-surface shadow-md overflow-hidden">
              {/* Amazon Top Search Simulation Bar */}
              <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-amber-400 text-sm tracking-tight">amazon.com</span>
                  <span className="text-slate-400 text-[11px] hidden sm:inline">Deliver to New York 10001</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="bg-amber-400 text-slate-900 font-bold px-2 py-0.5 rounded text-[10px]">
                    Prime
                  </span>
                  <span className="text-slate-300 text-[11px]">Cart (1)</span>
                </div>
              </div>

              {/* Amazon Product Page Layout */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                {/* Left Thumbnail Simulation */}
                <div className="md:col-span-4 space-y-3">
                  <div className="aspect-square rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-4 text-center">
                    <Package className="w-16 h-16 text-slate-400 mb-2" />
                    <span className="text-xs font-semibold text-slate-500">Master Product Visual</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-1">Grounded from Supplier PDF</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h-12 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700" />
                    <div className="h-12 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700" />
                    <div className="h-12 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700" />
                  </div>
                </div>

                {/* Middle Info Column */}
                <div className="md:col-span-5 space-y-3">
                  <div>
                    <span className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline cursor-pointer block mb-1">
                      Brand: {product.brand || 'NordicWear'}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold leading-snug">
                      {product.title}
                    </h3>
                  </div>

                  <div className="flex items-center space-x-2 text-xs">
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-sky-600 dark:text-sky-400 font-medium">4.8 (1,248 ratings)</span>
                    <Badge variant="purple" className="text-[9px] py-0 px-1.5">
                      {currentInfo.buyBoxBadge}
                    </Badge>
                  </div>

                  <div className="border-t border-b border-slate-200 dark:border-slate-800 py-3 space-y-1">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                        ${currentInfo.price}
                      </span>
                      <span className="text-xs text-slate-400 line-through">
                        ${(parseFloat(currentInfo.price) * 1.2).toFixed(2)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center space-x-1.5">
                      <Truck className="w-3.5 h-3.5 text-blue-500" />
                      <span>FREE Prime One-Day delivery tomorrow</span>
                    </div>
                  </div>

                  {/* Bullet Points */}
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-slate-800 dark:text-slate-100 block">About this item</span>
                    <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed">
                      <li><strong>Material:</strong> {product.attributes?.material?.value || '100% GOTS Certified Organic Cotton'}.</li>
                      <li><strong>Logistics Packaging:</strong> Tested and certified for Amazon FBA tier with dimensional weight calculated.</li>
                      <li><strong>Authenticity Guaranteed:</strong> Grounded lineage from manufacturer batch cert.</li>
                    </ul>
                  </div>
                </div>

                {/* Right Buy Box */}
                <div className="md:col-span-3 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-3 text-xs">
                  <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                    ${currentInfo.price}
                  </div>
                  <div className="text-emerald-600 font-semibold text-xs flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>In Stock (FBA Ready)</span>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-500">
                    <div className="flex justify-between">
                      <span>Ships from</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Amazon</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sold by</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{product.brand || 'NordicWear Official'}</span>
                    </div>
                  </div>

                  <button className="w-full py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold rounded-full text-xs shadow-xs transition-colors">
                    Add to Cart
                  </button>
                  <button className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold rounded-full text-xs shadow-xs transition-colors">
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Shopify Simulation */}
          {selectedChannel === 'Shopify' && (
            <div className="rounded-2xl border border-emerald-500/30 bg-surface shadow-md overflow-hidden">
              <div className="bg-emerald-950 text-emerald-100 px-6 py-3 flex items-center justify-between text-xs border-b border-emerald-800">
                <div className="flex items-center space-x-2">
                  <span className="font-black tracking-wider uppercase text-emerald-400 text-sm">
                    {product.brand?.toUpperCase() || 'NORDICWEAR'}
                  </span>
                  <span className="text-emerald-300 text-[11px] pl-3">D2C Flagship Store</span>
                </div>
                <div className="flex items-center space-x-3 text-emerald-300">
                  <span>Search</span>
                  <span>Account</span>
                  <span className="font-bold">Bag (0)</span>
                </div>
              </div>

              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 bg-white dark:bg-slate-900">
                <div className="aspect-square rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-6 text-center">
                  <Package className="w-20 h-20 text-emerald-600 mb-3" />
                  <span className="font-bold text-sm text-slate-800 dark:text-slate-100">
                    High-Res WebP Variant Gallery
                  </span>
                  <span className="text-xs text-slate-400 mt-1">Shopify GraphQL Admin 2026-04</span>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-emerald-600 font-bold uppercase tracking-wider text-[10px]">
                      {product.category || 'Clothing & Apparel'}
                    </span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                      {product.title}
                    </h3>
                    <div className="text-lg font-mono font-bold text-emerald-600 mt-1">
                      ${currentInfo.price} <span className="text-xs text-slate-400 font-normal">USD</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="font-bold text-slate-700 dark:text-slate-200 block text-xs">Select Size:</span>
                    <div className="flex space-x-2">
                      {['S', 'M', 'L', 'XL'].map((size) => (
                        <button
                          key={size}
                          className={`w-9 h-9 rounded-lg border text-xs font-bold ${
                            size === 'M'
                              ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2">
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Bag — ${(parseFloat(currentInfo.price)).toFixed(2)}</span>
                  </button>

                  <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-800 dark:text-emerald-300 text-[11px] leading-relaxed">
                    ✓ Shopify Metafield: <code className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded">custom.gots_cert_id: #981</code>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Walmart Simulation */}
          {selectedChannel === 'Walmart' && (
            <div className="rounded-2xl border border-sky-500/30 bg-surface shadow-md overflow-hidden">
              <div className="bg-sky-600 text-white px-4 py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="font-black text-amber-300 text-base">Walmart</span>
                  <span className="text-sky-100 text-[11px]">Item Spec 4.2 Verified</span>
                </div>
                <div className="text-sky-100 text-[11px] font-semibold">
                  Walmart Fulfillment Services (WFS) Eligible
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                <div className="md:col-span-4 aspect-square rounded-xl bg-sky-50 dark:bg-slate-800 border border-sky-100 dark:border-slate-700 flex flex-col items-center justify-center p-4 text-center">
                  <Store className="w-16 h-16 text-sky-500 mb-2" />
                  <span className="text-xs font-semibold">Walmart GTIN Compliant</span>
                  <span className="text-[10px] text-slate-400 font-mono mt-1">UPC: 00840291847120</span>
                </div>

                <div className="md:col-span-8 space-y-3 text-xs">
                  <Badge variant="outline" className="text-[10px] text-sky-600 border-sky-500/40">
                    Pro Seller • Free 2-Day Shipping
                  </Badge>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {product.title}
                  </h3>

                  <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                    ${currentInfo.price}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Walmart Category Spec:</span>
                      <span className="font-mono font-semibold">MensClothing.Tops (CatId: 4015)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">California Prop 65:</span>
                      <span className="text-emerald-600 font-semibold">No Warning Required (Disclosed)</span>
                    </div>
                  </div>

                  <button className="py-2.5 px-6 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-full text-xs shadow-sm transition-colors">
                    Add to Cart — Arrives in 2 days
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* eBay Simulation */}
          {selectedChannel === 'eBay' && (
            <div className="rounded-2xl border border-blue-500/30 bg-surface shadow-md overflow-hidden">
              <div className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-4 py-2 flex items-center justify-between text-xs border-b border-slate-200 dark:border-slate-700">
                <span className="font-black text-blue-600 text-base tracking-tighter">ebay</span>
                <span className="text-[11px] text-slate-500 font-mono">Inventory REST v1 Trading Model</span>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs">
                <div className="md:col-span-4 aspect-square rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-4">
                  <Package className="w-16 h-16 text-blue-500 mb-2" />
                  <span className="text-[11px] font-semibold text-slate-500">eBay Trading Item Specifics</span>
                </div>

                <div className="md:col-span-8 space-y-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {product.title}
                  </h3>
                  <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Top Rated Plus: 30-day free returns • Free shipping</span>
                  </div>

                  <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                    US ${currentInfo.price}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div>
                      <span className="text-slate-400 block">Condition:</span>
                      <span className="font-semibold">New with tags</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Material:</span>
                      <span className="font-semibold">{product.attributes?.material?.value || '100% Cotton'}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button className="py-2 px-5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-full text-xs transition-colors">
                      Buy It Now
                    </button>
                    <button className="py-2 px-5 border border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 font-bold rounded-full text-xs transition-colors">
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-surface-elevated border-t border-border flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-text-muted">
            <Info className="w-4 h-4 text-accent" />
            <span>
              Simulated using native marketplace stylesheets and API payload parameters.
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs"
          >
            Close Simulator
          </Button>
        </div>
      </div>
    </div>
  );
};

