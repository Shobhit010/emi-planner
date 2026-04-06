import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface CardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  description?: string;
  className?: string;
  delay?: number;
}

export const SummaryCard: React.FC<CardProps> = ({
  title,
  value,
  icon,
  description,
  className,
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        "glass-card p-6 rounded-3xl flex flex-col justify-between",
        className
      )}
    >
      <div className="flex justify-between items-start mb-4">
        <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</span>
        {icon && <div className="p-2 bg-brand-50 text-brand-600 rounded-xl">{icon}</div>}
      </div>
      <div>
        <div className="text-3xl font-bold text-slate-900 font-display tracking-tight mb-1">
          {value}
        </div>
        {description && <p className="text-xs text-slate-400 font-medium">{description}</p>}
      </div>
    </motion.div>
  );
};
