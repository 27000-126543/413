import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Upload,
  Edit3,
  Trash2,
  Link2,
  Play,
  ThumbsUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  VideoIcon,
} from 'lucide-react';
import DataTable from '@/components/ui/DataTable';
import type { DataTableColumn } from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import { useVideoStore } from '@/store/useVideoStore';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import { VIDEO_STATUS_LABELS } from '@/utils/constants';
import type { Video, VideoStatus } from '@/types';
import { formatNumber, formatDate, truncateText, formatDuration } from '@/utils/format';
import { useNavigate } from 'react-router-dom';

const STATUS_TABS: { key: VideoStatus | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'auditing', label: '审核中' },
  { key: 'published', label: '已发布' },
  { key: 'rejected', label: '已驳回' },
  { key: 'transcoding', label: '转码中' },
  { key: 'offline', label: '已下架' },
];

const PAGE_SIZE = 8;

export default function CreatorVideos() {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { videos, fetchVideos, deleteVideo } = useVideoStore();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<VideoStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const filteredVideos = useMemo(() => {
    const userId = currentUser?.id;
    let result = userId ? videos.filter((v) => v.creatorId === userId) : videos;

    if (statusFilter !== 'all') {
      result = result.filter((v) => v.status === statusFilter);
    }

    if (searchText.trim()) {
      const lower = searchText.toLowerCase();
      result = result.filter(
        (v) =>
          v.title.toLowerCase().includes(lower) ||
          v.description.toLowerCase().includes(lower) ||
          v.tags.some((t) => t.toLowerCase().includes(lower))
      );
    }

    return result;
  }, [videos, currentUser, statusFilter, searchText]);

  const totalPages = Math.max(1, Math.ceil(filteredVideos.length / PAGE_SIZE));
  const paginatedVideos = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredVideos.slice(start, start + PAGE_SIZE);
  }, [filteredVideos, currentPage]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    const userId = currentUser?.id;
    const userVideos = userId ? videos.filter((v) => v.creatorId === userId) : videos;
    counts.all = userVideos.length;
    Object.keys(VIDEO_STATUS_LABELS).forEach((k) => {
      counts[k] = userVideos.filter((v) => v.status === k).length;
    });
    return counts;
  }, [videos, currentUser]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, statusFilter]);

  const handleCopyLink = (video: Video) => {
    const link = `${window.location.origin}/video/${video.id}`;
    navigator.clipboard?.writeText(link);
  };

  const columns: DataTableColumn<Video>[] = [
    {
      key: 'videoInfo',
      title: '视频信息',
      width: 360,
      render: (_: any, row: Video) => (
        <div className="flex items-start gap-3">
          <motion.div
            className={cn(
              'relative flex-shrink-0 overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/50',
              'transition-all duration-300 origin-left'
            )}
            animate={
              hoveredId === row.id
                ? { scale: 1.8, zIndex: 50, boxShadow: '0 0 40px rgba(6, 182, 212, 0.3)' }
                : { scale: 1, zIndex: 10, boxShadow: 'none' }
            }
            onMouseEnter={() => setHoveredId(row.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{ width: 160, aspectRatio: '16 / 9' }}
          >
            <img
              src={row.coverUrl}
              alt={row.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-1.5 right-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
              {formatDuration(row.duration)}
            </div>
            {row.status === 'published' && (
              <div className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                <Play className="h-2.5 w-2.5 text-accent-400" />
                {formatNumber(row.views)}
              </div>
            )}
            {row.isTop && (
              <div className="absolute top-1.5 right-1.5 rounded-md bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                置顶
              </div>
            )}
            {row.isPinned && (
              <div className="absolute top-1.5 left-16 rounded-md bg-accent-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                精选
              </div>
            )}
          </motion.div>
          <div className="min-w-0 flex-1 pt-1">
            <h4 className="line-clamp-2 text-sm font-semibold text-white">{row.title}</h4>
            <p className="mt-1 line-clamp-2 text-xs text-slate-400">
              {truncateText(row.description, 60)}
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {row.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-700/40 px-1.5 py-0.5 text-[10px] text-slate-400"
                >
                  #{tag}
                </span>
              ))}
              {row.tags.length > 2 && (
                <span className="rounded-md bg-slate-700/40 px-1.5 py-0.5 text-[10px] text-slate-500">
                  +{row.tags.length - 2}
                </span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'channelName',
      title: '频道',
      width: 120,
      render: (value: string) => (
        <span className="text-sm text-slate-300">{value || '-'}</span>
      ),
    },
    {
      key: 'status',
      title: '状态',
      width: 110,
      render: (value: VideoStatus) => (
        <StatusBadge status={value} type="video" showIcon />
      ),
    },
    {
      key: 'stats',
      title: '数据',
      width: 150,
      render: (_: any, row: Video) => (
        <div className="space-y-1.5">
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1 text-slate-400">
              <Play className="h-3.5 w-3.5 text-brand-400" />
              <span className="text-slate-300">{formatNumber(row.views)}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-400">
              <ThumbsUp className="h-3.5 w-3.5 text-pink-400" />
              <span className="text-slate-300">{formatNumber(row.likes)}</span>
            </div>
          </div>
          {(row.status === 'auditing' || row.status === 'transcoding') && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>{row.status === 'auditing' ? '审核进度' : '转码进度'}</span>
                <span className="font-medium text-slate-400">
                  {row.status === 'auditing'
                    ? `${row.auditProgress ?? 0}%`
                    : `${row.transcodeProgress ?? 0}%`}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-700/50">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${
                      row.status === 'auditing' ? row.auditProgress ?? 0 : row.transcodeProgress ?? 0
                    }%`,
                  }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className={cn(
                    'h-full rounded-full',
                    row.status === 'auditing'
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                      : 'bg-gradient-to-r from-accent-400 to-accent-500'
                  )}
                />
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'publishedAt',
      title: '发布时间',
      width: 120,
      render: (_: any, row: Video) => (
        <div className="text-sm">
          {row.publishedAt ? (
            <span className="text-slate-300">{formatDate(row.publishedAt)}</span>
          ) : (
            <span className="text-slate-500">{formatDate(row.createdAt)}</span>
          )}
          {row.status === 'rejected' && row.rejectReason && (
            <p className="mt-1 line-clamp-1 text-[10px] text-red-400">{row.rejectReason}</p>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: 160,
      render: (_: any, row: Video) => (
        <div className="flex items-center gap-1">
          <button
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-brand-500/15 hover:text-brand-400 transition-all"
            title="编辑"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleCopyLink(row)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-accent-500/15 hover:text-accent-400 transition-all"
            title="复制链接"
          >
            <Link2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (confirm(`确定删除视频「${row.title}」吗？`)) {
                deleteVideo(row.id);
              }
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-500/15 hover:text-red-400 transition-all"
            title="删除"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const isEmpty = filteredVideos.length === 0;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title">我的视频</h1>
        <p className="page-subtitle">管理您上传的所有视频内容，查看状态和数据分析</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="glass-card p-5"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索视频标题、描述或标签..."
                className="input-base pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_TABS.map((tab) => (
                <motion.button
                  key={tab.key}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setStatusFilter(tab.key)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                    statusFilter === tab.key
                      ? 'bg-gradient-brand text-white shadow-glow-brand'
                      : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-slate-200'
                  )}
                >
                  {tab.label}
                  <span
                    className={cn(
                      'ml-1.5 rounded-full px-1.5 py-0.5 text-[10px]',
                      statusFilter === tab.key
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-700/60 text-slate-500'
                    )}
                  >
                    {statusCounts[tab.key] ?? 0}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/creator/upload')}
            className="btn-primary"
          >
            <Upload className="h-4 w-4" />
            上传视频
          </motion.button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="relative"
      >
        {isEmpty ? (
          <div className="glass-card p-16">
            <div className="flex flex-col items-center justify-center text-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.15 }}
                className="relative mb-6"
              >
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 blur-2xl" />
                <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-slate-700/50 bg-slate-800/80 backdrop-blur">
                  <VideoIcon className="h-14 w-14 text-slate-500" />
                </div>
              </motion.div>
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="mb-2 text-xl font-bold text-white"
              >
                还没有视频内容
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-6 max-w-md text-sm text-slate-400"
              >
                {searchText || statusFilter !== 'all'
                  ? '没有找到匹配的视频，请尝试调整筛选条件'
                  : '开始您的创作之旅吧！上传第一个精彩视频，开启创作者生涯'}
              </motion.p>
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/creator/upload')}
                className="btn-primary"
              >
                <Upload className="h-4 w-4" />
                立即上传视频
              </motion.button>
            </div>
          </div>
        ) : (
          <>
            <DataTable<Video>
              columns={columns}
              data={paginatedVideos}
              rowKey="id"
            />
            {totalPages > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row"
              >
                <div className="text-xs text-slate-400">
                  共 <span className="font-semibold text-slate-200">{filteredVideos.length}</span> 条记录，
                  第 <span className="font-semibold text-slate-200">{currentPage}</span> / {totalPages} 页
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum: number;
                    const half = Math.floor(5 / 2);
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= half + 1) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - half) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - half + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={cn(
                          'h-9 min-w-9 px-3 rounded-lg text-sm font-medium transition-all',
                          currentPage === pageNum
                            ? 'bg-gradient-brand text-white shadow-glow-brand'
                            : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-white'
                        )}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
