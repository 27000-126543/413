import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import { cn } from '@/lib/utils';

export interface AppLayoutProps {
  children?: React.ReactNode;
  unreadMessageCount?: number;
}

export default function AppLayout({ children, unreadMessageCount }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="relative min-h-screen bg-slate-950">
      <Sidebar collapsed={collapsed} onToggleCollapse={() => setCollapsed(!collapsed)} />

      <motion.div
        animate={{ marginLeft: collapsed ? 72 : 260 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="flex min-h-screen flex-col"
      >
        <Header onToggleSidebar={() => setCollapsed(!collapsed)} unreadCount={unreadMessageCount} />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className={cn(
                'mx-auto w-full max-w-[1600px]',
                'px-4 py-6 sm:px-6 lg:px-8'
              )}
            >
              {children ?? <Outlet />}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} VideoHub. All rights reserved.
        </footer>
      </motion.div>
    </div>
  );
}
