import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  Coins,
  Clock,
  ArrowRightLeft,
  Banknote,
  CreditCard,
  FileText,
  Send,
  Eye,
  Building2,
  Hash,
  UserCircle,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  FileSearch,
} from 'lucide-react';
import DataTable from '@/components/ui/DataTable';
import type { DataTableColumn } from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import { useSettlementStore } from '@/store/useSettlementStore';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import { formatMoney, formatDateTime } from '@/utils/format';
import type { Withdrawal, Settlement } from '@/types';

const BANKS = [
  { id: 'ICBC', name: '中国工商银行', logo: '🏦' },
  { id: 'CCB', name: '中国建设银行', logo: '🏛️' },
  { id: 'ABC', name: '中国农业银行', logo: '🌾' },
  { id: 'BOC', name: '中国银行', logo: '🏢' },
  { id: 'CMB', name: '招商银行', logo: '💰' },
  { id: 'BCM', name: '交通银行', logo: '🚂' },
  { id: 'CMBC', name: '中国民生银行', logo: '💎' },
  { id: 'PAB', name: '平安银行', logo: '🛡️' },
];

const MIN_WITHDRAW = 100;
const MAX_WITHDRAW = 500000;

export default function CreatorWithdraw() {
  const { currentUser } = useAuthStore();
  const {
    settlements,
    withdrawals,
    fetchSettlements,
    fetchWithdrawals,
    createWithdrawal,
  } = useSettlementStore();

  const [amount, setAmount] = useState<string>('');
  const [bankId, setBankId] = useState(BANKS[0].id);
  const [bankAccount, setBankAccount] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [withdrawNote, setWithdrawNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchSettlements();
    fetchWithdrawals();
  }, [fetchSettlements, fetchWithdrawals]);

  const userId = currentUser?.id;
  const userName = currentUser?.username;

  const userSettlements = useMemo(
    () => (userId ? settlements.filter((s) => s.userId === userId) : settlements),
    [settlements, userId]
  );

  const userWithdrawals = useMemo(
    () => (userId ? withdrawals.filter((w) => w.userId === userId) : withdrawals),
    [withdrawals, userId]
  );

  const availableSettlements = useMemo(
    () => userSettlements.filter((s) => s.status === 'settled' || s.status === 'generated'),
    [userSettlements]
  );

  const totals = useMemo(() => {
    const totalIncome = userSettlements.reduce((s, item) => s + item.totalAmount, 0);
    const pendingSettlement = userSettlements
      .filter((s) => s.status === 'generated' || s.status === 'overdue')
      .reduce((s, item) => s + item.totalAmount, 0);
    const pendingWithdrawal = userWithdrawals
      .filter((w) => w.status === 'pending' || w.status === 'approved')
      .reduce((s, item) => s + item.amount, 0);
    const withdrawnTotal = userWithdrawals
      .filter((w) => w.status === 'paid')
      .reduce((s, item) => s + item.amount, 0);
    const available = Math.max(0, totalIncome - withdrawnTotal - pendingWithdrawal);

    return {
      available,
      totalIncome,
      pendingSettlement,
      pendingWithdrawal,
    };
  }, [userSettlements, userWithdrawals]);

  const amountNum = parseFloat(amount || '0');
  const isAmountValid =
    amountNum >= MIN_WITHDRAW && amountNum <= MAX_WITHDRAW && amountNum <= totals.available;

  const canSubmit =
    isAmountValid &&
    bankAccount.trim().length >= 10 &&
    accountHolder.trim().length >= 2;

  const handleQuickAmount = (value: number) => {
    setAmount(String(Math.min(value, totals.available)));
  };

  const handleSubmit = async () => {
    if (!canSubmit || !currentUser || availableSettlements.length === 0) return;
    setIsSubmitting(true);

    await new Promise((r) => setTimeout(r, 1200));

    const settlement = availableSettlements[0];
    createWithdrawal({
      userId: currentUser.id,
      userName: userName,
      settlementId: settlement.id,
      settlementMonth: settlement.month,
      amount: amountNum,
      bankAccount: bankAccount.trim(),
      bankName: BANKS.find((b) => b.id === bankId)?.name || BANKS[0].name,
      accountHolder: accountHolder.trim(),
    });

    setAmount('');
    setBankAccount('');
    setIsSubmitting(false);
  };

  const withdrawalColumns: DataTableColumn<Withdrawal>[] = [
    {
      key: 'createdAt',
      title: '申请时间',
      width: 160,
      render: (value: string) => (
        <span className="text-sm text-slate-300">{formatDateTime(value)}</span>
      ),
    },
    {
      key: 'settlementMonth',
      title: '结算月份',
      width: 110,
      render: (value: string) => (
        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-800/40 border border-slate-700/40 px-2.5 py-1 text-xs text-slate-300">
          <FileText className="h-3 w-3 text-slate-500" />
          {value || '-'}
        </span>
      ),
    },
    {
      key: 'amount',
      title: '提现金额',
      width: 140,
      render: (value: number) => (
        <div className="text-right">
          <p className="text-sm font-bold text-emerald-400">{formatMoney(value)}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {BANKS.find((b) => b.name === value as unknown as string)?.name
              ? BANKS.find((b) => b.name === value as unknown as string)?.name
              : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      title: '状态',
      width: 110,
      render: (value: Withdrawal['status']) => (
        <StatusBadge status={value} type="withdrawal" showIcon />
      ),
    },
    {
      key: 'approverName',
      title: '审批人',
      width: 110,
      render: (value: string, row: Withdrawal) => (
        <div className="flex items-center gap-2">
          {row.status === 'pending' ? (
            <span className="text-xs text-slate-500">等待审批</span>
          ) : (
            <>
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800/60 border border-slate-700/50">
                <UserCircle className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <span className="text-xs text-slate-300">{value || '-'}</span>
            </>
          )}
        </div>
      ),
    },
    {
      key: 'paidAt',
      title: '到账时间',
      width: 160,
      render: (_: any, row: Withdrawal) => (
        <div className="text-sm">
          {row.paidAt ? (
            <span className="text-emerald-400">{formatDateTime(row.paidAt)}</span>
          ) : row.status === 'rejected' ? (
            <div className="space-y-0.5">
              <span className="text-xs text-red-400">已驳回</span>
              {row.rejectReason && (
                <p className="text-[10px] text-red-400/70 line-clamp-1">{row.rejectReason}</p>
              )}
            </div>
          ) : row.status === 'approved' ? (
            <span className="text-xs text-amber-400">处理打款中...</span>
          ) : (
            <span className="text-xs text-slate-500">待处理</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: 110,
      render: (_: any, row: Withdrawal) => (
        <div className="flex items-center gap-1">
          {row.voucherUrl ? (
            <button
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-emerald-500/15 hover:text-emerald-400 transition-all"
              title="查看凭证"
            >
              <FileSearch className="h-4 w-4" />
            </button>
          ) : (
            <button
              disabled
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 cursor-not-allowed opacity-50"
              title="暂无凭证"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
          <button
            className="flex h-8 items-center gap-1 px-2.5 rounded-lg text-xs text-slate-400 hover:bg-slate-700/50 hover:text-slate-200 transition-all"
            title="查看详情"
          >
            详情
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title">提现申请</h1>
        <p className="page-subtitle">管理您的创作收益，申请资金提现，查看提现历史记录</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="relative overflow-hidden rounded-2xl border border-emerald-500/30 p-5 sm:p-6 bg-gradient-to-br from-emerald-500/20 via-emerald-600/10 to-slate-800/80 backdrop-blur-xl shadow-card hover:shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)] transition-all duration-300"
        >
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-emerald-300/90">当前可用余额</p>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/25 border border-emerald-500/40">
                <Wallet className="h-5.5 w-5.5 text-emerald-300" />
              </div>
            </div>
            <motion.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="text-3xl sm:text-4xl font-display font-bold bg-gradient-to-r from-emerald-300 to-emerald-400 bg-clip-text text-transparent"
            >
              {formatMoney(totals.available)}
            </motion.p>
            <p className="mt-2 text-xs text-emerald-400/70 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              随时可申请提现
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl border border-brand-500/30 p-5 sm:p-6 bg-gradient-to-br from-brand-500/20 via-brand-600/10 to-slate-800/80 backdrop-blur-xl shadow-card hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)] transition-all duration-300"
        >
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-brand-400/20 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-brand-300/90">累计总收入</p>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/25 border border-brand-500/40">
                <Coins className="h-5.5 w-5.5 text-brand-300" />
              </div>
            </div>
            <motion.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-3xl sm:text-4xl font-display font-bold bg-gradient-to-r from-brand-300 to-brand-400 bg-clip-text text-transparent"
            >
              {formatMoney(totals.totalIncome)}
            </motion.p>
            <p className="mt-2 text-xs text-brand-400/70 flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              历史累计创作收益
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="relative overflow-hidden rounded-2xl border border-amber-500/30 p-5 sm:p-6 bg-gradient-to-br from-amber-500/20 via-amber-600/10 to-slate-800/80 backdrop-blur-xl shadow-card hover:shadow-[0_0_40px_-10px_rgba(245,158,11,0.5)] transition-all duration-300"
        >
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-amber-400/20 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-amber-300/90">待结算金额</p>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/25 border border-amber-500/40">
                <Clock className="h-5.5 w-5.5 text-amber-300" />
              </div>
            </div>
            <motion.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="text-3xl sm:text-4xl font-display font-bold bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent"
            >
              {formatMoney(totals.pendingSettlement)}
            </motion.p>
            <p className="mt-2 text-xs text-amber-400/70 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              结算周期处理中
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative overflow-hidden rounded-2xl border border-violet-500/30 p-5 sm:p-6 bg-gradient-to-br from-violet-500/20 via-violet-600/10 to-slate-800/80 backdrop-blur-xl shadow-card hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.5)] transition-all duration-300"
        >
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-violet-400/20 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-violet-300/90">进行中提现</p>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/25 border border-violet-500/40">
                <ArrowRightLeft className="h-5.5 w-5.5 text-violet-300" />
              </div>
            </div>
            <motion.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-3xl sm:text-4xl font-display font-bold bg-gradient-to-r from-violet-300 to-violet-400 bg-clip-text text-transparent"
            >
              {formatMoney(totals.pendingWithdrawal)}
            </motion.p>
            <p className="mt-2 text-xs text-violet-400/70 flex items-center gap-1">
              <ArrowRightLeft className="h-3 w-3" />
              {userWithdrawals.filter((w) => w.status === 'pending' || w.status === 'approved').length} 笔处理中
            </p>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="glass-card p-6"
      >
        <h3 className="section-title flex items-center gap-2 mb-5">
          <Send className="h-5 w-5 text-accent-400" />
          发起提现申请
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-stagger">
          <div className="space-y-5">
            <div>
              <label className="label-base flex items-center justify-between">
                <span>提现金额 <span className="text-red-400">*</span></span>
                <span className="text-xs font-normal text-slate-500">
                  可提现余额: <span className="text-emerald-400 font-semibold">{formatMoney(totals.available)}</span>
                </span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">¥</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="请输入提现金额"
                  min={MIN_WITHDRAW}
                  max={Math.min(MAX_WITHDRAW, totals.available)}
                  className={cn(
                    'input-base pl-9 pr-4 text-lg font-semibold',
                    amount && !isAmountValid && 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                  )}
                />
              </div>
              {amount && !isAmountValid && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" />
                  {amountNum < MIN_WITHDRAW
                    ? `最低提现金额为 ${formatMoney(MIN_WITHDRAW)}`
                    : amountNum > MAX_WITHDRAW
                    ? `单次最高提现金额为 ${formatMoney(MAX_WITHDRAW)}`
                    : '余额不足'}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {[100, 500, 1000, 5000].map((val) => (
                  <motion.button
                    key={val}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleQuickAmount(val)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                      amountNum === val
                        ? 'bg-gradient-brand border-transparent text-white shadow-glow-brand'
                        : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    )}
                  >
                    {val >= 10000 ? `${val / 10000}万` : val}
                  </motion.button>
                ))}
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleQuickAmount(totals.available)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                    amountNum === totals.available && totals.available > 0
                      ? 'bg-gradient-brand border-transparent text-white shadow-glow-brand'
                      : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  )}
                >
                  全部提现
                </motion.button>
              </div>
              {amountNum > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-xl border border-slate-700/50 bg-slate-900/40"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">本次提现金额</span>
                    <span className="font-bold text-emerald-400 text-base">{formatMoney(amountNum)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-500">提现后剩余余额</span>
                    <span className="text-slate-400">{formatMoney(Math.max(0, totals.available - amountNum))}</span>
                  </div>
                </motion.div>
              )}
            </div>

            <div>
              <label className="label-base flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-500" />
                选择银行 <span className="text-red-400">*</span>
              </label>
              <select
                value={bankId}
                onChange={(e) => setBankId(e.target.value)}
                className="input-base appearance-none bg-slate-900/60 cursor-pointer"
              >
                {BANKS.map((bank) => (
                  <option key={bank.id} value={bank.id}>
                    {bank.logo} {bank.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="label-base flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-slate-500" />
                银行卡号 <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value.replace(/\D/g, '').slice(0, 25))}
                  placeholder="请输入银行卡号"
                  className={cn(
                    'input-base font-mono tracking-wider',
                    bankAccount && bankAccount.length < 10 && 'border-amber-500/50 focus:border-amber-500 focus:ring-amber-500/20'
                  )}
                />
                <Hash className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
              </div>
              {bankAccount && bankAccount.length > 0 && bankAccount.length < 10 && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-amber-400">
                  <AlertCircle className="h-3 w-3" />
                  卡号长度不足
                </p>
              )}
              {bankAccount.length >= 10 && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  {BANKS.find((b) => b.id === bankId)?.name} · 尾号 {bankAccount.slice(-4)}
                </p>
              )}
            </div>

            <div>
              <label className="label-base flex items-center gap-1.5">
                <UserCircle className="h-3.5 w-3.5 text-slate-500" />
                开户姓名 <span className="text-red-400">*</span>
              </label>
              <input
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                placeholder="请输入与银行卡一致的开户姓名"
                className={cn(
                  'input-base',
                  accountHolder && accountHolder.length < 2 && 'border-amber-500/50 focus:border-amber-500 focus:ring-amber-500/20'
                )}
              />
              {accountHolder && accountHolder.length > 0 && accountHolder.length < 2 && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-amber-400">
                  <AlertCircle className="h-3 w-3" />
                  请输入真实姓名
                </p>
              )}
            </div>

            <div>
              <label className="label-base flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-slate-500" />
                提现说明（选填）
              </label>
              <textarea
                value={withdrawNote}
                onChange={(e) => setWithdrawNote(e.target.value.slice(0, 200))}
                rows={3}
                placeholder="如有特殊需求请在此说明..."
                className="input-base resize-none"
              />
              <p className="mt-1 text-right text-[10px] text-slate-600">{withdrawNote.length}/200</p>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-6 pt-5 border-t border-slate-700/50 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="text-xs text-slate-400 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p>提现申请提交后，预计 <span className="text-slate-200 font-medium">1-3 个工作日</span> 内到账</p>
              <p className="text-slate-500 mt-0.5">单笔最低 ¥100，最高 ¥500,000，请确保银行卡信息准确无误</p>
            </div>
          </div>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || isSubmitting || totals.available <= 0}
            className="btn-success min-w-[160px]"
          >
            {isSubmitting ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                />
                提交中...
              </>
            ) : (
              <>
                <Banknote className="h-4 w-4" />
                立即申请提现
              </>
            )}
          </button>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="glass-card p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h3 className="section-title mb-0 flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-400" />
            提现申请记录
          </h3>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span>共 <span className="text-slate-200 font-semibold">{userWithdrawals.length}</span> 条记录</span>
          </div>
        </div>

        {userWithdrawals.length > 0 ? (
          <DataTable<Withdrawal>
            columns={withdrawalColumns}
            data={userWithdrawals}
            rowKey="id"
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="relative mb-5">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 blur-2xl" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-slate-700/50 bg-slate-800/80 backdrop-blur">
                <Banknote className="h-10 w-10 text-slate-500" />
              </div>
            </div>
            <h4 className="mb-1.5 text-lg font-bold text-white">暂无提现记录</h4>
            <p className="max-w-md text-sm text-slate-400">
              {totals.available > 0
                ? '您有可用的余额，可以在上方发起提现申请'
                : '努力创作，赚取您的第一笔创作收益吧！'}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
