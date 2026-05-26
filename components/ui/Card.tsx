import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '../../utils/design';

interface CardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  glass?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className, hoverable = false, glass = false, ...props }) => {
  const base = 'rounded-xl border bg-surface-dark p-6 transition-colors duration-200';
  const border = glass ? 'border-white/10' : 'border-border-dark';
  const hover = hoverable ? 'hover:border-primary/40 hover:shadow-card-hover cursor-pointer' : '';
  const glassStyle = glass ? 'glass' : '';

  return (
    <motion.div
      className={cn(base, border, hover, glassStyle, className)}
      whileHover={hoverable ? { scale: 1.008 } : undefined}
      whileTap={hoverable ? { scale: 0.998 } : undefined}
      transition={{ duration: 0.15 }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
