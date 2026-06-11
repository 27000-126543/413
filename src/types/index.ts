export type UserRole = 'creator' | 'auditor' | 'operator' | 'advertiser' | 'admin';

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar: string;
  status: 'active' | 'frozen' | 'pending';
  createdAt: string;
  channelName?: string;
  followerCount?: number;
  grade?: 'S' | 'A' | 'B' | 'C';
  companyName?: string;
  balance?: number;
}

export type VideoStatus = 'uploading' | 'auditing' | 'rejected' | 'transcoding' | 'published' | 'offline';

export interface Video {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  videoUrl: string;
  duration: number;
  creatorId: string;
  creatorName?: string;
  channelId: string;
  channelName?: string;
  tags: string[];
  status: VideoStatus;
  isPinned: boolean;
  isTop: boolean;
  rejectReason?: string;
  resolution: ('480p' | '720p' | '1080p' | '4k')[];
  fingerprint: string;
  views: number;
  likes: number;
  shares: number;
  auditProgress?: number;
  transcodeProgress?: number;
  createdAt: string;
  publishedAt?: string;
}

export interface AIFlag {
  type: 'nude' | 'violence' | 'politics' | 'audio_spam' | 'copyright';
  typeLabel: string;
  confidence: number;
  timestamp: number;
  bbox?: [number, number, number, number];
  severity: 'low' | 'medium' | 'high';
}

export interface AuditRecord {
  id: string;
  videoId: string;
  auditorId: string;
  auditorName?: string;
  aiScore: number;
  aiFlags: AIFlag[];
  result: 'pass' | 'reject' | 'pending';
  comment: string;
  createdAt: string;
}

export type TicketStatus = 'pending' | 'processing' | 'upheld' | 'dismissed';

export interface CopyrightTicket {
  id: string;
  status: TicketStatus;
  complainantId: string;
  complainantName?: string;
  respondentId: string;
  respondentName?: string;
  originalVideoId: string;
  originalVideoTitle?: string;
  originalVideoCover?: string;
  accusedVideoId: string;
  accusedVideoTitle?: string;
  accusedVideoCover?: string;
  fingerprintMatch: number;
  description: string;
  arbitration?: TicketArbitration;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
}

export interface TicketArbitration {
  arbitratorId: string;
  arbitratorName?: string;
  decision: 'upheld' | 'dismissed';
  reason: string;
  awardedAmount?: number;
  decidedAt: string;
}

export interface AdCampaign {
  id: string;
  advertiserId: string;
  name: string;
  budget: number;
  consumed: number;
  targeting: AdTargeting;
  creative: AdCreative;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'rejected';
  startDate: string;
  endDate: string;
  impressions: number;
  clicks: number;
  ctr: number;
  createdAt: string;
}

export interface AdTargeting {
  ageRange: [number, number];
  gender: 'male' | 'female' | 'all';
  regions: string[];
  interests: string[];
  channels: string[];
  timeSlots: [number, number][];
}

export interface AdCreative {
  title: string;
  description: string;
  imageUrl: string;
  videoUrl?: string;
  landingUrl: string;
  ctaText: string;
}

export interface AdConsumption {
  id: string;
  campaignId: string;
  date: string;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cost: number;
}

export interface Settlement {
  id: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  month: string;
  totalViews: number;
  viewRevenue: number;
  adShareRevenue: number;
  totalAmount: number;
  splitRate: number;
  status: 'generated' | 'settled' | 'overdue' | 'frozen';
  dueDate: string;
  settledAt?: string;
  createdAt: string;
  channelBreakdown?: { channel: string; views: number; revenue: number }[];
}

export interface Withdrawal {
  id: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  settlementId: string;
  settlementMonth?: string;
  amount: number;
  bankAccount: string;
  bankName: string;
  accountHolder: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  approverId?: string;
  approverName?: string;
  rejectReason?: string;
  paidAt?: string;
  voucherUrl?: string;
  createdAt: string;
}

export interface ServerNode {
  id: string;
  name: string;
  region: string;
  ip: string;
  status: 'online' | 'warning' | 'critical' | 'offline';
  cpuUsage: number;
  memoryUsage: number;
  bandwidthIn: number;
  bandwidthOut: number;
  threshold: { cpu: number; memory: number; bandwidth: number };
}

export interface MonitorLog {
  id: string;
  serverId: string;
  timestamp: string;
  cpuUsage: number;
  memoryUsage: number;
  bandwidthIn: number;
  bandwidthOut: number;
  diskIO: number;
}

export type NotificationType = 'audit' | 'complaint' | 'settlement' | 'warning' | 'system' | 'advertisement';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  typeLabel?: string;
  title: string;
  content: string;
  relatedId?: string;
  relatedType?: string;
  voucherUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Channel {
  id: string;
  name: string;
  icon: string;
  description: string;
  videoCount: number;
  totalViews: number;
  color: string;
}

export interface SystemConfig {
  id: string;
  contentGrades: { grade: string; label: string; description: string; minAge: number }[];
  adFrequency: { preRoll: number; midRoll: number; postRoll: number; maxPerHour: number };
  splitRates: { grade: string; rate: number; label: string }[];
  overdueDays: number;
  uploadLimitPerDay: number;
  autoAuditThreshold: number;
}

export interface MonthlyReport {
  id: string;
  month: string;
  totalVideos: number;
  totalViews: number;
  totalRevenue: number;
  newCreators: number;
  activeCreators: number;
  adRevenue: number;
  channelStats: { channelId: string; channelName: string; videos: number; views: number; revenue: number }[];
  generatedAt: string;
}
