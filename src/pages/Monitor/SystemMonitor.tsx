import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Server,
  Cpu,
  HardDrive,
  Wifi,
  Zap,
  X,
  Settings,
  AlertTriangle,
  ChevronRight,
  Globe,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import { useSystemStore } from '@/store/useSystemStore';
import StatusBadge, { type ServerStatus } from '@/components/ui/StatusBadge';
import type { ServerNode } from '@/types';
import { MOCK_SERVER_NODES } from '@/mocks/data';
import { cn } from '@/lib/utils';
import { formatBandwidth, formatDate, formatNumber, formatPercent } from '@/utils/format';

interface AlertRecord {
  id: string;
  time: string;
  serverName: string;
  type: 'CPU' | 'Memory' | 'Bandwidth' | 'Offline';
  threshold: number;
  currentValue: number;
  level: 'warning' | 'critical';
  status: 'pending' | 'processing' | 'resolved';
}

const MOCK_ALERTS: AlertRecord[] = [
  {
    id: 'a001',
    time: '2025-12-10T14:20:00Z',
    serverName: 'CDN节点-D01',
    type: 'CPU',
    threshold: 85,
    currentValue: 96,
    level: 'critical',
    status: 'pending',
  },
  {
    id: 'a002',
    time: '2025-12-10T14:15:00Z',
    serverName: 'CDN节点-D01',
    type: 'Memory',
    threshold: 85,
    currentValue: 92,
    level: 'critical',
    status: 'processing',
  },
  {
    id: 'a003',
    time: '2025-12-09T22:15:00Z',
    serverName: '数据库服务器-E01',
    type: 'Offline',
    threshold: 0,
    currentValue: 0,
    level: 'critical',
    status: 'processing',
  },
  {
    id: 'a004',
    time: '2025-12-10T13:45:00Z',
    serverName: '转码服务器-B03',
    type: 'CPU',
    threshold: 80,
    currentValue: 82,
    level: 'warning',
    status: 'resolved',
  },
  {
    id: 'a005',
    time: '2025-12-10T12:30:00Z',
    serverName: 'CDN节点-D01',
    type: 'Bandwidth',
    threshold: 10000,
    currentValue: 9500,
    level: 'warning',
    status: 'resolved',
  },
  {
    id: 'a006',
    time: '2025-12-10T11:00:00Z',
    serverName: '转码服务器-B03',
    type: 'Memory',
    threshold: 85,
    currentValue: 78,
    level: 'warning',
    status: 'resolved',
  },
];

const statusColors: Record<ServerStatus, { dot: string; text: string; bg: string; border: string }> = {
  online: {
    dot: 'bg-emerald-400',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
  },
  warning: {
    dot: 'bg-amber-400',
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
  },
  critical: {
    dot: 'bg-red-500',
    text: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/50',
  },
  offline: {
    dot: 'bg-slate-500',
    text: 'text-slate-400',
    bg: 'bg-slate-500/10',
    border: 'border-slate-600/50',
  },
};

const statusLabels: Record<ServerStatus, string> = {
  online: '运行正常',
  warning: '负载偏高',
  critical: '严重告警',
  offline: '离线',
};

const typeColors: Record<string, string> = {
  CPU: '#3B82F6',
  Memory: '#8B5CF6',
  Bandwidth: '#06B6D4',
};

export default function SystemMonitor() {
  const { servers, fetchServers, fetchMonitorLogs } = useSystemStore();
  const [allServers, setAllServers] = useState<ServerNode[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [alerts, setAlerts] = useState<AlertRecord[]>(MOCK_ALERTS);

  const [thresholds, setThresholds] = useState({
    cpu: 85,
    memory: 85,
    bandwidth: 80,
  });

  const [bandwidthData, setBandwidthData] = useState(() => {
    const data = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 60000);
      const base = 6000;
      const variation = Math.sin(i / 3) * 1500 + (Math.random() - 0.5) * 1000;
      data.push({
        time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
        bandwidth: Math.max(2000, Math.round(base + variation)),
        threshold: 10000,
      });
    }
    return data;
  });

  useEffect(() => {
    const load = async () => {
      await fetchServers();
      await fetchMonitorLogs();
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (servers.length > 0) {
      setAllServers(servers);
    } else {
      setAllServers(MOCK_SERVER_NODES);
    }
  }, [servers]);

  useEffect(() => {
    const interval = setInterval(() => {
      setBandwidthData((prev) => {
        const newData = prev.slice(1);
        const now = new Date();
        const last = prev[prev.length - 1]?.bandwidth ?? 6000;
        const newPoint = {
          time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
          bandwidth: Math.max(2000, Math.min(12000, Math.round(last + (Math.random() - 0.5) * 800))),
          threshold: 10000,
        };
        return [...newData, newPoint];
      });

      setAllServers((prev) =>
        prev.map((s) => {
          if (s.status === 'offline') return s;
          const base = s.status === 'critical' ? 90 : s.status === 'warning' ? 75 : 45;
          return {
            ...s,
            cpuUsage: Math.min(100, Math.max(10, Math.round(base + (Math.random() - 0.5) * 15))),
            memoryUsage: Math.min(100, Math.max(10, Math.round(base + (Math.random() - 0.5) * 10))),
            bandwidthIn: Math.max(
              100,
              Math.round((s.bandwidthIn || 1000) + (Math.random() - 0.5) * 300)
            ),
            bandwidthOut: Math.max(
              100,
              Math.round((s.bandwidthOut || 1000) + (Math.random() - 0.5) * 300)
            ),
          };
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const metrics = useMemo(() => {
    const onlineServers = allServers.filter(
      (s) => s.status === 'online' || s.status === 'warning' || s.status === 'critical'
    ).length;
    const totalBW = allServers.reduce((sum, s) => sum + (s.bandwidthOut ?? 0), 0);
    const avgCpu =
      allServers.length > 0
        ? Math.round(
            allServers.reduce((sum, s) => sum + s.cpuUsage, 0) / allServers.filter(s => s.status !== 'offline').length
          )
        : 0;
    const avgMem =
      allServers.length > 0
        ? Math.round(
            allServers.reduce((sum, s) => sum + s.memoryUsage, 0) / allServers.filter(s => s.status !== 'offline').length
          )
        : 0;
    return {
      totalBW,
      avgCpu,
      avgMem,
      onlineServers,
      qps: 42850,
    };
  }, [allServers]);

  const heatmapData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    return hours.map((hour) => {
      const row: Record<string, number | string> = { hour: `${hour}:00` };
      allServers.forEach((s) => {
        const baseLoad = s.status === 'offline' ? 0 : 40 + (s.cpuUsage * 0.2);
        const timeVariation =
          Math.sin(((hour - 6) / 24) * Math.PI * 2) * 25 + (Math.random() - 0.5) * 10;
        row[s.name] = Math.max(0, Math.min(100, Math.round(baseLoad + timeVariation)));
      });
      return row;
    });
  }, [allServers]);

  const lastPoint = bandwidthData[bandwidthData.length - 1];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
      >
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Activity className="h-7 w-7 text-accent-400" />
            系统监控中心
          </h1>
          <p className="page-subtitle mb-0">
            实时监控服务器运行状态、带宽流量和系统预警
          </p>
        </div>
        <button
          onClick={() => setShowSettings(true)}
          className="btn-secondary self-start"
        >
          <Settings className="h-4 w-4" />
          阈值设置
        </button>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 animate-stagger">
        {[
          {
            title: '总带宽',
            value: formatBandwidth(metrics.totalBW * 2.5),
            icon: Wifi,
            color: 'accent',
            pulse: metrics.totalBW > 15000,
          },
          {
            title: 'CPU 平均',
            value: formatPercent(metrics.avgCpu),
            icon: Cpu,
            color: metrics.avgCpu > 80 ? 'danger' : 'brand',
            pulse: metrics.avgCpu > 80,
          },
          {
            title: '内存平均',
            value: formatPercent(metrics.avgMem),
            icon: HardDrive,
            color: metrics.avgMem > 80 ? 'danger' : 'info',
            pulse: metrics.avgMem > 80,
          },
          {
            title: '在线服务器',
            value: `${metrics.onlineServers}/${allServers.length}`,
            icon: Server,
            color: metrics.onlineServers < allServers.length ? 'warning' : 'success',
            pulse: metrics.onlineServers < allServers.length,
          },
          {
            title: '请求 QPS',
            value: formatNumber(metrics.qps),
            icon: Zap,
            color: 'brand',
            pulse: true,
          },
        ].map((m, idx) => {
          const colorMap: Record<string, string> = {
            brand: 'text-brand-400 border-brand-500/30 bg-brand-500/10',
            accent: 'text-accent-400 border-accent-500/30 bg-accent-500/10',
            success: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
            warning: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
            danger: 'text-red-400 border-red-500/30 bg-red-500/10',
            info: 'text-violet-400 border-violet-500/30 bg-violet-500/10',
          };
          return (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className={cn(
                'glass-card-hover p-4 sm:p-5 relative overflow-hidden',
                m.pulse && 'animate-glow-pulse'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-slate-400">{m.title}</p>
                  <motion.p
                    key={m.value}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                      'mt-1.5 text-xl sm:text-2xl font-display font-bold',
                      colorMap[m.color].split(' ')[0]
                    )}
                  >
                    {m.value}
                  </motion.p>
                </div>
                <div
                  className={cn(
                    'flex h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-xl border',
                    colorMap[m.color]
                  )}
                >
                  <m.icon
                    className={cn(
                      'h-4 w-4 sm:h-5 sm:w-5',
                      m.pulse && 'animate-pulse-slow'
                    )}
                  />
                </div>
              </div>
              {m.pulse && (
                <div
                  className={cn(
                    'absolute top-2 right-2 h-2 w-2 rounded-full animate-ping',
                    m.color === 'danger'
                      ? 'bg-red-500'
                      : m.color === 'warning'
                      ? 'bg-amber-400'
                      : 'bg-accent-400'
                  )}
                />
              )}
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="glass-card-hover p-5 sm:p-6"
      >
        <h3 className="section-title mb-4 flex items-center gap-2">
          <Server className="h-5 w-5 text-brand-400" />
          服务器节点
          <span className="ml-2 px-2 py-0.5 rounded-md text-xs bg-slate-700/50 text-slate-400 font-normal">
            共 {allServers.length} 台
          </span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allServers.map((server, idx) => {
            const sc = statusColors[server.status];
            const bw = (server.bandwidthIn + server.bandwidthOut) / 2;
            const bwPct = Math.min(100, (bw / (server.threshold?.bandwidth || 10000)) * 100);
            const isAlert =
              server.status === 'critical' || server.status === 'warning';
            const cpuOver = server.cpuUsage >= (server.threshold?.cpu || 85);
            const memOver = server.memoryUsage >= (server.threshold?.memory || 90);
            const bwOver = bwPct >= thresholds.bandwidth;

            return (
              <motion.div
                key={server.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 + idx * 0.05 }}
                className={cn(
                  'relative p-4 rounded-2xl border bg-slate-800/40 backdrop-blur-xl',
                  'transition-all duration-300 hover:bg-slate-800/60',
                  isAlert && 'animate-pulse-slow',
                  server.status === 'critical' &&
                    'border-red-500/60 bg-red-500/5 shadow-[0_0_30px_-10px_rgba(239,68,68,0.5)]',
                  server.status === 'warning' &&
                    'border-amber-500/50 bg-amber-500/5 shadow-[0_0_30px_-10px_rgba(245,158,11,0.4)]',
                  !isAlert && 'border-slate-700/50 hover:border-slate-600'
                )}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-xl border',
                        sc.bg,
                        sc.border
                      )}
                    >
                      <Server className={cn('h-5 w-5', sc.text)} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate text-sm sm:text-base">
                        {server.name}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Globe className="h-3 w-3" />
                        <span className="truncate">{server.region}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span
                      className={cn(
                        'h-2.5 w-2.5 rounded-full',
                        sc.dot,
                        (server.status === 'online' || isAlert) && 'animate-pulse'
                      )}
                    />
                    <span className={cn('text-xs font-medium', sc.text)}>
                      {statusLabels[server.status]}
                    </span>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 mb-1.5 font-mono truncate">
                  {server.ip}
                </div>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Cpu className="h-3 w-3" />
                        CPU
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          cpuOver ? 'text-red-400' : 'text-slate-300'
                        )}
                      >
                        {server.cpuUsage}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden">
                      <motion.div
                        className={cn(
                          'h-full rounded-full',
                          cpuOver
                            ? 'bg-gradient-to-r from-red-500 to-red-400'
                            : 'bg-gradient-to-r from-brand-500 to-brand-400'
                        )}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, server.cpuUsage)}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-400 flex items-center gap-1">
                        <HardDrive className="h-3 w-3" />
                        内存
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          memOver ? 'text-red-400' : 'text-slate-300'
                        )}
                      >
                        {server.memoryUsage}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden">
                      <motion.div
                        className={cn(
                          'h-full rounded-full',
                          memOver
                            ? 'bg-gradient-to-r from-red-500 to-red-400'
                            : 'bg-gradient-to-r from-violet-500 to-violet-400'
                        )}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, server.memoryUsage)}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Wifi className="h-3 w-3" />
                        带宽
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          bwOver ? 'text-red-400' : 'text-slate-300'
                        )}
                      >
                        {formatBandwidth(bw * 1.2)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden">
                      <motion.div
                        className={cn(
                          'h-full rounded-full',
                          bwOver
                            ? 'bg-gradient-to-r from-red-500 to-red-400'
                            : 'bg-gradient-to-r from-accent-500 to-accent-400'
                        )}
                        initial={{ width: 0 }}
                        animate={{ width: `${bwPct}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0 flex items-center gap-2">
              <Wifi className="h-5 w-5 text-accent-400" />
              实时带宽趋势
            </h3>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs text-slate-400">实时</span>
            </div>
          </div>

          <div className="h-[280px] sm:h-[320px] -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={bandwidthData}
                margin={{ top: 10, right: 10, left: -5, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="bwGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey="time"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                  interval={4}
                />
                <YAxis
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatBandwidth(v * 10)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    backdropFilter: 'blur(10px)',
                    color: '#E2E8F0',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [formatBandwidth(value * 10), '带宽']}
                />
                <ReferenceLine
                  y={1000}
                  stroke="#EF4444"
                  strokeDasharray="5 5"
                  strokeWidth={1.5}
                  label={{
                    value: '阈值 10 Gbps',
                    position: 'right',
                    fill: '#EF4444',
                    fontSize: 10,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="bandwidth"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  fill="url(#bwGrad)"
                  dot={(props: any) => {
                    const { cx, cy, payload, index } = props;
                    if (index === bandwidthData.length - 1 && payload) {
                      return (
                        <g>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={10}
                            fill="#06B6D4"
                            fillOpacity={0.2}
                          >
                            <animate
                              attributeName="r"
                              values="8;14;8"
                              dur="2s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="fill-opacity"
                              values="0.3;0.1;0.3"
                              dur="2s"
                              repeatCount="indefinite"
                            />
                          </circle>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={5}
                            fill="#06B6D4"
                            stroke="#0F172A"
                            strokeWidth={2}
                          />
                        </g>
                      );
                    }
                    return null;
                  }}
                  activeDot={{ r: 5, stroke: '#06B6D4', strokeWidth: 2, fill: '#0F172A' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <h3 className="section-title mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-warning" />
            服务器负载热力图
          </h3>

          <div className="h-[280px] sm:h-[320px] overflow-x-auto -mx-2 px-2">
            <div className="min-w-[500px] h-full flex flex-col">
              <div className="flex gap-1 mb-2 ml-14">
                {allServers.map((s) => (
                  <div
                    key={s.name}
                    className="flex-1 text-center text-[10px] text-slate-400 truncate px-0.5"
                    title={s.name}
                  >
                    {s.name.split('-')[0]}
                  </div>
                ))}
              </div>
              <div className="flex-1 overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/30 p-1.5">
                <div className="h-full flex flex-col gap-0.5">
                  {heatmapData.map((row, rIdx) => (
                    <motion.div
                      key={rIdx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.45 + rIdx * 0.02 }}
                      className="flex gap-0.5 flex-1"
                    >
                      <div className="w-12 flex-shrink-0 flex items-center justify-center text-[9px] text-slate-500 font-mono pr-1">
                        {row.hour}
                      </div>
                      {allServers.map((s) => {
                        const value = Number(row[s.name] ?? 0);
                        let bg = 'bg-slate-800/40';
                        if (value >= 90) bg = 'bg-red-500';
                        else if (value >= 75) bg = 'bg-orange-500';
                        else if (value >= 60) bg = 'bg-amber-500';
                        else if (value >= 45) bg = 'bg-yellow-500';
                        else if (value >= 30) bg = 'bg-emerald-500';
                        else if (value > 0) bg = 'bg-emerald-700';

                        const opacity = value === 0 ? 0.2 : Math.max(0.55, value / 100);

                        return (
                          <motion.div
                            key={s.name}
                            className={cn(
                              'flex-1 rounded-[3px] transition-all duration-300 cursor-pointer',
                              'hover:ring-1 hover:ring-white/30 hover:scale-[1.1]',
                              bg
                            )}
                            style={{ opacity }}
                            title={`${row.hour} | ${s.name}: ${value}%`}
                            whileHover={{ scale: 1.15 }}
                          />
                        );
                      })}
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between mt-2 px-14">
                <div className="flex items-center gap-1 text-[10px] text-slate-500">
                  <span>低</span>
                  <div className="flex gap-0.5">
                    <div className="h-2 w-5 rounded-sm bg-slate-800/60" />
                    <div className="h-2 w-5 rounded-sm bg-emerald-700" />
                    <div className="h-2 w-5 rounded-sm bg-emerald-500" />
                    <div className="h-2 w-5 rounded-sm bg-amber-500" />
                    <div className="h-2 w-5 rounded-sm bg-orange-500" />
                    <div className="h-2 w-5 rounded-sm bg-red-500" />
                  </div>
                  <span>高</span>
                </div>
                <span className="text-[10px] text-slate-500">CPU 负载百分比</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.45 }}
        className="glass-card-hover p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="section-title mb-0 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-danger" />
            预警记录
            <span className="ml-1 px-2 py-0.5 rounded-md text-xs bg-red-500/15 text-red-400 border border-red-500/30 font-normal">
              {alerts.filter((a) => a.status === 'pending').length} 待处理
            </span>
          </h3>
          <button className="btn-ghost text-xs border border-slate-700 !px-3 !py-1.5">
            查看全部
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="w-full overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-800/40 overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="bg-slate-800/60">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  时间
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  服务器
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  类型
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  阈值 / 当前
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  级别
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                  处理状态
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="wait">
                {alerts.slice(0, 8).map((alert, idx) => (
                  <motion.tr
                    key={alert.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: 0.5 + idx * 0.03 }}
                    className={cn(
                      'border-b border-slate-800/50 transition-colors',
                      idx % 2 === 1 && 'bg-slate-800/20',
                      'hover:bg-slate-700/30'
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-sm text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {formatDate(alert.time)}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 ml-5">
                        {new Date(alert.time).toLocaleTimeString('zh-CN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Server className="h-4 w-4 text-brand-400" />
                        <span className="text-sm font-medium text-white">{alert.serverName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${typeColors[alert.type]}22`,
                          color: typeColors[alert.type],
                          border: `1px solid ${typeColors[alert.type]}44`,
                        }}
                      >
                        {alert.type === 'CPU' && <Cpu className="h-3 w-3" />}
                        {alert.type === 'Memory' && <HardDrive className="h-3 w-3" />}
                        {alert.type === 'Bandwidth' && <Wifi className="h-3 w-3" />}
                        {alert.type === 'Offline' && <X className="h-3 w-3" />}
                        {alert.type === 'Offline' ? '离线' : alert.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">阈值</span>
                        <span className="text-xs font-medium text-slate-400">
                          {alert.type === 'Offline'
                            ? '-'
                            : alert.type === 'Bandwidth'
                            ? formatBandwidth(alert.threshold * 10)
                            : `${alert.threshold}%`}
                        </span>
                        <ArrowRight className="h-3 w-3 text-slate-600" />
                        <span
                          className={cn(
                            'text-xs font-bold',
                            alert.level === 'critical' ? 'text-red-400' : 'text-amber-400'
                          )}
                        >
                          {alert.type === 'Offline'
                            ? '已断连'
                            : alert.type === 'Bandwidth'
                            ? formatBandwidth(alert.currentValue * 10)
                            : `${alert.currentValue}%`}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'badge',
                          alert.level === 'critical'
                            ? 'bg-red-500/15 text-red-400 border-red-500/30'
                            : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                        )}
                      >
                        {alert.level === 'critical' ? '严重' : '警告'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className={cn(
                          'inline-flex items-center gap-1.5 text-sm font-medium',
                          alert.status === 'resolved'
                            ? 'text-emerald-400'
                            : alert.status === 'processing'
                            ? 'text-accent-400'
                            : 'text-amber-400'
                        )}
                      >
                        {alert.status === 'pending' && (
                          <>
                            <AlertTriangle className="h-4 w-4 animate-pulse" />
                            待处理
                          </>
                        )}
                        {alert.status === 'processing' && (
                          <>
                            <Activity className="h-4 w-4 animate-pulse" />
                            处理中
                          </>
                        )}
                        {alert.status === 'resolved' && (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            已解决
                          </>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.div>

      <AnimatePresence>
        {showSettings && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm"
              onClick={() => setShowSettings(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 shadow-2xl"
            >
              <div className="h-full bg-slate-900/98 backdrop-blur-xl border-l border-slate-700/50 flex flex-col">
                <div className="flex items-center justify-between px-6 py-5 border-b border-slate-700/50">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-white flex items-center gap-2">
                      <Settings className="h-5 w-5 text-brand-400" />
                      阈值设置
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">调整监控告警触发条件</p>
                  </div>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {[
                    {
                      key: 'cpu',
                      label: 'CPU 使用率阈值',
                      icon: Cpu,
                      color: 'text-brand-400',
                      min: 50,
                      max: 100,
                      unit: '%',
                    },
                    {
                      key: 'memory',
                      label: '内存使用率阈值',
                      icon: HardDrive,
                      color: 'text-violet-400',
                      min: 50,
                      max: 100,
                      unit: '%',
                    },
                    {
                      key: 'bandwidth',
                      label: '带宽占用阈值',
                      icon: Wifi,
                      color: 'text-accent-400',
                      min: 50,
                      max: 100,
                      unit: '%',
                    },
                  ].map((item) => (
                    <div key={item.key} className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/40">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <item.icon className={cn('h-4 w-4', item.color)} />
                          <span className="text-sm font-medium text-white">{item.label}</span>
                        </div>
                        <span className={cn('text-lg font-bold font-display', item.color)}>
                          {thresholds[item.key as keyof typeof thresholds]}
                          {item.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={item.min}
                        max={item.max}
                        value={thresholds[item.key as keyof typeof thresholds]}
                        onChange={(e) =>
                          setThresholds((prev) => ({
                            ...prev,
                            [item.key]: parseInt(e.target.value),
                          }))
                        }
                        className="w-full h-2 rounded-full appearance-none bg-slate-700 cursor-pointer accent-brand-500"
                      />
                      <div className="flex justify-between mt-1.5 text-[10px] text-slate-500">
                        <span>{item.min}{item.unit}</span>
                        <span>{item.max}{item.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-6 py-5 border-t border-slate-700/50 flex gap-3">
                  <button
                    onClick={() => setShowSettings(false)}
                    className="btn-secondary flex-1"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      setShowSettings(false);
                    }}
                    className="btn-primary flex-1"
                  >
                    保存设置
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
