import React, { useState, useMemo } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  ArrowRight,
  Clock,
  Sparkles,
  Copy,
  Archive,
  Trash2,
  Edit2,
  CheckCircle2,
  Boxes,
  AlertCircle,
  BarChart3,
  ExternalLink,
  ChevronRight,
  MoreVertical,
  Layers,
  Store,
  Tag,
  Briefcase,
  AlertTriangle,
  X,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { useProject, CreateProjectInput } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import { Project, ProjectType, ProjectStatus } from '../types';

interface ProjectDashboardPageProps {
  onEnterProject: (projectId: string, targetPage?: string) => void;
  onNavigateHome?: () => void;
}

const PROJECT_TYPES: { id: ProjectType; label: string; desc: string }[] = [
  { id: 'e-commerce', label: 'E-Commerce Store', desc: 'Direct-to-consumer store feeds & margin optimization' },
  { id: 'product-research', label: 'Product Research & Sourcing', desc: 'Catalog exploration, RAG citations & market benchmarks' },
  { id: 'omnichannel-syndication', label: 'Omnichannel Syndication', desc: 'Multi-marketplace dispatch (Amazon, Shopify, Walmart, eBay)' },
  { id: 'supplier-catalog', label: 'Supplier B2B Catalog', desc: 'Raw manufacturer spec processing & compliance grounding' },
  { id: 'other', label: 'Custom Workspace', desc: 'Flexible standalone data staging workspace' },
];

const INDUSTRIES = [
  'Apparel & Fashion',
  'Consumer Electronics',
  'Home & Furniture',
  'Health & Beauty',
  'Sports & Outdoor',
  'Industrial & Tools',
  'General Goods',
];

const COLOR_OPTIONS = [
  { id: 'blue', gradient: 'from-blue-600 to-indigo-600', label: 'Ocean Blue' },
  { id: 'emerald', gradient: 'from-emerald-600 to-teal-600', label: 'Emerald Green' },
  { id: 'purple', gradient: 'from-purple-600 to-violet-600', label: 'Royal Purple' },
  { id: 'rose', gradient: 'from-rose-600 to-pink-600', label: 'Crimson Rose' },
  { id: 'amber', gradient: 'from-amber-600 to-orange-600', label: 'Amber Flame' },
  { id: 'cyan', gradient: 'from-cyan-600 to-sky-600', label: 'Cyan Sky' },
];

export const ProjectDashboardPage: React.FC<ProjectDashboardPageProps> = ({
  onEnterProject,
  onNavigateHome,
}) => {
  const { user } = useAuth();
  const {
    projects,
    activeProjectId,
    createProject,
    updateProject,
    duplicateProject,
    archiveProject,
    deleteProject,
    openProject,
    getProjectMetrics,
  } = useProject();

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'ACTIVE' | 'ARCHIVED'>('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('ALL');

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [deleteConfirmModalOpen, setDeleteConfirmModalOpen] = useState(false);
  const [targetProject, setTargetProject] = useState<Project | null>(null);

  // New Project Form state
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<ProjectType>('e-commerce');
  const [newIndustry, setNewIndustry] = useState('Apparel & Fashion');
  const [newColor, setNewColor] = useState('from-blue-600 to-indigo-600');
  const [renameInput, setRenameInput] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Aggregated global stats
  const totalProductsAll = useMemo(() => {
    return projects.reduce((acc, p) => acc + (getProjectMetrics(p.id)?.totalProducts || p.metrics.totalProducts), 0);
  }, [projects, getProjectMetrics]);

  const totalReviewsAll = useMemo(() => {
    return projects.reduce((acc, p) => acc + (getProjectMetrics(p.id)?.pendingReviews || p.metrics.pendingReviews), 0);
  }, [projects, getProjectMetrics]);

  // Recently opened projects
  const recentProjects = useMemo(() => {
    return [...projects]
      .filter((p) => p.status === 'ACTIVE')
      .sort((a, b) => new Date(b.lastOpenedAt || b.updatedAt).getTime() - new Date(a.lastOpenedAt || a.updatedAt).getTime())
      .slice(0, 3);
  }, [projects]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.industry && p.industry.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        selectedFilter === 'ALL'
          ? true
          : selectedFilter === 'ACTIVE'
          ? p.status === 'ACTIVE'
          : p.status === 'ARCHIVED';

      const matchesType =
        selectedTypeFilter === 'ALL' ? true : p.type === selectedTypeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [projects, searchQuery, selectedFilter, selectedTypeFilter]);

  const handleOpenProject = (id: string, targetPage: string = 'overview') => {
    openProject(id);
    onEnterProject(id, targetPage);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const created = createProject({
      name: newName.trim(),
      description: newDesc.trim(),
      type: newType,
      industry: newIndustry,
      color: newColor,
    });

    setCreateModalOpen(false);
    setNewName('');
    setNewDesc('');
    showToast(`✓ Workspace "${created.name}" initialized successfully!`);
    handleOpenProject(created.id, 'overview');
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProject || !renameInput.trim()) return;

    updateProject(targetProject.id, { name: renameInput.trim() });
    setRenameModalOpen(false);
    showToast(`✓ Project renamed to "${renameInput.trim()}"`);
    setTargetProject(null);
  };

  const handleDuplicate = (p: Project) => {
    const copy = duplicateProject(p.id);
    showToast(`✓ Cloned "${p.name}" into "${copy.name}" with independent workspace!`);
  };

  const handleArchiveToggle = (p: Project) => {
    archiveProject(p.id);
    showToast(p.status === 'ARCHIVED' ? `✓ Restored project "${p.name}"` : `✓ Archived project "${p.name}"`);
  };

  const handleDeleteConfirm = () => {
    if (!targetProject) return;
    deleteProject(targetProject.id);
    setDeleteConfirmModalOpen(false);
    showToast(`✓ Deleted project "${targetProject.name}" and removed all isolated records.`);
    setTargetProject(null);
  };

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans p-4 sm:p-8 lg:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-2xl border border-emerald-500/40 bg-surface shadow-2xl animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="text-xs font-semibold text-text-primary">{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-accent/5 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center text-accent shadow-glow-ai">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                  Multi-Project Workspace Canvas
                </h1>
                <Badge variant="premium" className="text-xs">
                  Enterprise v3.0
                </Badge>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                Welcome back, <span className="font-semibold text-text-primary">{user?.name || 'Catalog Lead'}</span> ({user?.organization || 'NordicApex Org'}). Each workspace operates with isolated catalogs, AI review queues, and channel mappings.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap sm:flex-nowrap">
          {onNavigateHome && (
            <Button
              variant="outline"
              size="sm"
              onClick={onNavigateHome}
              className="h-10 text-xs font-medium gap-1.5"
            >
              <span>Public Landing Page</span>
            </Button>
          )}

          <Button
            variant="glow"
            size="sm"
            onClick={() => setCreateModalOpen(true)}
            className="h-10 text-xs font-bold gap-2 shadow-glow-ai bg-accent hover:bg-accent/90 text-white px-5 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Project</span>
          </Button>
        </div>
      </div>

      {/* 2. Global Metric Cards Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-border bg-surface p-4 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-muted">Active Workspaces</span>
            <div className="p-2 rounded-xl bg-accent/10 text-accent">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-text-primary">
              {projects.filter((p) => p.status === 'ACTIVE').length}
            </span>
            <span className="text-[11px] text-text-muted">of {projects.length} total</span>
          </div>
        </Card>

        <Card className="border-border bg-surface p-4 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-muted">Total Managed SKUs</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-text-primary">{totalProductsAll}</span>
            <span className="text-[11px] text-emerald-500 font-medium">Isolated data</span>
          </div>
        </Card>

        <Card className="border-border bg-surface p-4 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-muted">Pending AI Reviews</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-text-primary">{totalReviewsAll}</span>
            <span className="text-[11px] text-rose-500 font-medium">Require HITL check</span>
          </div>
        </Card>

        <Card className="border-border bg-surface p-4 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-muted">Average Accuracy</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-text-primary">96.8%</span>
            <span className="text-[11px] text-purple-500 font-medium">Straight-Through</span>
          </div>
        </Card>
      </div>

      {/* 3. Recently Opened Projects */}
      {recentProjects.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-accent" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Recently Opened Projects
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentProjects.map((p) => {
              const metrics = getProjectMetrics(p.id) || p.metrics;
              return (
                <div
                  key={p.id}
                  onClick={() => handleOpenProject(p.id)}
                  className="group p-4 rounded-2xl border border-border bg-surface hover:border-accent/50 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${p.color || 'from-blue-600 to-indigo-600'} flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                        {p.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-text-primary group-hover:text-accent transition-colors line-clamp-1">
                          {p.name}
                        </h3>
                        <span className="text-[11px] text-text-muted block">{p.industry || 'General Goods'}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-border/60">
                    <span className="text-text-muted font-mono text-[11px]">{metrics.totalProducts} Products</span>
                    <span className="text-[10px] text-emerald-500 font-semibold">{metrics.accuracyRate}% AI Verified</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Search, Filter, and Projects Card Grid */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-bold text-text-primary">
              All Projects ({filteredProjects.length})
            </h2>
          </div>

          {/* Search, Type & Status Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search projects, industry..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-border bg-surface text-xs text-text-primary focus:outline-none focus:border-accent"
              />
            </div>

            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-border bg-surface text-xs text-text-primary focus:outline-none focus:border-accent"
            >
              <option value="ALL">All Types</option>
              {PROJECT_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            <div className="flex rounded-xl border border-border bg-surface p-0.5 text-xs">
              {(['ALL', 'ACTIVE', 'ARCHIVED'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className={`px-3 py-1 rounded-lg font-medium transition-all ${
                    selectedFilter === filter
                      ? 'bg-accent text-white shadow-sm'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center rounded-3xl border border-dashed border-border bg-surface space-y-4">
            <FolderKanban className="w-12 h-12 text-text-muted mx-auto opacity-50" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-text-primary">No matching projects found</h3>
              <p className="text-xs text-text-muted max-w-sm mx-auto">
                No projects match your search query or filter criteria. Create a new workspace or reset your filters.
              </p>
            </div>
            <Button
              variant="glow"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedFilter('ALL');
                setSelectedTypeFilter('ALL');
              }}
              className="text-xs"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((p) => {
              const metrics = getProjectMetrics(p.id) || p.metrics;
              const isActiveWorkspace = p.id === activeProjectId;

              return (
                <div
                  key={p.id}
                  className={`relative rounded-3xl border bg-surface p-5 space-y-4 transition-all flex flex-col justify-between ${
                    isActiveWorkspace
                      ? 'border-accent shadow-md bg-accent/[0.02]'
                      : 'border-border hover:border-accent/40 hover:shadow-subtle'
                  }`}
                >
                  {/* Top Header */}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${p.color || 'from-blue-600 to-indigo-600'} flex items-center justify-center text-white text-sm font-bold shadow-sm`}
                        >
                          {p.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="text-base font-bold text-text-primary line-clamp-1">{p.name}</h3>
                          </div>
                          <span className="text-xs text-text-muted block">{p.industry || 'General Goods'}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1">
                        {p.status === 'ARCHIVED' ? (
                          <Badge variant="outline" className="text-[10px] text-text-muted">
                            Archived
                          </Badge>
                        ) : (
                          <Badge variant={isActiveWorkspace ? 'success' : 'outline'} className="text-[10px]">
                            {isActiveWorkspace ? 'Active' : 'Ready'}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-text-secondary line-clamp-2 min-h-[32px]">
                      {p.description || 'Dedicated workspace with independent catalogs, AI extractions, and omnichannel feeds.'}
                    </p>
                  </div>

                  {/* Project Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-surface-elevated/70 border border-border text-center text-xs">
                    <div>
                      <span className="text-[10px] text-text-muted block uppercase">Products</span>
                      <span className="font-mono font-bold text-text-primary text-sm">{metrics.totalProducts}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-text-muted block uppercase">Pending AI</span>
                      <span className="font-mono font-bold text-rose-500 text-sm">{metrics.pendingReviews}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-text-muted block uppercase">Accepted</span>
                      <span className="font-mono font-bold text-emerald-500 text-sm">{metrics.acceptedProducts}</span>
                    </div>
                  </div>

                  {/* Metadata and Actions Row */}
                  <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-1.5 text-text-muted text-[11px]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center space-x-1">
                      {/* Rename */}
                      <button
                        onClick={() => {
                          setTargetProject(p);
                          setRenameInput(p.name);
                          setRenameModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors"
                        title="Rename Project"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Duplicate */}
                      <button
                        onClick={() => handleDuplicate(p)}
                        className="p-1.5 rounded-lg text-text-muted hover:text-accent hover:bg-surface-elevated transition-colors"
                        title="Duplicate Project (Clone)"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      {/* Archive */}
                      <button
                        onClick={() => handleArchiveToggle(p)}
                        className="p-1.5 rounded-lg text-text-muted hover:text-amber-500 hover:bg-surface-elevated transition-colors"
                        title={p.status === 'ARCHIVED' ? 'Unarchive Project' : 'Archive Project'}
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => {
                          setTargetProject(p);
                          setDeleteConfirmModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-text-muted hover:text-red-500 hover:bg-surface-elevated transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Primary Open Button */}
                      <Button
                        variant={isActiveWorkspace ? 'glow' : 'outline'}
                        size="xs"
                        onClick={() => handleOpenProject(p.id)}
                        className="text-xs gap-1 ml-1"
                      >
                        <span>Open Workspace</span>
                        <ArrowRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE NEW PROJECT MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg bg-surface border border-border rounded-3xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-surface-elevated border-b border-border flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-text-primary">Create New Project Workspace</h3>
                  <span className="text-[11px] text-text-muted">Independent environment with dedicated catalogs and feeds</span>
                </div>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 rounded-lg text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 text-xs">
              {/* Project Name */}
              <div className="space-y-1.5">
                <label className="font-bold text-text-primary block">
                  Project Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NordicWear Summer 2026 Omnichannel"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-elevated text-text-primary focus:outline-none focus:border-accent"
                />
              </div>

              {/* Project Description */}
              <div className="space-y-1.5">
                <label className="font-bold text-text-primary block">Description (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="What is the objective of this catalog project?"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-elevated text-text-primary focus:outline-none focus:border-accent"
                />
              </div>

              {/* Project Type */}
              <div className="space-y-1.5">
                <label className="font-bold text-text-primary block">Project Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as ProjectType)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-elevated text-text-primary focus:outline-none focus:border-accent"
                >
                  {PROJECT_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Industry / Category */}
              <div className="space-y-1.5">
                <label className="font-bold text-text-primary block">Industry / Category</label>
                <select
                  value={newIndustry}
                  onChange={(e) => setNewIndustry(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-elevated text-text-primary focus:outline-none focus:border-accent"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>

              {/* Color Gradient Theme */}
              <div className="space-y-1.5">
                <label className="font-bold text-text-primary block">Project Icon Accent</label>
                <div className="flex items-center space-x-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNewColor(c.gradient)}
                      className={`w-7 h-7 rounded-xl bg-gradient-to-tr ${c.gradient} flex items-center justify-center text-white transition-transform ${
                        newColor === c.gradient ? 'scale-110 ring-2 ring-accent ring-offset-2 ring-offset-surface' : 'opacity-80 hover:opacity-100'
                      }`}
                      title={c.label}
                    >
                      {newColor === c.gradient && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="glow"
                  size="sm"
                  disabled={!newName.trim()}
                  className="bg-accent text-white"
                >
                  Create & Launch Project
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RENAME MODAL */}
      {renameModalOpen && targetProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md bg-surface border border-border rounded-3xl shadow-2xl p-6 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-text-primary">Rename Project</h3>
            <form onSubmit={handleRenameSubmit} className="space-y-3">
              <input
                type="text"
                required
                value={renameInput}
                onChange={(e) => setRenameInput(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border bg-surface-elevated text-text-primary focus:outline-none focus:border-accent"
              />
              <div className="flex justify-end space-x-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRenameModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="glow" size="sm">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmModalOpen && targetProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md bg-surface border border-red-500/30 rounded-3xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center space-x-3 text-red-500">
              <div className="p-2 rounded-xl bg-red-500/10">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-text-primary">Permanently Delete Project?</h3>
            </div>
            <p className="text-text-muted leading-relaxed">
              Are you sure you want to delete <strong className="text-text-primary">"{targetProject.name}"</strong>? This will permanently delete all associated products, catalogs, review queues, and channel mapping configurations for this project.
            </p>
            <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/20 text-red-600 font-medium">
              Warning: This action cannot be undone. Data isolation ensures other projects remain unaffected.
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteConfirmModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteConfirm}
                className="bg-red-600 hover:bg-red-700 text-white font-bold"
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

