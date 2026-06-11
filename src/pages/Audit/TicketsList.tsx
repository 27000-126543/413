import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  Loader2,
  CheckCircle2,
  XCircle,
  Search,
  Gavel,
  AlertTriangle,
  ArrowLeftRight,
  User,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import DataTable from '@/components/ui/DataTable';
import type { DataTableColumn } from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import { useAuditStore } from '@/store/useAuditStore';
import {
  formatDateTime,
  formatPercent,
  truncateText,
} from '@/utils/format';
import { cn } from '@/lib/utils';
import type { CopyrightTicket, TicketStatus } from '@/types';

const PRIORITY_LABEL: Record<string, string> = {
  low: '低',
  medium: '中',
  high: '高',
};

const PRIORITY_BLOCK: Record<string, string> = {
  low: 'bg-emerald-500/80',
  medium: 'bg-amber-500/80',
  high: 'bg-red-500/80',
};

const PRIORITY_BADGE: Record<string, string> = {
  low: 'badge-success',
  medium: 'badge-warning',
  high: 'badge-danger',
};

type PriorityFilter = 'all' | 'low' | 'medium' | 'high';

export default function TicketsList() {
  const navigate = useNavigate();
  const auditStore = useAuditStore();

  const [keyword, setKeyword] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await auditStore.fetchTickets();
    setIsRefreshing(false);
  };

  const stats = useMemo(() => {
    return {
      pending: auditStore.tickets.filter((t) => t.status === 'pending').length,
      processing: auditStore.tickets.filter((t) => t.status === 'processing').length,
      upheld: auditStore.tickets.filter((t) => t.status === 'upheld').length,
      dismissed: auditStore.tickets.filter((t) => t.status === 'dismissed').length,
    };
  }, [auditStore.tickets]);

  const filteredTickets = useMemo(() => {
    return auditStore.tickets.filter((ticket) => {
      if (keyword) {
        const kw = keyword.toLowerCase();
        if (
          !ticket.id.toLowerCase().includes(kw) &&
          !ticket.description.toLowerCase().includes(kw) &&
          !(ticket.complainantName?.toLowerCase().includes(kw)) &&
          !(ticket.respondentName?.toLowerCase().includes(kw))
        ) {
          return false;
        }
      }

      if (priorityFilter !== 'all' && ticket.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [auditStore.tickets, keyword, priorityFilter]);

  const priorityTabs: { key: PriorityFilter; label: string; count: number }[] = [
    { key: 'all', label: '全部', count: auditStore.tickets.length },
    { key: 'high', label: '高优先级', count: stats.upheld + stats.pending + stats.processing },
    { key: 'medium', label: '中优先级', count: stats.processing },
    { key: 'low', label: '低优先级', count: stats.dismissed },
  ];

  const columns: DataTableColumn<CopyrightTicket>[] = [
    {
      key: 'id',
      title: '工单信息',
      render: (_value, row) => (
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-sm text-accent-400 font-semibold">{row.id}</span>
            <span className={cn('badge text-[10px]', PRIORITY_BADGE[row.priority])}>
              {PRIORITY_LABEL[row.priority]}优先
            </span>
          </div>
          <p className="text-sm font-medium text-white truncate">
            {truncateText(row.description, 40)}
          </p>
        </div>
      ),
    },
    {
      key: 'priority',
      title: '优先级',
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className={cn('h-2.5 w-2.5 rounded-full', PRIORITY_BLOCK[value as string])} />
          <span className={cn(
            'text-sm font-semibold',
            value === 'high' ? 'text-red-400' : value === 'medium' ? 'text-amber-400' : 'text-emerald-400'
          )}>
            {PRIORITY_LABEL[value as string]}
          </span>
        </div>
      ),
    },
    {
      key: 'fingerprintMatch',
      title: '指纹匹配度',
      render: (value) => {
        const match = Math.round((value as number) * 100);
        const matchColor = match >= 80 ? 'text-red-400' : match >= 60 ? 'text-amber-400' : 'text-emerald-400';
        return (
          <div className="flex items-center gap-2">
            <span className={cn('text-2xl font-bold font-display', matchColor)}>
              {match}
            </span>
            <span className="text-sm text-slate-400">%</span>
          </div>
        );
      },
    },
    {
      key: 'parties',
      title: '投诉方/被投诉方',
      render: (_value, row) => (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-md bg-red-500/20">
              <User className="h-3 w-3 text-red-400" />
            </div>
            <span className="text-xs text-slate-500">投诉方：</span>
            <span className="text-sm text-white truncate">{row.complainantName}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-md bg-brand-500/20">
              <User className="h-3 w-3 text-brand-400" />
            </div>
            <span className="text-xs text-slate-500">被诉方：</span>
            <span className="text-sm text-slate-300 truncate">{row.respondentName}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'createdAt',
      title: '提交时间',
      render: (value) => (
        <div className="flex items-center gap-1.5 text-slate-400 text-sm">
          <Clock className="h-3.5 w-3.5" />
          <span>{formatDateTime(value as string)}</span>
        </div>
      ),
    },
    {
      key: 'status',
      title: '状态',
      render: (value) => (
        <StatusBadge status={value as TicketStatus} type="ticket" showIcon />
      ),
    },
    {
      key: '_action',
      title: '操作',
      render: (_value, row) => {
        const canArbitrate = row.status === 'pending' || row.status === 'processing';
        return (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/audit/ticket/${row.id}`);
            }}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
              canArbitrate
                ? 'bg-gradient-brand text-white shadow-glow-brand hover:opacity-90'
                : 'bg-slate-700/50 text-slate-300 border border-slate-600 hover:bg-slate-700'
            )}
          >
            <Gavel className="h-3.5 w-3.5" />
            {canArbitrate ? '仲裁' : '查看'}
          </motion.button>
        );
      },
    },
  ];

  if (isRefreshing) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="h-12 w-12 rounded-full border-4 border-slate-700 border-t-accent-400"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">版权工单中心</h1>
        <p className="page-subtitle">处理版权投诉工单，公正裁决侵权纠纷</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <StatCard
          title="待处理"
          value={stats.pending}
          icon={Clock}
          trend={stats.pending > 0 ? 18.2 : -3.5}
          trendLabel="较昨日"
          colorClass="warning"
          delay={0}
        />
        <StatCard
          title="处理中"
          value={stats.processing}
          icon={Loader2}
          trend={5.1}
          trendLabel="较昨日"
          colorClass="accent"
          delay={0.05}
        />
        <StatCard
          title="投诉成立"
          value={stats.upheld}
          icon={CheckCircle2}
          trend={12.3}
          trendLabel="本月累计"
          colorClass="danger"
          delay={0.1}
        />
        <StatCard
          title="投诉驳回"
          value={stats.dismissed}
          icon={XCircle}
          trend={-2.8}
          trendLabel="本月累计"
          colorClass="success"
          delay={0.15}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="glass-card p-4 sm:p-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative max-w-md w-full lg:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="搜索工单号、投诉内容、双方..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="input-base pl-10"
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <span>高风险工单：</span>
              <span className="text-white font-semibold">
                {auditStore.tickets.filter((t) => t.fingerprintMatch >= 0.8 && (t.status === 'pending' || t.status === 'processing')).length}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 bg-slate-900/40 rounded-xl p-1.5">
          {priorityTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setPriorityFilter(tab.key)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                priorityFilter === tab.key
                  ? 'bg-gradient-brand text-white shadow-glow-brand'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              )}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              {tab.label}
              <span className={cn(
                'px-1.5 py-0.5 rounded text-xs',
                priorityFilter === tab.key
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-700/60 text-slate-400'
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <DataTable
          columns={columns}
          data={filteredTickets}
          rowKey="id"
          emptyText="暂无版权工单"
          onRowClick={(row) => navigate(`/audit/ticket/${row.id}`)}
        />
      </motion.div>
    </div>
  );
}
