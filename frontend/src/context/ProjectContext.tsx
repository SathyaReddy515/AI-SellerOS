import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Project, ProjectType, ProjectStatus } from '../types';
import { projectService } from '../services/projectService';

const PROJECT_SCOPED_STORAGE_PREFIXES = [
  'ai_selleros_products_',
  'ai_selleros_catalogs_',
  'ai_selleros_reviews_',
  'ai_selleros_accepted_',
  'ai_selleros_rejected_',
  'ai_selleros_history_',
  'ai_selleros_mappings_',
  'ai_selleros_mapping_history_',
  'ai_selleros_feed_logs_',
  'ai_selleros_pushed_product_ids_',
  'ai_selleros_knowledge_',
  'ai_selleros_settings_',
  'ai_selleros_pricing_',
];

export interface CreateProjectInput {
  name: string;
  description?: string;
  type: ProjectType;
  industry?: string;
  icon?: string;
  color?: string;
  seedSampleData?: boolean;
}

interface ProjectContextType {
  projects: Project[];
  activeProject: Project | null;
  activeProjectId: string | null;
  setActiveProject: (id: string) => void;
  createProject: (input: CreateProjectInput) => Project;
  updateProject: (id: string, updates: Partial<Project>) => void;
  duplicateProject: (id: string) => Project;
  archiveProject: (id: string) => void;
  deleteProject: (id: string) => void;
  openProject: (id: string) => void;
  getProjectMetrics: (projectId: string) => Project['metrics'];
  refreshProjectMetrics: (projectId: string) => void;
}

const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'proj-nordic-01',
    name: 'NordicWear Omnichannel Flagship',
    description: 'Direct-to-consumer sustainable apparel catalog syndicated to Amazon SP-API & Shopify Plus.',
    type: 'e-commerce',
    industry: 'Apparel & Fashion',
    icon: 'Shirt',
    color: 'from-blue-600 to-indigo-600',
    status: 'ACTIVE',
    createdAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-11-10T09:30:00.000Z',
    lastOpenedAt: '2026-11-10T09:30:00.000Z',
    metrics: {
      totalProducts: 5,
      pendingReviews: 3,
      acceptedProducts: 12,
      rejectedProducts: 1,
      catalogsCount: 2,
      accuracyRate: 97.4,
    },
  },
  {
    id: 'proj-apex-02',
    name: 'ApexTech Global Electronics',
    description: 'High-margin consumer electronics and Bluetooth audio gear with automated Prop65 compliance.',
    type: 'product-research',
    industry: 'Consumer Electronics',
    icon: 'Cpu',
    color: 'from-emerald-600 to-teal-600',
    status: 'ACTIVE',
    createdAt: '2026-10-28T14:20:00.000Z',
    updatedAt: '2026-11-09T18:00:00.000Z',
    lastOpenedAt: '2026-11-09T18:00:00.000Z',
    metrics: {
      totalProducts: 18,
      pendingReviews: 5,
      acceptedProducts: 24,
      rejectedProducts: 2,
      catalogsCount: 3,
      accuracyRate: 94.8,
    },
  },
  {
    id: 'proj-lumina-03',
    name: 'LuminaLiving Home Furnishings',
    description: 'Ergonomic office seating, standing desks, and modular home decor specs with carrier DIM calculations.',
    type: 'omnichannel-syndication',
    industry: 'Home & Furniture',
    icon: 'Armchair',
    color: 'from-purple-600 to-pink-600',
    status: 'ACTIVE',
    createdAt: '2026-11-01T08:15:00.000Z',
    updatedAt: '2026-11-08T11:45:00.000Z',
    lastOpenedAt: '2026-11-08T11:45:00.000Z',
    metrics: {
      totalProducts: 8,
      pendingReviews: 2,
      acceptedProducts: 15,
      rejectedProducts: 0,
      catalogsCount: 1,
      accuracyRate: 98.1,
    },
  },
];

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('ai_selleros_projects_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error('Failed to parse saved projects:', e);
      }
    }
    return DEFAULT_PROJECTS;
  });

  const [activeProjectId, setActiveProjectId] = useState<string | null>(() => {
    const savedActive = localStorage.getItem('ai_selleros_active_project_id');
    if (savedActive && projects.some((p) => p.id === savedActive)) {
      return savedActive;
    }
    return projects[0]?.id || null;
  });

  // Keep localStorage updated when projects array changes
  useEffect(() => {
    localStorage.setItem('ai_selleros_projects_v2', JSON.stringify(projects));
  }, [projects]);

  // Keep active project ID in localStorage
  useEffect(() => {
    if (activeProjectId) {
      localStorage.setItem('ai_selleros_active_project_id', activeProjectId);
    }
  }, [activeProjectId]);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const setActiveProject = useCallback((id: string) => {
    if (projects.some((p) => p.id === id)) {
      setActiveProjectId(id);
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, lastOpenedAt: new Date().toISOString() } : p))
      );
    }
  }, [projects]);

  const openProject = useCallback((id: string) => {
    setActiveProject(id);
  }, [setActiveProject]);

  const createProject = useCallback((input: CreateProjectInput): Project => {
    const newId = `proj-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`;
    const now = new Date().toISOString();

    const newProject: Project = {
      id: newId,
      name: input.name.trim(),
      description: input.description?.trim() || '',
      type: input.type,
      industry: input.industry || 'General Goods',
      icon: input.icon || 'FolderKanban',
      color: input.color || 'from-blue-600 to-indigo-600',
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
      metrics: {
        totalProducts: 0,
        pendingReviews: 0,
        acceptedProducts: 0,
        rejectedProducts: 0,
        catalogsCount: 0,
        accuracyRate: 100,
      },
    };

    // Initialize clean, isolated project storage records so no data leaks
    PROJECT_SCOPED_STORAGE_PREFIXES.forEach((prefix) => {
      if (prefix === 'ai_selleros_mappings_' || prefix === 'ai_selleros_settings_' || prefix === 'ai_selleros_pricing_') {
        return; // Allow page defaults on first load
      }
      localStorage.setItem(`${prefix}${newId}`, JSON.stringify([]));
    });

    setProjects((prev) => [newProject, ...prev]);
    setActiveProjectId(newId);

    projectService.createProject(input).catch(() => {
      // Offline / local fallback
    });

    return newProject;
  }, []);

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
    projectService.updateProject(id, updates).catch(() => {});
  }, []);

  const duplicateProject = useCallback(
    (id: string): Project => {
      const source = projects.find((p) => p.id === id);
      if (!source) throw new Error(`Project ${id} not found`);

      const newId = `proj-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`;
      const now = new Date().toISOString();

      const duplicated: Project = {
        ...source,
        id: newId,
        name: `${source.name} (Copy)`,
        createdAt: now,
        updatedAt: now,
        lastOpenedAt: now,
      };

      // Clone all isolated project data
      PROJECT_SCOPED_STORAGE_PREFIXES.forEach((prefix) => {
        const val = localStorage.getItem(`${prefix}${id}`);
        if (val !== null) {
          localStorage.setItem(`${prefix}${newId}`, val);
        }
      });

      setProjects((prev) => [duplicated, ...prev]);
      setActiveProjectId(newId);
      projectService.duplicateProject(id).catch(() => {});
      return duplicated;
    },
    [projects]
  );

  const archiveProject = useCallback((id: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const newStatus: ProjectStatus = p.status === 'ARCHIVED' ? 'ACTIVE' : 'ARCHIVED';
        return {
          ...p,
          status: newStatus,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    projectService.archiveProject(id).catch(() => {});
  }, []);

  const deleteProject = useCallback(
    (id: string) => {
      // Clean up all isolated data from localStorage
      PROJECT_SCOPED_STORAGE_PREFIXES.forEach((prefix) => {
        localStorage.removeItem(`${prefix}${id}`);
      });

      setProjects((prev) => {
        const remaining = prev.filter((p) => p.id !== id);
        if (activeProjectId === id) {
          const nextActive = remaining[0]?.id || null;
          setActiveProjectId(nextActive);
        }
        return remaining;
      });
      projectService.deleteProject(id).catch(() => {});
    },
    [activeProjectId]
  );

  const getProjectMetrics = useCallback((projectId: string): Project['metrics'] => {
    try {
      const products = JSON.parse(localStorage.getItem(`ai_selleros_products_${projectId}`) || '[]');
      const reviews = JSON.parse(localStorage.getItem(`ai_selleros_reviews_${projectId}`) || '[]');
      const accepted = JSON.parse(localStorage.getItem(`ai_selleros_accepted_${projectId}`) || '[]');
      const rejected = JSON.parse(localStorage.getItem(`ai_selleros_rejected_${projectId}`) || '[]');
      const catalogs = JSON.parse(localStorage.getItem(`ai_selleros_catalogs_${projectId}`) || '[]');

      const total = products.length;
      return {
        totalProducts: total,
        pendingReviews: reviews.length,
        acceptedProducts: accepted.length,
        rejectedProducts: rejected.length,
        catalogsCount: catalogs.length,
        accuracyRate: total > 0 ? Number((((Math.max(0, total - reviews.length)) / total) * 100).toFixed(1)) : 100.0,
      };
    } catch {
      return {
        totalProducts: 0,
        pendingReviews: 0,
        acceptedProducts: 0,
        rejectedProducts: 0,
        catalogsCount: 0,
        accuracyRate: 100,
      };
    }
  }, []);

  const refreshProjectMetrics = useCallback((projectId: string) => {
    const updatedMetrics = getProjectMetrics(projectId);
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const m = p.metrics;
        if (
          m.totalProducts === updatedMetrics.totalProducts &&
          m.pendingReviews === updatedMetrics.pendingReviews &&
          m.acceptedProducts === updatedMetrics.acceptedProducts &&
          m.rejectedProducts === updatedMetrics.rejectedProducts &&
          m.catalogsCount === updatedMetrics.catalogsCount &&
          m.accuracyRate === updatedMetrics.accuracyRate
        ) {
          return p;
        }
        return { ...p, metrics: updatedMetrics, updatedAt: new Date().toISOString() };
      })
    );
  }, [getProjectMetrics]);

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProject,
        activeProjectId,
        setActiveProject,
        createProject,
        updateProject,
        duplicateProject,
        archiveProject,
        deleteProject,
        openProject,
        getProjectMetrics,
        refreshProjectMetrics,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = (): ProjectContextType => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};

