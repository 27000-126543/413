import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  UserPlus,
  Shield,
  Snowflake,
  Users,
  Edit,
  Ban,
  CheckCircle2,
  Calendar,
  Mail,
  Clock,
  TrendingUp,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import DataTable from '@/components/ui/DataTable';
import type { DataTableColumn } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import type { SettlementStatus } from '@/components/ui/StatusBadge';
import { ROLE_LABELS, ROLE_COLORS } from '@/utils/constants';
import { useUserStore } from '@/store/useUserStore';
import type { User, UserRole } from '@/types';
import { cn } from '@/lib/utils';
import { formatDate, formatNumber } from '@/utils/format';

type AccountStatus = 'active' | 'frozen' | 'pending';

const STATUS_LABELS: Record<AccountStatus, string> = {
  active: '正常',
  frozen: '冻结',
  pending: '待审',
};

const STATUS_CLASSES: Record<AccountStatus, string> = {
  active: 'badge-success',
  frozen: 'badge-danger',
  pending: 'badge-warning',
};

const ROLE_TABS: { key: UserRole | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'creator', label: '创作者' },
  { key: 'auditor', label: '审核员' },
  { key: 'operator', label: '运营' },
  { key: 'advertiser', label: '广告主' },
];

const STATUS_FILTERS: { key: AccountStatus | 'all'; label: string }[] = [
  { key: 'all', label: '全部状态' },
  { key: 'active', label: '正常' },
  { key: 'frozen', label: '冻结' },
  { key: 'pending', label: '待审' },
];

const generateTrendData = () => {
  const data = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const base = 120 + Math.random() * 80;
    data.push({
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      users: Math.round(base + Math.sin(i / 2) * 30),
    });
  }
  return data;
};

const LAST_LOGIN_MAP: Record<string, string> = {
  'u-creator-001': '2025-12-10T08:30:00Z',
  'u-auditor-001': '2025-12-10T09:15:00Z',
  'u-operator-001': '2025-12-10T10:00:00Z',
  'u-advertiser-001': '2025-12-09T16:20:00Z',
  'u-admin-001': '2025-12-10T07:45:00Z',
  'u-creator-002': '2025-12-10T14:50:00Z',
  'u-creator-003': '2025-12-09T20:10:00Z',
  'u-creator-004': '2025-11-28T11:30:00Z',
  'u-creator-005': '2025-12-10T19:30:00Z',
  'u-creator-006': '2025-12-08T12:40:00Z',
  'u-auditor-002': '2025-12-10T08:00:00Z',
  'u-auditor-003': null as unknown as string,
  'u-operator-002': '2025-12-09T18:30:00Z',
  'u-advertiser-002': '2025-12-08T09:15:00Z',
  'u-advertiser-003': '2025-10-15T14:20:00Z',
  'u-creator-007': '2025-12-09T15:00:00Z',
  'u-creator-008': '2025-12-10T08:30:00Z',
  'u-creator-009': '2025-12-08T20:10:00Z',
  'u-creator-010': '2025-12-10T12:00:00Z',
};

interface NewUserForm {
  username: string;
  email: string;
  role: UserRole;
  phone: string;
}

interface EditRoleForm {
  role: UserRole;
}

export default function AdminUsers() {
  const { users, updateUserStatus, updateUserRole, addUser } = useUserStore();
  const [roleTab, setRoleTab] = useState<UserRole | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'all'>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState<NewUserForm>({
    username: '',
    email: '',
    role: 'creator',
    phone: '',
  });
  const [editRole, setEditRole] = useState<EditRoleForm>({ role: 'creator' });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const trendData = useMemo(() => generateTrendData(), []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleTab !== 'all' && u.role !== roleTab) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (searchKeyword) {
        const kw = searchKeyword.toLowerCase();
        return (
          u.username.toLowerCase().includes(kw) ||
          u.email.toLowerCase().includes(kw) ||
          (u.channelName?.toLowerCase().includes(kw) ?? false)
        );
      }
      return true;
    });
  }, [users, roleTab, statusFilter, searchKeyword]);

  const stats = useMemo(() => {
    const total = users.length;
    const creators = users.filter((u) => u.role === 'creator').length;
    const frozen = users.filter((u) => u.status === 'frozen').length;
    const pending = users.filter((u) => u.status === 'pending').length;
    return { total, creators, frozen, pending };
  }, [users]);

  const handleFreezeToggle = (user: User) => {
    const newStatus = user.status === 'frozen' ? 'active' : 'frozen';
    updateUserStatus(user.id, newStatus);
    showToast(newStatus === 'active' ? `已解冻账号：${user.username}` : `已冻结账号：${user.username}`);
  };

  const handleEditRole = (user: User) => {
    setEditingUser(user);
    setEditRole({ role: user.role });
    setShowEditModal(true);
  };

  const confirmEditRole = () => {
    if (!editingUser) return;
    updateUserRole(editingUser.id, editRole.role);
    setShowEditModal(false);
    setEditingUser(null);
    showToast(`已更新角色：${editingUser.username} → ${ROLE_LABELS[editRole.role]}`);
  };

  const handleAddUser = () => {
    if (!newUser.username || !newUser.email) {
      showToast('请填写用户名和邮箱', 'error');
      return;
    }
    const user = addUser({
      username: newUser.username,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
    });
    setShowAddModal(false);
    setNewUser({ username: '', email: '', role: 'creator', phone: '' });
    showToast(`已创建用户：${user.username}`);
  };

  const columns: DataTableColumn<User>[] = [
    {
      key: 'user',
      title: '用户信息',
      width: 240,
      render: (_v, row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.avatar}
            alt={row.username}
            className="h-10 w-10 rounded-full border-2 border-slate-600 object-cover"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-white truncate">{row.username}</span>
              {row.grade && (
                <span className="badge bg-accent-500/15 text-accent-400 border-accent-500/30 !text-[10px] !px-2">
                  {row.grade}级
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={cn('badge !text-[10px] !py-0', ROLE_COLORS[row.role])}>
                {ROLE_LABELS[row.role]}
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      title: '邮箱 / 联系方式',
      render: (_v, row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-sm text-slate-300">
            <Mail className="h-3.5 w-3.5 text-slate-500" />
            <span className="truncate">{row.email}</span>
          </div>
          {row.phone && (
            <div className="text-xs text-slate-500">{row.phone}</div>
          )}
        </div>
      ),
    },
    {
      key: 'channelInfo',
      title: '注册 / 认证信息',
      render: (_v, row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-sm text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            <span>{formatDate(row.createdAt)}</span>
          </div>
          {row.channelName && (
            <div className="text-xs text-accent-400 truncate">频道：{row.channelName}</div>
          )}
          {row.companyName && (
            <div className="text-xs text-emerald-400 truncate">公司：{row.companyName}</div>
          )}
          {row.followerCount !== undefined && (
            <div className="text-xs text-slate-500">
              粉丝：{formatNumber(row.followerCount)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      title: '账号状态',
      render: (v) => (
        <span className={cn('badge', STATUS_CLASSES[v as AccountStatus])}>
          {STATUS_LABELS[v as AccountStatus]}
        </span>
      ),
    },
    {
      key: 'lastLogin',
      title: '最后登录',
      render: (_v, row) => {
        const lastLogin = LAST_LOGIN_MAP[row.id];
        return (
          <div className="flex items-center gap-1.5 text-sm">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span className={cn(!lastLogin && 'text-slate-600 italic')}>
              {lastLogin ? formatDate(lastLogin) : '从未登录'}
            </span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      title: '操作',
      width: 200,
      render: (_v, row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleEditRole(row)}
            className="btn-ghost !px-2.5 !py-1.5 text-xs"
            title="编辑角色"
          >
            <Edit className="h-3.5 w-3.5" />
            <span>角色</span>
          </button>
          <button
            onClick={() => handleFreezeToggle(row)}
            className={cn(
              '!px-2.5 !py-1.5 text-xs btn-ghost',
              row.status === 'frozen'
                ? 'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10'
                : 'text-red-400 hover:text-red-300 hover:bg-red-500/10'
            )}
            title={row.status === 'frozen' ? '解冻账号' : '冻结账号'}
          >
            {row.status === 'frozen' ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>解冻</span>
              </>
            ) : (
              <>
                <Ban className="h-3.5 w-3.5" />
                <span>冻结</span>
              </>
            )}
          </button>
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
        <h1 className="page-title flex items-center gap-2">
          <Shield className="h-7 w-7 text-brand-400" />
          用户管理
        </h1>
        <p className="page-subtitle">管理平台所有用户账号、角色分配和状态控制</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <StatCard
          title="平台总用户"
          value={formatNumber(stats.total * 83733)}
          icon={Users}
          trend={5.2}
          trendLabel="周环比增长"
          colorClass="brand"
        />
        <StatCard
          title="创作者总数"
          value={formatNumber(stats.creators * 12433)}
          icon={Sparkles}
          trend={8.7}
          trendLabel="月新增创作者"
          colorClass="accent"
        />
        <StatCard
          title="冻结账号"
          value={stats.frozen + 186}
          icon={Snowflake}
          trend={-3.1}
          trendLabel="较上周"
          colorClass="danger"
        />
        <div className="glass-card-hover p-5 relative overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-400">新增用户趋势</p>
              <motion.p
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="mt-2 text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-1.5"
              >
                +{Math.round(850 + Math.random() * 200)}
                <span className="text-xs font-normal text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="h-3 w-3" />
                  12.4%
                </span>
              </motion.p>
            </div>
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 }}
              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-brand-600/10 border border-brand-500/30"
            >
              <Users className="h-6 w-6 text-brand-400" />
            </motion.div>
          </div>
          <div className="mt-3 h-16 -mx-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="usersTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#E2E8F0',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#usersTrendGrad)"
                  dot={false}
                  activeDot={{ r: 3, stroke: '#3B82F6', strokeWidth: 2, fill: '#0F172A' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="glass-card-hover p-5 sm:p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-start gap-4 mb-5">
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap gap-1 bg-slate-900/50 rounded-xl p-1 w-fit">
              {ROLE_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setRoleTab(tab.key)}
                  className={cn(
                    'px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
                    roleTab === tab.key
                      ? 'bg-gradient-brand text-white shadow-glow-brand'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as AccountStatus | 'all')}
                  className="input-base pl-9 pr-8 !py-2 w-36 appearance-none cursor-pointer text-sm"
                >
                  {STATUS_FILTERS.map((f) => (
                    <option key={f.key} value={f.key} className="bg-slate-900">
                      {f.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
              </div>
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="搜索用户名、邮箱、频道名..."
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
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary whitespace-nowrap"
          >
            <UserPlus className="h-4 w-4" />
            新增用户
          </button>
        </div>

        <DataTable<User>
          columns={columns}
          data={filteredUsers}
          rowKey="id"
          emptyText="暂无符合条件的用户"
        />
      </motion.div>

      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="新增用户"
        size="md"
        footer={
          <>
            <button onClick={() => setShowAddModal(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleAddUser} className="btn-primary">
              创建用户
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">用户名 <span className="text-red-400">*</span></label>
            <input
              type="text"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              className="input-base"
              placeholder="请输入用户名"
            />
          </div>
          <div>
            <label className="label-base">邮箱 <span className="text-red-400">*</span></label>
            <input
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="input-base"
              placeholder="请输入邮箱地址"
            />
          </div>
          <div>
            <label className="label-base">手机号</label>
            <input
              type="tel"
              value={newUser.phone}
              onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              className="input-base"
              placeholder="请输入手机号"
            />
          </div>
          <div>
            <label className="label-base">角色 <span className="text-red-400">*</span></label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setNewUser({ ...newUser, role: r })}
                  className={cn(
                    'px-3 py-2 rounded-xl text-sm font-medium border transition-all',
                    newUser.role === r
                      ? 'bg-gradient-brand border-transparent text-white shadow-glow-brand'
                      : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-accent-400/50 hover:text-white'
                  )}
                >
                  {ROLE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingUser(null); }}
        title={`编辑角色 - ${editingUser?.username}`}
        size="sm"
        footer={
          <>
            <button
              onClick={() => { setShowEditModal(false); setEditingUser(null); }}
              className="btn-secondary"
            >
              取消
            </button>
            <button onClick={confirmEditRole} className="btn-primary">
              确认修改
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {editingUser && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <img
                src={editingUser.avatar}
                alt={editingUser.username}
                className="h-12 w-12 rounded-full border-2 border-slate-600 object-cover"
              />
              <div>
                <div className="font-medium text-white">{editingUser.username}</div>
                <div className="text-sm text-slate-400">当前角色：{ROLE_LABELS[editingUser.role]}</div>
              </div>
            </div>
          )}
          <div>
            <label className="label-base">新角色</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setEditRole({ role: r })}
                  className={cn(
                    'px-3 py-2 rounded-xl text-sm font-medium border transition-all',
                    editRole.role === r
                      ? 'bg-gradient-brand border-transparent text-white shadow-glow-brand'
                      : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-accent-400/50 hover:text-white'
                  )}
                >
                  {ROLE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>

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
              <Snowflake className="h-4 w-4" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
