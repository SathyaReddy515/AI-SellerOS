import * as React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'purple' | 'premium';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const baseStyles =
    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 select-none';

  const variants = {
    default:
      'border-transparent bg-accent text-white hover:bg-accent-hover shadow-sm',
    secondary:
      'border-transparent bg-surface-elevated text-text-secondary hover:bg-surface-elevated/80 border border-border/70',
    destructive:
      'border-transparent bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20',
    outline:
      'text-text-primary border border-border bg-transparent',
    success:
      'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border',
    warning:
      'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400 border',
    purple:
      'border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border',
    premium:
      'border border-blue-400/30 bg-gradient-to-r from-blue-600/15 via-indigo-600/15 to-sky-500/15 text-accent font-semibold shadow-subtle',
  };

  return (
    <div className={cn(baseStyles, variants[variant], className)} {...props} />
  );
}

