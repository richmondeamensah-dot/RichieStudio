import React from 'react';
import { motion } from 'framer-motion';
import { cn, formatCompact, formatCurrency, deltaColour, deltaIcon, staggerItem } from '../../utils/design';

type Format = 'currency' | 'compact' | 'number' | 'percent' | 'raw';

interface KpiCardProps {
  label: string;
  value: number | string;
  delta?: number;
  deltaLabel?: string;
  format?: Format;
  icon?: string;
  className?: string;
  accent?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
}

const accentMap: Record<string, string> = {
  primary: 'text-primary',
  success: 'text-emerald-400',
  warning: 'text-amber-400',
  danger:  'text-red-400',
  info:    'text-indigo-400',
};

const formatValue = (value: number | string, format: Format): string => {
  if (typeof value === 'string') return value;
  switch (format) {
    case 'currency': return formatCurrency(value);
    case 'compact':  return formatCompact(value);
    case 'percent':  return `${value.toFixed(1)}%`;
    default:         return value.toLocaleString();
  }
};

const KpiCard: React.FC<KpiCardProps> = ({
  label, value, delta, deltaLabel, format = 'compact', icon, className, accent = 'primary',
}) => {
  const colourClass = accentMap[accent] ?? accentMap.primary;

  return (
    <motion.div
      variants={staggerItem}
      className={cn(
        'rounded-xl border border-border-dark bg-surface-dark p-5 flex flex-col gap-3',
        'hover:border-primary/30 hover:shadow-card-hover transition-all duration-200',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 truncate pr-2">
          {label}
        </p>
        {icon && (
          <span className={cn('material-symbols-outlined text-[18px] shrink-0', colourClass)}>
            {icon}
          </span>
        )}
      </div>

      <p className={cn('text-3xl font-black tabular-nums leading-none', colourClass)}>
        {formatValue(typeof value === 'number' ? value : parseFloat(value as string) || 0, format)}
      </p>

      {delta !== undefined && (
        <div className="flex items-center gap-1 mt-auto">
          <span className={cn('material-symbols-outlined text-[14px]', deltaColour(delta))}>
            {deltaIcon(delta)}
          </span>
          <span className={cn('text-xs font-semibold tabular-nums', deltaColour(delta))}>
            {delta >= 0 ? '+' : ''}{delta.toFixed(1)}%
          </span>
          {deltaLabel && (
            <span className="text-xs text-slate-500 font-medium">{deltaLabel}</span>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default KpiCard;
