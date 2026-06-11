import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Video,
  Upload,
  BarChart3,
  Wallet,
  MessageSquare,
  ClipboardCheck,
  Scale,
  FileText,
  PiggyBank,
  PieChart,
  Megaphone,
  PlusSquare,
  TrendingUp,
  Users,
  Settings,
  CreditCard,
  Activity,
  ChevronLeft,
  ChevronRight,
  Play,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import type { UserRole } from '@/types';
import { cn } from '@/lib/utils';

export interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  creator: [
    { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
    { path: '/creator/videos', label: '我的视频', icon: Video },
    { path: '/creator/upload', label: '上传视频', icon: Upload },
    { path: '/creator/analytics', label: '数据分析', icon: BarChart3 },
    { path: '/creator/withdraw', label: '提现申请', icon: Wallet },
    { path: '/messages', label: '消息中心', icon: MessageSquare },
  ],
  auditor: [
    { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
    { path: '/audit/workspace', label: '审核工作台', icon: ClipboardCheck },
    { path: '/tickets', label: '版权工单', icon: Scale },
    { path: '/messages', label: '消息中心', icon: MessageSquare },
  ],
  operator: [
    { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
    { path: '/operation/content', label: '内容运营', icon: FileText },
    { path: '/tickets', label: '版权工单', icon: Scale },
    { path: '/operation/withdrawals', label: '提现审批', icon: PiggyBank },
    { path: '/operation/reports', label: '运营报表', icon: PieChart },
    { path: '/system/monitor', label: '监控中心', icon: Activity },
    { path: '/messages', label: '消息中心', icon: MessageSquare },
  ],
  advertiser: [
    { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
    { path: '/advertiser/campaigns', label: '投放计划', icon: Megaphone },
    { path: '/advertiser/create', label: '创建投放', icon: PlusSquare },
    { path: '/advertiser/analytics', label: '投放分析', icon: TrendingUp },
    { path: '/messages', label: '消息中心', icon: MessageSquare },
  ],
  admin: [
    { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
    { path: '/admin/users', label: '用户管理', icon: Users },
    { path: '/admin/config', label: '系统配置', icon: Settings },
    { path: '/admin/settlements', label: '结算管理', icon: CreditCard },
    { path: '/system/monitor', label: '监控中心', icon: Activity },
    { path: '/messages', label: '消息中心', icon: MessageSquare },
  ],
};

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const currentUser = useAuthStore((state) => state.currentUser);
  const navItems = currentUser?.role ? ROLE_NAV_ITEMS[currentUser.role] : [];

  const sidebarVariants = {
    expanded: { width: 260 },
    collapsed: { width: 72 },
  };

  const labelVariants = {
    expanded: { opacity: 1, x: 0, display: 'inline' as const },
    collapsed: { opacity: 0, x: -10, transitionEnd: { display: 'none' as const } },
  };

  return (
    <motion.aside
      initial={false}
      animate={collapsed ? 'collapsed' : 'expanded'}
      variants={sidebarVariants}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r border-slate-700/50',
        'bg-slate-900/80 backdrop-blur-xl flex flex-col'
      )}
    >
      <motion.div
        animate={{ paddingLeft: collapsed ? 0 : 8, paddingRight: collapsed ? 0 : 8 }}
        className="flex h-16 items-center justify-between border-b border-slate-700/50 px-4"
      >
        <motion.div
          animate={{ scale: collapsed ? 1 : 1, opacity: 1 }}
          className="flex items-center gap-2 overflow-hidden"
        >
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-brand shadow-glow-brand">
            <Play className="h-5 w-5 text-white" fill="currentColor" />
          </div>
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="whitespace-nowrap"
              >
                <span className="text-lg font-display font-bold text-gradient">
                  VideoHub
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.li
                key={item.path}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center rounded-xl transition-all duration-200',
                      collapsed ? 'justify-center px-2 py-3' : 'gap-3 px-4 py-3',
                      isActive
                        ? 'bg-gradient-brand text-white shadow-glow-brand'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                    )
                  }
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <motion.span
                    animate={collapsed ? 'collapsed' : 'expanded'}
                    variants={labelVariants}
                    transition={{ duration: 0.2 }}
                    className="whitespace-nowrap text-sm font-medium"
                  >
                    {item.label}
                  </motion.span>
                  {collapsed && (
                    <div className="pointer-events-none absolute left-full z-50 ml-2 whitespace-nowrap rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                      {item.label}
                    </div>
                  )}
                </NavLink>
              </motion.li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-slate-700/50 p-3">
        <button
          onClick={onToggleCollapse}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-white"
        >
          <motion.div
            animate={{ rotate: collapsed ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </motion.div>
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="text-sm font-medium"
              >
                收起菜单
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
