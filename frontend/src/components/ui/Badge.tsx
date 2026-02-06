'use client';

import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'positive' | 'negative' | 'neutral' | 'warning' | 'ai';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  const baseStyles = 'inline-flex items-center font-medium rounded-full border';

  const variants = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    positive: 'bg-green-100 text-green-700 border-green-200',
    negative: 'bg-red-100 text-red-700 border-red-200',
    neutral: 'bg-gray-100 text-gray-700 border-gray-200',
    warning: 'bg-amber-100 text-amber-700 border-amber-200',
    ai: 'bg-gradient-to-r from-mk-red-50 via-ai-purple-50 to-blue-50 text-ai-purple-700 border-ai-purple-200',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
}

interface SignalBadgeProps {
  signal: 'positive' | 'negative' | 'neutral';
  showIcon?: boolean;
  className?: string;
}

export function SignalBadge({ signal, showIcon = true, className }: SignalBadgeProps) {
  const config = {
    positive: { label: '긍정', icon: '↑', variant: 'positive' as const },
    negative: { label: '부정', icon: '↓', variant: 'negative' as const },
    neutral: { label: '중립', icon: '→', variant: 'neutral' as const },
  };

  const { label, icon, variant } = config[signal];

  return (
    <Badge variant={variant} className={className}>
      {showIcon && <span className="mr-1">{icon}</span>}
      {label}
    </Badge>
  );
}
