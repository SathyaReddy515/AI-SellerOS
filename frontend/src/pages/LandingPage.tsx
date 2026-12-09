import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Database,
  Cpu,
  Store,
  Users,
  Search,
  Zap,
  BarChart3,
  Moon,
  Sun,
  Lock,
  Eye,
  Check,
  Star,
  Truck,
  Package,
  QrCode,
  TrendingUp,
  HelpCircle,
  XCircle,
  MessageSquare
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { useAuth, Role } from '../context/AuthContext';
import { AuthModal } from '../components/auth/AuthModal';
import { InfographicWorkflow } from '../components/InfographicWorkflow';
import { AIAgentShowcase } from '../components/AIAgentShowcase';
import { SellerOSChatBot } from '../components/SellerOSChatBot';

interface LandingPageProps {
  onEnterApp: (page?: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  isDarkMode,
  onToggleTheme,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'signin' | 'signup'>('signin');
  const [activeTourTab, setActiveTourTab] = useState<'grid' | 'proof' | 'delivery' | 'hitl'>('grid');
  const [selectedMarketplace, setSelectedMarketplace] = useState<string>('Amazon');

  const openSignIn = () => {
    setAuthDefaultTab('signin');
    setAuthModalOpen(true);
  };

  const openSignUp = () => {
    setAuthDefaultTab('signup');
    setAuthModalOpen(true);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans selection:bg-accent/20 selection:text-accent">
      {/* 1. STICKY TOPBAR NAVIGATION */}
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-surface/90 backdrop-blur-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand (Informational - smooth scroll to top) */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center space-x-3 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-sky-400 flex items-center justify-center text-white shadow-glow-ai group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-black tracking-tight bg-gradient-to-r from-accent via-blue-600 to-sky-500 bg-clip-text text-transparent">
                  AI SellerOS
                </span>
                <Badge variant="premium" className="text-[10px] py-0 px-2">
                  v2.4
                </Badge>
              </div>
              <span className="text-[10px] text-text-muted font-mono block -mt-1">
                Supplier Data to Marketplace Feeds
              </span>
            </div>
          </button>

          {/* In-Page Navigation Links (Strictly smooth-scroll, no navigating away) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('problem-solution')}
              className="text-xs font-semibold px-2 xl:px-3 h-8"
            >
              Why SellerOS
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('infographic')}
              className="text-xs font-semibold px-2 xl:px-3 h-8"
            >
              How It Works
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('ai-agents')}
              className="text-xs font-semibold px-2 xl:px-3 h-8"
            >
              AI Agents
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('tour')}
              className="text-xs font-semibold px-2 xl:px-3 h-8 hidden xl:inline-flex"
            >
              Tour
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('marketplaces')}
              className="text-xs font-semibold px-2 xl:px-3 h-8"
            >
              Marketplaces
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('ai-bot')}
              className="text-xs font-semibold px-2 xl:px-3 h-8 text-accent gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Guide</span>
            </Button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl border border-border bg-surface-elevated text-text-muted hover:text-accent transition-colors shrink-0"
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-accent" />}
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                {/* User identity badge pill */}
                <div className="hidden sm:flex items-center space-x-2 pl-2.5 pr-3 py-1 rounded-xl bg-surface-elevated border border-border">
                  <div className="w-6 h-6 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center text-accent font-bold text-xs">
                    {user.name.charAt(0)}
                  </div>
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-xs font-bold text-text-primary line-clamp-1 max-w-[110px]">{user.name}</span>
                    <span className="text-[9px] text-accent font-semibold font-mono">{user.role}</span>
                  </div>
                </div>

                <Button
                  variant="glow"
                  size="sm"
                  onClick={() => onEnterApp('dashboard')}
                  className="gap-1.5 shadow-glow-ai h-8 text-xs px-3"
                >
                  <span>Launch Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="text-xs hidden md:inline-flex h-8 px-2.5 text-text-muted hover:text-rose-500 hover:border-rose-500/30"
                  title="Sign Out"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={openSignIn}
                  className="text-xs font-semibold"
                >
                  Sign In
                </Button>
                <Button
                  variant="glow"
                  size="sm"
                  onClick={openSignUp}
                  className="text-xs font-semibold shadow-glow-ai"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Subtle Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-accent/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-10 right-10 w-[300px] h-[300px] bg-sky-400/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-semibold mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-accent animate-pulse" />
            <span>Autonomous Catalog Engine for Multi-Channel Suppliers</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-text-primary max-w-4xl mx-auto leading-[1.1]">
            Turn Messy Supplier Data Into{' '}
            <span className="bg-gradient-to-r from-accent via-indigo-600 to-sky-500 bg-clip-text text-transparent">
              Marketplace-Ready
            </span>{' '}
            Catalogs
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg lg:text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
            Ingest unstructured PDFs, foreign packing manifests, and messy Excel files. Our AI agents extract grounded product specs, audit carrier dimensional weights to eliminate chargebacks, and push 1-click feeds directly to <strong>Amazon, Shopify, Walmart, and eBay</strong>.
          </p>

          {/* Call to Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Button
              variant="glow"
              size="lg"
              onClick={() => {
                if (isAuthenticated) onEnterApp('dashboard');
                else openSignUp();
              }}
              className="text-sm sm:text-base px-6 shadow-glow-ai"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={openSignIn}
              className="text-sm sm:text-base px-6 border-accent/40 hover:bg-accent/5 text-accent font-semibold"
            >
              <Lock className="w-4 h-4 mr-2 text-accent" />
              <span>Sign In with Credentials</span>
            </Button>

            <Button
              variant="ghost"
              size="lg"
              onClick={() => scrollToSection('infographic')}
              className="text-sm sm:text-base text-text-muted hover:text-text-primary"
            >
              <ChevronRight className="w-4 h-4 mr-1 text-accent" />
              <span>Explore Interactive Pipeline</span>
            </Button>
          </div>

          {/* Trust Metrics Bar */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto border-y border-border/80 py-6 text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-text-primary font-mono">91.4%</div>
              <div className="text-xs text-text-muted mt-1 font-medium">Straight-Through Automation</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-accent font-mono">2.4M+</div>
              <div className="text-xs text-text-muted mt-1 font-medium">SKUs Processed Monthly</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-500 font-mono">0</div>
              <div className="text-xs text-text-muted mt-1 font-medium">Carrier DIM Penalties</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-500 font-mono">&lt;450ms</div>
              <div className="text-xs text-text-muted mt-1 font-medium">pgvector RAG Retrieval</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PROBLEM VS. SOLUTION VISUAL COMPARISON */}
      <section id="problem-solution" className="py-20 border-t border-border bg-surface-elevated/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="purple" className="mb-3">
              The Supplier Dilemma
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Why Traditional Catalog Management Fails
            </h2>
            <p className="text-text-muted mt-3 text-sm sm:text-base">
              Suppliers spend weeks transcribing factory documents, only to face expensive carrier chargebacks and rejected channel feeds.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Before Card */}
            <div className="p-6 rounded-2xl border border-red-500/30 bg-red-500/5 shadow-subtle flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="font-extrabold text-sm text-red-500 uppercase tracking-wider">
                      The Factory Nightmare (Before)
                    </span>
                  </div>
                  <Badge variant="outline" className="text-[10px] text-red-500 border-red-500/30">
                    2–3 Weeks Delay
                  </Badge>
                </div>

                <ul className="space-y-3.5 text-xs text-text-secondary">
                  <li className="flex items-start space-x-2.5">
                    <span className="text-red-500 font-bold mt-0.5">✕</span>
                    <span><strong>Chaotic Data Sources:</strong> Scanned PDF invoices, Chinese packing manifests, and unstructured Excel tables with conflicting columns.</span>
                  </li>
                  <li className="flex items-start space-x-2.5">
                    <span className="text-red-500 font-bold mt-0.5">✕</span>
                    <span><strong>Costly Carrier Penalties:</strong> Raw factory weights don't account for FedEx/UPS Dimensional Weight ($L \times W \times H / 139$), causing thousands in billing audit adjustments.</span>
                  </li>
                  <li className="flex items-start space-x-2.5">
                    <span className="text-red-500 font-bold mt-0.5">✕</span>
                    <span><strong>Manual Channel Mappers:</strong> Staff manually formats CSV files for Amazon, Shopify, Walmart, and eBay with high error rates.</span>
                  </li>
                </ul>

                <div className="mt-5 p-3 rounded-xl bg-surface border border-red-500/20 font-mono text-[11px] text-text-muted">
                  "NW-TEE-ORG-BLK-M-2026-REV | 100% Cttn GOTS | box size 40x30x20cm, 50pcs/ctn, gw 12kg"
                  <div className="text-red-500 font-semibold mt-1">⚠️ Missing dimensional weight calculation, no Amazon ASIN mapping</div>
                </div>
              </div>
            </div>

            {/* After Card */}
            <div className="p-6 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 shadow-subtle flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="font-extrabold text-sm text-emerald-600 uppercase tracking-wider">
                      The AI SellerOS Engine (After)
                    </span>
                  </div>
                  <Badge variant="success" className="text-[10px]">
                    Under 60 Seconds
                  </Badge>
                </div>

                <ul className="space-y-3.5 text-xs text-text-secondary">
                  <li className="flex items-start space-x-2.5">
                    <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                    <span><strong>Multimodal Ingestion:</strong> Deep OCR parses foreign invoices, tables, and spec sheets with zero manual template setup.</span>
                  </li>
                  <li className="flex items-start space-x-2.5">
                    <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                    <span><strong>Zero Carrier Chargebacks:</strong> Automated dimensional weight calculation (0.37 kg billed tier), carrier barcodes, and delivery partner reconciliation.</span>
                  </li>
                  <li className="flex items-start space-x-2.5">
                    <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                    <span><strong>1-Click Multi-Channel Push:</strong> Generates Amazon SP-API flat files, Shopify GraphQL metafields, and Walmart Spec 4.2 from a single master record.</span>
                  </li>
                </ul>

                <div className="mt-5 p-3 rounded-xl bg-surface border border-emerald-500/30 font-mono text-[11px] text-text-primary">
                  <span className="text-emerald-600 font-bold">NordicWear Organic Cotton Crewneck T-Shirt</span>
                  <div className="text-text-muted mt-0.5">DIM Weight: 0.37 kg • Master Box: 40x30x20cm • Citations: Locked to Page 3</div>
                  <div className="text-emerald-600 font-semibold mt-1">✓ Feeds ready for Amazon, Shopify, Walmart & eBay</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE INFOGRAPHIC: HOW IT WORKS */}
      <section id="infographic" className="py-20 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="premium" className="mb-3">
              Interactive Architecture Infographic
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              How AI SellerOS Works: The 4-Stage Engine
            </h2>
            <p className="text-text-muted mt-3 text-sm sm:text-base">
              Click any stage below to inspect the raw input transformation, dimensional weight formula, and validated marketplace output.
            </p>
          </div>

          <InfographicWorkflow />
        </div>
      </section>

      {/* 5. AUTONOMOUS AI AGENTS SHOWCASE */}
      <section id="ai-agents" className="py-20 border-t border-border bg-surface-elevated/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="purple" className="mb-3">
              Live Operations Center
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Meet the Autonomous AI Agent Fleet
            </h2>
            <p className="text-text-muted mt-3 text-sm sm:text-base">
              Specialized domain agents work collaboratively to extract, audit, validate, and syndicate your product data with zero hallucinations.
            </p>
          </div>

          <AIAgentShowcase />
        </div>
      </section>

      {/* 6. INTERACTIVE APPLICATION TOUR (NO UNINTENDED NAVIGATION) */}
      <section id="tour" className="py-20 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge variant="outline" className="mb-3 text-accent border-accent/40">
              In-Page Application Tour
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Experience the Operator Interface
            </h2>
            <p className="text-text-muted mt-3 text-sm sm:text-base">
              Switch between workspaces to preview our progressive disclosure tables, carrier audit centers, and split-screen proof visualizers without leaving the page.
            </p>
          </div>

          {/* Tour Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {[
              { id: 'grid', label: '🏷️ Master Products Grid & Bulk Dock' },
              { id: 'proof', label: '🔍 Split-Screen Proof Visualizer' },
              { id: 'delivery', label: '🚚 Delivery Partner Reconciliation' },
              { id: 'hitl', label: '🛡️ HITL Review Workstation' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTourTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                  activeTourTab === tab.id
                    ? 'border-accent bg-accent text-white shadow-md'
                    : 'border-border bg-surface text-text-secondary hover:border-accent/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Interactive Screen Preview Container */}
          <div className="rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden max-w-5xl mx-auto">
            {/* Simulated Browser Bar */}
            <div className="bg-surface-elevated px-4 py-3 border-b border-border flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <span className="font-mono text-text-muted pl-2 text-[11px]">
                  https://selleros.internal/workspace/{activeTourTab}
                </span>
              </div>
              <Badge variant="success" className="text-[10px]">
                Production UI v2.4 Active
              </Badge>
            </div>

            {/* Tour Tab 1: Products Grid */}
            {activeTourTab === 'grid' && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-text-primary">Master Products Grid</h3>
                    <p className="text-xs text-text-muted">
                      Progressive disclosure: Click the chevron to expand logistics specs without leaving the table.
                    </p>
                  </div>
                  <Badge variant="outline" className="font-mono text-xs">3 Products Selected</Badge>
                </div>

                <div className="border border-border rounded-xl overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-surface-elevated border-b border-border text-text-muted">
                      <tr>
                        <th className="p-3 text-left w-8"><input type="checkbox" defaultChecked /></th>
                        <th className="p-3 text-left">SKU / Product</th>
                        <th className="p-3 text-left">Category</th>
                        <th className="p-3 text-left">Confidence</th>
                        <th className="p-3 text-left">DIM Weight</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr className="bg-accent/5">
                        <td className="p-3"><input type="checkbox" defaultChecked /></td>
                        <td className="p-3 font-semibold text-text-primary">
                          NordicWear Organic Crewneck T-Shirt
                          <span className="block text-[10px] text-text-muted font-mono">SKU-8402 • Black / M</span>
                        </td>
                        <td className="p-3">Apparel &gt; Shirts</td>
                        <td className="p-3"><Badge variant="success" className="text-[10px]">98.4%</Badge></td>
                        <td className="p-3 font-mono font-bold text-accent">0.37 kg</td>
                        <td className="p-3 text-right">
                          <span className="text-xs text-accent font-semibold px-2 py-1 rounded bg-accent/10">Proof Active</span>
                        </td>
                      </tr>
                      {/* Expanded Drawer Preview */}
                      <tr className="bg-surface-elevated/70">
                        <td colSpan={6} className="p-4 border-l-2 border-accent">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <div className="p-2.5 rounded-lg border border-border bg-surface">
                              <span className="text-[10px] text-text-muted block font-semibold">UNIT FULFILLMENT</span>
                              <div className="font-mono mt-1">28 x 22 x 3 cm (240g)</div>
                              <div className="text-[10px] text-emerald-600 mt-0.5">Billed as 0.37 kg (Volumetric)</div>
                            </div>
                            <div className="p-2.5 rounded-lg border border-border bg-surface">
                              <span className="text-[10px] text-text-muted block font-semibold">MASTER CARTON</span>
                              <div className="font-mono mt-1">40 x 30 x 20 cm (12.0 kg)</div>
                              <div className="text-[10px] text-accent mt-0.5">50 units/carton (FedEx verified)</div>
                            </div>
                            <div className="p-2.5 rounded-lg border border-border bg-surface">
                              <span className="text-[10px] text-text-muted block font-semibold">CARRIER BARCODE</span>
                              <div className="font-mono mt-1">GS1-128: 00840291847120</div>
                              <div className="text-[10px] text-blue-600 mt-0.5">Ready for Amazon FBA & WFS</div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Simulated Floating Bulk Bar */}
                <div className="p-3 rounded-xl bg-surface-elevated border border-accent/40 flex items-center justify-between text-xs shadow-md">
                  <div className="flex items-center space-x-2">
                    <Badge variant="purple" className="text-xs">3 Selected</Badge>
                    <span className="text-text-secondary font-medium">Floating Bulk Dock Activated</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white font-semibold text-[11px]">Quick Approve</span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-white font-semibold text-[11px]">Carrier Audit</span>
                    <span className="px-2.5 py-1 rounded-lg bg-accent text-white font-semibold text-[11px]">Push Channels</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tour Tab 2: Split Proof Inspector */}
            {activeTourTab === 'proof' && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-text-primary">Split-Screen Proof Visualizer</h3>
                    <p className="text-xs text-text-muted">
                      Zero hallucination audit: Compare raw supplier PDF text directly against normalized e-commerce fields.
                    </p>
                  </div>
                  <Badge variant="success" className="text-xs">Verification Locked</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Left: Raw Document Proof */}
                  <div className="p-4 rounded-xl border border-accent/30 bg-accent/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-accent uppercase text-[11px] flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />
                        Raw Factory PDF (Source)
                      </span>
                      <span className="font-mono text-[10px] text-text-muted">Page 3, Line 14</span>
                    </div>
                    <div className="p-3 rounded-lg bg-surface border border-border font-mono text-[11px] leading-relaxed text-text-secondary">
                      "Fabric specification cert #981. Heavyweight combed organic cotton chassis, pre-shrunk, double-stitched collar, 185 GSM (5.4 oz)."
                    </div>
                    <div className="text-[10px] text-text-muted">
                      Source Document: <span className="font-mono text-accent">factory_invoice_8921.pdf</span>
                    </div>
                  </div>

                  {/* Right: Normalized Canonical Listing */}
                  <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-600 uppercase text-[11px] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Normalized Canonical Output
                      </span>
                      <Badge variant="success" className="text-[10px]">98.4% Confidence</Badge>
                    </div>
                    <div className="space-y-1.5 font-sans text-xs">
                      <div className="p-2 rounded bg-surface border border-border">
                        <span className="text-text-muted text-[10px] block">Extracted Title</span>
                        <span className="font-semibold text-text-primary">NordicWear Ultra-Comfort Organic Cotton Crewneck T-Shirt</span>
                      </div>
                      <div className="p-2 rounded bg-surface border border-border">
                        <span className="text-text-muted text-[10px] block">Material Composition</span>
                        <span className="font-semibold text-text-primary">100% GOTS Certified Organic Cotton (185 GSM)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tour Tab 3: Delivery Partner Sync */}
            {activeTourTab === 'delivery' && (
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <h3 className="font-bold text-base text-text-primary">Delivery Partner Reconciliation Center</h3>
                  <p className="text-xs text-text-muted">
                    Reconciles supplier specs against carrier tariffs (FedEx/UPS/DHL), generates reconciliation CSVs, and dispatches ERP webhooks.
                  </p>
                </div>

                <div className="border border-border rounded-xl overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-surface-elevated border-b border-border text-text-muted">
                      <tr>
                        <th className="p-3 text-left">SKU</th>
                        <th className="p-3 text-left">Supplier Box</th>
                        <th className="p-3 text-left">Actual Weight</th>
                        <th className="p-3 text-left">Carrier DIM Weight</th>
                        <th className="p-3 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr>
                        <td className="p-3 font-mono font-bold">SKU-8402</td>
                        <td className="p-3 font-mono">28 x 22 x 3 cm</td>
                        <td className="p-3 font-mono">0.24 kg</td>
                        <td className="p-3 font-mono font-bold text-accent">0.37 kg</td>
                        <td className="p-3"><Badge variant="success" className="text-[10px]">Reconciled</Badge></td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold">SKU-9021</td>
                        <td className="p-3 font-mono">35 x 25 x 10 cm</td>
                        <td className="p-3 font-mono">0.65 kg</td>
                        <td className="p-3 font-mono font-bold text-accent">1.75 kg</td>
                        <td className="p-3"><Badge variant="purple" className="text-[10px]">DIM Applied</Badge></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-surface-elevated rounded-xl border border-border">
                  <span className="text-text-muted">ERP Webhook Status: <strong className="text-emerald-600">Dispatched (200 OK)</strong></span>
                  <span className="font-mono text-accent">Manifest: FEDEX_RECON_2026.csv (Ready)</span>
                </div>
              </div>
            )}

            {/* Tour Tab 4: HITL Review Queue */}
            {activeTourTab === 'hitl' && (
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <h3 className="font-bold text-base text-text-primary">Human-in-the-Loop (HITL) Queue</h3>
                  <p className="text-xs text-text-muted">
                    Safety-gating: Any field extracted with confidence below 70% is isolated for human review before reaching marketplaces.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-700 dark:text-amber-400 block text-sm">
                      1 SKU Quarantined: Fabric Weight Ambiguity
                    </span>
                    <p className="text-text-secondary mt-1">
                      Raw document listed both "180g" and "185 GSM". AI assigned 64% confidence. Human Catalog Manager approval required.
                    </p>
                    <div className="mt-3 flex items-center space-x-2">
                      <span className="px-3 py-1 bg-accent text-white font-semibold rounded-lg">Approve 185 GSM</span>
                      <span className="px-3 py-1 bg-surface border border-border rounded-lg">Edit Value</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. MARKETPLACE CHANNELS INTERACTIVE HUB */}
      <section id="marketplaces" className="py-20 border-t border-border bg-surface-elevated/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="outline" className="mb-3 text-accent border-accent/40">
              Omnichannel Ready
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              One Master Catalog. Every Major Channel.
            </h2>
            <p className="text-text-muted mt-3 text-sm sm:text-base">
              Click a channel below to preview how our Decoupled Schema Mappers transform your master catalog into exact marketplace formats.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              {
                name: 'Amazon',
                spec: 'SP-API Flat File v4.1',
                desc: 'Variation matrices, category node IDs, ASIN compliance.',
                status: 'Connected',
              },
              {
                name: 'Shopify Plus',
                spec: 'GraphQL Admin 2026-04',
                desc: 'Metafields, variants, high-res webp asset sync.',
                status: 'Live Sync',
              },
              {
                name: 'Walmart Marketplace',
                spec: 'Item Spec 4.2',
                desc: 'Mandatory GTIN validation, allergen disclosures.',
                status: 'Validated',
              },
              {
                name: 'eBay Enterprise',
                spec: 'Inventory REST v1',
                desc: 'Compatibility lists, aspect mapping, fulfillment.',
                status: 'Ready',
              },
            ].map((m) => {
              const isSelected = selectedMarketplace === m.name;
              return (
                <button
                  key={m.name}
                  onClick={() => setSelectedMarketplace(m.name)}
                  className={`p-5 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'border-accent bg-accent/5 shadow-md scale-[1.02]'
                      : 'border-border bg-surface hover:border-accent/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-extrabold text-base text-text-primary">
                      {m.name}
                    </span>
                    <Badge variant={isSelected ? 'default' : 'outline'} className="text-[10px]">
                      {m.status}
                    </Badge>
                  </div>
                  <div className="text-xs font-mono text-accent mb-2">{m.spec}</div>
                  <p className="text-xs text-text-muted leading-relaxed">{m.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Selected Marketplace Live Schema Transformation Card */}
          <div className="p-6 rounded-2xl border border-border bg-surface shadow-xl max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
              <div className="flex items-center space-x-2">
                <Store className="w-5 h-5 text-accent" />
                <span className="font-bold text-sm text-text-primary">
                  Live Feed Generation Preview: {selectedMarketplace}
                </span>
              </div>
              <Badge variant="purple" className="text-xs font-mono">100% Taxonomically Compliant</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3 rounded-xl bg-surface-elevated border border-border space-y-1">
                <span className="text-text-muted block text-[10px]">CANONICAL MASTER PRODUCT</span>
                <div className="text-text-primary font-bold">NordicWear Organic Crewneck</div>
                <div className="text-text-secondary">Color: Black | Size: M | Material: 100% Cotton</div>
                <div className="text-accent">Carrier Billed Weight: 0.37 kg</div>
              </div>

              <div className="p-3 rounded-xl bg-surface-elevated border border-accent/30 space-y-1">
                <span className="text-accent block text-[10px]">MAPPED {selectedMarketplace.toUpperCase()} FEED</span>
                {selectedMarketplace === 'Amazon' && (
                  <div className="text-text-secondary leading-relaxed">
                    feed_product_type: shirt<br />
                    item_sku: NW-ORG-BLK-M<br />
                    standard_price: 24.99<br />
                    fulfillment_center_id: AMAZON_NA (FBA Ready)
                  </div>
                )}
                {selectedMarketplace === 'Shopify Plus' && (
                  <div className="text-text-secondary leading-relaxed">
                    mutation: productCreate<br />
                    handle: "nordicwear-organic-crewneck"<br />
                    metafields: [brand_cert: "GOTS-981"]<br />
                    inventory: tracked_by_location
                  </div>
                )}
                {selectedMarketplace === 'Walmart Marketplace' && (
                  <div className="text-text-secondary leading-relaxed">
                    spec_version: "Item Spec 4.2"<br />
                    product_id_type: GTIN (00840291847120)<br />
                    prop_65_warning: false<br />
                    wfs_eligible: true
                  </div>
                )}
                {selectedMarketplace === 'eBay Enterprise' && (
                  <div className="text-text-secondary leading-relaxed">
                    call: createOrReplaceInventoryItem<br />
                    aspects: &#123; "Material": "100% Cotton", "Size": "M" &#125;<br />
                    packageWeightAndSize: &#123; "weight": 0.37 kg &#125;
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. EMBEDDED LANGCHAIN AI INTERACTIVE ASSISTANT */}
      <section id="ai-bot" className="py-20 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge variant="premium" className="mb-3">
              Grounded AI Assistant
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Have Questions? Ask Our LangChain AI Guide
            </h2>
            <p className="text-text-muted mt-3 text-sm sm:text-base">
              Test queries directly with our conversational agent. Grounded on our exact catalog transformation rules, dimensional formulas, and multi-channel features.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <SellerOSChatBot inlineMode={true} />
          </div>
        </div>
      </section>

      {/* 9. ROLE-BASED ACCESS CONTROL (RBAC) */}
      <section id="roles" className="py-20 border-t border-border bg-surface-elevated/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="purple" className="mb-3">
              Streamlined Operational RBAC
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Two Focused Roles. Zero Confusion.
            </h2>
            <p className="text-text-muted mt-3 text-sm sm:text-base">
              Streamlined to remove clutter. Catalog Managers run the operational pipeline, while Admins govern system settings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              {
                role: 'Catalog Manager',
                name: 'Sarah Chen',
                title: 'Lead Catalog Architect',
                badge: '7 Workspaces',
                badgeVariant: 'default' as const,
                desc: 'Uploads supplier PDFs/CSVs, audits the Progressive Disclosure DataGrid, verifies split-screen proof, runs Carrier Delivery Partner Sync, and pushes 1-click feeds to marketplaces.',
                credentials: 'catalog@selleros.com / password123',
              },
              {
                role: 'Admin',
                name: 'Alex Mercer',
                title: 'VP of E-Commerce Operations',
                badge: 'All 8 Workspaces',
                badgeVariant: 'purple' as const,
                desc: 'Full root administrative governance across all 8 modules, including Global System Settings, user accounts, model provider configuration, and pgvector parameters.',
                credentials: 'admin@selleros.com / password123',
              },
            ].map((p) => (
              <Card key={p.role} className="flex flex-col justify-between hover:border-accent transition-all">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-accent font-mono">{p.role}</span>
                    <Badge variant={p.badgeVariant} className="text-[10px]">{p.badge}</Badge>
                  </div>
                  <CardTitle className="text-base">{p.name}</CardTitle>
                  <span className="text-[11px] text-text-muted">{p.title}</span>
                  <CardDescription className="pt-2 text-xs leading-relaxed">
                    {p.desc}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 space-y-3">
                  <div className="p-2.5 rounded-lg bg-surface-elevated border border-border text-[11px] font-mono text-text-muted">
                    Login: <span className="text-accent font-bold">{p.credentials}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs font-semibold hover:bg-accent hover:text-white"
                    onClick={openSignIn}
                  >
                    <span>Sign In as {p.role}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 10. CALL TO ACTION BANNER */}
      <section className="py-20 border-t border-border bg-gradient-to-b from-surface to-accent/5">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
            Ready to Automate Your Supplier Catalogs?
          </h2>
          <p className="mt-4 text-base text-text-secondary max-w-xl mx-auto">
            Eliminate weeks of manual data entry, prevent carrier dimensional chargebacks, and push 1-click listings everywhere you sell.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button
              variant="glow"
              size="lg"
              onClick={openSignUp}
              className="text-base px-8 shadow-glow-ai"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={openSignIn}
              className="text-base px-8"
            >
              <Lock className="w-4 h-4 mr-2" />
              <span>Sign In with Existing Account</span>
            </Button>
          </div>
        </div>
      </section>

      {/* 11. FOOTER (Strictly informational anchors) */}
      <footer className="border-t border-border bg-surface py-12 text-xs text-text-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-6 h-6 rounded-lg bg-accent flex items-center justify-center text-white">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <span className="font-extrabold text-sm text-text-primary">AI SellerOS</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                The enterprise catalog intelligence engine turning messy supplier documents into verified carrier-ready marketplace feeds.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-text-primary mb-2">Explore Features</h4>
              <ul className="space-y-1.5">
                <li><button onClick={() => scrollToSection('problem-solution')} className="hover:text-accent">Why SellerOS</button></li>
                <li><button onClick={() => scrollToSection('infographic')} className="hover:text-accent">4-Stage Pipeline</button></li>
                <li><button onClick={() => scrollToSection('ai-agents')} className="hover:text-accent">AI Agent Fleet</button></li>
                <li><button onClick={() => scrollToSection('tour')} className="hover:text-accent">Application Tour</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-text-primary mb-2">Channels & Integrations</h4>
              <ul className="space-y-1.5">
                <li><button onClick={() => scrollToSection('marketplaces')} className="hover:text-accent">Amazon SP-API</button></li>
                <li><button onClick={() => scrollToSection('marketplaces')} className="hover:text-accent">Shopify Plus GraphQL</button></li>
                <li><button onClick={() => scrollToSection('marketplaces')} className="hover:text-accent">Walmart Item Spec 4.2</button></li>
                <li><button onClick={() => scrollToSection('marketplaces')} className="hover:text-accent">eBay REST Inventory</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-text-primary mb-2">Compliance & Security</h4>
              <ul className="space-y-1.5 text-[11px]">
                <li className="flex items-center space-x-1.5 text-emerald-600">
                  <Shield className="w-3.5 h-3.5" />
                  <span>SOC-2 Type II Certified</span>
                </li>
                <li className="flex items-center space-x-1.5 text-blue-600">
                  <Lock className="w-3.5 h-3.5" />
                  <span>ISO 27001 & GDPR Compliant</span>
                </li>
                <li><span>pgvector AES-256 Encrypted</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              © 2026 AI SellerOS Inc. All rights reserved. Enterprise Catalog Intelligence System.
            </div>
            <div className="flex space-x-4">
              <button onClick={openSignIn} className="hover:text-accent font-semibold">Sign In</button>
              <button onClick={openSignUp} className="hover:text-accent font-semibold">Register Account</button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating LangChain Bot in Bottom Right */}
      <SellerOSChatBot />

      {/* Auth Modal */}
      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        defaultTab={authDefaultTab}
        onSuccess={() => onEnterApp('dashboard')}
      />
    </div>
  );
};
