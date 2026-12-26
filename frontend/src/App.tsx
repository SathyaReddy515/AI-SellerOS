import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { CatalogProvider } from './context/CatalogContext';
import { ReviewProvider } from './context/ReviewContext';
import { AppShell } from './layouts/AppShell';
import { LandingPage } from './pages/LandingPage';
import { ProjectDashboardPage } from './pages/ProjectDashboardPage';
import { DashboardPage } from './pages/DashboardPage';
import { CatalogsPage } from './pages/CatalogsPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReviewQueuePage } from './pages/ReviewQueuePage';
import { EcommerceMappingPage } from './pages/EcommerceMappingPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { MarketplacesPage } from './pages/MarketplacesPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

const queryClient = new QueryClient();

function parseRouteFromHash(): { page: string; projectId?: string } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { page: 'landing' };
  if (hash === 'projects') return { page: 'projects' };
  if (hash.startsWith('projects/')) {
    const parts = hash.split('/');
    return {
      projectId: parts[1] || undefined,
      page: parts[2] || 'dashboard',
    };
  }
  return { page: hash };
}

export function AppContent() {
  const { isAuthenticated } = useAuth();
  const { activeProjectId, setActiveProject, openProject } = useProject();

  const [activePage, setActivePage] = useState<string>(() => {
    const parsed = parseRouteFromHash();
    return parsed.page;
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return document.documentElement.classList.contains('dark');
  });

  // Redirect to landing if session is unauthenticated, and clear cached queries on logout
  useEffect(() => {
    if (!isAuthenticated) {
      queryClient.clear();
      if (activePage !== 'landing') {
        setActivePage('landing');
      }
    }
  }, [isAuthenticated, activePage]);

  // Sync URL hash with initial load if projectId was in URL
  useEffect(() => {
    const parsed = parseRouteFromHash();
    if (parsed.projectId) {
      setActiveProject(parsed.projectId);
    }
  }, [setActiveProject]);

  // Update URL hash cleanly whenever activePage or activeProjectId changes
  useEffect(() => {
    if (activePage === 'landing') {
      window.history.replaceState(null, '', '#/');
    } else if (activePage === 'projects') {
      window.history.replaceState(null, '', '#/projects');
    } else if (activeProjectId) {
      window.history.replaceState(null, '', `#/projects/${activeProjectId}/${activePage}`);
    }
  }, [activePage, activeProjectId]);

  const toggleTheme = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleNavigate = (pageId: string) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterProject = (projectId: string, targetPage: string = 'dashboard') => {
    openProject(projectId);
    // Reset project-scoped cached queries on workspace transition
    queryClient.invalidateQueries();
    setActivePage(targetPage === 'overview' ? 'dashboard' : targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchProject = (projectId: string) => {
    if (projectId === activeProjectId) return;
    openProject(projectId);
    // Reset cached queries so zero state leaks from previous project
    queryClient.invalidateQueries();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActiveWorkspacePage = () => {
    switch (activePage) {
      case 'dashboard':
      case 'overview':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'catalogs':
        return <CatalogsPage onNavigate={handleNavigate} />;
      case 'products':
        return <ProductsPage />;
      case 'review-queue':
        return <ReviewQueuePage initialTab="pending" />;
      case 'accepted-products':
        return <ReviewQueuePage initialTab="accepted" />;
      case 'rejected-products':
        return <ReviewQueuePage initialTab="rejected" />;
      case 'review-history':
        return <ReviewQueuePage initialTab="history" />;
      case 'ecommerce-mapping':
        return <EcommerceMappingPage />;
      case 'knowledge':
        return <KnowledgePage />;
      case 'marketplaces':
        return <MarketplacesPage onNavigate={handleNavigate} />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  if (activePage === 'landing') {
    return (
      <LandingPage
        onEnterApp={(target) => handleNavigate(target || 'projects')}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (activePage === 'projects') {
    return (
      <ProjectDashboardPage
        onEnterProject={handleEnterProject}
        onNavigateHome={() => handleNavigate('landing')}
      />
    );
  }

  // Keying CatalogProvider, ReviewProvider, and AppShell by activeProjectId guarantees complete
  // temporary state reset and strict data isolation whenever the user switches projects.
  return (
    <CatalogProvider key={`catalog-${activeProjectId || 'none'}`}>
      <ReviewProvider key={`review-${activeProjectId || 'none'}`}>
        <AppShell
          key={`shell-${activeProjectId || 'none'}`}
          activePage={activePage}
          onNavigate={handleNavigate}
          onSwitchProject={handleSwitchProject}
        >
          {renderActiveWorkspacePage()}
        </AppShell>
      </ReviewProvider>
    </CatalogProvider>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ProjectProvider>
          <AppContent />
        </ProjectProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
