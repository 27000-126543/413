import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatColorClass = 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

const COLOR_MAP: Record<StatColorClass, { bg: string; border: string; icon: string; text: string; glow: string }> = {
  brand: {
    bg: 'from-brand-500/20 to-brand-600/10',
    border: 'border-brand-500/30',
    icon: 'text-brand-400',
    text: 'text-brand-400',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)]',
  },
  accent: {
    bg: 'from-accent-400/20 to-accent-500/10',
    border: 'border-accent-400/30',
    icon: 'text-accent-400',
    text: 'text-accent-400',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(6,182,212,0.6)]',
  },
  success: {
    bg: 'from-emerald-500/20 to-emerald-600/10',
    border: 'border-emerald-500/30',
    icon: 'text-emerald-400',
    text: 'text-emerald-400',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)]',
  },
  warning: {
    bg: 'from-amber-500/20 to-amber-600/10',
    border: 'border-amber-500/30',
    icon: 'text-amber-400',
    text: 'text-amber-400',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(245,158,11,0.5)]',
  },
  danger: {
    bg: 'from-red-500/20 to-red-600/10',
    border: 'border-red-500/30',
    icon: 'text-red-400',
    text: 'text-red-400',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(239,68,68,0.5)]',
  },
  info: {
    bg: 'from-violet-500/20 to-violet-600/10',
    border: 'border-violet-500/30',
    icon: 'text-violet-400',
    text: 'text-violet-400',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.5)]',
  },
};

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  colorClass?: StatColorClass;
  delay?: number;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel,
  colorClass = 'brand',
  delay = 0,
}: StatCardProps) {
  const colors = COLOR_MAP[colorClass];
  const isPositive = (trend ?? 0) >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4 }}
      className={cn(
        'relative overflow-hidden rounded-2xl border',
        'bg-slate-800/60 backdrop-blur-xl shadow-card',
        'transition-all duration-300',
        colors.border,
        colors.glow
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute -top-1/2 -right-1/2 w-full h-full',
          'bg-gradient-radial opacity-50'
        )}
        style={{
          background: `radial-gradient(circle at 70% 0%, ${
            colorClass === 'brand'
              ? 'rgba(59,130,246,0.15)'
              : colorClass === 'accent'
              ? 'rgba(6,182,212,0.15)'
              : colorClass === 'success'
              ? 'rgba(16,185,129,0.15)'
              : colorClass === 'warning'
              ? 'rgba(245,158,11,0.15)'
              : colorClass === 'danger'
              ? 'rgba(239,68,68,0.15)'
              : 'rgba(139,92,246,0.15)'
          }, transparent 60%)`,
        }}
      />

      <div className="relative p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-400">{title}</p>
            <motion.p
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: delay + 0.1 }}
              className="mt-2 text-2xl sm:text-3xl font-display font-bold text-white"
            >
              {value}
            </motion.p>
          </div>

          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15, delay: delay + 0.15 }}
            className={cn(
              'flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br',
              colors.bg
            )}
          >
            <Icon className={cn('h-6 w-6', colors.icon)} />
          </motion.div>
        </div>

        {trend !== undefined && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: delay + 0.25 }}
            className="mt-4 flex items-center gap-2"
          >
            <div
              className={cn(
                'flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold',
                isPositive
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-red-500/15 text-red-400'
              )}
            >
              {isPositive ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              <span>{isPositive ? '+' : ''}{trend}%</span>
            </div>
            {trendLabel && (
              <span className="text-xs text-slate-500">{trendLabel}</span>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
