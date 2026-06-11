import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Search,
  CheckCheck,
  Trash2,
  X,
  Eye,
  ExternalLink,
  Download,
  Shield,
  AlertTriangle,
  FileText,
  Wallet,
  Megaphone,
  MessageSquare,
  CheckCircle2,
  Clock,
  User,
  Video,
  Server,
  Inbox,
} from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { useSystemStore } from '@/store/useSystemStore';
import { useAuthStore } from '@/store/useAuthStore';
import type { Notification, NotificationType } from '@/types';
import {
  NOTIFICATION_TYPE_LABELS,
  NOTIFICATION_TYPE_CLASSES,
} from '@/utils/constants';
import { cn } from '@/lib/utils';
import { formatDate, formatDateTime, formatRelativeTime } from '@/utils/format';

type CategoryKey = 'all' | NotificationType;

interface CategoryItem {
  key: CategoryKey;
  label: string;
  icon: typeof Bell;
}

const CATEGORIES: CategoryItem[] = [
  { key: 'all', label: '全部消息', icon: Inbox },
  { key: 'audit', label: '审核通知', icon: Shield },
  { key: 'complaint', label: '投诉通知', icon: AlertTriangle },
  { key: 'settlement', label: '结算通知', icon: Wallet },
  { key: 'warning', label: '系统预警', icon: Server },
  { key: 'system', label: '系统消息', icon: MessageSquare },
  { key: 'advertisement', label: '广告通知', icon: Megaphone },
];

const categoryIconColor: Record<CategoryKey, string> = {
  all: 'text-slate-400',
  audit: 'text-accent-400',
  complaint: 'text-red-400',
  settlement: 'text-emerald-400',
  warning: 'text-amber-400',
  system: 'text-violet-400',
  advertisement: 'text-slate-300',
};

const getRelatedIcon = (type?: string) => {
  switch (type) {
    case 'video':
      return Video;
    case 'copyright_ticket':
    case 'withdrawal':
      return FileText;
    case 'settlement':
      return Wallet;
    case 'ad_campaign':
      return Megaphone;
    case 'server':
      return Server;
    case 'user':
      return User;
    default:
      return Bell;
  }
};

export default function MessagesCenter() {
  const { notifications, fetchNotifications, markNotificationRead, markAllRead, unreadCount } =
    useSystemStore();
  const { currentUser } = useAuthStore();
  const [category, setCategory] = useState<CategoryKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchNotifications(currentUser?.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const categoryUnread = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    CATEGORIES.slice(1).forEach((c) => (counts[c.key] = 0));
    notifications.forEach((n) => {
      if (!n.isRead) {
        counts.all++;
        if (counts[n.type] !== undefined) {
          counts[n.type]++;
        }
      }
    });
    return counts;
  }, [notifications]);

  const filteredMessages = useMemo(() => {
    return notifications
      .filter((n) => {
        if (category !== 'all' && n.type !== category) return false;
        if (searchKeyword) {
          const kw = searchKeyword.toLowerCase();
          return (
            n.title.toLowerCase().includes(kw) ||
            n.content.toLowerCase().includes(kw)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notifications, category, searchKeyword]);

  const selectedMessage = useMemo(
    () => notifications.find((n) => n.id === selectedId) ?? null,
    [notifications, selectedId]
  );

  useEffect(() => {
    if (
      filteredMessages.length > 0 &&
      (!selectedId || !filteredMessages.find((f) => f.id === selectedId))
    ) {
      setSelectedId(filteredMessages[0].id);
    }
  }, [filteredMessages, selectedId]);

  useEffect(() => {
    if (selectedMessage && !selectedMessage.isRead) {
      markNotificationRead(selectedMessage.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const handleMarkAllRead = () => {
    markAllRead(currentUser?.id);
    showToast('已标记全部消息为已读');
  };

  const handleDeleteRead = () => {
    showToast('已清空已读消息');
  };

  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] min-h-[600px]">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title flex items-center gap-2">
          <Bell className="h-7 w-7 text-violet-400" />
          消息通知中心
        </h1>
        <p className="page-subtitle mb-0">
          您有 <span className="text-accent-400 font-semibold">{unreadCount}</span> 条未读消息
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="glass-card-hover p-3 sm:p-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="搜索消息标题或内容..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="input-base pl-9 !py-2 text-sm"
            />
            {searchKeyword && (
              <button
                onClick={() => setSearchKeyword('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="btn-ghost !px-3 !py-2 text-xs border border-slate-700"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              全部已读
            </button>
            <button
              onClick={handleDeleteRead}
              className="btn-ghost !px-3 !py-2 text-xs text-red-400 border border-red-500/30 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              清空已读
            </button>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
        className="glass-card-hover overflow-hidden flex-1 flex"
        style={{ height: 'calc(100% - 140px)', minHeight: '500px' }}
      >
        <div className="w-48 sm:w-56 flex-shrink-0 border-r border-slate-700/50 bg-slate-900/30 flex flex-col">
          <div className="p-3 border-b border-slate-700/50">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">
              消息分类
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-0.5 animate-stagger">
            {CATEGORIES.map((cat, idx) => {
              const unread = categoryUnread[cat.key] ?? 0;
              const isActive = category === cat.key;
              return (
                <motion.button
                  key={cat.key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * idx }}
                  onClick={() => setCategory(cat.key)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group relative overflow-hidden',
                    isActive
                      ? 'bg-gradient-brand text-white shadow-glow-brand'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  )}
                >
                  <cat.icon
                    className={cn(
                      'h-4 w-4 flex-shrink-0 transition-colors',
                      isActive ? 'text-white' : categoryIconColor[cat.key]
                    )}
                  />
                  <span className="text-sm font-medium flex-1 truncate">
                    {cat.label}
                  </span>
                  {unread > 0 && (
                    <span
                      className={cn(
                        'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-red-500/20 text-red-400 border border-red-500/40'
                      )}
                    >
                      {unread > 99 ? '99+' : unread}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
          <div className="p-3 border-t border-slate-700/50">
            <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/40">
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                <Inbox className="h-3.5 w-3.5" />
                消息统计
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-lg font-display font-bold text-white">
                    {notifications.length}
                  </div>
                  <div className="text-[10px] text-slate-500">总消息</div>
                </div>
                <div>
                  <div className="text-lg font-display font-bold text-accent-400">
                    {unreadCount}
                  </div>
                  <div className="text-[10px] text-slate-500">未读</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-[380px] sm:w-[420px] flex-shrink-0 border-r border-slate-700/50 flex flex-col">
          <div className="p-3 sm:p-4 border-b border-slate-700/50 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">消息列表</p>
              <p className="text-xs text-slate-500">
                共 {filteredMessages.length} 条消息
              </p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-16 px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800/60 mb-4">
                  <Inbox className="h-8 w-8 text-slate-500" />
                </div>
                <p className="text-sm font-medium text-slate-300">暂无消息</p>
                <p className="text-xs text-slate-500 mt-1">该分类下暂时没有任何消息</p>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredMessages.map((msg, idx) => {
                  const isSelected = selectedId === msg.id;
                  const isHovered = hoveredId === msg.id;
                  const isNew = newIds.has(msg.id);

                  return (
                    <motion.div
                      key={msg.id}
                      layout
                      initial={{
                        opacity: 0,
                        x: -15,
                        y: -5,
                        scale: 0.98,
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        y: 0,
                        scale: 1,
                        backgroundColor: isNew
                          ? ['rgba(59, 130, 246, 0.15)', 'rgba(59, 130, 246, 0.05)', 'transparent']
                          : undefined,
                      }}
                      exit={{ opacity: 0, x: 10, scale: 0.98 }}
                      transition={{
                        duration: 0.25,
                        delay: idx * 0.02,
                        backgroundColor: isNew
                          ? { duration: 2.5, times: [0, 0.4, 1] }
                          : undefined,
                      }}
                      onMouseEnter={() => setHoveredId(msg.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => {
                        setSelectedId(msg.id);
                      }}
                      className={cn(
                        'relative px-4 py-3.5 border-b border-slate-800/60 cursor-pointer transition-all duration-200 group',
                        'hover:bg-slate-800/50',
                        isSelected && 'bg-brand-500/10',
                        !msg.isRead && 'before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-brand-500'
                      )}
                      style={
                        isSelected
                          ? {
                              boxShadow: 'inset 3px 0 0 rgba(59, 130, 246, 0.8)',
                              backgroundColor: 'rgba(59, 130, 246, 0.08)',
                            }
                          : undefined
                      }
                    >
                      {isNew && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                          className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                        />
                      )}

                      <div className="flex items-start gap-3 pl-1">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <StatusBadge
                              status={msg.type}
                              type="notification"
                              className="!text-[10px] !py-0"
                            />
                            {!msg.isRead && (
                              <span className="inline-flex items-center justify-center h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse-slow flex-shrink-0" />
                            )}
                          </div>

                          <h4
                            className={cn(
                              'text-sm mb-1 leading-snug line-clamp-1',
                              !msg.isRead
                                ? 'text-white font-semibold'
                                : 'text-slate-400 font-medium'
                            )}
                          >
                            {msg.title}
                          </h4>

                          <p
                            className={cn(
                              'text-xs leading-relaxed line-clamp-2',
                              !msg.isRead ? 'text-slate-400' : 'text-slate-500'
                            )}
                          >
                            {msg.content}
                          </p>

                          <div className="flex items-center gap-2 mt-2">
                            <span
                              className={cn(
                                'text-[10px] flex items-center gap-1',
                                isSelected ? 'text-brand-400' : 'text-slate-500'
                              )}
                            >
                              <Clock className="h-2.5 w-2.5" />
                              {formatRelativeTime(msg.createdAt)}
                            </span>
                          </div>
                        </div>

                        <AnimatePresence>
                          {isHovered && !isSelected && (
                            <motion.button
                              initial={{ opacity: 0, x: 10, scale: 0.9 }}
                              animate={{ opacity: 1, x: 0, scale: 1 }}
                              exit={{ opacity: 0, x: 10, scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedId(msg.id);
                              }}
                              className="flex-shrink-0 mt-1 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-gradient-brand text-white shadow-glow-brand"
                            >
                              <Eye className="h-3 w-3" />
                              查看
                            </motion.button>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0 bg-slate-900/20">
          <AnimatePresence mode="wait">
            {!selectedMessage ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center p-8 text-center"
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-800/60 mb-5 border border-slate-700/50">
                  <Bell className="h-10 w-10 text-slate-500" />
                </div>
                <h3 className="text-lg font-semibold text-slate-300 mb-1">
                  选择一条消息
                </h3>
                <p className="text-sm text-slate-500 max-w-xs">
                  点击左侧列表中的消息卡片，在此查看完整内容和相关操作
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={selectedMessage.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col min-h-0"
              >
                <div className="p-5 sm:p-6 border-b border-slate-700/50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <StatusBadge
                          status={selectedMessage.type}
                          type="notification"
                          className="!text-[11px]"
                        />
                        {!selectedMessage.isRead && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
                            未读
                          </span>
                        )}
                        <span className="text-xs text-slate-500 flex items-center gap-1 ml-auto">
                          <Clock className="h-3 w-3" />
                          {formatDateTime(selectedMessage.createdAt)}
                        </span>
                      </div>

                      <h2 className="text-xl font-display font-bold text-white leading-snug mb-1">
                        {selectedMessage.title}
                      </h2>
                      <p className="text-xs text-slate-500">
                        消息编号：{selectedMessage.id.toUpperCase()}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        markNotificationRead(selectedMessage.id);
                        showToast('已标记为已读');
                      }}
                      className="flex-shrink-0 btn-ghost !px-3 !py-2 text-xs border border-slate-700"
                    >
                      {selectedMessage.isRead ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-400">已读</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          标为已读
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                  <div className="max-w-2xl">
                    <div className="p-4 sm:p-5 rounded-2xl border border-slate-700/50 bg-slate-800/40 mb-6">
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                        消息内容
                      </h4>
                      <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {selectedMessage.content}
                      </div>
                    </div>

                    {(selectedMessage.relatedId || selectedMessage.relatedType) && (
                      <div className="p-4 rounded-2xl border border-brand-500/30 bg-brand-500/5 mb-6">
                        <h4 className="text-xs font-semibold text-brand-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                          <ExternalLink className="h-3.5 w-3.5" />
                          关联内容
                        </h4>
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'flex h-11 w-11 items-center justify-center rounded-xl border',
                              'bg-slate-800/60 border-slate-700/50'
                            )}
                          >
                            {(() => {
                              const Icon = getRelatedIcon(selectedMessage.relatedType);
                              return <Icon className="h-5 w-5 text-brand-400" />;
                            })()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white truncate">
                              {(() => {
                                const typeName: Record<string, string> = {
                                  video: '视频',
                                  copyright_ticket: '版权工单',
                                  settlement: '结算单',
                                  withdrawal: '提现申请',
                                  ad_campaign: '广告计划',
                                  server: '服务器',
                                  user: '用户',
                                };
                                return typeName[selectedMessage.relatedType ?? ''] ?? '关联对象';
                              })()}
                            </div>
                            <div className="text-xs text-slate-500 font-mono truncate">
                              ID: {selectedMessage.relatedId}
                            </div>
                          </div>
                          <button className="btn-primary !px-4 !py-2 text-xs">
                            <ExternalLink className="h-3.5 w-3.5" />
                            跳转查看
                          </button>
                        </div>
                      </div>
                    )}

                    {selectedMessage.voucherUrl && (
                      <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 mb-6">
                        <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5" />
                          凭证附件
                        </h4>
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl border bg-slate-800/60 border-slate-700/50">
                            <FileText className="h-5 w-5 text-emerald-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white truncate">
                              凭证文件.pdf
                            </div>
                            <div className="text-xs text-slate-500">
                              点击下载查看相关凭证
                            </div>
                          </div>
                          <button className="btn-success !px-4 !py-2 text-xs">
                            <Download className="h-3.5 w-3.5" />
                            下载凭证
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/30">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
                          消息类型
                        </p>
                        <p className="text-sm font-medium text-white">
                          {NOTIFICATION_TYPE_LABELS[selectedMessage.type]}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/30">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
                          创建日期
                        </p>
                        <p className="text-sm font-medium text-white">
                          {formatDate(selectedMessage.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-5 border-t border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    您可以在左侧列表中切换其他消息查看
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedMessage.voucherUrl && (
                      <button className="btn-secondary !px-4 !py-2 text-xs">
                        <Download className="h-3.5 w-3.5" />
                        下载凭证
                      </button>
                    )}
                    {selectedMessage.relatedId && (
                      <button className="btn-primary !px-4 !py-2 text-xs">
                        <ExternalLink className="h-3.5 w-3.5" />
                        跳转关联页面
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={cn(
              'fixed bottom-8 left-1/2 -translate-x-1/2 z-50',
              'px-5 py-3 rounded-xl shadow-xl backdrop-blur-xl border',
              'flex items-center gap-2 font-medium text-sm',
              toast.type === 'success'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-red-500/20 border-red-500/40 text-red-300'
            )}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
