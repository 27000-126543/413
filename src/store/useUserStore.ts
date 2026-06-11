import { create } from 'zustand';
import type { User, UserRole } from '@/types';
import { MOCK_USERS } from '@/mocks/data';

const EXTENDED_USERS: User[] = [
  ...MOCK_USERS,
  {
    id: 'u-creator-002',
    username: 'li_video',
    email: 'li_video@videohub.com',
    phone: '13800138006',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-002',
    status: 'active',
    createdAt: '2025-07-12T08:20:00Z',
    channelName: '游戏风云录',
    followerCount: 86400,
    grade: 'A',
    balance: 24500.0,
  },
  {
    id: 'u-creator-003',
    username: 'wang_tech',
    email: 'wang_tech@videohub.com',
    phone: '13800138007',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-003',
    status: 'active',
    createdAt: '2025-09-05T14:10:00Z',
    channelName: '科技评测室',
    followerCount: 42500,
    grade: 'B',
    balance: 7850.5,
  },
  {
    id: 'u-creator-004',
    username: 'chen_music',
    email: 'chen_music@videohub.com',
    phone: '13800138008',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-004',
    status: 'frozen',
    createdAt: '2025-08-20T10:00:00Z',
    channelName: '原创音乐站',
    followerCount: 32100,
    grade: 'B',
    balance: 15600.0,
  },
  {
    id: 'u-creator-005',
    username: 'zhao_game',
    email: 'zhao_game@videohub.com',
    phone: '13800138009',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-005',
    status: 'active',
    createdAt: '2025-06-30T16:30:00Z',
    channelName: '电竞达人说',
    followerCount: 75800,
    grade: 'A',
    balance: 31200.0,
  },
  {
    id: 'u-creator-006',
    username: 'sun_travel',
    email: 'sun_travel@videohub.com',
    phone: '13800138010',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-006',
    status: 'active',
    createdAt: '2025-10-01T09:45:00Z',
    channelName: '环球旅行记',
    followerCount: 18900,
    grade: 'C',
    balance: 3200.0,
  },
  {
    id: 'u-creator-007',
    username: 'yang_food',
    email: 'yang_food@videohub.com',
    phone: '13800138011',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-007',
    status: 'active',
    createdAt: '2025-08-15T09:00:00Z',
    channelName: '美食探店家',
    followerCount: 56000,
    grade: 'A',
    balance: 25600.0,
  },
  {
    id: 'u-creator-008',
    username: 'han_edu',
    email: 'han_edu@videohub.com',
    phone: '13800138012',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-008',
    status: 'active',
    createdAt: '2025-09-10T10:00:00Z',
    channelName: '知识教育圈',
    followerCount: 28000,
    grade: 'B',
    balance: 6664.0,
  },
  {
    id: 'u-creator-009',
    username: 'lin_sports',
    email: 'lin_sports@videohub.com',
    phone: '13800138013',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-009',
    status: 'active',
    createdAt: '2025-05-20T14:00:00Z',
    channelName: '体育健身',
    followerCount: 15000,
    grade: 'C',
    balance: 2275.0,
  },
  {
    id: 'u-creator-010',
    username: 'zhou_movie',
    email: 'zhou_movie@videohub.com',
    phone: '13800138014',
    role: 'creator',
    avatar: 'https://i.pravatar.cc/150?u=u-creator-010',
    status: 'active',
    createdAt: '2025-03-08T16:00:00Z',
    channelName: '影视综艺',
    followerCount: 128000,
    grade: 'S',
    balance: 70200.0,
  },
  {
    id: 'u-auditor-002',
    username: 'zhou_audit',
    email: 'zhou_audit@videohub.com',
    phone: '13900139008',
    role: 'auditor',
    avatar: 'https://i.pravatar.cc/150?u=u-auditor-002',
    status: 'active',
    createdAt: '2025-06-10T09:30:00Z',
  },
  {
    id: 'u-auditor-003',
    username: 'wu_audit',
    email: 'wu_audit@videohub.com',
    phone: '13900139009',
    role: 'auditor',
    avatar: 'https://i.pravatar.cc/150?u=u-auditor-003',
    status: 'pending',
    createdAt: '2025-12-01T11:20:00Z',
  },
  {
    id: 'u-operator-002',
    username: 'zheng_op',
    email: 'zheng_op@videohub.com',
    phone: '13700137008',
    role: 'operator',
    avatar: 'https://i.pravatar.cc/150?u=u-operator-002',
    status: 'active',
    createdAt: '2025-05-15T10:00:00Z',
  },
  {
    id: 'u-advertiser-002',
    username: 'feng_ad',
    email: 'feng_ad@videohub.com',
    phone: '13600136008',
    role: 'advertiser',
    avatar: 'https://i.pravatar.cc/150?u=u-advertiser-002',
    status: 'active',
    createdAt: '2025-09-20T13:10:00Z',
    companyName: '风驰传媒有限公司',
    balance: 180000,
  },
  {
    id: 'u-advertiser-003',
    username: 'yuan_ad',
    email: 'yuan_ad@videohub.com',
    phone: '13600136009',
    role: 'advertiser',
    avatar: 'https://i.pravatar.cc/150?u=u-advertiser-003',
    status: 'frozen',
    createdAt: '2025-08-05T15:40:00Z',
    companyName: '远景广告代理',
    balance: 50000,
  },
];

interface UserState {
  users: User[];
  loading: boolean;
  fetchUsers: () => Promise<void>;
  getUserById: (id: string) => User | undefined;
  updateUserStatus: (id: string, status: 'active' | 'frozen' | 'pending') => void;
  updateUserRole: (id: string, role: UserRole) => void;
  addUser: (user: Partial<User> & Pick<User, 'username' | 'email' | 'role'>) => User;
}

export const useUserStore = create<UserState>((set, get) => ({
  users: [...EXTENDED_USERS],
  loading: false,

  fetchUsers: async () => {
    const current = get().users;
    const mockIds = new Set(EXTENDED_USERS.map((m) => m.id));
    const changed = current.filter((u) => {
      const orig = EXTENDED_USERS.find((m) => m.id === u.id);
      return !orig || orig.status !== u.status;
    });
    const changedIds = new Set(changed.map((u) => u.id));
    set({ loading: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    const merged = EXTENDED_USERS.map((mu) => {
      const modified = current.find((u) => u.id === mu.id && changedIds.has(u.id));
      return modified ? modified : mu;
    });
    current.filter((u) => !EXTENDED_USERS.find((m) => m.id === u.id)).forEach((u) => {
      if (!merged.find((m) => m.id === u.id)) merged.push(u);
    });
    set({ users: merged, loading: false });
  },

  getUserById: (id) => {
    return get().users.find((u) => u.id === id);
  },

  updateUserStatus: (id, status) => {
    set((state) => ({
      users: state.users.map((u) =>
        u.id === id ? { ...u, status } : u
      ),
    }));
  },

  updateUserRole: (id, role) => {
    set((state) => ({
      users: state.users.map((u) =>
        u.id === id ? { ...u, role } : u
      ),
    }));
  },

  addUser: (data) => {
    const id = `u-${data.role}-${Date.now()}`;
    const newUser: User = {
      id,
      username: data.username,
      email: data.email,
      phone: data.phone || '',
      role: data.role,
      avatar: data.avatar || `https://i.pravatar.cc/150?u=${id}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      ...data,
    } as User;
    set((state) => ({ users: [newUser, ...state.users] }));
    return newUser;
  },
}));
