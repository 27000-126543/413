import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Swords,
  User,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  DollarSign,
  FileText,
  Gavel,
  Shield,
  Fingerprint,
  BarChart3,
  TrendingUp,
} from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { useAuditStore } from '@/store/useAuditStore';
import {
  formatDateTime,
  formatMoney,
  formatPercent,
} from '@/utils/format';
import { cn } from '@/lib/utils';
import type { CopyrightTicket, TicketStatus } from '@/types';

const PRIORITY_LABEL: Record<string, string> = {
  low: '低优先级',
  medium: '中优先级',
  high: '高优先级',
};

const PRIORITY_BADGE: Record<string, string> = {
  low: 'badge-success',
  medium: 'badge-warning',
  high: 'badge-danger',
};

type ArbitrationDecision = 'upheld' | 'dismissed';

export default function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const auditStore = useAuditStore();

  const [decision, setDecision] = useState<ArbitrationDecision | ''>('');
  const [awardedAmount, setAwardedAmount] = useState<string>('');
  const [arbitrationReason, setArbitrationReason] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await auditStore.fetchTickets();
      setIsLoading(false);
    };
    loadData();
  }, []);

  const ticket: CopyrightTicket | undefined = id ? auditStore.getTicketById(id) : undefined;

  const fingerprintMatchPercent = useMemo(
    () => (ticket ? Math.round(ticket.fingerprintMatch * 100) : 0),
    [ticket]
  );

  const isResolved = ticket?.status === 'upheld' || ticket?.status === 'dismissed';

  const waveformData = useMemo(() => {
    const count = 80;
    const left = Array.from({ length: count }, (_, i) => {
      const base = 30 + Math.sin(i * 0.3) * 20 + Math.random() * 25;
      return ticket ? base * (1 - ticket.fingerprintMatch * 0.15) : base;
    });
    const right = Array.from({ length: count }, (_, i) => {
      const base = 30 + Math.sin(i * 0.32 + 0.5) * 20 + Math.random() * 25;
      return base;
    });
    return { left, right };
  }, [ticket]);

  const handleSubmitArbitration = () => {
    if (!id || !decision) return;
    const amount = awardedAmount ? parseFloat(awardedAmount) : undefined;
    auditStore.arbitrateTicket(id, decision, arbitrationReason, amount);
    navigate('/tickets');
  };

  if (isLoading) {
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

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <AlertTriangle className="h-16 w-16 text-amber-400" />
        <h2 className="text-xl font-semibold text-white">工单不存在</h2>
        <button onClick={() => navigate('/tickets')} className="btn-primary">
          <ArrowLeft className="h-4 w-4" /> 返回工单列表
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/tickets')}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-700 transition-all border border-slate-700/50"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="page-title mb-0 inline-flex items-center gap-2">
                <FileText className="h-6 w-6 text-accent-400" />
                工单 #{ticket.id}
              </h1>
              <span className={cn('badge', PRIORITY_BADGE[ticket.priority])}>
                {PRIORITY_LABEL[ticket.priority]}
              </span>
              <StatusBadge status={ticket.status as TicketStatus} type="ticket" showIcon />
            </div>
            <p className="text-sm text-slate-400 mt-1">
              提交时间：{formatDateTime(ticket.createdAt)}
            </p>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-card p-5 sm:p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500/20 to-amber-500/10 border border-red-500/30">
              <Fingerprint className="h-8 w-8 text-red-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1 flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5" />
                指纹匹配相似度
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-display font-bold text-red-400">
                  {fingerprintMatchPercent}
                </span>
                <span className="text-2xl font-display font-bold text-red-400">%</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                基于视频指纹比对算法 · 置信度等级：
                <span className={cn(
                  'font-semibold ml-1',
                  fingerprintMatchPercent >= 80 ? 'text-red-400' :
                  fingerprintMatchPercent >= 60 ? 'text-amber-400' : 'text-emerald-400'
                )}>
                  {fingerprintMatchPercent >= 80 ? '极高' : fingerprintMatchPercent >= 60 ? '较高' : '一般'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex-1 max-w-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">匹配度进度</span>
              <span className={cn(
                'text-xs font-semibold',
                fingerprintMatchPercent >= 80 ? 'text-red-400' :
                fingerprintMatchPercent >= 60 ? 'text-amber-400' : 'text-emerald-400'
              )}>
                {fingerprintMatchPercent}%
              </span>
            </div>
            <div className="h-3 rounded-full bg-slate-700 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${fingerprintMatchPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                className={cn(
                  'h-full rounded-full',
                  fingerprintMatchPercent >= 80 ? 'bg-gradient-to-r from-red-600 to-red-400' :
                  fingerprintMatchPercent >= 60 ? 'bg-gradient-to-r from-amber-600 to-amber-400' :
                  'bg-gradient-to-r from-emerald-600 to-emerald-400'
                )}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-slate-600">
              <span>0%</span>
              <span className="text-slate-500">侵权判定阈值 60%</span>
              <span>100%</span>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-start">
          <div className="glass-card p-5 animate-stagger">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/20">
                <Shield className="h-4 w-4 text-red-400" />
              </div>
              <h3 className="text-sm font-semibold text-white">原作品（投诉方）</h3>
              <span className="badge badge-danger ml-auto">投诉方</span>
            </div>
            <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-700 mb-4">
              <img
                src={ticket.originalVideoCover}
                alt={ticket.originalVideoTitle}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/90 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
                  <User className="h-3 w-3" />
                  原作品
                </span>
              </div>
            </div>
            <h4 className="font-medium text-white mb-3 line-clamp-2">
              {ticket.originalVideoTitle}
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-500">投诉方：</span>
                <span className="text-white font-medium">{ticket.complainantName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-500">作品ID：</span>
                <span className="text-slate-300 font-mono text-xs">{ticket.originalVideoId}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center py-8 lg:py-0">
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.3 }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/30 to-brand-500/30 border-2 border-violet-400/40"
            >
              <Swords className="h-8 w-8 text-violet-300" />
            </motion.div>
            <span className="mt-3 text-xs font-semibold text-violet-400 tracking-wider">VS</span>
          </div>

          <div className="glass-card p-5 animate-stagger">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/20">
                <AlertTriangle className="h-4 w-4 text-brand-400" />
              </div>
              <h3 className="text-sm font-semibold text-white">涉嫌侵权作品（被投诉方）</h3>
              <span className="badge badge-warning ml-auto">被投诉方</span>
            </div>
            <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-700 mb-4">
              <img
                src={ticket.accusedVideoCover}
                alt={ticket.accusedVideoTitle}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/90 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
                  <AlertTriangle className="h-3 w-3" />
                  被投诉
                </span>
              </div>
            </div>
            <h4 className="font-medium text-white mb-3 line-clamp-2">
              {ticket.accusedVideoTitle}
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-500">被诉方：</span>
                <span className="text-white font-medium">{ticket.respondentName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-500">作品ID：</span>
                <span className="text-slate-300 font-mono text-xs">{ticket.accusedVideoId}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="glass-card p-5 sm:p-6 animate-stagger"
        >
          <h3 className="section-title flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-400" />
            投诉详情说明
          </h3>
          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/30">
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
              {ticket.description}
            </p>
          </div>

          {ticket.arbitration && (
            <div className="mt-5">
              <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Gavel className="h-4 w-4 text-accent-400" />
                仲裁历史记录
              </h4>
              <div className="p-4 rounded-xl border bg-slate-800/30 border-slate-700/40">
                <div className="flex items-center justify-between mb-3">
                  <StatusBadge
                    status={ticket.arbitration.decision as TicketStatus}
                    type="ticket"
                    showIcon
                  />
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(ticket.arbitration.decidedAt)}
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    <span className="text-slate-500">仲裁员：</span>
                    <span className="text-white">{ticket.arbitration.arbitratorName}</span>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-1">裁决理由：</p>
                    <p className="text-slate-300 text-sm leading-relaxed bg-slate-900/40 p-3 rounded-lg border border-slate-700/30">
                      {ticket.arbitration.reason}
                    </p>
                  </div>
                  {ticket.arbitration.awardedAmount !== undefined && (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-700/30 mt-2">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-slate-500">赔偿金额：</span>
                      <span className="text-emerald-400 font-semibold">
                        {formatMoney(ticket.arbitration.awardedAmount)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="glass-card p-5 sm:p-6 animate-stagger"
        >
          <h3 className="section-title flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-accent-400" />
            指纹匹配波形分析
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-red-400" />
                  原作品波形
                </span>
                <span className="text-[10px] text-slate-500 font-mono">0s ~ 60s</span>
              </div>
              <div className="h-24 rounded-xl bg-slate-900/60 border border-slate-700/30 p-3 flex items-center justify-between gap-0.5 overflow-hidden">
                {waveformData.left.map((h, i) => (
                  <motion.div
                    key={`left-${i}`}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.5, delay: i * 0.008 }}
                    className="flex-1 rounded-t bg-gradient-to-t from-red-600/60 to-red-400"
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 py-1">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-violet-400" />
                <span className="text-xs font-semibold text-violet-400">
                  相似度 {fingerprintMatchPercent}%
                </span>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-brand-400" />
                  涉嫌侵权作品波形
                </span>
                <span className="text-[10px] text-slate-500 font-mono">0s ~ 60s</span>
              </div>
              <div className="h-24 rounded-xl bg-slate-900/60 border border-slate-700/30 p-3 flex items-center justify-between gap-0.5 overflow-hidden">
                {waveformData.right.map((h, i) => (
                  <motion.div
                    key={`right-${i}`}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.5, delay: i * 0.008 + 0.1 }}
                    className="flex-1 rounded-t bg-gradient-to-t from-brand-600/60 to-brand-400"
                  />
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/30">
              <p className="text-xs text-slate-500 leading-relaxed">
                <span className="text-slate-400 font-medium">分析说明：</span>
                {fingerprintMatchPercent >= 80
                  ? '两段视频波形存在高度相似特征片段，多个时间节点指纹特征重合度超过95%，强烈建议判定为侵权。'
                  : fingerprintMatchPercent >= 60
                  ? '两段视频在部分片段存在相似性，部分指纹特征匹配，需要人工进一步比对确认。'
                  : '两段视频整体波形差异较大，指纹匹配度较低，侵权可能性较小。'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {!isResolved && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="glass-card p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <Gavel className="h-5 w-5 text-violet-400" />
            <h3 className="text-lg font-display font-semibold text-white">仲裁裁决区</h3>
            <span className="badge badge-info">请慎重裁决</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="label-base flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                裁决选择 <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setDecision('upheld')}
                  className={cn(
                    'relative overflow-hidden p-4 rounded-xl border-2 text-left transition-all duration-300',
                    decision === 'upheld'
                      ? 'border-red-400/60 bg-red-500/10 shadow-[0_0_30px_-10px_rgba(239,68,68,0.5)]'
                      : 'border-slate-700/50 bg-slate-800/30 hover:border-slate-600 hover:bg-slate-800/50'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                      decision === 'upheld' ? 'bg-red-500/30' : 'bg-slate-700/50'
                    )}>
                      <CheckCircle2 className={cn(
                        'h-4 w-4',
                        decision === 'upheld' ? 'text-red-400' : 'text-slate-500'
                      )} />
                    </div>
                    <div>
                      <p className={cn(
                        'font-semibold text-sm',
                        decision === 'upheld' ? 'text-red-400' : 'text-slate-300'
                      )}>
                        投诉成立
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">认定侵权，下架视频并处罚</p>
                    </div>
                  </div>
                  {decision === 'upheld' && (
                    <div className="absolute top-3 right-3">
                      <div className="h-2.5 w-2.5 rounded-full bg-red-400 animate-pulse" />
                    </div>
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setDecision('dismissed')}
                  className={cn(
                    'relative overflow-hidden p-4 rounded-xl border-2 text-left transition-all duration-300',
                    decision === 'dismissed'
                      ? 'border-emerald-400/60 bg-emerald-500/10 shadow-[0_0_30px_-10px_rgba(16,185,129,0.5)]'
                      : 'border-slate-700/50 bg-slate-800/30 hover:border-slate-600 hover:bg-slate-800/50'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                      decision === 'dismissed' ? 'bg-emerald-500/30' : 'bg-slate-700/50'
                    )}>
                      <XCircle className={cn(
                        'h-4 w-4',
                        decision === 'dismissed' ? 'text-emerald-400' : 'text-slate-500'
                      )} />
                    </div>
                    <div>
                      <p className={cn(
                        'font-semibold text-sm',
                        decision === 'dismissed' ? 'text-emerald-400' : 'text-slate-300'
                      )}>
                        投诉不成立
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">驳回投诉，恢复视频展示</p>
                    </div>
                  </div>
                  {decision === 'dismissed' && (
                    <div className="absolute top-3 right-3">
                      <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                  )}
                </motion.button>
              </div>

              {decision === 'upheld' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 overflow-hidden"
                >
                  <label className="label-base flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-emerald-400" />
                    赔偿金额（元）
                    <span className="text-xs text-slate-500 font-normal">可选</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">¥</span>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={awardedAmount}
                      onChange={(e) => setAwardedAmount(e.target.value)}
                      className="input-base pl-8 pr-16 text-right font-mono"
                      min="0"
                      step="0.01"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs">CNY</span>
                  </div>
                </motion.div>
              )}
            </div>

            <div>
              <label className="label-base flex items-center gap-2">
                <FileText className="h-4 w-4" />
                仲裁说明 <span className="text-red-400">*</span>
              </label>
              <textarea
                value={arbitrationReason}
                onChange={(e) => setArbitrationReason(e.target.value)}
                placeholder={
                  decision === 'upheld'
                    ? '请详细说明认定侵权的依据，包括侵权片段位置、相似度分析结论等...'
                    : decision === 'dismissed'
                    ? '请详细说明驳回投诉的理由，包括合理使用、不构成侵权等依据...'
                    : '请先选择裁决结果，然后填写详细仲裁说明...'
                }
                rows={decision ? 6 : 5}
                className="input-base resize-none"
              />
              <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5">
                <Shield className="h-3 w-3" />
                仲裁结果将立即生效并通知双方，请确保裁决公正合理
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-3 pt-5 border-t border-slate-700/50">
            <button
              onClick={() => navigate('/tickets')}
              className="btn-secondary"
            >
              取消
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmitArbitration}
              disabled={!decision || !arbitrationReason.trim()}
              className={cn(
                'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium text-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed text-base',
                decision === 'upheld'
                  ? 'bg-red-600 hover:bg-red-500 shadow-[0_0_40px_-10px_rgba(239,68,68,0.6)]'
                  : decision === 'dismissed'
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_40px_-10px_rgba(16,185,129,0.6)]'
                  : 'bg-gradient-brand shadow-glow-brand'
              )}
            >
              <Gavel className="h-5 w-5" />
              提交仲裁裁决
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
