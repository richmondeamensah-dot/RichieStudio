import React from 'react';
import { cn } from '../../utils/design';

type Variant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  children: React.ReactNode;
  variant?: Variant;
  icon?: string;
  className?: string;
  dot?: boolean;
}

const variantMap: Record<Variant, string> = {
  default: 'bg-slate-700/60 text-slate-300',
  primary: 'bg-primary-muted text-primary',
  success: 'bg-success-muted text-emerald-400',
  warning: 'bg-warning-muted text-amber-400',
  danger:  'bg-danger-muted text-red-400',
  info:    'bg-info-muted text-indigo-300',
  neutral: 'bg-surface-dark-highlight text-slate-400',
};

const dotMap: Record<Variant, string> = {
  default: 'bg-slate-400',
  primary: 'bg-primary',
  success: 'bg-emerald-400',
  warning: 'bg-amber-400',
  danger:  'bg-red-400',
  info:    'bg-indigo-400',
  neutral: 'bg-slate-500',
};

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', icon, className, dot }) => (
  <span className={cn(
    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold',
    variantMap[variant],
    className,
  )}>
    {dot && <span className={cn('size-1.5 rounded-full shrink-0', dotMap[variant])} />}
    {icon && <span className="material-symbols-outlined text-[12px]">{icon}</span>}
    {children}
  </span>
);

export default Badge;
