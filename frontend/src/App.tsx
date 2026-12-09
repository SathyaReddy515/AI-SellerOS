import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { AppShell } from './layouts/AppShell';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CatalogsPage } from './pages/CatalogsPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReviewQueuePage } from './pages/ReviewQueuePage';
import { KnowledgePage } from './pages/KnowledgePage';
import { MarketplacesPage } from './pages/MarketplacesPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

const queryClient = new QueryClient();

export function AppContent() {
  // Default to landing page to highlight the new landing page, auth, and quick navigation
  const [activePage, setActivePage] = useState<string>('landing');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return document.documentElement.classList.contains('dark');
  });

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

  const renderActiveWorkspacePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'catalogs':
        return <CatalogsPage onNavigate={handleNavigate} />;
      case 'products':
        return <ProductsPage />;
      case 'review-queue':
        return <ReviewQueuePage />;
      case 'knowledge':
        return <KnowledgePage />;
      case 'marketplaces':
        return <MarketplacesPage />;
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
        onEnterApp={(target) => handleNavigate(target || 'dashboard')}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <AppShell activePage={activePage} onNavigate={handleNavigate}>
      {renderActiveWorkspacePage()}
    </AppShell>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CatalogProvider>
          <AppContent />
        </CatalogProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
