import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Play,
  Clock,
  Users,
  HeartHandshake,
  DollarSign,
  Megaphone,
  Trophy,
  ChevronDown,
  PlayCircle,
  TrendingUp,
  Eye,
  MapPin,
  Layers,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import DataTable from '@/components/ui/DataTable';
import type { DataTableColumn } from '@/components/ui/DataTable';
import { useVideoStore } from '@/store/useVideoStore';
import { useAuthStore } from '@/store/useAuthStore';
import { CHANNELS } from '@/utils/constants';
import { cn } from '@/lib/utils';
import { formatNumber, formatMoney, formatDuration } from '@/utils/format';
import type { Video } from '@/types';

type TimeRange = '7d' | '30d' | '90d' | 'custom';

const generatePlayTrendData = (days: number) => {
  const data = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const baseFactor = 0.8 + Math.random() * 0.4;
    const views = Math.floor((80000 + Math.random() * 50000) * baseFactor);
    const completionRate = Math.floor(55 + Math.random() * 25);
    const bounceRate = Math.floor(20 + Math.random() * 20);
    data.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      views,
      completionRate,
      bounceRate,
    });
  }
  return data;
};

const generateRevenueData = (days: number) => {
  const weeks = Math.ceil(days / 7);
  const data = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const baseFactor = 0.85 + Math.random() * 0.3;
    const viewRevenue = Math.floor((3000 + Math.random() * 2000) * baseFactor);
    const adShare = Math.floor((2000 + Math.random() * 1500) * baseFactor);
    data.push({
      week: `第${weeks - i}周`,
      viewRevenue,
      adShare,
    });
  }
  return data;
};

const CHANNEL_COLORS = ['#3B82F6', '#8B5CF6', '#F59E0B', '#10B981', '#EC4899', '#EF4444', '#06B6D4', '#14B8A6'];

const PROVINCE_DATA = [
  { province: '广东', views: 1258000, percentage: 16.8, growth: 12.5 },
  { province: '江苏', views: 986000, percentage: 13.2, growth: 8.3 },
  { province: '浙江', views: 875000, percentage: 11.7, growth: 15.2 },
  { province: '山东', views: 723000, percentage: 9.6, growth: 6.8 },
  { province: '北京', views: 698000, percentage: 9.3, growth: 10.1 },
  { province: '上海', views: 652000, percentage: 8.7, growth: 7.9 },
  { province: '四川', views: 512000, percentage: 6.8, growth: 18.5 },
  { province: '湖北', views: 428000, percentage: 5.7, growth: 9.2 },
  { province: '河南', views: 396000, percentage: 5.3, growth: 4.6 },
  { province: '福建', views: 325000, percentage: 4.3, growth: 13.7 },
];

export default function CreatorAnalytics() {
  const { currentUser } = useAuthStore();
  const { videos } = useVideoStore();
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [dateRangeOpen, setDateRangeOpen] = useState(false);

  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 30;

  const trendData = useMemo(() => generatePlayTrendData(days), [days]);
  const revenueData = useMemo(() => generateRevenueData(days), [days]);

  const userVideos = useMemo(() => {
    const userId = currentUser?.id;
    return userId ? videos.filter((v) => v.creatorId === userId) : videos;
  }, [videos, currentUser]);

  const totalViews = useMemo(() => userVideos.reduce((s, v) => s + v.views, 0), [userVideos]);
  const totalLikes = useMemo(() => userVideos.reduce((s, v) => s + v.likes, 0), [userVideos]);

  const pieData = useMemo(() => {
    const channelViews: Record<string, number> = {};
    userVideos.forEach((v) => {
      const ch = v.channelName || '其他';
      channelViews[ch] = (channelViews[ch] || 0) + v.views;
    });
    const entries = Object.entries(channelViews);
    if (entries.length === 0) {
      return CHANNELS.slice(0, 5).map((c, i) => ({
        name: c.name,
        value: Math.floor(Math.random() * 500000) + 100000,
        color: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
      }));
    }
    return entries.map(([name, value], i) => ({
      name,
      value,
      color: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
    }));
  }, [userVideos]);

  const topVideos = useMemo(() => {
    const published = userVideos.filter((v) => v.status === 'published');
    const sorted = [...published].sort((a, b) => b.views - a.views).slice(0, 5);
    if (sorted.length >= 5) return sorted;
    return sorted;
  }, [userVideos]);

  const hotVideoColumns: DataTableColumn<Video>[] = [
    {
      key: 'rank',
      title: '排名',
      width: 60,
      render: (_: any, __: Video, index: number) => {
        const medals = ['text-amber-400', 'text-slate-300', 'text-amber-600'];
        return (
          <div className="flex items-center justify-center">
            {index < 3 ? (
              <Trophy className={cn('h-5 w-5', medals[index])} />
            ) : (
              <span className="text-sm font-bold text-slate-500">#{index + 1}</span>
            )}
          </div>
        );
      },
    },
    {
      key: 'title',
      title: '视频标题',
      render: (_: any, row: Video) => (
        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0 overflow-hidden rounded-lg border border-slate-700/50" style={{ width: 80, aspectRatio: '16 / 9' }}>
            <img src={row.coverUrl} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{row.title}</p>
            <p className="text-xs text-slate-500 mt-0.5">{row.channelName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'views',
      title: '播放量',
      width: 100,
      render: (value: number, row: Video) => (
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-200">{formatNumber(row.views)}</p>
          <div className="flex items-center justify-end gap-1 mt-0.5 text-[10px] text-emerald-400">
            <TrendingUp className="h-3 w-3" />
            {(Math.random() * 20 + 5).toFixed(1)}%
          </div>
        </div>
      ),
    },
    {
      key: 'likes',
      title: '点赞',
      width: 90,
      render: (_: any, row: Video) => (
        <p className="text-sm text-slate-300 text-right">{formatNumber(row.likes)}</p>
      ),
    },
    {
      key: 'revenue',
      title: '预估收益',
      width: 110,
      render: (_: any, row: Video) => (
        <p className="text-sm font-semibold text-emerald-400 text-right">
          {formatMoney(row.views * 0.015)}
        </p>
      ),
    },
  ];

  const avgWatchTime = Math.floor(userVideos.length > 0 ? 180 + Math.random() * 240 : 240);
  const newFans = Math.floor(totalLikes * 0.035 + 1200);
  const interactionRate = totalViews > 0 ? ((totalLikes / totalViews) * 100 + 1.5) : 4.2;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title">数据分析</h1>
        <p className="page-subtitle">深入了解您的内容表现，洞察观众行为，优化创作策略</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="glass-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <h3 className="section-title mb-0 text-base">时间范围</h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: '7d', label: '近7天' },
            { key: '30d', label: '近30天' },
            { key: '90d', label: '近90天' },
            { key: 'custom', label: '自定义' },
          ].map((opt) => (
            <motion.button
              key={opt.key}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setTimeRange(opt.key as TimeRange);
                if (opt.key === 'custom') setDateRangeOpen(!dateRangeOpen);
              }}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5',
                timeRange === opt.key
                  ? 'bg-gradient-brand text-white shadow-glow-brand'
                  : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-slate-200'
              )}
            >
              {opt.label}
              {opt.key === 'custom' && <ChevronDown className="h-3.5 w-3.5" />}
            </motion.button>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <StatCard
          title="总播放量"
          value={formatNumber(totalViews * (days / 30))}
          icon={Play}
          trend={18.5}
          trendLabel="较上周期"
          colorClass="brand"
          delay={0.05}
        />
        <StatCard
          title="平均观看时长"
          value={formatDuration(avgWatchTime)}
          icon={Clock}
          trend={7.2}
          trendLabel="较上周期"
          colorClass="accent"
          delay={0.1}
        />
        <StatCard
          title="新增粉丝"
          value={formatNumber(Math.floor(newFans * (days / 30)))}
          icon={Users}
          trend={12.8}
          trendLabel="较上周期"
          colorClass="success"
          delay={0.15}
        />
        <StatCard
          title="互动率"
          value={`${Math.min(interactionRate, 12).toFixed(1)}%`}
          icon={HeartHandshake}
          trend={3.4}
          trendLabel="较上周期"
          colorClass="warning"
          delay={0.2}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-card p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h3 className="section-title mb-0 flex items-center gap-2">
            <PlayCircle className="h-5 w-5 text-brand-400" />
            播放趋势分析
          </h3>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
              播放量
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              完播率
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
              跳出率
            </div>
          </div>
        </div>
        <div className="h-[340px] sm:h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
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
                tickFormatter={(v) => `${v}%`}
                domain={[0, 100]}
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
                formatter={(value: number, name: string) => {
                  const formatters: Record<string, (v: number) => string> = {
                    views: (v) => formatNumber(v),
                    completionRate: (v) => `${v}%`,
                    bounceRate: (v) => `${v}%`,
                  };
                  const labels: Record<string, string> = {
                    views: '播放量',
                    completionRate: '完播率',
                    bounceRate: '跳出率',
                  };
                  return [formatters[name]?.(value) ?? value, labels[name] ?? name];
                }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '12px' }}
                formatter={(value) => {
                  const labels: Record<string, string> = {
                    views: '播放量',
                    completionRate: '完播率',
                    bounceRate: '跳出率',
                  };
                  return <span className="text-slate-300 text-sm">{labels[value] ?? value}</span>;
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="views"
                name="views"
                stroke="#3B82F6"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, stroke: '#3B82F6', strokeWidth: 2, fill: '#0F172A' }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="completionRate"
                name="completionRate"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, stroke: '#10B981', strokeWidth: 2, fill: '#0F172A' }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="bounceRate"
                name="bounceRate"
                stroke="#EC4899"
                strokeWidth={2.5}
                dot={false}
                strokeDasharray="5 5"
                activeDot={{ r: 5, stroke: '#EC4899', strokeWidth: 2, fill: '#0F172A' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="glass-card p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h3 className="section-title mb-0 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-emerald-400" />
            收入分析（按周）
          </h3>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
              播放收入
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-accent-500" />
              广告分成
            </div>
          </div>
        </div>
        <div className="h-[280px] sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis
                dataKey="week"
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                axisLine={{ stroke: '#334155' }}
                tickLine={false}
              />
              <YAxis
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => formatMoney(v).replace('.00', '')}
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
                formatter={(value: number, name: string) => {
                  const labels: Record<string, string> = {
                    viewRevenue: '播放收入',
                    adShare: '广告分成',
                  };
                  return [formatMoney(value), labels[name] ?? name];
                }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '12px' }}
                formatter={(value) => {
                  const labels: Record<string, string> = {
                    viewRevenue: '播放收入',
                    adShare: '广告分成',
                  };
                  return <span className="text-slate-300 text-sm">{labels[value] ?? value}</span>;
                }}
              />
              <Bar
                dataKey="viewRevenue"
                name="viewRevenue"
                fill="#3B82F6"
                radius={[6, 6, 0, 0]}
                maxBarSize={40}
              />
              <Bar
                dataKey="adShare"
                name="adShare"
                fill="#06B6D4"
                radius={[6, 6, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="glass-card p-5 sm:p-6"
        >
          <h3 className="section-title flex items-center gap-2">
            <Layers className="h-5 w-5 text-violet-400" />
            频道来源占比
          </h3>
          <div className="h-[260px] sm:h-[300px]">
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
                  label={({ name, percent }) => (
                    <text fill="#94A3B8" fontSize={11}>
                      {`${name} ${(percent * 100).toFixed(0)}%`}
                    </text>
                  )}
                  labelLine={{ stroke: '#475569' }}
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
                  formatter={(value: number) => [formatNumber(value) + ' 播放', '数量']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {pieData.slice(0, 6).map((ch) => (
              <div key={ch.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: ch.color }}
                />
                <span className="text-xs text-slate-400 truncate">{ch.name}</span>
                <span className="ml-auto text-xs font-medium text-slate-300">
                  {formatNumber(ch.value)}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="glass-card p-5 sm:p-6"
        >
          <h3 className="section-title flex items-center gap-2">
            <MapPin className="h-5 w-5 text-accent-400" />
            观众地域分布 Top10
          </h3>
          <div className="space-y-2.5 mt-1 animate-stagger">
            {PROVINCE_DATA.map((item, idx) => (
              <motion.div
                key={item.province}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + idx * 0.04 }}
                className="group"
              >
                <div className="flex items-center gap-3 mb-1.5">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-slate-800/60 border border-slate-700/40 text-xs font-bold text-slate-400 flex-shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0 w-16">
                    <Eye className="h-3 w-3 text-slate-500" />
                    <span className="text-xs font-medium text-slate-300">{item.province}</span>
                  </div>
                  <div className="flex-1 h-2 overflow-hidden rounded-full bg-slate-800/60">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.percentage / 16.8) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.45 + idx * 0.05, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400"
                    />
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 text-right">
                    <span className="text-xs font-semibold text-slate-300 w-16">
                      {formatNumber(item.views)}
                    </span>
                    <div className="flex items-center gap-0.5 w-12 text-[10px] text-emerald-400">
                      <TrendingUp className="h-2.5 w-2.5" />
                      {item.growth.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="glass-card p-5 sm:p-6"
      >
        <h3 className="section-title flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-400" />
          热门视频 Top5
        </h3>
        {topVideos.length > 0 ? (
          <DataTable<Video>
            columns={hotVideoColumns}
            data={topVideos}
            rowKey="id"
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Megaphone className="h-12 w-12 text-slate-600 mb-3 opacity-40" />
            <p className="text-sm text-slate-500">暂无已发布的视频数据</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
