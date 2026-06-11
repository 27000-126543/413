import { create } from 'zustand';
import type { Settlement, Withdrawal } from '@/types';
import { MOCK_SETTLEMENTS, MOCK_WITHDRAWALS } from '@/mocks/data';
import { useUserStore } from './useUserStore';

type WithdrawalCreateData = Partial<Withdrawal> & Pick<Withdrawal, 'userId' | 'settlementId' | 'amount' | 'bankAccount' | 'bankName' | 'accountHolder'>;

const EXTENDED_SETTLEMENTS: Settlement[] = [
  ...MOCK_SETTLEMENTS,
  {
    id: 'sm-009',
    userId: 'u-creator-007',
    userName: 'yang_food',
    userAvatar: 'https://i.pravatar.cc/150?u=u-creator-007',
    month: '2025-11',
    totalViews: 3200000,
    viewRevenue: 16000,
    adShareRevenue: 9600,
    totalAmount: 25600,
    splitRate: 0.6,
    status: 'generated',
    dueDate: '2025-12-15',
    createdAt: '2025-12-01T08:00:00Z',
    channelBreakdown: [
      { channel: '生活美食', views: 3200000, revenue: 25600 },
    ],
  },
  {
    id: 'sm-010',
    userId: 'u-creator-008',
    userName: 'han_edu',
    userAvatar: 'https://i.pravatar.cc/150?u=u-creator-008',
    month: '2025-11',
    totalViews: 980000,
    viewRevenue: 3920,
    adShareRevenue: 2744,
    totalAmount: 6664,
    splitRate: 0.5,
    status: 'overdue',
    dueDate: '2025-10-15',
    createdAt: '2025-11-01T08:00:00Z',
    channelBreakdown: [
      { channel: '知识教育', views: 980000, revenue: 6664 },
    ],
  },
  {
    id: 'sm-011',
    userId: 'u-creator-009',
    userName: 'lin_sports',
    userAvatar: 'https://i.pravatar.cc/150?u=u-creator-009',
    month: '2025-11',
    totalViews: 650000,
    viewRevenue: 1300,
    adShareRevenue: 975,
    totalAmount: 2275,
    splitRate: 0.4,
    status: 'generated',
    dueDate: '2025-12-15',
    createdAt: '2025-12-01T08:00:00Z',
    channelBreakdown: [
      { channel: '体育健身', views: 650000, revenue: 2275 },
    ],
  },
  {
    id: 'sm-012',
    userId: 'u-creator-010',
    userName: 'zhou_movie',
    userAvatar: 'https://i.pravatar.cc/150?u=u-creator-010',
    month: '2025-11',
    totalViews: 7800000,
    viewRevenue: 39000,
    adShareRevenue: 31200,
    totalAmount: 70200,
    splitRate: 0.7,
    status: 'generated',
    dueDate: '2025-12-15',
    createdAt: '2025-12-01T08:00:00Z',
    channelBreakdown: [
      { channel: '影视综艺', views: 5200000, revenue: 46800 },
      { channel: '游戏娱乐', views: 2600000, revenue: 23400 },
    ],
  },
];

interface SettlementState {
  settlements: Settlement[];
  withdrawals: Withdrawal[];
  loading: boolean;
  fetchSettlements: () => Promise<void>;
  fetchWithdrawals: () => Promise<void>;
  createWithdrawal: (data: WithdrawalCreateData) => Withdrawal;
  approveWithdrawal: (id: string) => void;
  rejectWithdrawal: (id: string, reason: string) => void;
  markPaid: (id: string) => void;
  markSettled: (id: string) => void;
  batchSettle: (ids: string[]) => number;
  freezeSettlementAndUser: (settlementId: string, userId: string) => void;
}

export const useSettlementStore = create<SettlementState>((set, get) => ({
  settlements: [...EXTENDED_SETTLEMENTS],
  withdrawals: [...MOCK_WITHDRAWALS],
  loading: false,

  fetchSettlements: async () => {
    const current = get().settlements;
    const mockIds = new Set(EXTENDED_SETTLEMENTS.map((m) => m.id));
    const userModified = current.filter((s) => !mockIds.has(s.id) || s.status !== EXTENDED_SETTLEMENTS.find((m) => m.id === s.id)?.status);
    const changedIds = new Set(userModified.map((s) => s.id));
    set({ loading: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    const merged = EXTENDED_SETTLEMENTS.map((ms) => {
      const changed = current.find((s) => s.id === ms.id && changedIds.has(s.id));
      return changed ? changed : ms;
    });
    current.filter((s) => !EXTENDED_SETTLEMENTS.find((m) => m.id === s.id)).forEach((s) => {
      if (!merged.find((m) => m.id === s.id)) merged.push(s);
    });
    set({ settlements: merged, loading: false });
  },

  fetchWithdrawals: async () => {
    set({ loading: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ withdrawals: [...MOCK_WITHDRAWALS], loading: false });
  },

  createWithdrawal: (data) => {
    const settlement = get().settlements.find((s) => s.id === data.settlementId);
    const newWithdrawal: Withdrawal = {
      id: `w${Date.now()}`,
      userId: data.userId,
      userName: data.userName ?? settlement?.userName,
      userAvatar: data.userAvatar ?? settlement?.userAvatar,
      settlementId: data.settlementId,
      settlementMonth: data.settlementMonth ?? settlement?.month,
      amount: data.amount,
      bankAccount: data.bankAccount,
      bankName: data.bankName,
      accountHolder: data.accountHolder,
      status: 'pending',
      createdAt: new Date().toISOString(),
      ...data,
    };
    set((state) => ({ withdrawals: [newWithdrawal, ...state.withdrawals] }));
    return newWithdrawal;
  },

  approveWithdrawal: (id) => {
    set((state) => ({
      withdrawals: state.withdrawals.map((w) =>
        w.id === id
          ? {
              ...w,
              status: 'approved',
              approverId: 'u004',
              approverName: 'operator01',
            }
          : w
      ),
    }));
  },

  rejectWithdrawal: (id, reason) => {
    set((state) => ({
      withdrawals: state.withdrawals.map((w) =>
        w.id === id
          ? {
              ...w,
              status: 'rejected',
              approverId: 'u004',
              approverName: 'operator01',
              rejectReason: reason,
            }
          : w
      ),
    }));
  },

  markPaid: (id) => {
    set((state) => ({
      withdrawals: state.withdrawals.map((w) =>
        w.id === id
          ? {
              ...w,
              status: 'paid',
              paidAt: new Date().toISOString(),
            }
          : w
      ),
    }));
  },

  markSettled: (id) => {
    set((state) => ({
      settlements: state.settlements.map((s) =>
        s.id === id
          ? {
              ...s,
              status: 'settled',
              settledAt: new Date().toISOString(),
            }
          : s
      ),
    }));
  },

  batchSettle: (ids) => {
    let count = 0;
    set((state) => ({
      settlements: state.settlements.map((s) => {
        if (ids.includes(s.id) && (s.status === 'generated' || s.status === 'overdue')) {
          count++;
          return { ...s, status: 'settled', settledAt: new Date().toISOString() };
        }
        return s;
      }),
    }));
    return count;
  },

  freezeSettlementAndUser: (settlementId, userId) => {
    set((state) => ({
      settlements: state.settlements.map((s) =>
        s.id === settlementId ? { ...s, status: 'frozen' } : s
      ),
    }));
    const { updateUserStatus } = useUserStore.getState();
    updateUserStatus(userId, 'frozen');
  },
}));
