import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  CheckCircle,
  XCircle,
  TrendingUp,
  Search,
  Filter,
  Clock,
  User,
  Play,
  Eye,
  CheckSquare,
  Square,
  AlertTriangle,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import DataTable from '@/components/ui/DataTable';
import type { DataTableColumn } from '@/components/ui/DataTable';
import { useVideoStore } from '@/store/useVideoStore';
import { useAuditStore } from '@/store/useAuditStore';
import { CHANNELS, AUDIT_FLAG_LABELS } from '@/utils/constants';
import {
  formatDuration,
  formatDateTime,
  formatPercent,
  truncateText,
} from '@/utils/format';
import { cn } from '@/lib/utils';
import type { Video, AIFlag } from '@/types';

const MOCK_AI_SCORES: Record<string, number> = {
  'v-002': 72,
  'v-010': 65,
  'v-014': 88,
};

const MOCK_AI_FLAGS: Record<string, AIFlag[]> = {
  'v-002': [
    { type: 'copyright', typeLabel: AUDIT_FLAG_LABELS.copyright, confidence: 0.78, timestamp: 45, severity: 'medium' },
    { type: 'audio_spam', typeLabel: AUDIT_FLAG_LABELS.audio_spam, confidence: 0.65, timestamp: 120, severity: 'low' },
  ],
  'v-010': [
    { type: 'violence', typeLabel: AUDIT_FLAG_LABELS.violence, confidence: 0.82, timestamp: 78, severity: 'high' },
    { type: 'politics', typeLabel: AUDIT_FLAG_LABELS.politics, confidence: 0.71, timestamp: 210, severity: 'high' },
  ],
  'v-014': [
    { type: 'nude', typeLabel: AUDIT_FLAG_LABELS.nude, confidence: 0.91, timestamp: 33, severity: 'high' },
  ],
};

const SEVERITY_COLORS: Record<string, string> = {
  low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  high: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-red-400';
  if (score >= 60) return 'text-amber-400';
  return 'text-emerald-400';
};

export default function AuditWorkspace() {
  const navigate = useNavigate();
  const videoStore = useVideoStore();
  const auditStore = useAuditStore();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [keyword, setKeyword] = useState('');
  const [riskLevel, setRiskLevel] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [durationMin, setDurationMin] = useState<string>('');
  const [durationMax, setDurationMax] = useState<string>('');
  const [channelId, setChannelId] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([videoStore.fetchVideos(), auditStore.fetchTickets()]);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const auditingVideos = useMemo(
    () => videoStore.videos.filter((v) => v.status === 'auditing'),
    [videoStore.videos]
  );

  const passedToday = auditStore.auditRecords.filter((r) => r.result === 'pass').length;
  const rejectedToday = auditStore.auditRecords.filter((r) => r.result === 'reject').length;
  const totalAudited = passedToday + rejectedToday;
  const passRate = totalAudited > 0 ? (passedToday / totalAudited) * 100 : 0;

  const filteredVideos = useMemo(() => {
    return auditingVideos.filter((video) => {
      if (keyword) {
        const kw = keyword.toLowerCase();
        if (
          !video.title.toLowerCase().includes(kw) &&
          !video.id.toLowerCase().includes(kw) &&
          !(video.creatorName?.toLowerCase().includes(kw))
        ) {
          return false;
        }
      }

      if (channelId !== 'all' && video.channelId !== channelId) {
        return false;
      }

      const score = MOCK_AI_SCORES[video.id] ?? 50;
      const level = score >= 80 ? 'high' : score >= 60 ? 'medium' : 'low';
      if (riskLevel !== 'all' && level !== riskLevel) {
        return false;
      }

      if (durationMin && video.duration < parseInt(durationMin, 10)) {
        return false;
      }
      if (durationMax && video.duration > parseInt(durationMax, 10)) {
        return false;
      }

      return true;
    });
  }, [auditingVideos, keyword, channelId, riskLevel, durationMin, durationMax]);

  const allSelected =
    filteredVideos.length > 0 && filteredVideos.every((v) => selectedIds.has(v.id));
  const partialSelected =
    filteredVideos.some((v) => selectedIds.has(v.id)) && !allSelected;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredVideos.map((v) => v.id)));
    }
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

  const handleBatchPass = () => {
    if (selectedIds.size === 0) return;
    selectedIds.forEach((id) => {
      auditStore.auditVideo(id, 'pass', '批量审核通过');
      videoStore.updateStatus(id, 'published');
    });
    setSelectedIds(new Set());
  };

  const handleBatchReject = () => {
    if (selectedIds.size === 0) return;
    selectedIds.forEach((id) => {
      auditStore.auditVideo(id, 'reject', '批量审核驳回');
      videoStore.updateStatus(id, 'rejected');
    });
    setSelectedIds(new Set());
  };

  const columns: DataTableColumn<Video>[] = [
    {
      key: '_select',
      title: (
        <button
          onClick={toggleSelectAll}
          className="flex items-center text-slate-400 hover:text-white transition-colors"
        >
          {allSelected ? (
            <CheckSquare className="h-4 w-4 text-accent-400" />
          ) : partialSelected ? (
            <CheckSquare className="h-4 w-4 text-accent-400 opacity-60" />
          ) : (
            <Square className="h-4 w-4" />
          )}
        </button>
      ),
      width: '40px',
      render: (_value, row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleSelect(row.id);
          }}
          className="flex items-center text-slate-400 hover:text-white transition-colors"
        >
          {selectedIds.has(row.id) ? (
            <CheckSquare className="h-4 w-4 text-accent-400" />
          ) : (
            <Square className="h-4 w-4" />
          )}
        </button>
      ),
    },
    {
      key: 'title',
      title: '视频信息',
      render: (_value, row) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative h-14 w-24 flex-shrink-0 rounded-lg overflow-hidden bg-slate-700">
            <img
              src={row.coverUrl}
              alt={row.title}
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
              <Play className="h-5 w-5 text-white" fill="white" />
            </div>
            <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 py-0.5 text-[10px] text-white">
              {formatDuration(row.duration)}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-white truncate">{truncateText(row.title, 30)}</p>
            <p className="text-xs text-slate-500 mt-0.5">ID: {row.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'channelName',
      title: '频道',
      render: (value) => (
        <span className="inline-flex items-center rounded-lg bg-slate-700/50 px-2.5 py-1 text-xs text-slate-300 border border-slate-600/50">
          {value}
        </span>
      ),
    },
    {
      key: 'aiScore',
      title: 'AI评分',
      render: (_value, row) => {
        const score = MOCK_AI_SCORES[row.id] ?? Math.floor(Math.random() * 60) + 30;
        return (
          <span className={cn('text-lg font-bold font-display', getScoreColor(score))}>
            {score}
          </span>
        );
      },
    },
    {
      key: 'flags',
      title: '风险标记',
      render: (_value, row) => {
        const flags = MOCK_AI_FLAGS[row.id] ?? [];
        if (flags.length === 0) {
          return <span className="text-xs text-slate-500">无</span>;
        }
        return (
          <div className="flex flex-wrap gap-1">
            {flags.map((flag, idx) => (
              <span
                key={idx}
                className={cn(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border',
                  SEVERITY_COLORS[flag.severity]
                )}
              >
                <AlertTriangle className="h-3 w-3" />
                {flag.typeLabel}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      key: 'creatorName',
      title: '上传者',
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-700">
            <User className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <span className="text-slate-300 text-sm">{value}</span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      title: '上传时间',
      render: (value) => (
        <div className="flex items-center gap-1.5 text-slate-400 text-sm">
          <Clock className="h-3.5 w-3.5" />
          <span>{formatDateTime(value as string)}</span>
        </div>
      ),
    },
    {
      key: '_action',
      title: '操作',
      render: (_value, row) => (
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/audit/video/${row.id}`);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-gradient-brand text-white shadow-glow-brand hover:opacity-90 transition-opacity"
        >
          <Eye className="h-3.5 w-3.5" />
          立即审核
        </motion.button>
      ),
    },
  ];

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
      <div>
        <h1 className="page-title">审核工作台</h1>
        <p className="page-subtitle">高效处理待审核视频内容，保障平台内容安全合规</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <StatCard
          title="今日待审核"
          value={auditingVideos.length}
          icon={ClipboardList}
          trend={-5.3}
          trendLabel="较昨日"
          colorClass="warning"
          delay={0}
        />
        <StatCard
          title="已通过"
          value={passedToday}
          icon={CheckCircle}
          trend={12.8}
          trendLabel="较昨日"
          colorClass="success"
          delay={0.05}
        />
        <StatCard
          title="已驳回"
          value={rejectedToday}
          icon={XCircle}
          trend={3.2}
          trendLabel="较昨日"
          colorClass="danger"
          delay={0.1}
        />
        <StatCard
          title="通过率"
          value={formatPercent(passRate)}
          icon={TrendingUp}
          trend={2.1}
          trendLabel="较上周"
          colorClass="brand"
          delay={0.15}
        />
      </div>

      <div className="glass-card p-4 sm:p-5 animate-stagger">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="text-sm text-slate-400">
              已选择 <span className="text-accent-400 font-semibold">{selectedIds.size}</span> 项
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleBatchPass}
              disabled={selectedIds.size === 0}
              className="btn-success disabled:opacity-40"
            >
              <CheckCircle className="h-4 w-4" />
              批量通过
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleBatchReject}
              disabled={selectedIds.size === 0}
              className="btn-danger disabled:opacity-40"
            >
              <XCircle className="h-4 w-4" />
              批量驳回
            </motion.button>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="glass-card p-4 sm:p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-5 w-5 text-accent-400" />
          <h3 className="text-sm font-semibold text-white">高级筛选</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="label-base">关键词搜索</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="标题/ID/上传者"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="input-base pl-10"
              />
            </div>
          </div>
          <div>
            <label className="label-base">AI风险等级</label>
            <select
              value={riskLevel}
              onChange={(e) => setRiskLevel(e.target.value as typeof riskLevel)}
              className="input-base appearance-none cursor-pointer"
            >
              <option value="all">全部等级</option>
              <option value="low">低风险 (0-59)</option>
              <option value="medium">中风险 (60-79)</option>
              <option value="high">高风险 (80-100)</option>
            </select>
          </div>
          <div>
            <label className="label-base">视频时长(秒)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="最短"
                value={durationMin}
                onChange={(e) => setDurationMin(e.target.value)}
                className="input-base text-center"
              />
              <span className="text-slate-500">-</span>
              <input
                type="number"
                placeholder="最长"
                value={durationMax}
                onChange={(e) => setDurationMax(e.target.value)}
                className="input-base text-center"
              />
            </div>
          </div>
          <div className="lg:col-span-2">
            <label className="label-base">频道筛选</label>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setChannelId('all')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  channelId === 'all'
                    ? 'bg-gradient-brand text-white shadow-glow-brand'
                    : 'bg-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700'
                )}
              >
                全部
              </button>
              {CHANNELS.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => setChannelId(ch.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                    channelId === ch.id
                      ? 'bg-gradient-brand text-white shadow-glow-brand'
                      : 'bg-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700'
                  )}
                >
                  {ch.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
      >
        <DataTable
          columns={columns}
          data={filteredVideos}
          rowKey="id"
          emptyText="暂无待审核视频"
          onRowClick={(row) => navigate(`/audit/video/${row.id}`)}
        />
      </motion.div>
    </div>
  );
}
