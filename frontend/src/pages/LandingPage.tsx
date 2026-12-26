import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Layers,
  FileText,
  CheckCircle2,
  AlertCircle,
  Store,
  Moon,
  Sun,
  Lock,
  ChevronRight,
  FolderKanban,
  ShieldCheck,
  Boxes,
  History,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { AuthModal } from '../components/auth/AuthModal';
import { InfographicWorkflow } from '../components/InfographicWorkflow';
import { AIAgentShowcase } from '../components/AIAgentShowcase';
import { SellerOSChatBot } from '../components/SellerOSChatBot';

interface LandingPageProps {
  onEnterApp: (page?: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

type ModuleTab = 'projects' | 'products' | 'review' | 'mapping' | 'marketplaces';

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  isDarkMode,
  onToggleTheme,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'signin' | 'signup'>('signin');
  const [activeModule, setActiveModule] = useState<ModuleTab>('projects');
  const [selectedChannel, setSelectedChannel] = useState<'Amazon' | 'Shopify' | 'Walmart' | 'eBay'>('Amazon');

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
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-surface/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center space-x-3 text-left group shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent to-sky-400 flex items-center justify-center text-white shadow-glow-ai group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-base font-black tracking-tight bg-gradient-to-r from-accent via-blue-600 to-sky-500 bg-clip-text text-transparent">
                  AI SellerOS
                </span>
                <Badge variant="premium" className="text-[10px] py-0 px-2">
                  v3.0
                </Badge>
              </div>
              <span className="text-[10px] text-text-muted font-mono block -mt-0.5">
                Multi-Project Catalog Workspace
              </span>
            </div>
          </button>

          {/* In-Page Application Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('workflow')}
              className="text-xs font-semibold px-3 h-8"
            >
              Pipeline
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('modules')}
              className="text-xs font-semibold px-3 h-8"
            >
              App Modules
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('ai-agents')}
              className="text-xs font-semibold px-3 h-8"
            >
              AI Agents
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => scrollToSection('ai-guide')}
              className="text-xs font-semibold px-3 h-8 text-accent gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Guide</span>
            </Button>
          </nav>

          {/* Auth & Theme Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl border border-border bg-surface-elevated text-text-muted hover:text-accent transition-colors"
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-accent" />}
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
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
                  onClick={() => onEnterApp('projects')}
                  className="gap-1.5 shadow-glow-ai h-8 text-xs px-3"
                >
                  <span>Project Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="text-xs hidden md:inline-flex h-8 px-2.5 text-text-muted hover:text-rose-500 hover:border-rose-500/30"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" onClick={openSignIn} className="text-xs font-semibold">
                  Sign In
                </Button>
                <Button variant="glow" size="sm" onClick={openSignUp} className="text-xs font-semibold shadow-glow-ai">
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. APPLICATION HERO */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[300px] bg-accent/12 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-semibold mb-5">
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Isolated Multi-Project Catalog Operations Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-text-primary max-w-4xl mx-auto leading-[1.12]">
            Supplier Catalogs to{' '}
            <span className="bg-gradient-to-r from-accent via-indigo-600 to-sky-500 bg-clip-text text-transparent">
              Marketplace Feeds
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base lg:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
            Upload PDFs, CSVs, and Excel spec sheets inside isolated project workspaces. Extract grounded attributes with source citations, resolve low-confidence items in the Human-in-the-Loop review queue, customize E-commerce mappings, and push channel-ready feeds.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="glow"
              size="lg"
              onClick={() => {
                if (isAuthenticated) onEnterApp('projects');
                else openSignUp();
              }}
              className="text-sm px-6 shadow-glow-ai"
            >
              <span>{isAuthenticated ? 'Open Project Dashboard' : 'Create Account & Launch'}</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            {!isAuthenticated && (
              <Button
                variant="outline"
                size="lg"
                onClick={openSignIn}
                className="text-sm px-5 border-accent/40 hover:bg-accent/5 text-accent font-semibold"
              >
                <Lock className="w-4 h-4 mr-2 text-accent" />
                <span>Sign In</span>
              </Button>
            )}

            <Button
              variant="ghost"
              size="lg"
              onClick={() => scrollToSection('modules')}
              className="text-sm text-text-muted hover:text-text-primary"
            >
              <ChevronRight className="w-4 h-4 mr-1 text-accent" />
              <span>Preview App Modules</span>
            </Button>
          </div>

          {/* Core Application Architecture Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 text-left">
            {[
              {
                icon: FolderKanban,
                title: 'Project Isolation',
                desc: 'Separate products, reviews, mappings & history per project ID.',
              },
              {
                icon: FileText,
                title: 'Grounded PDF Extraction',
                desc: 'Every extracted attribute links back to its exact source page.',
              },
              {
                icon: ShieldCheck,
                title: 'HITL AI Review Station',
                desc: 'Accept, reject, or override items with persistent audit trails.',
              },
              {
                icon: Layers,
                title: 'E-Commerce Mapping',
                desc: 'Dedicated attribute mapper for Amazon, Shopify, Walmart & eBay.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-4 rounded-2xl border border-border bg-surface/90 shadow-subtle">
                  <div className="flex items-center space-x-2 text-accent mb-1.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-bold text-text-primary">{item.title}</span>
                  </div>
                  <p className="text-[11px] text-text-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE APPLICATION PIPELINE */}
      <section id="workflow" className="py-14 border-t border-border bg-surface-elevated/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Badge variant="premium" className="mb-2">
              End-to-End Pipeline
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              How AI SellerOS Processes a Catalog
            </h2>
            <p className="text-text-muted mt-2 text-xs sm:text-sm">
              Select a stage to inspect how raw supplier documents move into validated marketplace feeds.
            </p>
          </div>

          <InfographicWorkflow />
        </div>
      </section>

      {/* 4. CORE APPLICATION MODULES PREVIEW */}
      <section id="modules" className="py-14 border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <Badge variant="outline" className="mb-2 text-accent border-accent/40">
              Inside the Workspace
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              Application Modules Overview
            </h2>
            <p className="text-text-muted mt-2 text-xs sm:text-sm">
              Every project workspace organizes your workflow across five dedicated modules.
            </p>
          </div>

          {/* Module Selector Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {[
              { id: 'projects', label: 'Project Dashboard', icon: FolderKanban },
              { id: 'products', label: 'Products & Proof', icon: Boxes },
              { id: 'review', label: 'AI Review & Audit', icon: AlertCircle },
              { id: 'mapping', label: 'E-Commerce Mapping', icon: Layers },
              { id: 'marketplaces', label: 'Marketplace Feeds', icon: Store },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeModule === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveModule(tab.id as ModuleTab)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border flex items-center space-x-1.5 ${
                    isActive
                      ? 'border-accent bg-accent text-white shadow-sm'
                      : 'border-border bg-surface text-text-secondary hover:border-accent/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Module Preview Box */}
          <div className="rounded-2xl border border-border bg-surface shadow-lg overflow-hidden">
            <div className="bg-surface-elevated px-4 py-2.5 border-b border-border flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="font-mono text-text-muted text-[11px] pl-1">
                  workspace/{activeModule}
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                Interactive Preview
              </Badge>
            </div>

            {activeModule === 'projects' && (
              <div className="p-6 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-text-primary">Multi-Project Workspace Canvas</h3>
                    <p className="text-text-muted">Create, rename, duplicate, archive, or switch projects without sharing mutable data.</p>
                  </div>
                  <Badge variant="success" className="text-[10px]">Post-Login Entry</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { name: 'NordicWear Flagship', type: 'E-Commerce Store', skus: 5, pending: 3 },
                    { name: 'ApexTech Electronics', type: 'Product Research', skus: 18, pending: 2 },
                    { name: 'LuminaLiving Home', type: 'Omnichannel Sync', skus: 8, pending: 0 },
                  ].map((p) => (
                    <div key={p.name} className="p-3.5 rounded-xl border border-border bg-surface-elevated/60 space-y-2">
                      <div className="font-bold text-text-primary">{p.name}</div>
                      <div className="text-[11px] text-text-muted">{p.type}</div>
                      <div className="flex justify-between pt-2 border-t border-border font-mono text-[11px]">
                        <span>{p.skus} Products</span>
                        <span className={p.pending > 0 ? 'text-rose-500 font-semibold' : 'text-emerald-500 font-semibold'}>
                          {p.pending} Pending AI
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeModule === 'products' && (
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <h3 className="font-bold text-sm text-text-primary">Products Master & Split-Screen Source Proof</h3>
                  <p className="text-text-muted">Compare extracted attributes side-by-side with exact PDF page snippets before approving.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl border border-accent/30 bg-accent/5 space-y-1.5">
                    <span className="font-bold text-accent text-[11px] uppercase">Source Evidence (PDF Page 3)</span>
                    <p className="font-mono text-[11px] text-text-secondary">
                      "100% GOTS Certified Organic Cotton, 185 GSM, pre-shrunk crewneck chassis."
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1.5">
                    <span className="font-bold text-emerald-600 text-[11px] uppercase">Canonical Product Record (98.4%)</span>
                    <p className="font-semibold text-text-primary">NordicWear Organic Cotton Crewneck T-Shirt</p>
                    <p className="font-mono text-[11px] text-text-muted">SKU: NOR-2001-BLK • Material Verified</p>
                  </div>
                </div>
              </div>
            )}

            {activeModule === 'review' && (
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <h3 className="font-bold text-sm text-text-primary">Human-in-the-Loop AI Review Queue & Audit History</h3>
                  <p className="text-text-muted">Low-confidence extractions escalate to review. Decisions persist across navigation and refresh into Accepted, Rejected, and History views.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-1">
                    <div className="flex items-center space-x-1.5 text-rose-500 font-bold">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Pending Review Queue</span>
                    </div>
                    <p className="text-[11px] text-text-muted">Approve AI value, override manually, or reject suggestion.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1">
                    <div className="flex items-center space-x-1.5 text-emerald-600 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Accepted Products</span>
                    </div>
                    <p className="text-[11px] text-text-muted">Verified listings ready for channel mapping & dispatch.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-border bg-surface-elevated space-y-1">
                    <div className="flex items-center space-x-1.5 text-text-primary font-bold">
                      <History className="w-3.5 h-3.5 text-accent" />
                      <span>Rejected & Audit History</span>
                    </div>
                    <p className="text-[11px] text-text-muted">Retained supplier values plus immutable decision logs.</p>
                  </div>
                </div>
              </div>
            )}

            {activeModule === 'mapping' && (
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <h3 className="font-bold text-sm text-text-primary">Dedicated Project E-Commerce Mapping</h3>
                  <p className="text-text-muted">Configure per-project canonical-to-marketplace attribute rules, pricing transforms, and mapping change history.</p>
                </div>
                <div className="border border-border rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-elevated border-b border-border text-text-muted">
                      <tr>
                        <th className="p-2.5">Canonical Field</th>
                        <th className="p-2.5">Rule</th>
                        <th className="p-2.5">Target Attribute</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono text-[11px]">
                      <tr>
                        <td className="p-2.5 font-semibold">sku</td>
                        <td className="p-2.5 text-accent">DIRECT</td>
                        <td className="p-2.5">item_sku (Amazon)</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-semibold">price</td>
                        <td className="p-2.5 text-accent">MARGIN_PLUS_18</td>
                        <td className="p-2.5">standard_price</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-semibold">title</td>
                        <td className="p-2.5 text-accent">TRIM_80</td>
                        <td className="p-2.5">product.title (eBay)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeModule === 'marketplaces' && (
              <div className="p-6 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-text-primary">Marketplace Hub & Feed Dispatch</h3>
                    <p className="text-text-muted">Select a channel to inspect the transformed output payload generated from your project catalog.</p>
                  </div>
                  <div className="flex gap-1.5">
                    {(['Amazon', 'Shopify', 'Walmart', 'eBay'] as const).map((ch) => (
                      <button
                        key={ch}
                        onClick={() => setSelectedChannel(ch)}
                        className={`px-2.5 py-1 rounded-lg font-semibold border transition-colors ${
                          selectedChannel === ch
                            ? 'bg-accent text-white border-accent'
                            : 'bg-surface-elevated text-text-secondary border-border hover:border-accent/40'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-surface-elevated border border-border font-mono text-[11px] text-accent overflow-x-auto">
                  {selectedChannel === 'Amazon' && (
                    <div>feed_product_type: "shirt" | item_sku: "NW-ORG-BLK-M" | standard_price: "41.29" | status: "POST_PRODUCT_DATA"</div>
                  )}
                  {selectedChannel === 'Shopify' && (
                    <div>mutation: "productCreateBatch" | vendor: "NordicWear" | variants.price: "31.49" | metafields: ["gots_cert"]</div>
                  )}
                  {selectedChannel === 'Walmart' && (
                    <div>spec: "Item Spec 4.2" | sku: "NW-ORG-BLK-M" | price.amount: 38.49 | prop65_warning: false</div>
                  )}
                  {selectedChannel === 'eBay' && (
                    <div>endpoint: "bulkCreateOrReplace" | title: "NordicWear Organic Cotton Crewneck" | price: "39.19 USD"</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. AI AGENTS IN THE APPLICATION */}
      <section id="ai-agents" className="py-14 border-t border-border bg-surface-elevated/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Badge variant="purple" className="mb-2">
              Agentic Backend
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              AI Agents Powering the Application
            </h2>
            <p className="text-text-muted mt-2 text-xs sm:text-sm">
              Inspect each specialized agent handling extraction, RAG verification, carrier rules, and channel schema mapping.
            </p>
          </div>

          <AIAgentShowcase />
        </div>
      </section>

      {/* 6. INTERACTIVE APPLICATION AI GUIDE */}
      <section id="ai-guide" className="py-14 border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <Badge variant="premium" className="mb-2">
              LangChain Application Assistant
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              Ask About Any Feature
            </h2>
            <p className="text-text-muted mt-2 text-xs sm:text-sm">
              Explore how projects, document extraction, HITL reviews, and channel mapping work inside AI SellerOS.
            </p>
          </div>

          <SellerOSChatBot inlineMode={true} />
        </div>
      </section>

      {/* 7. MINIMAL APPLICATION FOOTER */}
      <footer className="border-t border-border bg-surface py-6 text-xs text-text-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 rounded-md bg-accent flex items-center justify-center text-white">
              <Sparkles className="w-3 h-3" />
            </div>
            <span className="font-bold text-text-primary">AI SellerOS</span>
            <span>• Multi-Project Catalog Operations</span>
          </div>

          <div className="flex items-center flex-wrap gap-4">
            <button onClick={() => scrollToSection('workflow')} className="hover:text-accent">Pipeline</button>
            <button onClick={() => scrollToSection('modules')} className="hover:text-accent">Modules</button>
            <button onClick={() => scrollToSection('ai-agents')} className="hover:text-accent">AI Agents</button>
            <button onClick={() => scrollToSection('ai-guide')} className="hover:text-accent">AI Guide</button>
            <button onClick={openSignIn} className="hover:text-accent font-semibold text-accent">Sign In</button>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        defaultTab={authDefaultTab}
        onSuccess={() => onEnterApp('projects')}
      />
    </div>
  );
};
