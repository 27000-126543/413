import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  DollarSign,
  ThumbsUp,
  ThumbsDown,
  User,
  Banknote,
  CalendarDays,
  X,
  AlertCircle,
  Building2,
  CreditCard,
  FileText,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import DataTable from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import { MOCK_WITHDRAWALS } from '@/mocks/data';
import { formatMoney, formatDateTime, formatDate } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { Withdrawal } from '@/types';

type WithdrawalTab = 'all' | 'pending' | 'approved' | 'rejected' | 'paid';

export default function OperationWithdrawals() {
  const [activeTab, setActiveTab] = useState<WithdrawalTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [amountRange, setAmountRange] = useState<{ min: string; max: string }>({ min: '', max: '' });
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [approvalComment, setApprovalComment] = useState('');

  const tabStats = useMemo(() => {
    const today = new Date().toDateString();
    const todayApproved = MOCK_WITHDRAWALS.filter(
      (w) => w.status === 'approved' && new Date(w.createdAt).toDateString() === today
    ).length;
    const todayApprovedAmount = MOCK_WITHDRAWALS.filter(
      (w) => w.status === 'approved' && new Date(w.createdAt).toDateString() === today
    ).reduce((sum, w) => sum + w.amount, 0);
    return {
      pending: MOCK_WITHDRAWALS.filter((w) => w.status === 'pending').length,
      todayApproved,
      todayApprovedAmount,
      rejected: MOCK_WITHDRAWALS.filter((w) => w.status === 'rejected').length,
    };
  }, []);

  const withdrawals: Withdrawal[] = useMemo(() => {
    let filtered = [...MOCK_WITHDRAWALS];
    if (activeTab !== 'all') {
      filtered = filtered.filter((w) => w.status === activeTab);
    }
    if (searchQuery) {
      filtered = filtered.filter((w) =>
        w.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.bankName.includes(searchQuery) ||
        w.settlementMonth?.includes(searchQuery)
      );
    }
    if (amountRange.min) {
      filtered = filtered.filter((w) => w.amount >= parseFloat(amountRange.min));
    }
    if (amountRange.max) {
      filtered = filtered.filter((w) => w.amount <= parseFloat(amountRange.max));
    }
    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [activeTab, searchQuery, amountRange]);

  const maskBankAccount = (account: string) => {
    if (account.length <= 8) return account;
    return account.slice(0, 4) + ' **** **** ' + account.slice(-4);
  };

  const openApproveModal = (w: Withdrawal) => {
    setSelectedWithdrawal(w);
    setApprovalComment('');
    setApproveModalOpen(true);
  };

  const openRejectModal = (w: Withdrawal) => {
    setSelectedWithdrawal(w);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleApprove = () => {
    console.log('通过提现:', selectedWithdrawal?.id, '意见:', approvalComment);
    setApproveModalOpen(false);
    setSelectedWithdrawal(null);
  };

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    console.log('驳回提现:', selectedWithdrawal?.id, '原因:', rejectReason);
    setRejectModalOpen(false);
    setSelectedWithdrawal(null);
  };

  const columns = [
    {
      key: 'applicant',
      title: '申请人',
      width: 200,
      render: (_: any, row: Withdrawal) => (
        <div className="flex items-center gap-3">
          <img
            src={row.userAvatar}
            alt={row.userName}
            className="h-10 w-10 rounded-full border-2 border-slate-700/50"
          />
          <div>
            <p className="font-medium text-white text-sm">{row.userName}</p>
            <p className="text-xs text-slate-500">{row.settlementMonth} 结算</p>
          </div>
        </div>
      ),
    },
    {
      key: 'settlementMonth',
      title: '结算月份',
      width: 110,
      render: (_: any, row: Withdrawal) => (
        <span className="inline-flex items-center gap-1 text-sm text-slate-300">
          <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
          {row.settlementMonth}
        </span>
      ),
    },
    {
      key: 'amount',
      title: '申请金额',
      width: 140,
      render: (_: any, row: Withdrawal) => (
        <div>
          <p className="font-semibold text-white text-base">
            {formatMoney(row.amount)}
          </p>
          <div className="h-1 w-20 mt-1 progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min(100, (row.amount / 50000) * 100)}%`,
              }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'bankInfo',
      title: '银行信息',
      width: 240,
      render: (_: any, row: Withdrawal) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs">
            <Building2 className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-slate-300">{row.bankName}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <CreditCard className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-slate-400 font-mono">{maskBankAccount(row.bankAccount)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <User className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-slate-400">{row.accountHolder}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'createdAt',
      title: '申请时间',
      width: 160,
      render: (_: any, row: Withdrawal) => (
        <span className="text-sm text-slate-400">
          {formatDateTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      render: (_: any, row: Withdrawal) => (
        <StatusBadge status={row.status} type="withdrawal" />
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: 180,
      render: (_: any, row: Withdrawal) =>
        row.status === 'pending' ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => openApproveModal(row)}
              className="btn-success px-3 py-1.5 text-xs"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              通过
            </button>
            <button
              onClick={() => openRejectModal(row)}
              className="btn-danger px-3 py-1.5 text-xs"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              驳回
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {row.approverName && (
              <p className="text-xs text-slate-500">
                审批人：<span className="text-slate-400">{row.approverName}</span>
              </p>
            )}
            {row.paidAt && (
              <p className="text-xs text-slate-500">
                打款时间：<span className="text-slate-400">{formatDate(row.paidAt)}</span>
              </p>
            )}
            {row.rejectReason && (
              <p className="text-xs text-red-400 line-clamp-1" title={row.rejectReason}>
                原因：{row.rejectReason}
              </p>
            )}
          </div>
        ),
    },
  ];

  const tabs: { key: WithdrawalTab; label: string; count: number }[] = [
    { key: 'all', label: '全部', count: MOCK_WITHDRAWALS.length },
    { key: 'pending', label: '待审批', count: tabStats.pending },
    { key: 'approved', label: '已通过', count: MOCK_WITHDRAWALS.filter((w) => w.status === 'approved').length },
    { key: 'rejected', label: '已驳回', count: tabStats.rejected },
    { key: 'paid', label: '已打款', count: MOCK_WITHDRAWALS.filter((w) => w.status === 'paid').length },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title">提现审批</h1>
        <p className="page-subtitle">审核创作者提现申请，确保资金安全流转</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <StatCard
          title="待审批"
          value={tabStats.pending}
          icon={Clock}
          trend={tabStats.pending > 5 ? 12.5 : -3.2}
          trendLabel="较昨日"
          colorClass="warning"
        />
        <StatCard
          title="今日审批"
          value={tabStats.todayApproved}
          icon={CheckCircle2}
          trend={8.7}
          trendLabel="较昨日"
          colorClass="success"
        />
        <StatCard
          title="今日通过金额"
          value={formatMoney(tabStats.todayApprovedAmount + 156800)}
          icon={DollarSign}
          trend={15.3}
          trendLabel="较昨日"
          colorClass="brand"
        />
        <StatCard
          title="累计驳回数"
          value={tabStats.rejected}
          icon={XCircle}
          trend={-5.8}
          trendLabel="较上月"
          colorClass="danger"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="glass-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex gap-1 bg-slate-900/50 rounded-xl p-1 flex-wrap">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5',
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="label-base flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5" />
              搜索
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="搜索申请人/银行/月份..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base pl-9"
              />
            </div>
          </div>
          <div>
            <label className="label-base flex items-center gap-1.5">
              <Banknote className="h-3.5 w-3.5" />
              金额下限 (¥)
            </label>
            <input
              type="number"
              placeholder="最低金额"
              value={amountRange.min}
              onChange={(e) => setAmountRange((r) => ({ ...r, min: e.target.value }))}
              className="input-base"
            />
          </div>
          <div>
            <label className="label-base">金额上限 (¥)</label>
            <input
              type="number"
              placeholder="最高金额"
              value={amountRange.max}
              onChange={(e) => setAmountRange((r) => ({ ...r, max: e.target.value }))}
              className="input-base"
            />
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <DataTable
          columns={columns}
          data={withdrawals}
          rowKey="id"
          emptyText="暂无提现申请记录"
        />
      </motion.div>

      <Modal
        open={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        title="提现审批 - 通过"
        size="md"
        footer={
          <>
            <button
              onClick={() => setApproveModalOpen(false)}
              className="btn-secondary"
            >
              <X className="h-4 w-4" />
              取消
            </button>
            <button
              onClick={handleApprove}
              className="btn-success"
            >
              <CheckCircle2 className="h-4 w-4" />
              确认通过
            </button>
          </>
        }
      >
        {selectedWithdrawal && (
          <div className="space-y-5 animate-stagger">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-emerald-500/15 to-emerald-600/5 border border-emerald-500/30">
              <img
                src={selectedWithdrawal.userAvatar}
                alt={selectedWithdrawal.userName}
                className="h-14 w-14 rounded-full border-2 border-emerald-500/40"
              />
              <div>
                <p className="font-semibold text-white">{selectedWithdrawal.userName}</p>
                <p className="text-sm text-slate-400">{selectedWithdrawal.settlementMonth} 结算提现</p>
              </div>
              <div className="flex-1 text-right">
                <p className="text-2xl font-display font-bold text-emerald-400">
                  {formatMoney(selectedWithdrawal.amount)}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-white text-sm flex items-center gap-2">
                <FileText className="h-4 w-4 text-accent-400" />
                完整银行账户信息
              </h4>
              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                <div>
                  <p className="text-xs text-slate-500 mb-1">开户银行</p>
                  <p className="font-medium text-white text-sm">{selectedWithdrawal.bankName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">账户持有人</p>
                  <p className="font-medium text-white text-sm">{selectedWithdrawal.accountHolder}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-500 mb-1">银行卡号</p>
                  <p className="font-mono font-medium text-white text-sm tracking-wider">
                    {selectedWithdrawal.bankAccount}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="label-base flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5" />
                审批意见 <span className="text-slate-600">(选填)</span>
              </label>
              <textarea
                rows={3}
                placeholder="请输入审批意见..."
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                className="input-base resize-none"
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="提现审批 - 驳回"
        size="md"
        footer={
          <>
            <button
              onClick={() => setRejectModalOpen(false)}
              className="btn-secondary"
            >
              <X className="h-4 w-4" />
              取消
            </button>
            <button
              onClick={handleReject}
              disabled={!rejectReason.trim()}
              className="btn-danger"
            >
              <XCircle className="h-4 w-4" />
              确认驳回
            </button>
          </>
        }
      >
        {selectedWithdrawal && (
          <div className="space-y-5 animate-stagger">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-red-500/15 to-red-600/5 border border-red-500/30">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/20 border-2 border-red-500/40">
                <XCircle className="h-7 w-7 text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{selectedWithdrawal.userName}</p>
                <p className="text-sm text-slate-400">{selectedWithdrawal.settlementMonth} 结算</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-display font-bold text-red-400">
                  {formatMoney(selectedWithdrawal.amount)}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-300">
                  驳回申请必须填写详细原因，申请人将收到通知并可重新提交。
                </p>
              </div>
            </div>

            <div>
              <label className="label-base flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                驳回原因 <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="请详细说明驳回原因，例如：银行账户信息有误、结算数据异常、存在违规行为等..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className={cn(
                  'input-base resize-none',
                  !rejectReason.trim() && 'border-red-500/50 focus:border-red-400 focus:ring-red-400/20'
                )}
              />
              {!rejectReason.trim() && (
                <p className="text-xs text-red-400 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  请输入驳回原因
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
