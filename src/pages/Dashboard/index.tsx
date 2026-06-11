import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from 'recharts';
import {
  Play,
  DollarSign,
  Users,
  Video,
  ClipboardList,
  CheckCircle,
  TrendingUp,
  Clock,
  PlusCircle,
  FileText,
  AlertTriangle,
  Wallet,
  Rocket,
  Eye,
  MousePointerClick,
  Globe,
  Server,
  PieChart as PieChartIcon,
  Upload,
  BarChart3,
  CreditCard,
  Layers,
  ArrowUpRight,
  Settings,
  Download,
  Bell,
  Calendar,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import type { StatColorClass } from '@/components/ui/StatCard';
import { useAuthStore } from '@/store/useAuthStore';
import { useVideoStore } from '@/store/useVideoStore';
import { useAuditStore } from '@/store/useAuditStore';
import { useAdStore } from '@/store/useAdStore';
import { useSettlementStore } from '@/store/useSettlementStore';
import { useSystemStore } from '@/store/useSystemStore';
import { CHANNELS } from '@/utils/constants';
import {
  formatNumber,
  formatMoney,
  formatRelativeTime,
  formatBandwidth,
  formatPercent,
} from '@/utils/format';
import { cn } from '@/lib/utils';
import type { UserRole, Notification } from '@/types';
import type { LucideIcon } from 'lucide-react';

const WELCOME_MESSAGES: Record<UserRole, { greeting: string; subTitle: string }> = {
  creator: {
    greeting: '创作愉快，{name}！',
    subTitle: '今天又是内容产出的好日子，加油！',
  },
  auditor: {
    greeting: '辛苦啦，{name}！',
    subTitle: '您今日的审核效率远超平均水平，继续保持！',
  },
  operator: {
    greeting: '工作顺利，{name}！',
    subTitle: '平台活跃度持续上升，待处理事项已就绪。',
  },
  advertiser: {
    greeting: '投放顺利，{name}！',
    subTitle: '您的广告计划运行良好，ROI表现优秀。',
  },
  admin: {
    greeting: '系统稳定，{name}！',
    subTitle: '所有服务正常运行，平台数据一切向好。',
  },
};

interface StatConfig {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend: number;
  trendLabel: string;
  colorClass: StatColorClass;
}

const getRoleStats = (role: UserRole, stores: {
  videoStore: ReturnType<typeof useVideoStore.getState>;
  auditStore: ReturnType<typeof useAuditStore.getState>;
  adStore: ReturnType<typeof useAdStore.getState>;
  settlementStore: ReturnType<typeof useSettlementStore.getState>;
  currentUser: ReturnType<typeof useAuthStore.getState>['currentUser'];
}): StatConfig[] => {
  const { videoStore, auditStore, adStore, settlementStore, currentUser } = stores;

  const publishedVideos = videoStore.videos.filter((v) => v.status === 'published');
  const totalViews = publishedVideos.reduce((sum, v) => sum + v.views, 0);
  const totalRevenue = settlementStore.settlements.reduce((sum, s) => sum + s.totalAmount, 0);

  const pendingAudits = videoStore.videos.filter((v) => v.status === 'auditing').length;
  const completedAudits = auditStore.auditRecords.length;
  const passRate = completedAudits > 0
    ? (auditStore.auditRecords.filter((r) => r.result === 'pass').length / completedAudits) * 100
    : 0;
  const avgAuditTime = 12.5;

  const activeCampaigns = adStore.campaigns.filter((c) => c.status === 'active').length;
  const monthlyConsumption = adStore.consumptions.reduce((sum, c) => sum + c.cost, 0);
  const totalImpressions = adStore.campaigns.reduce((sum, c) => sum + c.impressions, 0);
  const overallCtr = totalImpressions > 0
    ? (adStore.campaigns.reduce((sum, c) => sum + c.clicks, 0) / totalImpressions) * 100
    : 0;

  const pendingTickets = auditStore.tickets.filter((t) => t.status === 'pending' || t.status === 'processing').length;
  const pendingWithdrawals = settlementStore.withdrawals.filter((w) => w.status === 'pending').length;
  const todayNewVideos = videoStore.videos.filter((v) => {
    const today = new Date();
    const created = new Date(v.createdAt);
    return created.toDateString() === today.toDateString();
  }).length;
  const activeCreators = 18650;

  const totalUsers = 1256000;
  const totalVideoCount = 115800;
  const todayBandwidth = 8560;
  const monthlyRevenue = 5620000;

  switch (role) {
    case 'creator':
      return [
        {
          title: '本月播放量',
          value: formatNumber(totalViews * 30),
          icon: Play,
          trend: 18.5,
          trendLabel: '较上月',
          colorClass: 'brand',
        },
        {
          title: '累计收益',
          value: formatMoney((currentUser?.balance ?? 0) + totalRevenue),
          icon: DollarSign,
          trend: 23.1,
          trendLabel: '较上月',
          colorClass: 'success',
        },
        {
          title: '粉丝数',
          value: formatNumber(currentUser?.followerCount ?? 0),
          icon: Users,
          trend: 8.7,
          trendLabel: '本周新增',
          colorClass: 'accent',
        },
        {
          title: '视频数量',
          value: videoStore.videos.length,
          icon: Video,
          trend: 4.2,
          trendLabel: '本月新增',
          colorClass: 'warning',
        },
      ];
    case 'auditor':
      return [
        {
          title: '今日待审',
          value: pendingAudits + 12,
          icon: ClipboardList,
          trend: -5.3,
          trendLabel: '较昨日',
          colorClass: 'warning',
        },
        {
          title: '已审核',
          value: completedAudits + 156,
          icon: CheckCircle,
          trend: 12.8,
          trendLabel: '较昨日',
          colorClass: 'success',
        },
        {
          title: '通过率',
          value: formatPercent(passRate),
          icon: TrendingUp,
          trend: 2.1,
          trendLabel: '较上周',
          colorClass: 'brand',
        },
        {
          title: '平均耗时',
          value: `${avgAuditTime} min`,
          icon: Clock,
          trend: -8.4,
          trendLabel: '效率提升',
          colorClass: 'accent',
        },
      ];
    case 'operator':
      return [
        {
          title: '今日新增内容',
          value: todayNewVideos + 128,
          icon: PlusCircle,
          trend: 15.6,
          trendLabel: '较昨日',
          colorClass: 'brand',
        },
        {
          title: '活跃创作者数',
          value: formatNumber(activeCreators),
          icon: Users,
          trend: 6.9,
          trendLabel: '较上周',
          colorClass: 'accent',
        },
        {
          title: '版权工单待处理',
          value: pendingTickets,
          icon: AlertTriangle,
          trend: pendingTickets > 3 ? 18.2 : -3.5,
          trendLabel: '较昨日',
          colorClass: 'warning',
        },
        {
          title: '提现待审批',
          value: pendingWithdrawals,
          icon: Wallet,
          trend: pendingWithdrawals > 2 ? 5.1 : -2.3,
          trendLabel: '新增申请',
          colorClass: 'info',
        },
      ];
    case 'advertiser':
      return [
        {
          title: '投放中计划数',
          value: activeCampaigns,
          icon: Rocket,
          trend: 1,
          trendLabel: '较上周',
          colorClass: 'brand',
        },
        {
          title: '本月消耗',
          value: formatMoney(monthlyConsumption * 2.5),
          icon: DollarSign,
          trend: 14.3,
          trendLabel: '较上月',
          colorClass: 'warning',
        },
        {
          title: '曝光量',
          value: formatNumber(totalImpressions * 3),
          icon: Eye,
          trend: 22.7,
          trendLabel: '较上月',
          colorClass: 'accent',
        },
        {
          title: '点击率',
          value: formatPercent(Math.max(overallCtr, 3.8)),
          icon: MousePointerClick,
          trend: 3.5,
          trendLabel: '较上周',
          colorClass: 'success',
        },
      ];
    case 'admin':
      return [
        {
          title: '平台总用户',
          value: formatNumber(totalUsers),
          icon: Globe,
          trend: 5.2,
          trendLabel: '月环比增长',
          colorClass: 'brand',
        },
        {
          title: '总视频数',
          value: formatNumber(totalVideoCount),
          icon: Video,
          trend: 8.9,
          trendLabel: '月环比增长',
          colorClass: 'accent',
        },
        {
          title: '今日带宽',
          value: formatBandwidth(todayBandwidth),
          icon: Server,
          trend: 11.4,
          trendLabel: '较昨日峰值',
          colorClass: 'warning',
        },
        {
          title: '月度营收',
          value: formatMoney(monthlyRevenue),
          icon: PieChartIcon,
          trend: 14.8,
          trendLabel: '较上月',
          colorClass: 'success',
        },
      ];
  }
};

interface QuickAction {
  label: string;
  icon: LucideIcon;
  colorClass: StatColorClass;
  onClick?: () => void;
}

const getQuickActions = (role: UserRole): QuickAction[] => {
  switch (role) {
    case 'creator':
      return [
        { label: '上传视频', icon: Upload, colorClass: 'brand' },
        { label: '查看数据', icon: BarChart3, colorClass: 'accent' },
        { label: '申请提现', icon: CreditCard, colorClass: 'success' },
      ];
    case 'auditor':
      return [
        { label: '开始审核', icon: ClipboardList, colorClass: 'brand' },
        { label: '批量处理', icon: Layers, colorClass: 'accent' },
      ];
    case 'operator':
      return [
        { label: '置顶内容', icon: ArrowUpRight, colorClass: 'brand' },
        { label: '版权工单', icon: FileText, colorClass: 'warning' },
      ];
    case 'advertiser':
      return [
        { label: '创建投放', icon: Rocket, colorClass: 'brand' },
        { label: '账户充值', icon: Wallet, colorClass: 'success' },
      ];
    case 'admin':
      return [
        { label: '系统设置', icon: Settings, colorClass: 'brand' },
        { label: '报表导出', icon: Download, colorClass: 'accent' },
      ];
  }
};

const generateTrendData = (days: number, role: UserRole) => {
  const data = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dayLabel = `${date.getMonth() + 1}/${date.getDate()}`;
    const baseFactor = 0.85 + Math.random() * 0.3;

    let primary = 0;
    let secondary = 0;

    switch (role) {
      case 'creator':
        primary = Math.floor((80000 + Math.random() * 60000) * baseFactor);
        secondary = Math.floor((5000 + Math.random() * 3000) * baseFactor);
        break;
      case 'auditor':
        primary = Math.floor((40 + Math.random() * 25) * baseFactor);
        secondary = Math.floor((35 + Math.random() * 20) * baseFactor);
        break;
      case 'operator':
        primary = Math.floor((150 + Math.random() * 80) * baseFactor);
        secondary = Math.floor((12000 + Math.random() * 6000) * baseFactor);
        break;
      case 'advertiser':
        primary = Math.floor((500000 + Math.random() * 300000) * baseFactor);
        secondary = Math.floor((20000 + Math.random() * 15000) * baseFactor);
        break;
      case 'admin':
        primary = Math.floor((5000000 + Math.random() * 2000000) * baseFactor);
        secondary = Math.floor((8000 + Math.random() * 4000) * baseFactor);
        break;
    }

    data.push({
      date: dayLabel,
      primary,
      secondary,
    });
  }
  return data;
};

const TREND_LABELS: Record<UserRole, { primary: string; secondary: string }> = {
  creator: { primary: '播放量', secondary: '新增粉丝' },
  auditor: { primary: '审核通过', secondary: '审核驳回' },
  operator: { primary: '新增内容', secondary: '活跃用户' },
  advertiser: { primary: '曝光量', secondary: '点击量' },
  admin: { primary: '平台访问量', secondary: '带宽使用(Mbps)' },
};

export default function Dashboard() {
  const { currentUser } = useAuthStore();
  const videoStore = useVideoStore();
  const auditStore = useAuditStore();
  const adStore = useAdStore();
  const settlementStore = useSettlementStore();
  const systemStore = useSystemStore();

  const [trendDays, setTrendDays] = useState<7 | 14>(7);
  const [isLoading, setIsLoading] = useState(true);

  const role = currentUser?.role ?? 'creator';
  const welcome = WELCOME_MESSAGES[role];
  const displayName = currentUser?.channelName ?? currentUser?.username ?? '用户';

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([
        videoStore.fetchVideos(),
        auditStore.fetchTickets(),
        adStore.fetchCampaigns(),
        settlementStore.fetchSettlements(),
        settlementStore.fetchWithdrawals(),
        systemStore.fetchServers(),
        systemStore.fetchMonitorLogs(),
        systemStore.fetchNotifications(currentUser?.id),
        systemStore.fetchReports(),
      ]);
      setIsLoading(false);
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(
    () => getRoleStats(role, {
      videoStore,
      auditStore,
      adStore,
      settlementStore,
      currentUser,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [role, videoStore.videos, videoStore.loading, auditStore.tickets, auditStore.auditRecords,
      adStore.campaigns, adStore.consumptions, settlementStore.settlements,
      settlementStore.withdrawals, currentUser]
  );

  const trendData = useMemo(() => generateTrendData(trendDays, role), [trendDays, role]);
  const pieData = useMemo(
    () => CHANNELS.map((ch) => ({
      name: ch.name,
      value: ch.videoCount,
      color: ch.color,
    })),
    []
  );

  const quickActions = getQuickActions(role);
  const trendLabels = TREND_LABELS[role];

  const recentNotifications: Notification[] = useMemo(() => {
    const notifs = systemStore.notifications.length > 0
      ? systemStore.notifications
      : [];
    const userIdFiltered = currentUser?.id
      ? notifs.filter((n) => n.userId === currentUser.id)
      : notifs;
    return userIdFiltered.slice(0, 6);
  }, [systemStore.notifications, currentUser?.id]);

  const todayDateStr = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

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

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-brand p-6 sm:p-8 shadow-glow-brand"
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-accent-300 blur-3xl" />
        </div>

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-white/80 text-sm mb-2">
              <Calendar className="h-4 w-4" />
              <span>{todayDateStr}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-3">
              <Sparkles className="h-7 w-7 text-accent-200" />
              {welcome.greeting.replace('{name}', displayName)}
            </h1>
            <p className="mt-2 text-white/80 text-sm sm:text-base">
              {welcome.subTitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-3">
            {stats.slice(0, 3).map((stat, idx) => (
              <motion.button
                key={stat.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + idx * 0.05, type: 'spring', stiffness: 300 }}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium',
                  'bg-white/15 backdrop-blur-sm border border-white/20',
                  'text-white hover:bg-white/25 transition-all duration-200'
                )}
              >
                <stat.icon className="h-4 w-4" />
                <span className="whitespace-nowrap">{stat.title}: {stat.value}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        {stats.map((stat, idx) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            trend={stat.trend}
            trendLabel={stat.trendLabel}
            colorClass={stat.colorClass}
            delay={idx * 0.05}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="lg:col-span-2 glass-card-hover p-5 sm:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <h3 className="section-title mb-0">
              {trendLabels.primary}趋势
            </h3>
            <div className="flex gap-1 bg-slate-900/50 rounded-xl p-1">
              {([7, 14] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setTrendDays(d)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                    trendDays === d
                      ? 'bg-gradient-brand text-white shadow-glow-brand'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  )}
                >
                  {d}天
                </button>
              ))}
            </div>
          </div>

          <div className="h-[340px] sm:h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="primaryGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="secondaryGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatNumber(v)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatNumber(v)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    backdropFilter: 'blur(10px)',
                    color: '#E2E8F0',
                  }}
                  labelStyle={{ color: '#E2E8F0', fontWeight: 600 }}
                  formatter={(value: number, name: string) => [formatNumber(value), name]}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '12px' }}
                  formatter={(value) => <span className="text-slate-300 text-sm">{value}</span>}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="primary"
                  name={trendLabels.primary}
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fill="url(#primaryGrad)"
                  dot={false}
                  activeDot={{ r: 5, stroke: '#3B82F6', strokeWidth: 2, fill: '#0F172A' }}
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="secondary"
                  name={trendLabels.secondary}
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  fill="url(#secondaryGrad)"
                  dot={false}
                  activeDot={{ r: 5, stroke: '#06B6D4', strokeWidth: 2, fill: '#0F172A' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <h3 className="section-title">频道分布</h3>
          <div className="h-[340px] sm:h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="#0F172A"
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    backdropFilter: 'blur(10px)',
                    color: '#E2E8F0',
                  }}
                  formatter={(value: number) => [formatNumber(value) + ' 视频', '数量']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {pieData.slice(0, 8).map((ch) => (
              <div key={ch.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: ch.color }}
                />
                <span className="text-xs text-slate-400 truncate">{ch.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="section-title mb-0 flex items-center gap-2">
              <Bell className="h-5 w-5 text-accent-400" />
              最近动态
            </h3>
            <button className="text-sm text-accent-400 hover:text-accent-300 flex items-center gap-1 transition-colors">
              查看全部
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 animate-stagger">
            {recentNotifications.length > 0 ? (
              recentNotifications.map((notif) => (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={cn(
                    'group relative p-4 rounded-xl border transition-all duration-200 cursor-pointer',
                    notif.isRead
                      ? 'bg-slate-800/30 border-slate-700/30 hover:bg-slate-800/50 hover:border-slate-600/50'
                      : 'bg-slate-800/60 border-slate-600/40 hover:border-accent-400/40'
                  )}
                >
                  {!notif.isRead && (
                    <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-accent-400 animate-pulse-slow" />
                  )}
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 pt-0.5">
                      <StatusBadge status={notif.type} type="notification" showIcon />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className={cn(
                          'font-medium truncate',
                          notif.isRead ? 'text-slate-300' : 'text-white'
                        )}>
                          {notif.title}
                        </p>
                      </div>
                      <p className="text-sm text-slate-500 line-clamp-2">{notif.content}</p>
                      <p className="text-xs text-slate-600 mt-1.5 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(notif.createdAt)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                <Bell className="h-12 w-12 mb-3 opacity-30" />
                <p className="text-sm">暂无新动态</p>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="section-title mb-0 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-400" />
              快捷操作
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 animate-stagger mb-6">
            {quickActions.map((action, idx) => {
              const colorGlowMap: Record<StatColorClass, string> = {
                brand: 'hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.6)]',
                accent: 'hover:shadow-[0_0_40px_-10px_rgba(6,182,212,0.7)]',
                success: 'hover:shadow-[0_0_40px_-10px_rgba(16,185,129,0.6)]',
                warning: 'hover:shadow-[0_0_40px_-10px_rgba(245,158,11,0.6)]',
                danger: 'hover:shadow-[0_0_40px_-10px_rgba(239,68,68,0.6)]',
                info: 'hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.6)]',
              };
              const bgMap: Record<StatColorClass, string> = {
                brand: 'from-brand-500/20 to-brand-600/10 border-brand-500/30 hover:border-brand-400/50',
                accent: 'from-accent-400/20 to-accent-500/10 border-accent-400/30 hover:border-accent-300/50',
                success: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 hover:border-emerald-400/50',
                warning: 'from-amber-500/20 to-amber-600/10 border-amber-500/30 hover:border-amber-400/50',
                danger: 'from-red-500/20 to-red-600/10 border-red-500/30 hover:border-red-400/50',
                info: 'from-violet-500/20 to-violet-600/10 border-violet-500/30 hover:border-violet-400/50',
              };
              const iconColorMap: Record<StatColorClass, string> = {
                brand: 'text-brand-400',
                accent: 'text-accent-400',
                success: 'text-emerald-400',
                warning: 'text-amber-400',
                danger: 'text-red-400',
                info: 'text-violet-400',
              };
              return (
                <motion.button
                  key={action.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + idx * 0.08 }}
                  whileHover={{ y: -4, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={action.onClick}
                  className={cn(
                    'group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 sm:p-5',
                    'flex flex-col items-center justify-center gap-2.5 text-center',
                    'transition-all duration-300',
                    bgMap[action.colorClass],
                    colorGlowMap[action.colorClass]
                  )}
                >
                  <div
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900/40 transition-transform duration-300',
                      'group-hover:scale-110'
                    )}
                  >
                    <action.icon className={cn('h-6 w-6', iconColorMap[action.colorClass])} />
                  </div>
                  <span className="text-sm font-medium text-white">{action.label}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-700/50">
            <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-warning" />
              今日待办
            </h4>
            <div className="space-y-2">
              {[
                { text: role === 'creator' ? '处理新粉丝私信（3条）' : role === 'auditor' ? '审核新分配的视频任务' : role === 'operator' ? '回复版权工单申诉' : role === 'advertiser' ? '查看「双十二」投放数据' : '检查服务器告警节点', done: false, color: 'warning' },
                { text: role === 'creator' ? '上传已剪辑完成的新视频' : role === 'auditor' ? '完成待仲裁的版权工单' : role === 'operator' ? '审批创作者提现申请' : role === 'advertiser' ? '优化智能手表广告创意' : '导出上月平台运营报表', done: false, color: 'brand' },
                { text: role === 'creator' ? '查看上周视频数据分析' : role === 'auditor' ? '记录今日审核工作总结' : role === 'operator' ? '配置下轮内容推荐位' : role === 'advertiser' ? '设置下月投放预算方案' : '配置系统自动审核阈值', done: true, color: 'success' },
              ].map((todo, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + idx * 0.06 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 border border-slate-700/30 hover:bg-slate-800/50 transition-colors group"
                >
                  <div
                    className={cn(
                      'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all',
                      todo.done
                        ? 'bg-emerald-500 border-emerald-500'
                        : todo.color === 'warning'
                        ? 'border-amber-500 group-hover:border-amber-400'
                        : todo.color === 'success'
                        ? 'border-emerald-500 group-hover:border-emerald-400'
                        : 'border-brand-500 group-hover:border-brand-400'
                    )}
                  >
                    {todo.done && <CheckCircle className="h-3.5 w-3.5 text-white" />}
                  </div>
                  <span className={cn(
                    'text-sm flex-1 transition-all',
                    todo.done ? 'text-slate-500 line-through' : 'text-slate-300'
                  )}>
                    {todo.text}
                  </span>
                  {!todo.done && (
                    <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
