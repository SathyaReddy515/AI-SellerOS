import React from 'react';
import { ConfidenceLevel } from '../types';
import { Sparkles, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface ConfidenceBadgeProps {
  confidence: number;
  level?: ConfidenceLevel;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  confidence,
  level,
  showIcon = true,
  size = 'md',
}) => {
  const computedLevel: ConfidenceLevel =
    level || (confidence >= 90 ? 'high' : confidence >= 70 ? 'medium' : 'low');

  const config = {
    high: {
      bg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
      border: 'border-emerald-500/30',
      text: 'text-emerald-700 dark:text-emerald-400',
      label: 'High Confidence',
      icon: CheckCircle2,
    },
    medium: {
      bg: 'bg-amber-500/10 dark:bg-amber-500/15',
      border: 'border-amber-500/30',
      text: 'text-amber-700 dark:text-amber-400',
      label: 'Needs Review',
      icon: AlertTriangle,
    },
    low: {
      bg: 'bg-rose-500/10 dark:bg-rose-500/15',
      border: 'border-rose-500/30',
      text: 'text-rose-700 dark:text-rose-400',
      label: 'Low Confidence',
      icon: ShieldAlert,
    },
  }[computedLevel];

  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 space-x-1',
    md: 'text-xs px-2.5 py-1 space-x-1.5 font-medium',
    lg: 'text-sm px-3 py-1.5 space-x-2 font-medium',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full border ${config.bg} ${config.border} ${config.text} ${sizeClasses}`}
      title={`AI Confidence Score: ${confidence}% (${config.label})`}
    >
      {showIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span>{config.label}</span>
      <span className="opacity-75 font-mono">({confidence}%)</span>
    </span>
  );
};
