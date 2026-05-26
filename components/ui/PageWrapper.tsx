import React from 'react';
import { motion } from 'framer-motion';
import { pageTransition, staggerContainer } from '../../utils/design';

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  stagger?: boolean;
}

const PageWrapper: React.FC<PageWrapperProps> = ({ children, className = '', stagger = false }) => (
  <motion.div
    variants={stagger ? staggerContainer() : pageTransition}
    initial="hidden"
    animate="visible"
    exit="exit"
    className={`p-6 ${className}`}
  >
    {children}
  </motion.div>
);

export default PageWrapper;
