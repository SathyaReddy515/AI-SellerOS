import React, { useState } from 'react';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { useAuth, Role } from '../../context/AuthContext';
import {
  Sparkles,
  Mail,
  Lock,
  User,
  Building,
  CheckCircle2,
  ArrowRight,
  Shield,
  Layers,
  Search,
  Eye,
  Info,
} from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: 'signin' | 'signup';
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onOpenChange,
  defaultTab = 'signin',
  onSuccess,
}) => {
  const { login, register, isLoading } = useAuth();
  const [tab, setTab] = useState<string>(defaultTab);

  // Sign In Form State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign Up Form State
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpOrg, setSignUpOrg] = useState('');
  const [signUpRole, setSignUpRole] = useState<Role>('Catalog Manager');

  // Status & Feedback messages
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!signInEmail || !signInPassword) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    const res = await login(signInEmail, signInPassword);
    if (!res.success) {
      setErrorMessage(res.message || 'Invalid credentials.');
      return;
    }

    onOpenChange(false);
    if (onSuccess) onSuccess();
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!signUpName || !signUpEmail || !signUpPassword) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    const res = await register(
      signUpName,
      signUpEmail,
      signUpPassword,
      signUpRole,
      signUpOrg || 'Commerce Enterprise'
    );

    if (!res.success) {
      setErrorMessage(res.message || 'Registration failed.');
      return;
    }

    // ONCE USER REGISTERS: SIGN IN PAGE APPEARS (as requested by user)
    setSuccessMessage(
      `Account created for ${signUpName} (${signUpRole})! Please sign in with your credentials.`
    );
    setSignInEmail(signUpEmail);
    setSignInPassword('');
    // Clear registration fields
    setSignUpName('');
    setSignUpEmail('');
    setSignUpPassword('');
    setSignUpOrg('');
    // Automatically switch to sign in tab
    setTab('signin');
  };

  const fillQuickCredentials = (email: string, pass: string) => {
    setSignInEmail(email);
    setSignInPassword(pass);
    setErrorMessage(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-md p-0 overflow-hidden">
      {/* Brand Header */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-600 p-6 text-white relative">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white font-bold">
            <Sparkles className="w-5 h-5 text-sky-200" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-lg tracking-tight">AI SellerOS</span>
              <Badge variant="outline" className="text-white border-white/30 text-[10px] py-0">
                Secure Access
              </Badge>
            </div>
            <p className="text-xs text-blue-100 font-medium">
              Enterprise Catalog Intelligence & Multi-Channel Feeds
            </p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Success Alert */}
        {successMessage && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs flex items-start space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Registration Complete</p>
              <p className="text-[11px] mt-0.5">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 text-xs flex items-center space-x-2 animate-in fade-in">
            <span className="font-bold">Error:</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 2 Clean Tabs: Sign In & Register (Demo tab removed) */}
        <Tabs value={tab} onValueChange={(t) => { setTab(t); setErrorMessage(null); }}>
          <TabsList className="grid grid-cols-2 w-full mb-5">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Create Account</TabsTrigger>
          </TabsList>

          {/* TAB 1: SIGN IN */}
          <TabsContent value="signin">
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary">Work Email</label>
                <Input
                  type="email"
                  placeholder="name@company.com"
                  icon={<Mail className="w-4 h-4" />}
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-text-secondary">Password</label>
                  <span className="text-[11px] text-text-muted">Encrypted session</span>
                </div>
                <Input
                  type="password"
                  placeholder="••••••••••••"
                  icon={<Lock className="w-4 h-4" />}
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                variant="glow"
                className="w-full mt-2 h-11 shadow-glow-ai"
                isLoading={isLoading}
              >
                <span>Sign In to Workspace</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>

            {/* Quick Fill Test Accounts for Easy Real Sign-in */}
            <div className="mt-5 pt-4 border-t border-border">
              <div className="flex items-center space-x-1.5 text-xs text-text-muted mb-2 font-medium">
                <Info className="w-3.5 h-3.5 text-accent" />
                <span>Quick-fill test credentials (password: <code>password123</code>):</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => fillQuickCredentials('admin@selleros.com', 'password123')}
                  className="px-3 py-2 rounded-xl border border-border bg-surface-elevated hover:border-accent text-left truncate flex items-center justify-between group shadow-subtle"
                >
                  <div>
                    <span className="font-bold text-text-primary group-hover:text-accent block">👑 Admin</span>
                    <span className="text-[10px] text-text-muted">admin@selleros.com</span>
                  </div>
                  <span className="text-[10px] text-accent font-semibold">Full Access</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillQuickCredentials('catalog@selleros.com', 'password123')}
                  className="px-3 py-2 rounded-xl border border-border bg-surface-elevated hover:border-accent text-left truncate flex items-center justify-between group shadow-subtle"
                >
                  <div>
                    <span className="font-bold text-text-primary group-hover:text-accent block">📦 Catalog Manager</span>
                    <span className="text-[10px] text-text-muted">catalog@selleros.com</span>
                  </div>
                  <span className="text-[10px] text-accent font-semibold">Operations</span>
                </button>
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: REGISTER */}
          <TabsContent value="signup">
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary">Full Name</label>
                  <Input
                    placeholder="Jordan Vance"
                    icon={<User className="w-4 h-4" />}
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary">Company</label>
                  <Input
                    placeholder="Apex Retail Corp"
                    icon={<Building className="w-4 h-4" />}
                    value={signUpOrg}
                    onChange={(e) => setSignUpOrg(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">Work Email</label>
                <Input
                  type="email"
                  placeholder="jordan@company.com"
                  icon={<Mail className="w-4 h-4" />}
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">Password</label>
                <Input
                  type="password"
                  placeholder="Create password"
                  icon={<Lock className="w-4 h-4" />}
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">Assign Role</label>
                <select
                  value={signUpRole}
                  onChange={(e) => setSignUpRole(e.target.value as Role)}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-surface text-xs font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="Catalog Manager">Catalog Manager (Full Catalog & Product Operations)</option>
                  <option value="Admin">Admin (Executive Governance, AI Parameters & Settings)</option>
                </select>
                <p className="text-[11px] text-text-muted mt-1">
                  Your privileges will strictly follow this role once signed in.
                </p>
              </div>

              <Button
                type="submit"
                variant="premium"
                className="w-full mt-2 h-11"
                isLoading={isLoading}
              >
                <span>Register Account</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </Dialog>
  );
};
