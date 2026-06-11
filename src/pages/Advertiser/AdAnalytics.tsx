import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import {
  Eye,
  MousePointerClick,
  BarChart3,
  DollarSign,
  Wallet,
  TrendingUp,
  Calendar,
  ChevronDown,
  Target,
  MapPin,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import DataTable from '@/components/ui/DataTable';
import { useAdStore } from '@/store/useAdStore';
import { formatMoney, formatNumber, formatPercent, formatDate } from '@/utils/format';
import { cn } from '@/lib/utils';

export default function AdAnalytics() {
  const [searchParams] = useSearchParams();
  const { campaigns, consumptions: storeConsumptions } = useAdStore();
  const initialCampaignId = searchParams.get('campaignId') || 'all';
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(initialCampaignId);
  const [campaignDropdownOpen, setCampaignDropdownOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: '2025-12-01',
    end: '2025-12-14',
  });

  const campaignOptions = useMemo(() => {
    return [
      { id: 'all', name: '全部投放计划' },
      ...campaigns.map((c) => ({ id: c.id, name: c.name })),
    ];
  }, [campaigns]);

  const selectedCampaignName =
    campaignOptions.find((c) => c.id === selectedCampaignId)?.name ?? '全部投放计划';

  const consumptions = useMemo(() => {
    let data = [...storeConsumptions];
    if (selectedCampaignId !== 'all') {
      data = data.filter((c) => c.campaignId === selectedCampaignId);
    }
    return data;
  }, [storeConsumptions, selectedCampaignId]);

  const totals = useMemo(() => {
    const totalImpressions = consumptions.reduce((sum, c) => sum + c.impressions, 0);
    const totalClicks = consumptions.reduce((sum, c) => sum + c.clicks, 0);
    const totalCost = consumptions.reduce((sum, c) => sum + c.cost, 0);
    const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const avgCpc = totalClicks > 0 ? totalCost / totalClicks : 0;
    const conversions = Math.floor(totalClicks * 0.08);
    const revenue = conversions * 298;
    const roi = totalCost > 0 ? ((revenue - totalCost) / totalCost) * 100 : 0;
    return {
      impressions: totalImpressions,
      clicks: totalClicks,
      ctr: avgCtr,
      cpc: avgCpc,
      cost: totalCost,
      roi,
      conversions,
      revenue,
    };
  }, [consumptions]);

  const dailyChartData = useMemo(() => {
    return consumptions.map((c) => ({
      date: formatDate(c.date).slice(5),
      消耗: Math.round(c.cost),
      CTR: Math.round(c.ctr * 10000) / 100,
      点击: c.clicks,
    }));
  }, [consumptions]);

  const heatmapData = useMemo(() => {
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    return days.map((day, dayIdx) =>
      hours.map((_, hourIdx) => {
        const baseFactor = Math.sin((hourIdx / 24) * Math.PI * 2 - Math.PI / 2) * 0.4 + 0.6;
        const weekendFactor = dayIdx >= 5 ? 1.2 : 1;
        const randomFactor = 0.7 + Math.random() * 0.5;
        return {
          day,
          hour: `${hourIdx}:00`,
          value: Math.round(baseFactor * weekendFactor * randomFactor * 100),
        };
      })
    );
  }, []);

  const regionData = useMemo(() => {
    const regions = [
      { name: '北京', value: 1256000 },
      { name: '上海', value: 1184000 },
      { name: '广州', value: 968000 },
      { name: '深圳', value: 892000 },
      { name: '杭州', value: 756000 },
      { name: '成都', value: 685000 },
      { name: '武汉', value: 612000 },
      { name: '南京', value: 548000 },
      { name: '西安', value: 486000 },
      { name: '重庆', value: 423000 },
    ];
    return regions.sort((a, b) => b.value - a.value);
  }, []);

  const regionColors = [
    '#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B',
    '#EF4444', '#EC4899', '#6366F1', '#14B8A6', '#F97316',
  ];

  const getHeatmapColor = (value: number) => {
    if (value < 20) return 'bg-slate-800/50';
    if (value < 40) return 'bg-brand-500/20';
    if (value < 60) return 'bg-brand-500/40';
    if (value < 80) return 'bg-accent-500/50';
    return 'bg-accent-500/80';
  };

  const campaignCompareData = useMemo(() => {
    return campaigns.filter((c) => c.impressions > 0).map((c) => {
      const campaignConsumptions = storeConsumptions.filter((x) => x.campaignId === c.id);
      const totalCost = campaignConsumptions.reduce((sum, x) => sum + x.cost, 0) || c.consumed;
      const conversions = Math.floor(c.clicks * (0.05 + Math.random() * 0.08));
      return {
        id: c.id,
        name: c.name,
        imageUrl: c.creative.imageUrl,
        impressions: c.impressions,
        clicks: c.clicks,
        cost: totalCost,
        ctr: c.ctr * 100,
        conversions,
        cvr: c.clicks > 0 ? (conversions / c.clicks) * 100 : 0,
        cpa: conversions > 0 ? totalCost / conversions : 0,
        status: c.status,
      };
    });
  }, [campaigns, storeConsumptions]);

  const columns = [
    {
      key: 'campaign',
      title: '投放计划',
      width: 260,
      render: (_: any, row: any) => (
        <div className="flex items-start gap-3">
          <img
            src={row.imageUrl}
            alt={row.name}
            className="h-12 w-20 rounded-lg object-cover border border-slate-700/50 flex-shrink-0"
          />
          <div className="min-w-0">
            <p className="font-medium text-white text-sm line-clamp-2 leading-snug">{row.name}</p>
            <p className="text-xs text-slate-500 mt-1">
              {row.id.toUpperCase()}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'impressions',
      title: '曝光',
      width: 110,
      render: (_: any, row: any) => (
        <span className="text-sm font-medium text-slate-200">{formatNumber(row.impressions)}</span>
      ),
    },
    {
      key: 'clicks',
      title: '点击',
      width: 100,
      render: (_: any, row: any) => (
        <span className="text-sm font-medium text-slate-200">{formatNumber(row.clicks)}</span>
      ),
    },
    {
      key: 'ctr',
      title: 'CTR',
      width: 100,
      render: (_: any, row: any) => (
        <span className={cn(
          'text-sm font-medium',
          row.ctr >= 4 ? 'text-emerald-400' : row.ctr >= 2 ? 'text-accent-400' : 'text-slate-300'
        )}>
          {formatPercent(row.ctr)}
        </span>
      ),
    },
    {
      key: 'cost',
      title: '消耗',
      width: 120,
      render: (_: any, row: any) => (
        <span className="text-sm font-medium text-amber-400">{formatMoney(row.cost)}</span>
      ),
    },
    {
      key: 'conversions',
      title: '转化',
      width: 100,
      render: (_: any, row: any) => (
        <span className="text-sm font-medium text-brand-400">{formatNumber(row.conversions)}</span>
      ),
    },
    {
      key: 'cvr',
      title: 'CVR',
      width: 100,
      render: (_: any, row: any) => (
        <span className="text-sm font-medium text-violet-400">{formatPercent(row.cvr)}</span>
      ),
    },
    {
      key: 'cpa',
      title: 'CPA',
      width: 110,
      render: (_: any, row: any) => (
        <span className="text-sm font-medium text-slate-300">{formatMoney(row.cpa)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div>
          <h1 className="page-title">投放分析</h1>
          <p className="page-subtitle">多维度数据分析，优化广告投放策略</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="relative w-full sm:w-72">
            <button
              onClick={() => setCampaignDropdownOpen(!campaignDropdownOpen)}
              className="input-base w-full flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Target className="h-4 w-4 text-accent-400 flex-shrink-0" />
                <span className="font-medium truncate">{selectedCampaignName}</span>
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-slate-500 transition-transform flex-shrink-0',
                  campaignDropdownOpen && 'rotate-180'
                )}
              />
            </button>
            {campaignDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 z-20 max-h-80 overflow-y-auto rounded-xl border border-slate-700 bg-slate-800/95 backdrop-blur-xl shadow-xl"
              >
                {campaignOptions.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCampaignId(c.id);
                      setCampaignDropdownOpen(false);
                    }}
                    className={cn(
                      'w-full px-4 py-2.5 text-left text-sm transition-colors',
                      selectedCampaignId === c.id
                        ? 'bg-accent-500/15 text-accent-400'
                        : 'text-slate-300 hover:bg-slate-700/50'
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange((d) => ({ ...d, start: e.target.value }))}
                className="input-base pl-9 w-40"
              />
            </div>
            <span className="text-slate-600">~</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange((d) => ({ ...d, end: e.target.value }))}
              className="input-base w-40"
            />
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 animate-stagger">
        <StatCard
          title="总曝光"
          value={formatNumber(totals.impressions)}
          icon={Eye}
          trend={18.7}
          trendLabel="环比"
          colorClass="brand"
        />
        <StatCard
          title="总点击"
          value={formatNumber(totals.clicks)}
          icon={MousePointerClick}
          trend={12.3}
          trendLabel="环比"
          colorClass="accent"
        />
        <StatCard
          title="CTR"
          value={formatPercent(totals.ctr)}
          icon={BarChart3}
          trend={3.5}
          trendLabel="环比"
          colorClass="success"
        />
        <StatCard
          title="CPC均价"
          value={formatMoney(totals.cpc)}
          icon={DollarSign}
          trend={-5.2}
          trendLabel="环比"
          colorClass="warning"
        />
        <StatCard
          title="总消耗"
          value={formatMoney(totals.cost)}
          icon={Wallet}
          trend={15.8}
          trendLabel="环比"
          colorClass="info"
        />
        <StatCard
          title="ROI"
          value={formatPercent(totals.roi)}
          icon={TrendingUp}
          trend={22.4}
          trendLabel="环比"
          colorClass={totals.roi >= 100 ? 'success' : totals.roi >= 50 ? 'brand' : 'danger'}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-card-hover p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h3 className="section-title mb-0">每日消耗与 CTR 趋势</h3>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gradient-brand" />
              <span className="text-slate-400">消耗金额 (¥)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="text-slate-400">CTR (%)</span>
            </div>
          </div>
        </div>
        <div className="h-[340px] sm:h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={dailyChartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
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
                tickFormatter={(v) => formatMoney(v)}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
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
                  if (name === '消耗') return [formatMoney(value), name];
                  if (name === 'CTR') return [`${value.toFixed(2)}%`, name];
                  return [formatNumber(value), name];
                }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '12px' }}
                formatter={(value) => <span className="text-slate-300 text-sm">{value}</span>}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="消耗"
                stroke="#3B82F6"
                strokeWidth={2.5}
                fill="url(#costGrad)"
                dot={false}
                activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2, fill: '#0F172A' }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="CTR"
                stroke="#F59E0B"
                strokeWidth={3}
                dot={{ r: 4, stroke: '#F59E0B', strokeWidth: 2, fill: '#0F172A' }}
                activeDot={{ r: 6, stroke: '#F59E0B', strokeWidth: 2, fill: '#0F172A' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="lg:col-span-3 glass-card-hover p-5 sm:p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="section-title mb-0 flex items-center gap-2">
              <Target className="h-5 w-5 text-accent-400" />
              时段分布热力图
            </h3>
            <span className="text-xs text-slate-500">点击量分布 · 24h × 7天</span>
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              <div className="flex">
                <div className="w-12 flex-shrink-0" />
                <div className="flex-1 grid grid-cols-24 gap-0.5">
                  {Array.from({ length: 24 }, (_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'text-[10px] text-center text-slate-500 py-1',
                        i % 3 !== 0 && 'opacity-0'
                      )}
                    >
                      {i}h
                    </div>
                  ))}
                </div>
              </div>
              {heatmapData.map((dayData, dayIdx) => (
                <div key={dayIdx} className="flex items-center my-0.5">
                  <div className="w-12 flex-shrink-0 text-xs text-slate-400 pr-2 text-right">
                    {dayData[0].day}
                  </div>
                  <div className="flex-1 grid grid-cols-24 gap-0.5">
                    {dayData.map((cell, hourIdx) => (
                      <motion.div
                        key={hourIdx}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          duration: 0.2,
                          delay: (dayIdx * 24 + hourIdx) * 0.003,
                        }}
                        whileHover={{ scale: 1.4, zIndex: 10 }}
                        className={cn(
                          'aspect-square rounded-sm cursor-pointer transition-all relative group',
                          getHeatmapColor(cell.value)
                        )}
                        title={`${cell.day} ${cell.hour}: ${cell.value} 点击`}
                      >
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[10px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                          {cell.day} {cell.hour}
                          <br />
                          <span className="text-accent-400 font-semibold">{cell.value} 点击</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-end gap-2 mt-4">
                <span className="text-[10px] text-slate-500">低</span>
                {['bg-slate-800/50', 'bg-brand-500/20', 'bg-brand-500/40', 'bg-accent-500/50', 'bg-accent-500/80'].map((c, i) => (
                  <div key={i} className={cn('h-3 w-6 rounded-sm', c)} />
                ))}
                <span className="text-[10px] text-slate-500">高</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="lg:col-span-2 glass-card-hover p-5 sm:p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="section-title mb-0 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-violet-400" />
              地域 Top 10
            </h3>
            <span className="text-xs text-slate-500">按曝光量排序</span>
          </div>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={regionData}
                layout="vertical"
                margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                  tickFormatter={(v) => formatNumber(v)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                  width={42}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    backdropFilter: 'blur(10px)',
                    color: '#E2E8F0',
                  }}
                  formatter={(value: number) => [formatNumber(value) + ' 曝光', '曝光量']}
                  labelStyle={{ color: '#E2E8F0', fontWeight: 600 }}
                  cursor={{ fill: 'rgba(59,130,246,0.1)' }}
                />
                <Bar
                  dataKey="value"
                  radius={[0, 6, 6, 0]}
                  barSize={18}
                  label={{
                    position: 'right',
                    fill: '#94A3B8',
                    fontSize: 10,
                    formatter: (v: number) => formatNumber(v),
                  }}
                >
                  {regionData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={regionColors[index % regionColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="glass-card-hover p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="section-title mb-0 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-brand-400" />
            计划效果对比
          </h3>
          <span className="text-xs text-slate-500">
            共 <span className="text-slate-300 font-medium">{campaignCompareData.length}</span> 个投放计划
          </span>
        </div>
        <DataTable
          columns={columns}
          data={campaignCompareData}
          rowKey="id"
          emptyText="暂无投放数据"
        />
      </motion.div>
    </div>
  );
}
