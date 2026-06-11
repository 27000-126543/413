import { create } from 'zustand';
import type { User, UserRole } from '@/types';
import { DEMO_ACCOUNTS } from '@/utils/constants';
import { MOCK_USERS } from '@/mocks/data';

interface AuthState {
  currentUser: User | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => { success: boolean; message?: string };
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  isLoggedIn: false,

  login: (username, password) => {
    const account = DEMO_ACCOUNTS.find(
      (a) => a.username === username && a.password === password
    );
    if (!account) {
      return { success: false, message: '用户名或密码错误' };
    }
    const user = MOCK_USERS.find((u) => u.username === username);
    if (!user) {
      return { success: false, message: '用户数据不存在' };
    }
    if (user.status !== 'active') {
      return { success: false, message: '账号已被冻结，请联系管理员' };
    }
    set({ currentUser: user, isLoggedIn: true });
    return { success: true };
  },

  logout: () => {
    set({ currentUser: null, isLoggedIn: false });
  },

  switchRole: (role: UserRole) => {
    const { currentUser } = get();
    if (!currentUser) return;
    const targetUser = MOCK_USERS.find((u) => u.role === role && u.status === 'active');
    if (targetUser) {
      set({ currentUser: { ...currentUser, ...targetUser, role: targetUser.role } });
    }
  },
}));
