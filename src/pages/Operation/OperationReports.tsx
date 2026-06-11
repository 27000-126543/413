import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
} from 'recharts';
import {
  Video,
  Play,
  DollarSign,
  Users,
  Megaphone,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  ChevronDown,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import DataTable from '@/components/ui/DataTable';
import { MOCK_MONTHLY_REPORTS } from '@/mocks/data';
import { CHANNELS } from '@/utils/constants';
import { formatNumber, formatMoney, formatPercent } from '@/utils/format';
import { cn } from '@/lib/utils';

export default function OperationReports() {
  const [selectedMonth, setSelectedMonth] = useState<string>(MOCK_MONTHLY_REPORTS[MOCK_MONTHLY_REPORTS.length - 1].month);
  const [monthDropdownOpen, setMonthDropdownOpen] = useState(false);

  const currentReport = useMemo(
    () => MOCK_MONTHLY_REPORTS.find((r) => r.month === selectedMonth) ?? MOCK_MONTHLY_REPORTS[MOCK_MONTHLY_REPORTS.length - 1],
    [selectedMonth]
  );

  const prevMonthIndex = MOCK_MONTHLY_REPORTS.findIndex((r) => r.month === selectedMonth) - 1;
  const prevReport = prevMonthIndex >= 0 ? MOCK_MONTHLY_REPORTS[prevMonthIndex] : null;

  const months = useMemo(() => {
    const result = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      result.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    return result;
  }, []);

  const monthDiff = (key: keyof typeof currentReport) => {
    if (!prevReport) return 0;
    const curr = currentReport[key] as number;
    const prev = prevReport[key] as number;
    if (prev === 0) return 0;
    return ((curr - prev) / prev) * 100;
  };

  const channelBarData = useMemo(() => {
    return CHANNELS.map((ch) => {
      const stat = currentReport.channelStats.find((s) => s.channelId === ch.id);
      return {
        name: ch.name,
        color: ch.color,
        视频数: stat?.videos ?? Math.floor(1000 + Math.random() * 4000),
        播放量: stat?.views ?? Math.floor(20000000 + Math.random() * 50000000),
      };
    });
  }, [currentReport]);

  const revenueTrendData = useMemo(() => {
    return MOCK_MONTHLY_REPORTS.map((r) => ({
      month: r.month.slice(5) + '月',
      播放收入: r.totalRevenue - r.adRevenue,
      广告收入: r.adRevenue,
    }));
  }, []);

  const channelStatsData = useMemo(() => {
    const totalViews = currentReport.channelStats.reduce((sum, s) => sum + s.views, 0);
    return CHANNELS.map((ch, i) => {
      const stat = currentReport.channelStats[i] ?? {
        videos: Math.floor(1000 + Math.random() * 4000),
        views: Math.floor(20000000 + Math.random() * 50000000),
        revenue: Math.floor(300000 + Math.random() * 900000),
      };
      const ratio = totalViews > 0 ? (stat.views / totalViews) * 100 : 0;
      return {
        channel: ch.name,
        color: ch.color,
        videos: stat.videos,
        views: stat.views,
        ratio,
        revenue: stat.revenue,
        payout: stat.revenue * 0.55,
      };
    });
  }, [currentReport]);

  const handleExport = () => {
    console.log('导出报表:', selectedMonth);
  };

  const coreMetrics = [
    {
      title: '新视频数',
      value: formatNumber(currentReport.totalVideos),
      icon: Video,
      diff: monthDiff('totalVideos'),
      colorClass: 'brand' as const,
    },
    {
      title: '总播放量',
      value: formatNumber(currentReport.totalViews),
      icon: Play,
      diff: monthDiff('totalViews'),
      colorClass: 'accent' as const,
    },
    {
      title: '总营收',
      value: formatMoney(currentReport.totalRevenue),
      icon: DollarSign,
      diff: monthDiff('totalRevenue'),
      colorClass: 'success' as const,
    },
    {
      title: '新增创作者',
      value: formatNumber(currentReport.newCreators),
      icon: Users,
      diff: monthDiff('newCreators'),
      colorClass: 'info' as const,
    },
    {
      title: '广告收入',
      value: formatMoney(currentReport.adRevenue),
      icon: Megaphone,
      diff: prevReport ? ((currentReport.adRevenue - prevReport.adRevenue) / prevReport.adRevenue) * 100 : 0,
      colorClass: 'warning' as const,
    },
  ];

  const DiffBadge = ({ diff }: { diff: number }) => {
    const isPositive = diff >= 0;
    return (
      <span
        className={cn(
          'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold',
          isPositive
            ? 'bg-emerald-500/15 text-emerald-400'
            : 'bg-red-500/15 text-red-400'
        )}
      >
        {isPositive ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
        {isPositive ? '+' : ''}
        {diff.toFixed(1)}%
      </span>
    );
  };

  const columns = [
    {
      key: 'channel',
      title: '频道',
      width: 150,
      render: (_: any, row: any) => (
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: row.color }}
          />
          <span className="font-medium text-white text-sm">{row.channel}</span>
        </div>
      ),
    },
    {
      key: 'videos',
      title: '视频数',
      width: 110,
      render: (_: any, row: any) => (
        <span className="text-sm text-slate-200 font-medium">{formatNumber(row.videos)}</span>
      ),
    },
    {
      key: 'views',
      title: '播放量',
      width: 130,
      render: (_: any, row: any) => (
        <span className="text-sm text-slate-200 font-medium">{formatNumber(row.views)}</span>
      ),
    },
    {
      key: 'ratio',
      title: '占比',
      width: 180,
      render: (_: any, row: any) => (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 rounded-full bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${row.ratio}%`,
                backgroundColor: row.color,
              }}
            />
          </div>
          <span className="text-xs font-medium text-slate-300 w-12 text-right">
            {formatPercent(row.ratio)}
          </span>
        </div>
      ),
    },
    {
      key: 'revenue',
      title: '收入',
      width: 130,
      render: (_: any, row: any) => (
        <span className="text-sm text-emerald-400 font-medium">{formatMoney(row.revenue)}</span>
      ),
    },
    {
      key: 'payout',
      title: '分成支出',
      width: 130,
      render: (_: any, row: any) => (
        <span className="text-sm text-amber-400 font-medium">{formatMoney(row.payout)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="page-title">运营报表</h1>
          <p className="page-subtitle mb-0">查看平台运营数据与各频道详细统计</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setMonthDropdownOpen(!monthDropdownOpen)}
              className="input-base w-44 flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-accent-400" />
                <span className="font-medium">{selectedMonth}</span>
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-slate-500 transition-transform',
                  monthDropdownOpen && 'rotate-180'
                )}
              />
            </button>
            {monthDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full right-0 mt-2 z-20 w-44 rounded-xl border border-slate-700 bg-slate-800/95 backdrop-blur-xl shadow-xl overflow-hidden"
              >
                {months.map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setSelectedMonth(m);
                      setMonthDropdownOpen(false);
                    }}
                    className={cn(
                      'w-full px-4 py-2.5 text-left text-sm transition-colors',
                      selectedMonth === m
                        ? 'bg-accent-500/15 text-accent-400'
                        : 'text-slate-300 hover:bg-slate-700/50'
                    )}
                  >
                    {m}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
          <button onClick={handleExport} className="btn-primary">
            <Download className="h-4 w-4" />
            导出报表
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 animate-stagger">
        {coreMetrics.map((metric, idx) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.05 }}
            className="glass-card-hover p-4 sm:p-5 relative overflow-hidden group"
          >
            <div
              className="pointer-events-none absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-radial opacity-50"
              style={{
                background: `radial-gradient(circle at 70% 0%, ${
                  metric.colorClass === 'brand' ? 'rgba(59,130,246,0.15)' :
                  metric.colorClass === 'accent' ? 'rgba(6,182,212,0.15)' :
                  metric.colorClass === 'success' ? 'rgba(16,185,129,0.15)' :
                  metric.colorClass === 'warning' ? 'rgba(245,158,11,0.15)' :
                  'rgba(139,92,246,0.15)'
                }, transparent 60%)`,
              }}
            />
            <div className="relative">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-medium text-slate-400">{metric.title}</p>
                    <DiffBadge diff={metric.diff} />
                  </div>
                  <p className="mt-2 text-xl sm:text-2xl font-display font-bold text-white">
                    {metric.value}
                  </p>
                </div>
                <div
                  className={cn(
                    'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br border',
                    metric.colorClass === 'brand' && 'from-brand-500/20 to-brand-600/10 border-brand-500/30',
                    metric.colorClass === 'accent' && 'from-accent-400/20 to-accent-500/10 border-accent-400/30',
                    metric.colorClass === 'success' && 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30',
                    metric.colorClass === 'warning' && 'from-amber-500/20 to-amber-600/10 border-amber-500/30',
                    metric.colorClass === 'info' && 'from-violet-500/20 to-violet-600/10 border-violet-500/30',
                  )}
                >
                  <metric.icon
                    className={cn(
                      'h-5 w-5',
                      metric.colorClass === 'brand' && 'text-brand-400',
                      metric.colorClass === 'accent' && 'text-accent-400',
                      metric.colorClass === 'success' && 'text-emerald-400',
                      metric.colorClass === 'warning' && 'text-amber-400',
                      metric.colorClass === 'info' && 'text-violet-400',
                    )}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <h3 className="section-title">频道视频数 vs 播放量</h3>
          <div className="h-[340px] sm:h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelBarData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  yAxisId="left"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatNumber(v)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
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
                <Bar
                  yAxisId="left"
                  dataKey="视频数"
                  fill="#3B82F6"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  yAxisId="right"
                  dataKey="播放量"
                  fill="#06B6D4"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <h3 className="section-title">收入趋势 (近6个月)</h3>
          <div className="h-[340px] sm:h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={revenueTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="playRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="adRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey="month"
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
                  tickFormatter={(v) => formatMoney(v)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatMoney(v)}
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
                  formatter={(value: number, name: string) => [formatMoney(value), name]}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '12px' }}
                  formatter={(value) => <span className="text-slate-300 text-sm">{value}</span>}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="播放收入"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#playRevGrad)"
                  dot={{ r: 4, stroke: '#10B981', strokeWidth: 2, fill: '#0F172A' }}
                  activeDot={{ r: 6, stroke: '#10B981', strokeWidth: 2, fill: '#0F172A' }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="广告收入"
                  stroke="#F59E0B"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: '#F59E0B', strokeWidth: 2, fill: '#0F172A' }}
                  activeDot={{ r: 6, stroke: '#F59E0B', strokeWidth: 2, fill: '#0F172A' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="glass-card-hover p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title mb-0">各频道详细统计</h3>
          <span className="text-xs text-slate-500">
            报表月份：<span className="text-slate-300 font-medium">{selectedMonth}</span>
          </span>
        </div>
        <DataTable
          columns={columns}
          data={channelStatsData}
          rowKey="channel"
          emptyText="暂无频道统计数据"
        />
      </motion.div>
    </div>
  );
}
