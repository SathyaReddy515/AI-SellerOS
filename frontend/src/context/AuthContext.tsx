import React, { createContext, useContext, useState, useEffect } from 'react';

// Streamlined 2-Role Architecture
export type Role = 'Admin' | 'Catalog Manager';

export type Permission =
  | 'upload_catalogs'
  | 'edit_products'
  | 'review_extractions'
  | 'publish_marketplaces'
  | 'manage_knowledge'
  | 'manage_settings'
  | 'manage_users'
  | 'view_analytics'
  | 'export_data';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  organization: string;
  title: string;
  plan: 'Starter' | 'Pro' | 'Enterprise';
  lastLogin?: string;
}

export interface RegisteredAccount extends UserProfile {
  passwordHash: string;
}

// Strict page access mapping for the 2-role architecture:
// Admin has access to all 8 workspace pages.
// Catalog Manager handles all catalog, product, HITL review, RAG knowledge, marketplace, and analytics workflows,
// but is restricted from system-level settings and root governance.
export const ROLE_PAGE_PERMISSIONS: Record<Role, string[]> = {
  Admin: [
    'projects',
    'dashboard',
    'catalogs',
    'products',
    'review-queue',
    'accepted-products',
    'rejected-products',
    'ecommerce-mapping',
    'review-history',
    'knowledge',
    'marketplaces',
    'analytics',
    'settings',
  ],
  'Catalog Manager': [
    'projects',
    'dashboard',
    'catalogs',
    'products',
    'review-queue',
    'accepted-products',
    'rejected-products',
    'ecommerce-mapping',
    'review-history',
    'knowledge',
    'marketplaces',
    'analytics',
  ],
};

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  Admin: [
    'upload_catalogs',
    'edit_products',
    'review_extractions',
    'publish_marketplaces',
    'manage_knowledge',
    'manage_settings',
    'manage_users',
    'view_analytics',
    'export_data',
  ],
  'Catalog Manager': [
    'upload_catalogs',
    'edit_products',
    'review_extractions',
    'publish_marketplaces',
    'manage_knowledge',
    'view_analytics',
    'export_data',
  ],
};

// Seed default verified enterprise accounts
const DEFAULT_ACCOUNTS: RegisteredAccount[] = [
  {
    id: 'user-001',
    name: 'Alex Mercer',
    email: 'admin@selleros.com',
    passwordHash: 'password123',
    role: 'Admin',
    avatar: 'AM',
    organization: 'NordicApex Global Brands',
    title: 'Enterprise Administrator',
    plan: 'Enterprise',
  },
  {
    id: 'user-002',
    name: 'Sarah Chen',
    email: 'catalog@selleros.com',
    passwordHash: 'password123',
    role: 'Catalog Manager',
    avatar: 'SC',
    organization: 'NordicApex Global Brands',
    title: 'Lead Catalog Architect',
    plan: 'Enterprise',
  },
];

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password: string, role: Role, organization?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  can: (permission: Permission) => boolean;
  hasRole: (...roles: Role[]) => boolean;
  isPageAllowed: (pageId: string) => boolean;
  getAllowedPages: () => string[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_SESSION_KEY = 'selleros_auth_session_v4';
const STORAGE_ACCOUNTS_KEY = 'selleros_registered_accounts_v4';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load registered accounts or initialize with defaults
  const [accounts, setAccounts] = useState<RegisteredAccount[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse accounts:', e);
    }
    return DEFAULT_ACCOUNTS;
  });

  // Current active logged in user
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SESSION_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved auth session:', e);
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (e) {
      console.warn('Failed to save accounts to storage:', e);
    }
  }, [accounts]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    }
  }, [user]);

  const login = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 400));

    const trimmedEmail = email.trim().toLowerCase();
    const account = accounts.find((a) => a.email.toLowerCase() === trimmedEmail);

    if (!account) {
      setIsLoading(false);
      return {
        success: false,
        message: 'Account not found. Please register first or check your email.',
      };
    }

    if (account.passwordHash !== password) {
      setIsLoading(false);
      return {
        success: false,
        message: 'Invalid password. Please verify your credentials.',
      };
    }

    // Strip password from state profile
    const { passwordHash, ...userProfile } = account;
    const authenticatedUser: UserProfile = {
      ...userProfile,
      lastLogin: new Date().toISOString(),
    };

    setUser(authenticatedUser);
    setIsLoading(false);
    return { success: true };
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: Role,
    organization: string = 'Commerce Enterprise'
  ): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 400));

    const trimmedEmail = email.trim().toLowerCase();
    const existing = accounts.find((a) => a.email.toLowerCase() === trimmedEmail);

    if (existing) {
      setIsLoading(false);
      return {
        success: false,
        message: 'An account with this email already exists. Please sign in instead.',
      };
    }

    const initials = name
      .trim()
      .split(' ')
      .map((n) => n[0]?.toUpperCase())
      .join('')
      .slice(0, 2) || 'US';

    const newAccount: RegisteredAccount = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: trimmedEmail,
      passwordHash: password,
      role,
      avatar: initials,
      organization: organization.trim() || 'Enterprise Partner',
      title: `${role} Lead`,
      plan: 'Pro',
      lastLogin: new Date().toISOString(),
    };

    setAccounts((prev) => [...prev, newAccount]);
    setIsLoading(false);
    return {
      success: true,
      message: 'Account successfully registered! Please sign in with your email and password.',
    };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_SESSION_KEY);
  };

  const can = (permission: Permission): boolean => {
    if (!user) return false;
    const permissions = ROLE_PERMISSIONS[user.role] || [];
    return permissions.includes(permission);
  };

  const hasRole = (...roles: Role[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const isPageAllowed = (pageId: string): boolean => {
    if (!user) return false;
    const allowed = ROLE_PAGE_PERMISSIONS[user.role] || [];
    return allowed.includes(pageId);
  };

  const getAllowedPages = (): string[] => {
    if (!user) return [];
    return ROLE_PAGE_PERMISSIONS[user.role] || [];
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        can,
        hasRole,
        isPageAllowed,
        getAllowedPages,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
