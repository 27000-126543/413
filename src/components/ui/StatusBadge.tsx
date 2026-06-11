import { motion } from 'framer-motion';
import {
  VIDEO_STATUS_LABELS,
  VIDEO_STATUS_CLASSES,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_CLASSES,
  NOTIFICATION_TYPE_LABELS,
  NOTIFICATION_TYPE_CLASSES,
} from '@/utils/constants';
import type { VideoStatus, TicketStatus, NotificationType } from '@/types';
import { cn } from '@/lib/utils';

export type BadgeType = 'video' | 'ticket' | 'notification' | 'withdrawal' | 'settlement';

export type WithdrawalStatus = 'pending' | 'approved' | 'rejected' | 'paid';
export type SettlementStatus = 'generated' | 'settled' | 'overdue' | 'frozen';
export type AdStatus = 'draft' | 'active' | 'paused' | 'completed' | 'rejected';
export type ServerStatus = 'online' | 'warning' | 'critical' | 'offline';

const WITHDRAWAL_STATUS_LABELS: Record<WithdrawalStatus, string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已驳回',
  paid: '已打款',
};

const WITHDRAWAL_STATUS_CLASSES: Record<WithdrawalStatus, string> = {
  pending: 'badge-warning',
  approved: 'badge-accent',
  rejected: 'badge-danger',
  paid: 'badge-success',
};

const SETTLEMENT_STATUS_LABELS: Record<SettlementStatus, string> = {
  generated: '已生成',
  settled: '已结算',
  overdue: '已逾期',
  frozen: '已冻结',
};

const SETTLEMENT_STATUS_CLASSES: Record<SettlementStatus, string> = {
  generated: 'badge-info',
  settled: 'badge-success',
  overdue: 'badge-danger',
  frozen: 'badge-warning',
};

export type StatusBadgeStatus =
  | VideoStatus
  | TicketStatus
  | NotificationType
  | WithdrawalStatus
  | SettlementStatus
  | AdStatus
  | ServerStatus;

export interface StatusBadgeProps {
  status: StatusBadgeStatus;
  type: BadgeType;
  className?: string;
  showIcon?: boolean;
}

export default function StatusBadge({
  status,
  type,
  className,
  showIcon = false,
}: StatusBadgeProps) {
  let label = '';
  let badgeClass = 'badge';

  switch (type) {
    case 'video':
      label = VIDEO_STATUS_LABELS[status as VideoStatus] ?? status;
      badgeClass = VIDEO_STATUS_CLASSES[status as VideoStatus] ?? 'badge';
      break;
    case 'ticket':
      label = TICKET_STATUS_LABELS[status as TicketStatus] ?? status;
      badgeClass = TICKET_STATUS_CLASSES[status as TicketStatus] ?? 'badge';
      break;
    case 'notification':
      label = NOTIFICATION_TYPE_LABELS[status as NotificationType] ?? status;
      badgeClass = NOTIFICATION_TYPE_CLASSES[status as NotificationType] ?? 'badge';
      break;
    case 'withdrawal':
      label = WITHDRAWAL_STATUS_LABELS[status as WithdrawalStatus] ?? status;
      badgeClass = WITHDRAWAL_STATUS_CLASSES[status as WithdrawalStatus] ?? 'badge';
      break;
    case 'settlement':
      label = SETTLEMENT_STATUS_LABELS[status as SettlementStatus] ?? status;
      badgeClass = SETTLEMENT_STATUS_CLASSES[status as SettlementStatus] ?? 'badge';
      break;
  }

  const dotColorMap: Record<string, string> = {
    'badge-success': 'bg-emerald-400',
    'badge-warning': 'bg-amber-400',
    'badge-danger': 'bg-red-400',
    'badge-info': 'bg-violet-400',
    'badge-accent': 'bg-accent-400',
    'badge': 'bg-slate-400',
  };

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={cn(badgeClass, className)}
    >
      {showIcon && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            dotColorMap[badgeClass] ?? 'bg-slate-400'
          )}
        />
      )}
      {label}
    </motion.span>
  );
}
