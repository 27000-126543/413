import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Pin,
  PinOff,
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  Calendar,
  Filter,
  CheckSquare,
  Square,
  Eye,
  ThumbsUp,
  ChevronDown,
} from 'lucide-react';
import DataTable from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import { MOCK_VIDEOS } from '@/mocks/data';
import { CHANNELS } from '@/utils/constants';
import { formatNumber, formatDate } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { Video } from '@/types';

type TabType = 'published' | 'offline';
type SortType = 'views' | 'likes' | 'date' | null;

export default function OperationContent() {
  const [activeTab, setActiveTab] = useState<TabType>('published');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortType>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [channelDropdownOpen, setChannelDropdownOpen] = useState(false);

  const videos: Video[] = useMemo(() => {
    let filtered = MOCK_VIDEOS.filter((v) =>
      activeTab === 'published' ? v.status === 'published' : v.status === 'offline'
    );

    if (selectedChannel !== 'all') {
      filtered = filtered.filter((v) => v.channelId === selectedChannel);
    }

    if (searchQuery) {
      filtered = filtered.filter((v) =>
        v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.creatorName?.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (dateRange.start) {
      filtered = filtered.filter((v) => new Date(v.createdAt) >= new Date(dateRange.start));
    }
    if (dateRange.end) {
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59);
      filtered = filtered.filter((v) => new Date(v.createdAt) <= endDate);
    }

    if (sortBy) {
      filtered = [...filtered].sort((a, b) => {
        let diff = 0;
        if (sortBy === 'views') diff = a.views - b.views;
        else if (sortBy === 'likes') diff = a.likes - b.likes;
        else if (sortBy === 'date') diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return sortOrder === 'asc' ? diff : -diff;
      });
    }

    return filtered;
  }, [activeTab, selectedChannel, searchQuery, sortBy, sortOrder, dateRange]);

  const handleSort = (type: SortType) => {
    if (sortBy === type) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(type);
      setSortOrder('desc');
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === videos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(videos.map((v) => v.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handlePin = (id: string) => {
    console.log('置顶/取消置顶:', id);
  };

  const handleOffline = (id: string) => {
    console.log('下架:', id);
  };

  const handleRestore = (id: string) => {
    console.log('恢复上架:', id);
  };

  const handleBatchPin = () => {
    console.log('批量置顶:', Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const handleBatchOffline = () => {
    console.log('批量下架:', Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const columns = [
    {
      key: 'select',
      title: (
        <button
          onClick={toggleSelectAll}
          className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
        >
          {selectedIds.size === videos.length && videos.length > 0 ? (
            <CheckSquare className="h-4 w-4 text-accent-400" />
          ) : (
            <Square className="h-4 w-4" />
          )}
        </button>
      ),
      width: 48,
      render: (_: any, row: Video) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleSelect(row.id);
          }}
        >
          {selectedIds.has(row.id) ? (
            <CheckSquare className="h-4 w-4 text-accent-400" />
          ) : (
            <Square className="h-4 w-4 text-slate-600" />
          )}
        </button>
      ),
    },
    {
      key: 'content',
      title: '内容',
      width: 320,
      render: (_: any, row: Video) => (
        <div className="flex items-start gap-3">
          <div className="relative flex-shrink-0">
            <img
              src={row.coverUrl}
              alt={row.title}
              className="h-16 w-28 rounded-lg object-cover border border-slate-700/50"
            />
            {row.isTop && (
              <span className="absolute -top-1 -left-1 badge badge-warning text-[10px] px-1.5 py-0">
                置顶
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-white line-clamp-2 text-sm leading-snug">{row.title}</p>
            <p className="text-xs text-slate-500 mt-1">{row.creatorName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'channel',
      title: '频道',
      width: 100,
      render: (_: any, row: Video) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-700/50 text-slate-300">
          {row.channelName}
        </span>
      ),
    },
    {
      key: 'stats',
      title: (
        <div className="flex items-center gap-2">
          <span>数据</span>
          <button
            onClick={() => handleSort('views')}
            className={cn(
              'p-0.5 rounded transition-colors',
              sortBy === 'views' ? 'text-accent-400' : 'text-slate-500 hover:text-slate-300'
            )}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
      width: 160,
      render: (_: any, row: Video) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-slate-300 text-xs">
            <Eye className="h-3.5 w-3.5 text-slate-500" />
            <span>{formatNumber(row.views)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400 text-xs">
            <ThumbsUp className="h-3.5 w-3.5 text-slate-500" />
            <span>{formatNumber(row.likes)}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'date',
      title: (
        <div className="flex items-center gap-2">
          <span>发布时间</span>
          <button
            onClick={() => handleSort('date')}
            className={cn(
              'p-0.5 rounded transition-colors',
              sortBy === 'date' ? 'text-accent-400' : 'text-slate-500 hover:text-slate-300'
            )}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
      width: 120,
      render: (_: any, row: Video) => (
        <span className="text-sm text-slate-400">
          {formatDate(row.publishedAt || row.createdAt)}
        </span>
      ),
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      render: (_: any, row: Video) => (
        <StatusBadge status={row.status} type="video" />
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: 200,
      render: (_: any, row: Video) => (
        <div className="flex items-center gap-1.5">
          {activeTab === 'published' ? (
            <>
              <button
                onClick={() => handlePin(row.id)}
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all',
                  row.isTop
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-600/50'
                )}
              >
                {row.isTop ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                <span>{row.isTop ? '取消置顶' : '置顶'}</span>
              </button>
              <button
                onClick={() => handleOffline(row.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/30 transition-all"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>下架</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => handleRestore(row.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 transition-all"
            >
              <ArchiveRestore className="h-3.5 w-3.5" />
              <span>恢复上架</span>
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title">内容运营</h1>
        <p className="page-subtitle">管理平台内容，进行置顶、下架等运营操作</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="glass-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-1 bg-slate-900/50 rounded-xl p-1">
            {([
              { key: 'published', label: '已发布内容' },
              { key: 'offline', label: '已下架内容' },
            ] as { key: TabType; label: string }[]).map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  setSelectedIds(new Set());
                }}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  activeTab === tab.key
                    ? 'bg-gradient-brand text-white shadow-glow-brand'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1" />

          {selectedIds.size > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-accent-500/15 border border-accent-500/30"
            >
              <span className="text-sm text-accent-400 font-medium">
                已选 {selectedIds.size} 项
              </span>
              {activeTab === 'published' && (
                <>
                  <button
                    onClick={handleBatchPin}
                    className="btn-success px-3 py-1.5 text-xs"
                  >
                    <Pin className="h-3.5 w-3.5" />
                    批量置顶
                  </button>
                  <button
                    onClick={handleBatchOffline}
                    className="btn-danger px-3 py-1.5 text-xs"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    批量下架
                  </button>
                </>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="glass-card p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <label className="label-base flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5" />
              频道
            </label>
            <button
              onClick={() => setChannelDropdownOpen(!channelDropdownOpen)}
              className="input-base flex items-center justify-between"
            >
              <span className={selectedChannel === 'all' ? 'text-slate-500' : 'text-slate-200'}>
                {selectedChannel === 'all'
                  ? '全部频道'
                  : CHANNELS.find((c) => c.id === selectedChannel)?.name}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-slate-500 transition-transform',
                  channelDropdownOpen && 'rotate-180'
                )}
              />
            </button>
            {channelDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 z-20 rounded-xl border border-slate-700 bg-slate-800/95 backdrop-blur-xl shadow-xl overflow-hidden"
              >
                <button
                  onClick={() => {
                    setSelectedChannel('all');
                    setChannelDropdownOpen(false);
                  }}
                  className={cn(
                    'w-full px-4 py-2.5 text-left text-sm transition-colors',
                    selectedChannel === 'all'
                      ? 'bg-accent-500/15 text-accent-400'
                      : 'text-slate-300 hover:bg-slate-700/50'
                  )}
                >
                  全部频道
                </button>
                {CHANNELS.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => {
                      setSelectedChannel(ch.id);
                      setChannelDropdownOpen(false);
                    }}
                    className={cn(
                      'w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center gap-2',
                      selectedChannel === ch.id
                        ? 'bg-accent-500/15 text-accent-400'
                        : 'text-slate-300 hover:bg-slate-700/50'
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: ch.color }}
                    />
                    {ch.name}
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          <div>
            <label className="label-base flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5" />
              搜索
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="搜索标题或创作者..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base pl-9"
              />
            </div>
          </div>

          <div>
            <label className="label-base flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              开始日期
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange((d) => ({ ...d, start: e.target.value }))}
              className="input-base"
            />
          </div>

          <div>
            <label className="label-base">结束日期</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange((d) => ({ ...d, end: e.target.value }))}
              className="input-base"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span className="text-xs text-slate-500">排序：</span>
          {([
            { key: 'views' as const, label: '播放量' },
            { key: 'likes' as const, label: '点赞数' },
            { key: 'date' as const, label: '时间' },
          ]).map((s) => (
            <button
              key={s.key}
              onClick={() => handleSort(s.key)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all',
                sortBy === s.key
                  ? 'bg-accent-500/15 text-accent-400 border border-accent-500/30'
                  : 'bg-slate-700/30 text-slate-400 hover:bg-slate-700/50 border border-slate-600/30'
              )}
            >
              {s.label}
              {sortBy === s.key && (
                <ArrowUpDown className={cn(
                  'h-3 w-3 transition-transform',
                  sortOrder === 'asc' && 'rotate-180'
                )} />
              )}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <DataTable
          columns={columns}
          data={videos}
          rowKey="id"
          emptyText={`暂无${activeTab === 'published' ? '已发布' : '已下架'}内容`}
        />
      </motion.div>
    </div>
  );
}
