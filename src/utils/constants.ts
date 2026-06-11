import type { UserRole, VideoStatus, TicketStatus, NotificationType } from '@/types';

export const ROLE_LABELS: Record<UserRole, string> = {
  creator: '创作者',
  auditor: '内容审核员',
  operator: '运营经理',
  advertiser: '广告主',
  admin: '平台管理员',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  creator: 'badge-accent',
  auditor: 'badge-info',
  operator: 'badge-warning',
  advertiser: 'badge-success',
  admin: 'badge-danger',
};

export const VIDEO_STATUS_LABELS: Record<VideoStatus, string> = {
  uploading: '上传中',
  auditing: '审核中',
  rejected: '已驳回',
  transcoding: '转码中',
  published: '已发布',
  offline: '已下架',
};

export const VIDEO_STATUS_CLASSES: Record<VideoStatus, string> = {
  uploading: 'badge-info',
  auditing: 'badge-warning',
  rejected: 'badge-danger',
  transcoding: 'badge-accent',
  published: 'badge-success',
  offline: 'badge',
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  upheld: '投诉成立',
  dismissed: '投诉驳回',
};

export const TICKET_STATUS_CLASSES: Record<TicketStatus, string> = {
  pending: 'badge-warning',
  processing: 'badge-accent',
  upheld: 'badge-danger',
  dismissed: 'badge-success',
};

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  audit: '审核通知',
  complaint: '投诉通知',
  settlement: '结算通知',
  warning: '系统预警',
  system: '系统消息',
  advertisement: '广告通知',
};

export const NOTIFICATION_TYPE_CLASSES: Record<NotificationType, string> = {
  audit: 'badge-accent',
  complaint: 'badge-danger',
  settlement: 'badge-success',
  warning: 'badge-warning',
  system: 'badge-info',
  advertisement: 'badge',
};

export const AUDIT_FLAG_LABELS: Record<string, string> = {
  nude: '色情内容',
  violence: '暴力内容',
  politics: '政治敏感',
  audio_spam: '音频垃圾',
  copyright: '版权疑似',
};

export const CHANNELS = [
  { id: 'ch-001', name: '科技数码', icon: 'cpu', color: '#3B82F6', videoCount: 12800, totalViews: 89000000, description: '前沿科技，数码评测' },
  { id: 'ch-002', name: '游戏娱乐', icon: 'gamepad-2', color: '#8B5CF6', videoCount: 25600, totalViews: 156000000, description: '游戏直播，精彩集锦' },
  { id: 'ch-003', name: '生活美食', icon: 'utensils', color: '#F59E0B', videoCount: 18900, totalViews: 72000000, description: '美食探店，生活分享' },
  { id: 'ch-004', name: '知识教育', icon: 'graduation-cap', color: '#10B981', videoCount: 9800, totalViews: 45000000, description: '知识科普，在线教育' },
  { id: 'ch-005', name: '音乐舞蹈', icon: 'music', color: '#EC4899', videoCount: 15400, totalViews: 98000000, description: '原创音乐，舞蹈表演' },
  { id: 'ch-006', name: '影视综艺', icon: 'film', color: '#EF4444', videoCount: 22100, totalViews: 187000000, description: '影视解说，综艺片段' },
  { id: 'ch-007', name: '体育健身', icon: 'dumbbell', color: '#06B6D4', videoCount: 8700, totalViews: 34000000, description: '体育赛事，健身教程' },
  { id: 'ch-008', name: '旅行Vlog', icon: 'plane', color: '#14B8A6', videoCount: 11200, totalViews: 56000000, description: '旅行记录，风景分享' },
];

export const DEFAULT_SYSTEM_CONFIG = {
  id: 'config-default',
  contentGrades: [
    { grade: 'G', label: '全年龄', description: '所有年龄段均可观看', minAge: 0 },
    { grade: 'PG', label: '家长指引', description: '建议家长指导下观看', minAge: 7 },
    { grade: 'PG-13', label: '13+', description: '13岁以上适宜', minAge: 13 },
    { grade: 'R', label: '成人向', description: '18岁以上成人内容', minAge: 18 },
  ],
  adFrequency: {
    preRoll: 1,
    midRoll: 1,
    postRoll: 1,
    maxPerHour: 12,
  },
  splitRates: [
    { grade: 'S', rate: 0.7, label: 'S级创作者 (70%)' },
    { grade: 'A', rate: 0.6, label: 'A级创作者 (60%)' },
    { grade: 'B', rate: 0.5, label: 'B级创作者 (50%)' },
    { grade: 'C', rate: 0.4, label: 'C级创作者 (40%)' },
  ],
  overdueDays: 30,
  uploadLimitPerDay: 20,
  autoAuditThreshold: 85,
};

export const DEMO_ACCOUNTS = [
  { role: 'creator' as UserRole, username: 'creator', password: '123456', label: '创作者', desc: '上传视频、查看数据、提现' },
  { role: 'auditor' as UserRole, username: 'auditor', password: '123456', label: '审核员', desc: '视频审核、工单仲裁' },
  { role: 'operator' as UserRole, username: 'operator', password: '123456', label: '运营经理', desc: '内容运营、提现审批' },
  { role: 'advertiser' as UserRole, username: 'advertiser', password: '123456', label: '广告主', desc: '投放广告、效果分析' },
  { role: 'admin' as UserRole, username: 'admin', password: '123456', label: '管理员', desc: '系统配置、全局管理' },
];
