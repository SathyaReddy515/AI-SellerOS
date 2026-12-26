import React, { useState, useEffect } from 'react';
import { Search, LayoutDashboard, Package, AlertCircle, BookOpen, Store, BarChart3, Settings, ArrowRight, Command } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (pageId: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        isOpen ? onClose() : null;
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commands = [
    { id: 'projects', label: 'All Projects Dashboard', icon: LayoutDashboard, category: 'Workspace' },
    { id: 'dashboard', label: 'Project Overview', icon: LayoutDashboard, category: 'Navigation' },
    { id: 'products', label: 'Browse Products Catalog', icon: Package, category: 'Navigation' },
    { id: 'catalogs', label: 'View Catalogs & Ingestion', icon: Package, category: 'Navigation' },
    { id: 'review-queue', label: 'Open AI Review Queue', icon: AlertCircle, category: 'Action' },
    { id: 'accepted-products', label: 'View Accepted Products', icon: Package, category: 'Review' },
    { id: 'rejected-products', label: 'View Rejected Products', icon: AlertCircle, category: 'Review' },
    { id: 'ecommerce-mapping', label: 'Configure E-commerce Mapping', icon: Store, category: 'Mapping' },
    { id: 'review-history', label: 'Inspect Review Audit History', icon: BookOpen, category: 'Audit' },
    { id: 'marketplaces', label: 'Manage Marketplace Connections', icon: Store, category: 'Navigation' },
    { id: 'knowledge', label: 'Search Seller RAG Knowledge Base', icon: BookOpen, category: 'RAG' },
    { id: 'analytics', label: 'Catalog Health & Analytics', icon: BarChart3, category: 'Navigation' },
    { id: 'settings', label: 'Project Settings & RBAC', icon: Settings, category: 'Settings' },
  ];

  const filteredCommands = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-start justify-center pt-20 p-4">
      <div className="w-full max-w-xl bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden transform transition-all">
        {/* Input Header */}
        <div className="p-4 border-b border-border flex items-center space-x-3 bg-surface-elevated">
          <Search className="w-5 h-5 text-ai-purple" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search catalogs, SKUs, documents..."
            className="w-full bg-transparent text-text-primary text-sm focus:outline-none placeholder:text-text-muted"
            autoFocus
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-text-muted bg-background border border-border rounded-md">
            ESC
          </kbd>
        </div>

        {/* Command Results */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-text-muted text-sm">
              No matching commands or products found for "{query}"
            </div>
          ) : (
            filteredCommands.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={() => {
                    onNavigate(cmd.id);
                    onClose();
                  }}
                  className="w-full p-3 rounded-xl flex items-center justify-between text-left hover:bg-ai-purple/10 hover:text-ai-purple group transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4 text-text-muted group-hover:text-ai-purple" />
                    <span className="text-sm font-medium text-text-primary group-hover:text-ai-purple">
                      {cmd.label}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-text-muted bg-surface-elevated px-2 py-0.5 rounded-md font-mono">
                      {cmd.category}
                    </span>
                    <ArrowRight className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Command Footer */}
        <div className="p-3 border-t border-border bg-surface-elevated flex items-center justify-between text-xs text-text-muted">
          <div className="flex items-center space-x-2">
            <Command className="w-3.5 h-3.5 text-ai-purple" />
            <span>AI SellerOS Quick Launcher</span>
          </div>
          <span>Use ↑ ↓ to navigate</span>
        </div>
      </div>
    </div>
  );
};
