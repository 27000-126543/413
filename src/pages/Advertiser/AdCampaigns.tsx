import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  Plus,
  CreditCard,
  Play,
  Pause,
  Edit3,
  Copy,
  BarChart3,
  Eye,
  MousePointerClick,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  FileEdit,
} from 'lucide-react';
import DataTable from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import { useAdStore } from '@/store/useAdStore';
import { formatMoney, formatNumber, formatPercent, formatDate } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { AdCampaign } from '@/types';

type CampaignTab = 'all' | 'active' | 'paused' | 'completed' | 'draft';

export default function AdCampaigns() {
  const navigate = useNavigate();
  const { campaigns: storeCampaigns, updateCampaignStatus, createCampaign } = useAdStore();
  const [activeTab, setActiveTab] = useState<CampaignTab>('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const accountBalance = 350000 + 87650;
  const totalConsumed = storeCampaigns.reduce((sum, c) => sum + c.consumed, 0);

  const campaigns: AdCampaign[] = useMemo(() => {
    let filtered = [...storeCampaigns];
    if (activeTab !== 'all') {
      filtered = filtered.filter((c) => c.status === activeTab);
    }
    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [storeCampaigns, activeTab]);

  const tabs: { key: CampaignTab; label: string; count: number; color?: string }[] = [
    { key: 'all', label: '全部', count: storeCampaigns.length },
    { key: 'active', label: '投放中', count: storeCampaigns.filter((c) => c.status === 'active').length, color: 'success' },
    { key: 'paused', label: '已暂停', count: storeCampaigns.filter((c) => c.status === 'paused').length, color: 'warning' },
    { key: 'completed', label: '已结束', count: storeCampaigns.filter((c) => c.status === 'completed').length, color: 'info' },
    { key: 'draft', label: '草稿', count: storeCampaigns.filter((c) => c.status === 'draft').length },
  ];

  const handlePauseToggle = (c: AdCampaign) => {
    const newStatus = c.status === 'paused' ? 'active' : 'paused';
    updateCampaignStatus(c.id, newStatus);
    showToast(newStatus === 'active' ? `已启动：${c.name}` : `已暂停：${c.name}`);
  };

  const handleEdit = (c: AdCampaign) => {
    showToast(`编辑功能开发中：${c.name}`);
  };

  const handleCopy = (c: AdCampaign) => {
    const newCampaign = createCampaign({
      ...c,
      name: `${c.name} (副本)`,
      status: 'draft',
      impressions: 0,
      clicks: 0,
      ctr: 0,
      consumed: 0,
      createdAt: new Date().toISOString(),
    });
    showToast(`已复制为新计划：${newCampaign.name}`);
  };

  const handleViewReport = (c: AdCampaign) => {
    navigate(`/advertiser/analytics?campaignId=${c.id}`);
  };

  const columns = [
    {
      key: 'campaign',
      title: '投放计划',
      width: 320,
      render: (_: any, row: AdCampaign) => (
        <div className="flex items-start gap-3">
          <div className="relative flex-shrink-0">
            <img
              src={row.creative.imageUrl}
              alt={row.name}
              className="h-16 w-28 rounded-lg object-cover border border-slate-700/50"
            />
            {row.status === 'active' && (
              <span className="absolute -top-1 -left-1 flex items-center gap-1 badge badge-success text-[10px] px-1.5 py-0">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                投放中
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-white line-clamp-2 text-sm leading-snug">{row.name}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(row.startDate)} ~ {formatDate(row.endDate)}
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'period',
      title: '周期',
      width: 160,
      render: (_: any, row: AdCampaign) => (
        <div className="space-y-1">
          <p className="text-xs text-slate-400">开始：{formatDate(row.startDate)}</p>
          <p className="text-xs text-slate-400">结束：{formatDate(row.endDate)}</p>
          {row.status === 'active' && (
            <div>
              <div className="h-1.5 w-full mt-2 rounded-full bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-brand transition-all"
                  style={{
                    width: `${Math.min(100, ((new Date().getTime() - new Date(row.startDate).getTime()) / (new Date(row.endDate).getTime() - new Date(row.startDate).getTime())) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'budget',
      title: '预算 / 已消耗',
      width: 180,
      render: (_: any, row: AdCampaign) => {
        const percent = row.budget > 0 ? (row.consumed / row.budget) * 100 : 0;
        const isOverBudget = percent >= 90;
        return (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-slate-400">总预算</span>
              <span className="font-semibold text-white text-sm">{formatMoney(row.budget)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-slate-500">已消耗</span>
              <span className={cn(
                'font-semibold text-sm',
                isOverBudget ? 'text-red-400' : 'text-accent-400'
              )}>
                {formatMoney(row.consumed)}
              </span>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-500">消耗进度</span>
                <span className={cn(
                  'text-xs font-medium',
                  isOverBudget ? 'text-red-400' : 'text-slate-400'
                )}>
                  {percent.toFixed(1)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-500',
                    isOverBudget ? 'bg-gradient-to-r from-red-500 to-red-400' : 'bg-gradient-brand'
                  )}
                  style={{ width: `${Math.min(100, percent)}%` }}
                />
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'metrics',
      title: '曝光 / 点击 / CTR',
      width: 180,
      render: (_: any, row: AdCampaign) => (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs">
            <Eye className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-slate-400 w-12">曝光</span>
            <span className="text-white font-medium ml-auto">{formatNumber(row.impressions)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <MousePointerClick className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-slate-400 w-12">点击</span>
            <span className="text-white font-medium ml-auto">{formatNumber(row.clicks)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <BarChart3 className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-slate-400 w-12">CTR</span>
            <span className={cn(
              'font-medium ml-auto',
              (row.ctr * 100) >= 4 ? 'text-emerald-400' : (row.ctr * 100) >= 2 ? 'text-accent-400' : 'text-slate-300'
            )}>
              {formatPercent(row.ctr * 100)}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      render: (_: any, row: AdCampaign) => {
        let statusLabel = '';
        let statusClass = 'badge';
        switch (row.status) {
          case 'active':
            statusLabel = '投放中';
            statusClass = 'badge-success';
            break;
          case 'paused':
            statusLabel = '已暂停';
            statusClass = 'badge-warning';
            break;
          case 'completed':
            statusLabel = '已结束';
            statusClass = 'badge-info';
            break;
          case 'draft':
            statusLabel = '草稿';
            statusClass = 'badge';
            break;
          case 'rejected':
            statusLabel = '已驳回';
            statusClass = 'badge-danger';
            break;
        }
        return <span className={statusClass}>{statusLabel}</span>;
      },
    },
    {
      key: 'actions',
      title: '操作',
      width: 240,
      render: (_: any, row: AdCampaign) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => handleEdit(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-600/50 transition-all"
          >
            <Edit3 className="h-3.5 w-3.5" />
            编辑
          </button>
          {(row.status === 'active' || row.status === 'paused') && (
            <button
              onClick={() => handlePauseToggle(row)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border',
                row.status === 'paused'
                  ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 border-amber-500/30'
              )}
            >
              {row.status === 'paused' ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  启动
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  暂停
                </>
              )}
            </button>
          )}
          <button
            onClick={() => handleCopy(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-violet-500/15 text-violet-400 hover:bg-violet-500/25 border border-violet-500/30 transition-all"
          >
            <Copy className="h-3.5 w-3.5" />
            复制
          </button>
          <button
            onClick={() => handleViewReport(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-accent-500/15 text-accent-400 hover:bg-accent-500/25 border border-accent-500/30 transition-all"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            报表
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title">投放计划列表</h1>
        <p className="page-subtitle">管理您的广告投放计划，查看实时投放效果</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-stagger">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="lg:col-span-1 glass-card-hover p-5 sm:p-6 relative overflow-hidden"
        >
          <div
            className="pointer-events-none absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-radial opacity-60"
            style={{
              background: 'radial-gradient(circle at 70% 0%, rgba(16,185,129,0.18), transparent 60%)',
            }}
          />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-400 flex items-center gap-1.5">
                  <Wallet className="h-4 w-4" />
                  账户余额
                </p>
                <p className="mt-2 text-3xl font-display font-bold text-emerald-400">
                  {formatMoney(accountBalance)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  累计消耗：<span className="text-slate-400">{formatMoney(totalConsumed)}</span>
                </p>
              </div>
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/25 to-emerald-600/10 border border-emerald-500/30">
                <Wallet className="h-7 w-7 text-emerald-400" />
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-700/30">
                <p className="text-xs text-slate-500">投放中</p>
                <p className="mt-1 text-lg font-semibold text-white flex items-center justify-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  {storeCampaigns.filter((c) => c.status === 'active').length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-700/30">
                <p className="text-xs text-slate-500">已暂停</p>
                <p className="mt-1 text-lg font-semibold text-white flex items-center justify-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                  {storeCampaigns.filter((c) => c.status === 'paused').length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-700/30">
                <p className="text-xs text-slate-500">已结束</p>
                <p className="mt-1 text-lg font-semibold text-white flex items-center justify-center gap-1">
                  <XCircle className="h-3.5 w-3.5 text-violet-400" />
                  {storeCampaigns.filter((c) => c.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-2 glass-card p-4 sm:p-5 flex flex-col justify-between"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
            <div className="text-left">
              <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                <FileEdit className="h-4 w-4 text-accent-400" />
                快速操作
              </h3>
              <p className="text-xs text-slate-500 mt-1">创建新的广告投放计划或充值账户余额</p>
            </div>
            <div className="flex-1" />
            <div className="flex items-center gap-3">
              <button className="btn-secondary" onClick={() => showToast('充值功能开发中')}>
                <CreditCard className="h-4 w-4" />
                账户充值
              </button>
              <button className="btn-primary" onClick={() => navigate('/advertiser/create')}>
                <Plus className="h-4 w-4" />
                创建投放
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: '品牌曝光', desc: '适合品牌宣传', icon: '👁️', color: 'from-brand-500/20 to-brand-600/10 border-brand-500/30' },
              { label: '效果转化', desc: '获取精准转化', icon: '🎯', color: 'from-accent-400/20 to-accent-500/10 border-accent-400/30' },
              { label: '应用推广', desc: 'APP下载安装', icon: '📱', color: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30' },
              { label: '直播引流', desc: '直播间引流', icon: '🎥', color: 'from-violet-500/20 to-violet-600/10 border-violet-500/30' },
            ].map((item, idx) => (
              <motion.button
                key={item.label}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  'p-3 sm:p-4 rounded-xl border bg-gradient-to-br text-left transition-all',
                  'hover:border-accent-400/50',
                  item.color
                )}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="text-2xl mb-2">{item.icon}</div>
                <p className="font-medium text-white text-sm">{item.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="glass-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center gap-1 bg-slate-900/50 rounded-xl p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5',
                activeTab === tab.key
                  ? 'bg-gradient-brand text-white shadow-glow-brand'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )}
            >
              {tab.label}
              <span
                className={cn(
                  'text-xs px-1.5 py-0.5 rounded-md',
                  activeTab === tab.key
                    ? 'bg-white/20'
                    : 'bg-slate-700/60 text-slate-500'
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <DataTable
          columns={columns}
          data={campaigns}
          rowKey="id"
          emptyText="暂无投放计划"
        />
      </motion.div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={cn(
              'fixed bottom-8 left-1/2 -translate-x-1/2 z-50',
              'px-5 py-3 rounded-xl shadow-xl backdrop-blur-xl border',
              'flex items-center gap-2 font-medium text-sm',
              toast.type === 'success'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-red-500/20 border-red-500/40 text-red-300'
            )}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
