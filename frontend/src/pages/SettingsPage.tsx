import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  ShieldCheck,
  Database,
  Cpu,
  Users,
  Key,
  Save,
  Shield,
  CheckCircle2,
  Lock,
  UserCheck,
  FolderKanban,
} from 'lucide-react';
import { useAuth, Role, ROLE_PERMISSIONS } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';

export const SettingsPage: React.FC = () => {
  const { user, can } = useAuth();
  const { activeProject, activeProjectId, updateProject } = useProject();

  const loadProjectSettings = (projId: string | null) => {
    if (projId) {
      const saved = localStorage.getItem(`ai_selleros_settings_${projId}`);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
    }
    return {
      modelProvider: 'DeepSeek-V3',
      vectorDb: 'PostgreSQL + pgvector',
      confidenceThreshold: 70,
    };
  };

  const initial = loadProjectSettings(activeProjectId);
  const [modelProvider, setModelProvider] = useState<string>(initial.modelProvider);
  const [vectorDb, setVectorDb] = useState<string>(initial.vectorDb);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(initial.confidenceThreshold);
  const [projectNameInput, setProjectNameInput] = useState<string>(activeProject?.name || '');
  const [projectDescInput, setProjectDescInput] = useState<string>(activeProject?.description || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const loadedProjectRef = useRef<string | null>(activeProjectId);

  useEffect(() => {
    if (activeProjectId && loadedProjectRef.current !== activeProjectId) {
      loadedProjectRef.current = activeProjectId;
      const next = loadProjectSettings(activeProjectId);
      setModelProvider(next.modelProvider);
      setVectorDb(next.vectorDb);
      setConfidenceThreshold(next.confidenceThreshold);
      setProjectNameInput(activeProject?.name || '');
      setProjectDescInput(activeProject?.description || '');
    }
  }, [activeProjectId, activeProject]);

  const handleSave = () => {
    if (activeProjectId) {
      localStorage.setItem(
        `ai_selleros_settings_${activeProjectId}`,
        JSON.stringify({ modelProvider, vectorDb, confidenceThreshold })
      );
      if (projectNameInput.trim()) {
        updateProject(activeProjectId, {
          name: projectNameInput.trim(),
          description: projectDescInput.trim(),
        });
      }
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const rolesList: { role: Role; name: string; email: string; desc: string; badge: 'purple' | 'default' }[] = [
    {
      role: 'Admin',
      name: 'Alex Mercer',
      email: 'admin@selleros.com',
      desc: 'Complete administrative authority, user management, API keys, pgvector parameters, and security policies.',
      badge: 'purple',
    },
    {
      role: 'Catalog Manager',
      name: 'Sarah Chen',
      email: 'catalog@selleros.com',
      desc: 'End-to-end operational lead: uploads catalogs, verifies HITL queue, enriches products, and synchronizes marketplaces & delivery feeds.',
      badge: 'default',
    },
  ];

  const permissionLabels: Record<string, string> = {
    upload_catalogs: 'Upload Catalogs & Files',
    edit_products: 'Edit Product Attributes',
    review_extractions: 'Approve / Reject HITL Queue',
    publish_marketplaces: 'Publish to Marketplaces',
    manage_knowledge: 'Manage pgvector Knowledge',
    manage_settings: 'Manage System Settings',
    manage_users: 'Manage Roles & Users',
    view_analytics: 'View Analytics & Health',
    export_data: 'Export Feeds & Reports',
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">
              Project Settings, RBAC & AI Configuration
            </h1>
            <Badge variant="premium">Project Scoped</Badge>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Active Project: <strong className="text-text-primary">{activeProject?.name || 'Workspace'}</strong> (ID: <span className="font-mono">{activeProjectId}</span>). Configure isolated AI thresholds and workspace details.
          </p>
        </div>

        <Button
          onClick={handleSave}
          variant="glow"
          size="sm"
          className="shadow-subtle gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{savedSuccess ? 'Settings Saved!' : 'Save Configuration'}</span>
        </Button>
      </div>

      {/* Active User Card */}
      <Card className="border-accent/40 bg-gradient-to-r from-surface to-accent/5">
        <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-accent/15 border border-accent/40 flex items-center justify-center text-accent text-base font-bold shadow-subtle">
              {user?.avatar || 'AM'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base text-text-primary">{user?.name}</span>
                <Badge variant="purple" className="text-xs">
                  {user?.role}
                </Badge>
                <Badge variant="outline" className="text-[10px] font-mono">
                  {user?.plan} Tier
                </Badge>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                {user?.email} • Organization: <strong>{user?.organization}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-border bg-surface text-xs text-text-muted">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className="font-medium text-text-primary">Strict Role Enforcement Active</span>
          </div>
        </CardContent>
      </Card>

      {/* Role-Based Access Control (RBAC) & Team Directory */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-accent" />
            <CardTitle>Enterprise Team Accounts & Permissions Matrix</CardTitle>
          </div>
          <CardDescription>
            Configured team personas and active authorization boundaries for NordicApex Global Brands.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {rolesList.map((item) => {
              const isCurrent = user?.role === item.role;
              return (
                <div
                  key={item.role}
                  className={`p-4 rounded-xl border transition-all ${
                    isCurrent
                      ? 'border-accent bg-accent/5 ring-1 ring-accent/30 shadow-subtle'
                      : 'border-border bg-surface hover:border-border/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold font-mono text-text-primary">{item.role}</span>
                    <Badge variant={item.badge} className="text-[10px]">
                      {isCurrent ? 'Your Active Role' : 'Restricted Role'}
                    </Badge>
                  </div>
                  <div className="text-xs font-bold text-text-primary">{item.name}</div>
                  <div className="text-[11px] text-text-muted">{item.email}</div>
                  <p className="text-[11px] text-text-muted mt-2 leading-relaxed">
                    {item.desc}
                  </p>

                  <div className="mt-3 pt-3 border-t border-border/80 flex items-center justify-between text-[10px] text-text-muted">
                    <span>{ROLE_PERMISSIONS[item.role].length} Authorized Permissions</span>
                    {isCurrent ? (
                      <span className="text-accent font-semibold flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-accent" />
                        <span>Current Session</span>
                      </span>
                    ) : (
                      <span className="flex items-center space-x-1">
                        <Lock className="w-3 h-3 text-text-muted" />
                        <span>Isolated</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Granular Permission Verification Checklist */}
          <div className="mt-6 pt-6 border-t border-border">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
              Active Session Permission Status ({user?.role})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
              {Object.entries(permissionLabels).map(([permKey, label]) => {
                const isPermitted = can(permKey as any);
                return (
                  <div
                    key={permKey}
                    className={`p-2.5 rounded-xl border flex items-center justify-between ${
                      isPermitted
                        ? 'border-emerald-500/30 bg-emerald-500/5 text-text-primary'
                        : 'border-border/60 bg-surface-elevated/40 text-text-muted opacity-60'
                    }`}
                  >
                    <span>{label}</span>
                    {isPermitted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-text-muted shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Project Workspace Details */}
      {activeProject && (
        <Card className="border-accent/30 bg-accent/[0.02]">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <FolderKanban className="w-4 h-4 text-accent" />
              <CardTitle>Active Project Identity & Scope</CardTitle>
            </div>
            <CardDescription>
              Every catalog, product, review decision, and mapping rule on this workspace is strictly isolated to this project ID.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-text-primary block">Project Name</label>
              <input
                type="text"
                value={projectNameInput}
                onChange={(e) => setProjectNameInput(e.target.value)}
                className="w-full px-3 py-2 bg-surface border border-border rounded-xl text-text-primary focus:outline-none focus:border-accent"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-text-primary block">Project Description</label>
              <input
                type="text"
                value={projectDescInput}
                onChange={(e) => setProjectDescInput(e.target.value)}
                className="w-full px-3 py-2 bg-surface border border-border rounded-xl text-text-primary focus:outline-none focus:border-accent"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI & RAG Engine Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-accent" />
              <CardTitle>AI & RAG Engine Parameters</CardTitle>
            </div>
            <CardDescription>
              Configure grounding models, pgvector indexing, and prompt temperature.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 text-xs">
            <div>
              <label className="text-text-muted font-medium block mb-1">Primary LLM Provider</label>
              <select
                value={modelProvider}
                onChange={(e) => setModelProvider(e.target.value)}
                className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-xl text-text-primary focus:outline-none"
              >
                <option value="DeepSeek-V3">DeepSeek-V3 (High Grounding & Low Cost)</option>
                <option value="Claude-3.5-Sonnet">Claude 3.5 Sonnet (Advanced Reasoning)</option>
                <option value="GPT-4o">GPT-4o (Multimodal Vision)</option>
                <option value="Llama-3.1-70B">Local Llama 3.1 70B (Private VPC Deployment)</option>
              </select>
            </div>

            <div>
              <label className="text-text-muted font-medium block mb-1">Vector Storage Index</label>
              <select
                value={vectorDb}
                onChange={(e) => setVectorDb(e.target.value)}
                className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-xl text-text-primary focus:outline-none"
              >
                <option value="PostgreSQL + pgvector">PostgreSQL 16 + pgvector (HNSW Index)</option>
                <option value="Qdrant">Qdrant Cloud Vector DB</option>
                <option value="Milvus">Milvus Distributed Vector Engine</option>
              </select>
            </div>

            <div>
              <label className="text-text-muted font-medium block mb-1">
                HITL Escalation Threshold ({confidenceThreshold}%)
              </label>
              <input
                type="range"
                min="50"
                max="95"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                className="w-full accent-accent"
              />
              <p className="text-[11px] text-text-muted mt-1">
                Fields extracted with AI confidence below {confidenceThreshold}% are automatically routed to the Human-in-the-Loop Review Queue.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Security & Organization RBAC Policies */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-accent" />
              <CardTitle>Enterprise Security & Tenant Governance</CardTitle>
            </div>
            <CardDescription>
              Enforce single sign-on (SSO), data residency, and audit log retention.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3.5 text-xs">
            <div className="p-3.5 rounded-xl bg-surface-elevated border border-border flex items-center justify-between">
              <div>
                <p className="font-semibold text-text-primary">SAML / OIDC Single Sign-On (SSO)</p>
                <p className="text-[11px] text-text-muted">Okta, Azure AD, and Google Workspace integration</p>
              </div>
              <Badge variant="success" className="text-[10px]">Configured</Badge>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-elevated border border-border flex items-center justify-between">
              <div>
                <p className="font-semibold text-text-primary">Multi-Factor Authentication (MFA)</p>
                <p className="text-[11px] text-text-muted">Mandatory for all Admin and Catalog Manager seats</p>
              </div>
              <Badge variant="success" className="text-[10px]">Enforced</Badge>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-elevated border border-border flex items-center justify-between">
              <div>
                <p className="font-semibold text-text-primary">Source Document Immutability</p>
                <p className="text-[11px] text-text-muted">PDF and Excel hashes verified via SHA-256 for audit compliance</p>
              </div>
              <Badge variant="outline" className="text-[10px]">Active</Badge>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-elevated border border-border flex items-center justify-between">
              <div>
                <p className="font-semibold text-text-primary">Audit Log Retention</p>
                <p className="text-[11px] text-text-muted">Immutable 365-day human review & edit trail stored in cold tier</p>
              </div>
              <Badge variant="outline" className="text-[10px]">365 Days</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
