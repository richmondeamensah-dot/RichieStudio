import React from 'react';
import { cn } from '../../utils/design';

interface SkeletonProps {
  className?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

const roundedMap = { sm: 'rounded', md: 'rounded-lg', lg: 'rounded-xl', full: 'rounded-full' };

const Skeleton: React.FC<SkeletonProps> = ({ className, rounded = 'md' }) => (
  <div className={cn('skeleton h-4', roundedMap[rounded], className)} />
);

export const SkeletonCard: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('rounded-xl border border-border-dark bg-surface-dark p-5 space-y-4', className)}>
    <Skeleton className="h-3 w-24" rounded="full" />
    <Skeleton className="h-8 w-32" />
    <Skeleton className="h-3 w-20" rounded="full" />
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-2">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4 items-center py-2">
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-16" />
      </div>
    ))}
  </div>
);

export default Skeleton;
