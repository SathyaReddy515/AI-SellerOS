import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Boxes,
  AlertCircle,
  BookOpen,
  Store,
  BarChart3,
  Settings,
  Search,
  Moon,
  Sun,
  Building2,
  Sparkles,
  Menu,
  X,
  ShieldCheck,
  Globe,
  LogOut,
  ChevronDown,
  User,
  Shield,
  Lock,
  ArrowRight,
  Info,
  CheckCircle2,
  HelpCircle,
  FolderKanban,
  Layers,
  XCircle,
  History,
  ArrowLeft,
  Check,
  Plus,
} from 'lucide-react';
import { CommandPalette } from '../components/CommandPalette';
import { GroundedAIAssistant } from '../components/GroundedAIAssistant';
import { useAuth, Role } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import { useReview } from '../context/ReviewContext';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { AuthModal } from '../components/auth/AuthModal';

interface AppShellProps {
  children: React.ReactNode;
  activePage: string;
  onNavigate: (pageId: string) => void;
  onSwitchProject?: (projectId: string) => void;
  reviewQueueCount?: number;
}

// Step-by-step guidance tailored to the streamlined 2-role architecture
const ROLE_STEP_GUIDES: Record<Role, { title: string; subtitle: string; steps: { num: string; title: string; desc: string }[] }> = {
  'Catalog Manager': {
    title: 'Catalog Operations Workflow',
    subtitle: 'Transform raw supplier catalogs into validated omnichannel listings in 3 simple steps:',
    steps: [
      {
        num: '01',
        title: 'Upload Supplier Catalogs',
        desc: 'Go to Catalogs & Files. Drop your PDF spec sheets, CSVs, or Excel files.',
      },
      {
        num: '02',
        title: 'Review Grounded Products & Queue',
        desc: 'Inspect extracted products and verify items in the AI Review Queue (<70% confidence).',
      },
      {
        num: '03',
        title: 'Marketplace & Delivery Partner Sync',
        desc: 'Map feeds to Amazon, Shopify, Walmart & eBay, and export delivery reconciliation reports.',
      },
    ],
  },
  Admin: {
    title: 'Enterprise Administrator Workspace',
    subtitle: 'Govern platform-wide catalog velocity, AI models, and user role security:',
    steps: [
      {
        num: '01',
        title: 'Monitor Catalog Health & Telemetry',
        desc: 'Review straight-through automation rate (91.4%) and channel SLA telemetry in Analytics.',
      },
      {
        num: '02',
        title: 'Govern Vector Knowledge (RAG)',
        desc: 'Curate brand compliance guidelines and marketplace validation rules in pgvector.',
      },
      {
        num: '03',
        title: 'Manage System Settings & RBAC',
        desc: 'Control AI confidence thresholds, LLM parameters, and team account provisioning in Settings.',
      },
    ],
  },
};

export const AppShell: React.FC<AppShellProps> = ({
  children,
  activePage,
  onNavigate,
  onSwitchProject,
}) => {
  const { user, isPageAllowed, logout } = useAuth();
  const { projects, activeProject, activeProjectId, setActiveProject } = useProject();
  const { pendingQueue, acceptedList, rejectedList, reviewHistory } = useReview();

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProjectSwitcherOpen, setIsProjectSwitcherOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [showStepGuide, setShowStepGuide] = useState(true);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const allNavItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Boxes },
    { id: 'catalogs', label: 'Catalogs & Files', icon: Package },
    {
      id: 'review-queue',
      label: 'AI Review',
      icon: AlertCircle,
      badge: pendingQueue.length,
    },
    {
      id: 'accepted-products',
      label: 'Accepted Products',
      icon: CheckCircle2,
      badge: acceptedList.length > 0 ? acceptedList.length : undefined,
    },
    {
      id: 'rejected-products',
      label: 'Rejected Products',
      icon: XCircle,
      badge: rejectedList.length > 0 ? rejectedList.length : undefined,
    },
    { id: 'ecommerce-mapping', label: 'E-commerce Mapping', icon: Layers },
    {
      id: 'review-history',
      label: 'Review History',
      icon: History,
      badge: reviewHistory.length > 0 ? reviewHistory.length : undefined,
    },
    { id: 'marketplaces', label: 'Marketplaces', icon: Store },
    { id: 'knowledge', label: 'Knowledge Base (RAG)', icon: BookOpen },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Project Settings', icon: Settings },
  ];

  const handleSelectProject = (projectId: string) => {
    setIsProjectSwitcherOpen(false);
    if (onSwitchProject) {
      onSwitchProject(projectId);
    } else {
      setActiveProject(projectId);
    }
  };

  const currentRole: Role = user?.role || 'Catalog Manager';

  // Filter navigation items strictly to allowed pages for the active role
  const visibleNavItems = allNavItems.filter((item) => isPageAllowed(item.id));

  const roleColors: Record<Role, { badge: 'purple' | 'default'; text: string }> = {
    Admin: { badge: 'purple', text: 'text-indigo-600' },
    'Catalog Manager': { badge: 'default', text: 'text-accent' },
  };

  const isCurrentPageAllowed = isPageAllowed(activePage);
  const roleGuide = ROLE_STEP_GUIDES[currentRole];

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans">
      {/* Topbar Navigation Header */}
      <header className="h-16 border-b border-border bg-surface sticky top-0 z-30 flex items-center justify-between px-4 lg:px-6 shadow-subtle">
        {/* Left: Mobile Toggle & Brand Logo */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            className="lg:hidden p-2 text-text-muted hover:text-text-primary rounded-lg"
          >
            {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div
            onClick={() => onNavigate('projects')}
            className="flex items-center space-x-2.5 cursor-pointer group"
            title="Go to All Projects Dashboard"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent to-sky-400 flex items-center justify-center text-white shadow-glow-ai font-bold text-sm group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight bg-gradient-to-r from-accent via-blue-700 to-sky-500 bg-clip-text text-transparent">
                AI SellerOS
              </span>
              <span className="text-[10px] text-accent font-mono font-medium block -mt-1">
                Multi-Project v3.0
              </span>
            </div>
          </div>

          {/* Active Project Switcher Dropdown */}
          <div className="relative ml-2">
            <button
              onClick={() => setIsProjectSwitcherOpen(!isProjectSwitcherOpen)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-accent/30 bg-accent/5 hover:bg-accent/10 text-xs font-semibold transition-all max-w-[220px]"
              title="Switch active project workspace"
            >
              <FolderKanban className="w-3.5 h-3.5 text-accent shrink-0" />
              <span className="truncate text-text-primary font-bold">
                {activeProject?.name || 'Select Project'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-text-muted shrink-0" />
            </button>

            {isProjectSwitcherOpen && (
              <div className="absolute left-0 mt-2 w-72 rounded-2xl border border-border bg-surface shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center justify-between border-b border-border mb-1.5">
                  <span>Switch Project Workspace</span>
                  <span className="font-mono text-accent">{projects.filter((p) => p.status === 'ACTIVE').length} Active</span>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-1">
                  {projects
                    .filter((p) => p.status !== 'ARCHIVED')
                    .map((proj) => {
                      const isCurrent = proj.id === activeProjectId;
                      return (
                        <button
                          key={proj.id}
                          onClick={() => handleSelectProject(proj.id)}
                          className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                            isCurrent
                              ? 'bg-accent/10 text-accent font-bold border border-accent/30'
                              : 'hover:bg-surface-elevated text-text-primary'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <div className={`w-6 h-6 rounded-lg bg-gradient-to-tr ${proj.color || 'from-blue-600 to-indigo-600'} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}>
                              {proj.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <span className="block truncate">{proj.name}</span>
                              <span className="text-[10px] text-text-muted block truncate">{proj.industry || proj.type}</span>
                            </div>
                          </div>
                          {isCurrent && <Check className="w-3.5 h-3.5 text-accent shrink-0" />}
                        </button>
                      );
                    })}
                </div>

                <div className="pt-2 mt-1.5 border-t border-border">
                  <button
                    onClick={() => {
                      setIsProjectSwitcherOpen(false);
                      onNavigate('projects');
                    }}
                    className="w-full px-2.5 py-2 rounded-xl bg-surface-elevated hover:bg-accent hover:text-white text-accent text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>All Projects Dashboard</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Global Search Launcher (Only if allowed) */}
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="hidden md:flex items-center space-x-3 px-4 py-2 bg-surface-elevated border border-border rounded-xl text-xs text-text-muted hover:border-accent/50 hover:text-text-primary transition-all max-w-sm w-full"
        >
          <Search className="w-4 h-4 text-accent" />
          <span className="flex-1 text-left">Search allowed items & catalog...</span>
          <kbd className="px-2 py-0.5 text-[10px] font-mono bg-surface border border-border rounded-md text-text-muted">
            Ctrl+K
          </kbd>
        </button>

        {/* Right: SECURE READ-ONLY ROLE BADGE & USER PROFILE (NO ROLE SWITCHER DROPDOWN) */}
        <div className="flex items-center space-x-3">
          {/* SECURE READ-ONLY ROLE BADGE (Replaces the unprivileged dropdown) */}
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-border bg-surface-elevated text-xs font-semibold shadow-subtle">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span className="text-text-primary">Role:</span>
            <Badge variant={roleColors[currentRole].badge} className="text-[10px] py-0 px-2">
              {currentRole}
            </Badge>
            <span
              className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"
              title="Verified session privileges"
            />
          </div>

          {/* Dark / Light Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-border bg-surface-elevated text-text-muted hover:text-accent transition-colors"
            title="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-accent" />}
          </button>

          {/* Tenant Indicator */}
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-border bg-surface-elevated text-xs font-medium">
            <Building2 className="w-3.5 h-3.5 text-accent" />
            <span className="text-text-primary font-semibold">{user?.organization || 'NordicApex Org'}</span>
          </div>

          {/* User Profile & Menu */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center space-x-2 p-1 pl-2 rounded-xl border border-border hover:border-accent/40 bg-surface-elevated transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center text-accent text-xs font-bold">
                {user?.avatar || 'US'}
              </div>
              <div className="hidden lg:flex flex-col text-left pr-1">
                <span className="text-xs font-bold leading-tight text-text-primary truncate max-w-[120px]">
                  {user?.name || 'User'}
                </span>
                <span className="text-[10px] text-text-muted leading-tight truncate max-w-[120px]">
                  {user?.email || 'user@company.com'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-text-muted" />
            </button>

            {/* Profile Dropdown Menu */}
            {isUserMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-64 rounded-2xl border border-border bg-surface shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95"
                onClick={() => setIsUserMenuOpen(false)}
              >
                <div className="p-2 border-b border-border mb-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-text-primary">{user?.name}</span>
                    <Badge variant={roleColors[currentRole].badge} className="text-[10px]">
                      {currentRole}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-text-muted block truncate">{user?.email}</span>
                  <span className="text-[10px] text-accent font-mono block mt-0.5">
                    Authorized Scope: {visibleNavItems.length} Workspace Views
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <button
                    onClick={() => onNavigate('landing')}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-surface-elevated flex items-center space-x-2 text-text-secondary"
                  >
                    <Globe className="w-4 h-4 text-accent" />
                    <span>View Public Landing Page</span>
                  </button>

                  <button
                    onClick={() => setShowStepGuide(!showStepGuide)}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-surface-elevated flex items-center space-x-2 text-text-secondary"
                  >
                    <HelpCircle className="w-4 h-4 text-accent" />
                    <span>{showStepGuide ? 'Hide Step-by-Step Guide' : 'Show Step-by-Step Guide'}</span>
                  </button>

                  <button
                    onClick={() => setAuthModalOpen(true)}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-surface-elevated flex items-center space-x-2 text-text-secondary"
                  >
                    <User className="w-4 h-4 text-accent" />
                    <span>Sign In to Another Account</span>
                  </button>

                  <div className="pt-2 border-t border-border mt-1">
                    <button
                      onClick={() => {
                        logout();
                        onNavigate('landing');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-red-500/10 text-red-600 flex items-center space-x-2 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar Navigation: STRICTLY FILTERED BY ROLE */}
        <aside className="hidden lg:flex w-64 border-r border-border bg-surface flex-col justify-between p-4 shrink-0 shadow-subtle">
          <div className="space-y-1">
            <button
              onClick={() => onNavigate('projects')}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-xl mb-2 text-xs font-bold text-accent bg-accent/10 hover:bg-accent hover:text-white border border-accent/25 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Projects Dashboard</span>
            </button>

            {/* Active Project Context Pill */}
            {activeProject && (
              <div className="p-2.5 rounded-xl border border-border bg-surface-elevated/60 mb-3 space-y-0.5">
                <span className="text-[9px] font-mono uppercase tracking-wider text-text-muted block">
                  Active Workspace
                </span>
                <span className="text-xs font-bold text-text-primary block truncate" title={activeProject.name}>
                  {activeProject.name}
                </span>
                <span className="text-[10px] font-mono text-accent block truncate">
                  ID: {activeProject.id}
                </span>
              </div>
            )}

            <div className="px-3 py-1.5 flex items-center justify-between text-[10px] font-semibold text-text-muted uppercase tracking-wider">
              <span>Project Menu</span>
              <span className="text-[9px] font-mono text-accent">{visibleNavItems.length} Views</span>
            </div>

            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-accent/10 text-accent border border-accent/30 font-semibold'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-accent' : 'text-text-muted'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        isActive
                          ? 'bg-accent text-white'
                          : 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Security Card */}
          <div className="p-3.5 rounded-xl border border-border bg-surface-elevated space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-text-muted font-medium">Session Security</span>
              <Badge variant={roleColors[currentRole].badge} className="text-[9px] py-0">
                {currentRole}
              </Badge>
            </div>
            <p className="text-[11px] font-bold text-text-primary">{user?.name || 'Verified User'}</p>
            <p className="text-[10px] text-text-muted leading-tight">
              Cross-role boundaries strictly enforced.
            </p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {isMobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex">
            <div className="w-64 bg-surface h-full border-r border-border p-4 space-y-2">
              <div className="p-2 border-b border-border text-xs font-bold text-text-muted uppercase flex items-center justify-between">
                <span>{currentRole} Menu</span>
                <button onClick={() => setIsMobileSidebarOpen(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => {
                  onNavigate('projects');
                  setIsMobileSidebarOpen(false);
                }}
                className="w-full flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold text-accent bg-accent/10 mb-2"
              >
                <FolderKanban className="w-4 h-4" />
                <span>All Projects Dashboard</span>
              </button>
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium ${
                      isActive ? 'bg-accent text-white' : 'text-text-secondary hover:bg-surface-elevated'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-500 text-white font-mono">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Content Render */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">
          {/* ROLE ONBOARDING / STEP-BY-STEP CALM GUIDE */}
          {showStepGuide && isCurrentPageAllowed && (
            <div className="rounded-2xl border border-accent/25 bg-gradient-to-r from-surface via-surface-elevated to-accent/5 p-5 shadow-subtle relative overflow-hidden transition-all">
              <button
                onClick={() => setShowStepGuide(false)}
                className="absolute right-4 top-4 text-text-muted hover:text-text-primary text-xs flex items-center space-x-1"
                title="Dismiss guide"
              >
                <span>Dismiss</span>
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="max-w-3xl">
                <div className="flex items-center space-x-2 mb-1">
                  <Badge variant="purple" className="text-[10px]">
                    Step-by-Step Guide
                  </Badge>
                  <span className="text-xs font-bold text-accent">{roleGuide.title}</span>
                </div>
                <p className="text-xs text-text-secondary mb-4">
                  {roleGuide.subtitle}
                </p>

                {/* 3 Step Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {roleGuide.steps.map((st) => (
                    <div
                      key={st.num}
                      className="p-3 rounded-xl border border-border/80 bg-surface/90 flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-[10px] font-mono text-accent font-extrabold block mb-1">
                          STEP {st.num}
                        </span>
                        <div className="text-xs font-bold text-text-primary mb-1">{st.title}</div>
                        <p className="text-[11px] text-text-muted leading-relaxed">{st.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 403 ROLE PRIVILEGE CHECK: STRICT SECURITY GATE */}
          {isCurrentPageAllowed ? (
            children
          ) : (
            <div className="max-w-xl mx-auto my-12 p-8 rounded-2xl border border-red-500/30 bg-surface text-center shadow-elevated animate-in zoom-in-95">
              <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-600 mx-auto mb-4">
                <Lock className="w-7 h-7" />
              </div>

              <Badge variant="destructive" className="mb-3 text-xs">
                403 — Unauthorized Role Access
              </Badge>

              <h2 className="text-xl font-bold text-text-primary mb-2">
                Access Restricted for {currentRole}
              </h2>

              <p className="text-xs text-text-secondary leading-relaxed max-w-md mx-auto mb-6">
                Your authenticated account role is <strong>{currentRole}</strong>. This page requires specific elevated privileges that are not assigned to your role.
              </p>

              <div className="p-3.5 rounded-xl border border-border bg-surface-elevated text-left text-xs mb-6 space-y-1.5">
                <div className="font-semibold text-text-primary flex items-center space-x-1.5">
                  <Shield className="w-3.5 h-3.5 text-accent" />
                  <span>Authorized Pages for Your Account:</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {visibleNavItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.id)}
                      className="px-2.5 py-1 rounded-lg bg-surface border border-border hover:border-accent text-accent font-medium text-[11px]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                variant="glow"
                onClick={() => onNavigate('dashboard')}
                className="gap-2"
              >
                <span>Return to Authorized Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={onNavigate}
      />

      {/* Grounded Seller AI Assistant */}
      <GroundedAIAssistant />

      {/* Auth Modal for Switching Accounts */}
      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        onSuccess={() => setIsUserMenuOpen(false)}
      />
    </div>
  );
};
