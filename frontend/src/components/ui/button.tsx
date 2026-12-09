import * as React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'premium' | 'glow';
  size?: 'default' | 'sm' | 'lg' | 'icon' | 'xs';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] cursor-pointer';

    const variants: Record<string, string> = {
      default:
        'bg-accent text-white shadow-subtle hover:bg-accent-hover shadow-blue-500/20 active:shadow-none',
      destructive:
        'bg-red-600 text-white hover:bg-red-700 shadow-sm focus-visible:ring-red-500',
      outline:
        'border border-border bg-surface text-text-primary hover:bg-surface-elevated hover:border-accent/40 shadow-sm',
      secondary:
        'bg-surface-elevated text-text-primary hover:bg-surface-elevated/80 border border-border/60',
      ghost:
        'text-text-secondary hover:text-text-primary hover:bg-surface-elevated',
      link:
        'text-accent underline-offset-4 hover:underline p-0 h-auto font-normal',
      premium:
        'bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 text-white shadow-elevated hover:shadow-glow-ai hover:from-blue-700 hover:to-sky-600 font-semibold',
      glow:
        'bg-accent text-white shadow-[0_0_20px_rgba(37,99,235,0.45)] hover:shadow-[0_0_28px_rgba(37,99,235,0.65)] hover:bg-accent-hover font-semibold',
    };

    const sizes: Record<string, string> = {
      xs: 'h-7 px-2.5 text-xs rounded-lg gap-1.5',
      sm: 'h-9 px-3 text-xs rounded-lg gap-1.5',
      default: 'h-10 px-4 py-2 text-sm gap-2',
      lg: 'h-12 px-6 text-base rounded-xl gap-2.5 font-semibold',
      icon: 'h-9 w-9 p-0',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

