import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';
import type { ReactNode } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import AdminUsers from '@/pages/Admin/AdminUsers';
import AdminConfig from '@/pages/Admin/AdminConfig';
import AdminSettlements from '@/pages/Admin/AdminSettlements';
import SystemMonitor from '@/pages/Monitor/SystemMonitor';
import MessagesCenter from '@/pages/Messages/MessagesCenter';
import AuditWorkspace from '@/pages/Audit/AuditWorkspace';
import AuditVideoDetail from '@/pages/Audit/AuditVideoDetail';
import TicketsList from '@/pages/Audit/TicketsList';
import TicketDetail from '@/pages/Audit/TicketDetail';
import CreatorVideos from '@/pages/Creator/CreatorVideos';
import CreatorUpload from '@/pages/Creator/CreatorUpload';
import CreatorAnalytics from '@/pages/Creator/CreatorAnalytics';
import CreatorWithdraw from '@/pages/Creator/CreatorWithdraw';
import OperationContent from '@/pages/Operation/OperationContent';
import OperationWithdrawals from '@/pages/Operation/OperationWithdrawals';
import OperationReports from '@/pages/Operation/OperationReports';
import AdCampaigns from '@/pages/Advertiser/AdCampaigns';
import AdCreate from '@/pages/Advertiser/AdCreate';
import AdAnalytics from '@/pages/Advertiser/AdAnalytics';
import { useAuthStore } from '@/store/useAuthStore';
import type { UserRole } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

const ALL_ROLES: UserRole[] = ['creator', 'auditor', 'operator', 'advertiser', 'admin'];

function RequireAuth({ children, roles }: { children: ReactNode; roles?: UserRole[] }) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const currentUser = useAuthStore((s) => s.currentUser);
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && currentUser) {
    if (!roles.includes(currentUser.role)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
}

function ProtectedLayout() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}>
        <Outlet />
      </motion.div>
    </AnimatePresence>
  );
}

function PageWrapper({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}

function PlaceholderPage({ title, description }: { title: string; description?: string }) {
  return (
    <PageWrapper>
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-slate-700/50 bg-gradient-card p-12 text-center shadow-card backdrop-blur-sm">
        <h1 className="mb-3 text-3xl font-bold text-white">{title}</h1>
        {description && (
          <p className="text-slate-400">{description}</p>
        )}
        <div className="mx-auto mt-8 h-32 w-32">
          <div className="flex h-full w-full items-center justify-center rounded-2xl bg-brand-500/10">
            <div className="h-16 w-16 animate-pulse rounded-xl bg-gradient-brand opacity-50" />
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-500">此页面功能开发中，即将上线</p>
      </div>
    </PageWrapper>
  );
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <RequireAuth roles={ALL_ROLES}>
      <AppLayout>
        <ProtectedLayout />
      </AppLayout>
    </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: 'dashboard',
        element: (
          <RequireAuth roles={ALL_ROLES}>
            <PageWrapper>
              <Outlet />
            </PageWrapper>
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Dashboard /> },
        ],
      },
      {
        path: 'creator',
        children: [
          { index: true, element: <Navigate to="/creator/videos" replace /> },
          {
            path: 'videos',
            element: (
              <RequireAuth roles={['creator']}>
                <PageWrapper>
                  <CreatorVideos />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'upload',
            element: (
              <RequireAuth roles={['creator']}>
                <PageWrapper>
                  <CreatorUpload />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'analytics',
            element: (
              <RequireAuth roles={['creator']}>
                <PageWrapper>
                  <CreatorAnalytics />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'withdraw',
            element: (
              <RequireAuth roles={['creator']}>
                <PageWrapper>
                  <CreatorWithdraw />
                </PageWrapper>
              </RequireAuth>
            ),
          },
        ],
      },
      {
        path: 'audit',
        children: [
          { index: true, element: <Navigate to="/audit/workspace" replace /> },
          {
            path: 'workspace',
            element: (
              <RequireAuth roles={['auditor', 'operator']}>
                <PageWrapper>
                  <AuditWorkspace />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'video/:id',
            element: (
              <RequireAuth roles={['auditor', 'operator']}>
                <PageWrapper>
                  <AuditVideoDetail />
                </PageWrapper>
              </RequireAuth>
            ),
          },
        ],
      },
      {
        path: 'tickets',
        element: (
          <RequireAuth roles={['auditor', 'operator']}>
            <PageWrapper>
              <TicketsList />
            </PageWrapper>
          </RequireAuth>
        ),
      },
      {
        path: 'audit/ticket/:id',
        element: (
          <RequireAuth roles={['auditor', 'operator']}>
            <PageWrapper>
              <TicketDetail />
            </PageWrapper>
          </RequireAuth>
        ),
      },
      {
        path: 'operation',
        children: [
          { index: true, element: <Navigate to="/operation/content" replace /> },
          {
            path: 'content',
            element: (
              <RequireAuth roles={['operator', 'admin']}>
                <PageWrapper>
                  <OperationContent />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'withdrawals',
            element: (
              <RequireAuth roles={['operator', 'admin']}>
                <PageWrapper>
                  <OperationWithdrawals />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'reports',
            element: (
              <RequireAuth roles={['operator', 'admin']}>
                <PageWrapper>
                  <OperationReports />
                </PageWrapper>
              </RequireAuth>
            ),
          },
        ],
      },
      {
        path: 'advertiser',
        children: [
          { index: true, element: <Navigate to="/advertiser/campaigns" replace /> },
          {
            path: 'campaigns',
            element: (
              <RequireAuth roles={['advertiser']}>
                <PageWrapper>
                  <AdCampaigns />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'create',
            element: (
              <RequireAuth roles={['advertiser']}>
                <PageWrapper>
                  <AdCreate />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'analytics',
            element: (
              <RequireAuth roles={['advertiser']}>
                <PageWrapper>
                  <AdAnalytics />
                </PageWrapper>
              </RequireAuth>
            ),
          },
        ],
      },
      {
        path: 'admin',
        children: [
          { index: true, element: <Navigate to="/admin/users" replace /> },
          {
            path: 'users',
            element: (
              <RequireAuth roles={['admin']}>
                <PageWrapper>
                  <AdminUsers />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'config',
            element: (
              <RequireAuth roles={['admin']}>
                <PageWrapper>
                  <AdminConfig />
                </PageWrapper>
              </RequireAuth>
            ),
          },
          {
            path: 'settlements',
            element: (
              <RequireAuth roles={['admin']}>
                <PageWrapper>
                  <AdminSettlements />
                </PageWrapper>
              </RequireAuth>
            ),
          },
        ],
      },
      {
        path: 'system/monitor',
        element: (
          <RequireAuth roles={['admin', 'operator']}>
            <PageWrapper>
              <SystemMonitor />
            </PageWrapper>
          </RequireAuth>
        ),
      },
      {
        path: 'messages',
        element: (
          <RequireAuth roles={ALL_ROLES}>
            <PageWrapper>
              <MessagesCenter />
            </PageWrapper>
          </RequireAuth>
        ),
      },
      {
        path: '*',
        element: <Navigate to="/dashboard" replace />,
      },
    ],
  },
]);

export default router;
