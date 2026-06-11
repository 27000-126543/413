import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  CheckCircle2,
  Ban,
  AlertTriangle,
  Play,
  Users,
  DollarSign,
  MoreHorizontal,
  Download,
  Layers,
  Eye,
  Search,
  X,
  Snowflake,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import StatusBadge, { type SettlementStatus } from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import { useSettlementStore } from '@/store/useSettlementStore';
import { useUserStore } from '@/store/useUserStore';
import type { Settlement } from '@/types';
import { cn } from '@/lib/utils';
import { formatDate, formatMoney, formatNumber, formatPercent, formatRelativeTime } from '@/utils/format';

type TabKey = 'all' | 'generated' | 'settled' | 'overdue' | 'frozen';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'generated', label: '已生成' },
  { key: 'settled', label: '已结算' },
  { key: 'overdue', label: '逾期' },
  { key: 'frozen', label: '已冻结' },
];

const gradeColors: Record<string, { bg: string; text: string }> = {
  S: { bg: 'from-accent-500/20 to-accent-600/10 border-accent-500/40', text: 'text-accent-400' },
  A: { bg: 'from-brand-500/20 to-brand-600/10 border-brand-500/40', text: 'text-brand-400' },
  B: { bg: 'from-violet-500/20 to-violet-600/10 border-violet-500/40', text: 'text-violet-400' },
  C: { bg: 'from-amber-500/20 to-amber-600/10 border-amber-500/40', text: 'text-amber-400' },
};

const gradeMap: Record<string, 'S' | 'A' | 'B' | 'C'> = {
  0.7: 'S',
  0.6: 'A',
  0.5: 'B',
  0.4: 'C',
};

export default function AdminSettlements() {
  const { settlements, markSettled, batchSettle, freezeSettlementAndUser } = useSettlementStore();
  const { users } = useUserStore();
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [selectedMonth, setSelectedMonth] = useState('2025-11');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchKeyword, setSearchKeyword] = useState('');
  const [detailSettlement, setDetailSettlement] = useState<Settlement | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const allSettlements = useMemo(() => {
    return settlements;
  }, [settlements]);

  const monthOptions = useMemo(() => {
    const months = new Set<string>();
    allSettlements.forEach((s) => months.add(s.month));
    return Array.from(months).sort().reverse();
  }, [allSettlements]);

  const filteredSettlements = useMemo(() => {
    return allSettlements.filter((s) => {
      if (s.month !== selectedMonth) return false;
      if (activeTab !== 'all' && s.status !== activeTab) return false;
      if (searchKeyword) {
        const kw = searchKeyword.toLowerCase();
        return (s.userName?.toLowerCase().includes(kw) ?? false);
      }
      return true;
    });
  }, [allSettlements, selectedMonth, activeTab, searchKeyword]);

  const summary = useMemo(() => {
    const monthData = allSettlements.filter((s) => s.month === selectedMonth);
    const totalCount = monthData.length;
    const totalAmount = monthData.reduce((sum, s) => sum + s.totalAmount, 0);
    const settledAmount = monthData
      .filter((s) => s.status === 'settled')
      .reduce((sum, s) => sum + s.totalAmount, 0);
    const overdueCount = monthData.filter((s) => s.status === 'overdue').length;
    return { totalCount, totalAmount, settledAmount, overdueCount };
  }, [allSettlements, selectedMonth]);

  const tabCounts = useMemo(() => {
    const monthData = allSettlements.filter((s) => s.month === selectedMonth);
    return {
      all: monthData.length,
      generated: monthData.filter((s) => s.status === 'generated').length,
      settled: monthData.filter((s) => s.status === 'settled').length,
      overdue: monthData.filter((s) => s.status === 'overdue').length,
      frozen: monthData.filter((s) => s.status === 'frozen').length,
    };
  }, [allSettlements, selectedMonth]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const toggleRowExpand = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredSettlements.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredSettlements.map((s) => s.id)));
    }
  };

  const isOverdue30Days = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diff = Math.floor((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
    return diff >= 30;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title flex items-center gap-2">
          <Wallet className="h-7 w-7 text-success" />
          结算管理
        </h1>
        <p className="page-subtitle">管理创作者月度收益结算单，处理账单和跟踪结算状态</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <StatCard
          title={`${selectedMonth} 总账单数`}
          value={summary.totalCount}
          icon={FileText}
          trend={12.5}
          trendLabel="环比上月"
          colorClass="brand"
        />
        <StatCard
          title="应结算总额"
          value={formatMoney(summary.totalAmount)}
          icon={DollarSign}
          trend={18.3}
          trendLabel="环比上月"
          colorClass="accent"
        />
        <StatCard
          title="已结算金额"
          value={formatMoney(summary.settledAmount)}
          icon={CheckCircle2}
          trend={22.1}
          trendLabel="环比上月"
          colorClass="success"
        />
        <StatCard
          title="逾期未结笔数"
          value={summary.overdueCount}
          icon={AlertTriangle}
          trend={summary.overdueCount > 0 ? 25 : -10}
          trendLabel={summary.overdueCount > 0 ? '需立即处理' : '暂无逾期'}
          colorClass={summary.overdueCount > 0 ? 'danger' : 'warning'}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="glass-card-hover p-5 sm:p-6"
      >
        <div className="flex flex-col xl:flex-row xl:items-center gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="input-base pl-9 pr-10 !py-2 w-40 appearance-none cursor-pointer text-sm font-medium"
              >
                {monthOptions.map((m) => (
                  <option key={m} value={m} className="bg-slate-900">
                    {m}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
            </div>

            <div className="flex flex-wrap gap-1 bg-slate-900/50 rounded-xl p-1">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5',
                    activeTab === tab.key
                      ? 'bg-gradient-brand text-white shadow-glow-brand'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  )}
                >
                  {tab.label}
                  <span
                    className={cn(
                      'inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded-full text-[10px] font-semibold',
                      activeTab === tab.key
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-700 text-slate-400'
                    )}
                  >
                    {tabCounts[tab.key]}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="搜索创作者..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="input-base pl-9 !py-2 text-sm"
              />
              {searchKeyword && (
                <button
                  onClick={() => setSearchKeyword('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-white hover:bg-slate-700 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-brand-500/15 border border-brand-500/40"
              >
                <span className="text-sm text-brand-300 font-medium">
                  已选 {selectedIds.size} 项
                </span>
                <button
                  onClick={toggleSelectAll}
                  className="text-xs text-slate-400 hover:text-white transition-colors"
                >
                  {selectedIds.size === filteredSettlements.length ? '取消全选' : '全选'}
                </button>
                <div className="h-4 w-px bg-slate-600" />
                <button
                  onClick={() => {
                    const count = batchSettle(Array.from(selectedIds));
                    showToast(`已批量结算 ${count} 笔账单`);
                    setSelectedIds(new Set());
                  }}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
                >
                  批量结算
                </button>
                <button
                  onClick={() => setSelectedIds(new Set())}
                  className="p-1 rounded-md text-slate-500 hover:text-white hover:bg-slate-700 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}
            <button className="btn-ghost !px-3 !py-2 text-xs border border-slate-700">
              <Download className="h-3.5 w-3.5" />
              导出账单
            </button>
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-800/40 backdrop-blur-xl overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="bg-slate-800/60">
                <th className="w-10 px-3 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={
                      filteredSettlements.length > 0 &&
                      selectedIds.size === filteredSettlements.length
                    }
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded-md border-slate-600 bg-slate-900/50 text-brand-500 focus:ring-brand-500 cursor-pointer accent-brand-500"
                  />
                </th>
                <th className="w-10 px-3 py-3" />
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  创作者
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  月度播放量
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  分成比例
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  总金额
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  账单状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  应结算日
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  操作
                </th>
              </tr>
            </thead>

            <tbody>
              <AnimatePresence mode="wait">
                {filteredSettlements.length === 0 ? (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={9}>
                      <div className="flex flex-col items-center justify-center gap-3 py-16 px-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800/60">
                          <FileText className="h-8 w-8 text-slate-500" />
                        </div>
                        <p className="text-sm text-slate-400">该月份暂无符合条件的结算单</p>
                      </div>
                    </td>
                  </motion.tr>
                ) : (
                  filteredSettlements.map((settlement, idx) => {
                    const grade = gradeMap[settlement.splitRate] ?? 'B';
                    const gradeStyle = gradeColors[grade];
                    const isExpanded = expandedRows.has(settlement.id);
                    const isOverdue = isOverdue30Days(settlement.dueDate);
                    const isSelected = selectedIds.has(settlement.id);
                    const isOverdueRow = isOverdue && settlement.status === 'overdue';

                    return (
                      <>
                        <motion.tr
                          key={settlement.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            backgroundColor: isOverdueRow
                              ? 'rgba(239, 68, 68, 0.06)'
                              : undefined,
                          }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25, delay: idx * 0.03 }}
                          className={cn(
                            'border-b border-slate-800/50 transition-colors',
                            idx % 2 === 1 && 'bg-slate-800/20',
                            isSelected && 'bg-brand-500/5',
                            'hover:bg-slate-700/30',
                            isOverdueRow &&
                              'relative before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-red-500'
                          )}
                        >
                          <td className="px-3 py-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelect(settlement.id)}
                              className="h-4 w-4 rounded-md border-slate-600 bg-slate-900/50 text-brand-500 focus:ring-brand-500 cursor-pointer accent-brand-500"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <button
                              onClick={() => toggleRowExpand(settlement.id)}
                              className={cn(
                                'h-6 w-6 rounded-md flex items-center justify-center transition-all',
                                'text-slate-400 hover:text-white hover:bg-slate-700',
                                isExpanded && 'rotate-180 text-accent-400'
                              )}
                            >
                              <ChevronDown className="h-4 w-4" />
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={settlement.userAvatar}
                                alt={settlement.userName}
                                className={cn(
                                  'h-10 w-10 rounded-full border-2 object-cover',
                                  isOverdueRow ? 'border-red-500/60' : 'border-slate-600'
                                )}
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-white truncate">
                                    {settlement.userName}
                                  </span>
                                  <span
                                    className={cn(
                                      'inline-flex items-center justify-center h-5 min-w-[24px] px-1.5 rounded-md text-[10px] font-bold border bg-gradient-to-br',
                                      gradeStyle.bg,
                                      gradeStyle.text
                                    )}
                                  >
                                    {grade}
                                  </span>
                                </div>
                                <div className="text-xs text-slate-500">
                                  {settlement.month} 结算单
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5 text-sm text-slate-200">
                              <Play className="h-3.5 w-3.5 text-slate-500" />
                              {formatNumber(settlement.totalViews)}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-brand"
                                  style={{ width: `${settlement.splitRate * 100}%` }}
                                />
                              </div>
                              <span
                                className={cn(
                                  'text-sm font-semibold',
                                  gradeStyle.text
                                )}
                              >
                                {formatPercent(settlement.splitRate * 100)}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-base font-display font-bold text-white">
                              {formatMoney(settlement.totalAmount)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <StatusBadge
                                status={settlement.status as SettlementStatus}
                                type="settlement"
                              />
                              {isOverdueRow && (
                                <motion.span
                                  animate={{ scale: [1, 1.08, 1] }}
                                  transition={{
                                    repeat: Infinity,
                                    duration: 1.8,
                                    ease: 'easeInOut',
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 text-red-400 border border-red-500/40"
                                >
                                  <AlertTriangle className="h-3 w-3" />
                                  逾期30天+
                                </motion.span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-slate-200">
                              {formatDate(settlement.dueDate)}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {formatRelativeTime(settlement.dueDate)}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => setDetailSettlement(settlement)}
                                className="btn-ghost !px-2 !py-1 text-xs border border-slate-700/50"
                                title="查看详情"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">详情</span>
                              </button>
                              {settlement.status === 'generated' && (
                                <button
                                  onClick={() => {
                                    markSettled(settlement.id);
                                    showToast(`已结算：${settlement.userName}`);
                                  }}
                                  className="btn-ghost !px-2 !py-1 text-xs text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/10"
                                  title="标记已结算"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span className="hidden sm:inline">结算</span>
                                </button>
                              )}
                              {isOverdueRow && settlement.status !== 'frozen' && (
                                <button
                                  onClick={() => {
                                    freezeSettlementAndUser(settlement.id, settlement.userId);
                                    showToast(`已冻结账单和账号：${settlement.userName}`);
                                  }}
                                  className="btn-ghost !px-2 !py-1 text-xs text-red-400 border border-red-500/30 hover:bg-red-500/10 animate-pulse-slow"
                                  title="一键冻结账号"
                                >
                                  <Snowflake className="h-3.5 w-3.5" />
                                  <span className="hidden sm:inline">冻结</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </motion.tr>

                        <AnimatePresence>
                          {isExpanded && settlement.channelBreakdown && (
                            <motion.tr
                              key={`${settlement.id}-expand`}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="bg-slate-900/30"
                            >
                              <td colSpan={9} className="px-4 py-0 overflow-hidden">
                                <motion.div
                                  initial={{ y: -10, opacity: 0 }}
                                  animate={{ y: 0, opacity: 1 }}
                                  transition={{ delay: 0.05 }}
                                  className="py-4 pl-14"
                                >
                                  <div className="flex items-center gap-2 mb-3">
                                    <Layers className="h-4 w-4 text-accent-400" />
                                    <span className="text-sm font-medium text-slate-300">
                                      频道分成明细
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {settlement.channelBreakdown.map((bd, i) => (
                                      <div
                                        key={i}
                                        className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/40"
                                      >
                                        <div className="flex items-center justify-between mb-2">
                                          <span className="text-sm font-medium text-white">
                                            {bd.channel}
                                          </span>
                                          <span className="text-xs text-accent-400 font-semibold">
                                            {formatMoney(bd.revenue)}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                          <Play className="h-3 w-3 text-slate-500" />
                                          {formatNumber(bd.views)} 播放
                                        </div>
                                        <div className="mt-2 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                                          <div
                                            className="h-full rounded-full bg-gradient-brand"
                                            style={{
                                              width: `${(bd.revenue / settlement.totalAmount) * 100}%`,
                                            }}
                                          />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              </td>
                            </motion.tr>
                          )}
                        </AnimatePresence>
                      </>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.div>

      <Modal
        open={!!detailSettlement}
        onClose={() => setDetailSettlement(null)}
        title={`结算单详情 - ${detailSettlement?.month}`}
        size="lg"
        footer={
          <>
            <button onClick={() => setDetailSettlement(null)} className="btn-secondary">
              关闭
            </button>
            {detailSettlement?.status === 'generated' && (
              <button
                onClick={() => {
                  markSettled(detailSettlement.id);
                  showToast(`已结算：${detailSettlement.userName}`);
                  setDetailSettlement(null);
                }}
                className="btn-success"
              >
                <CheckCircle2 className="h-4 w-4" />
                标记已结算
              </button>
            )}
          </>
        }
      >
        {detailSettlement && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/40">
              <div className="flex items-center gap-4">
                <img
                  src={detailSettlement.userAvatar}
                  alt={detailSettlement.userName}
                  className="h-14 w-14 rounded-full border-2 border-slate-600 object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-lg font-semibold text-white">
                      {detailSettlement.userName}
                    </h4>
                    <StatusBadge
                      status={detailSettlement.status as SettlementStatus}
                      type="settlement"
                    />
                    {(() => {
                      const g = gradeMap[detailSettlement.splitRate] ?? 'B';
                      return (
                        <span
                          className={cn(
                            'inline-flex items-center justify-center h-6 px-2 rounded-md text-xs font-bold border bg-gradient-to-br',
                            gradeColors[g].bg,
                            gradeColors[g].text
                          )}
                        >
                          {g}级创作者
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-sm text-slate-400 mt-0.5">
                    结算单号：{detailSettlement.id.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/30">
                <div className="text-xs text-slate-500 mb-1">月度播放量</div>
                <div className="text-lg font-display font-bold text-white flex items-center gap-1">
                  <Play className="h-4 w-4 text-brand-400" />
                  {formatNumber(detailSettlement.totalViews)}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/30">
                <div className="text-xs text-slate-500 mb-1">分成比例</div>
                <div className="text-lg font-display font-bold text-accent-400">
                  {formatPercent(detailSettlement.splitRate * 100)}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/30">
                <div className="text-xs text-slate-500 mb-1">应结算日</div>
                <div className="text-sm font-semibold text-white">
                  {formatDate(detailSettlement.dueDate)}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
                <div className="text-xs text-slate-500 mb-1">应结总金额</div>
                <div className="text-lg font-display font-bold text-emerald-400">
                  {formatMoney(detailSettlement.totalAmount)}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/40">
              <h5 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Wallet className="h-4 w-4 text-brand-400" />
                金额构成
              </h5>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-sm text-slate-400 flex items-center gap-1.5">
                    <Play className="h-3.5 w-3.5" />
                    播放收益
                  </span>
                  <span className="text-sm font-medium text-white">
                    {formatMoney(detailSettlement.viewRevenue)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-sm text-slate-400 flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" />
                    广告分成
                  </span>
                  <span className="text-sm font-medium text-white">
                    {formatMoney(detailSettlement.adShareRevenue)}
                  </span>
                </div>
                <div className="h-px bg-slate-700/50 my-1" />
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-base font-semibold text-white">合计</span>
                  <span className="text-xl font-display font-bold text-emerald-400">
                    {formatMoney(detailSettlement.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {detailSettlement.channelBreakdown && detailSettlement.channelBreakdown.length > 0 && (
              <div>
                <h5 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-accent-400" />
                  频道分成明细
                </h5>
                <div className="space-y-2">
                  {detailSettlement.channelBreakdown.map((bd, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/30"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <span className="text-sm font-medium text-white">{bd.channel}</span>
                          <span className="text-xs text-slate-500 ml-2">
                            {formatNumber(bd.views)} 次播放
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-accent-400">
                          {formatMoney(bd.revenue)}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-brand"
                          style={{
                            width: `${(bd.revenue / detailSettlement.totalAmount) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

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
              <AlertTriangle className="h-4 w-4" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
