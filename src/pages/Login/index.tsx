import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video,
  CircleUser,
  Shield,
  Building2,
  Settings,
  User,
  Lock,
  Eye,
  EyeOff,
  Play,
  Sparkles,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Coins,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { DEMO_ACCOUNTS, ROLE_LABELS } from '@/utils/constants';
import type { UserRole } from '@/types';
import { cn } from '@/lib/utils';

const ROLE_ICONS: Record<UserRole, React.ComponentType<{ className?: string }>> = {
  creator: Video,
  auditor: Shield,
  operator: Building2,
  advertiser: CircleUser,
  admin: Settings,
};

const ROLE_TABS: { role: UserRole; label: string }[] = [
  { role: 'creator', label: '创作者' },
  { role: 'auditor', label: '审核员' },
  { role: 'operator', label: '运营' },
  { role: 'advertiser', label: '广告主' },
  { role: 'admin', label: '管理员' },
];

const FEATURES = [
  { icon: Rocket, title: '极速创作', desc: '一站式视频上传、转码、分发' },
  { icon: ShieldCheck, title: 'AI智能审核', desc: '多维度内容安全保障体系' },
  { icon: TrendingUp, title: '数据分析', desc: '实时数据洞察运营决策' },
  { icon: Coins, title: '多元变现', desc: '广告分成、打赏、带货多渠道' },
];

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [selectedRole, setSelectedRole] = useState<UserRole>('creator');
  const [username, setUsername] = useState('creator');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 4 + 3,
      delay: Math.random() * 2,
    }));
  }, []);

  useEffect(() => {
    const account = DEMO_ACCOUNTS.find((a) => a.role === selectedRole);
    if (account) {
      setUsername(account.username);
      setPassword(account.password);
    }
  }, [selectedRole]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    await new Promise((r) => setTimeout(r, 600));

    const result = login(username, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message ?? '登录失败');
    }
    setLoading(false);
  };

  const handleQuickLogin = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setSelectedRole(account.role);
    setUsername(account.username);
    setPassword(account.password);
    setError('');
    setLoading(true);

    setTimeout(() => {
      const result = login(account.username, account.password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message ?? '登录失败');
      }
      setLoading(false);
    }, 400);
  };

  const RoleIcon = ROLE_ICONS[selectedRole];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950">
      {/* Animated gradient background */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="absolute inset-0"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-brand-950 to-slate-950" />
        <motion.div
          animate={{
            x: [0, 100, 0],
            y: [0, -50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-40 top-1/4 h-[500px] w-[500px] rounded-full bg-brand-600/20 blur-[120px]"
        />
        <motion.div
          animate={{
            x: [0, -80, 0],
            y: [0, 80, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute -right-40 bottom-1/4 h-[600px] w-[600px] rounded-full bg-accent-500/15 blur-[140px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/10 blur-[100px]"
        />
      </motion.div>

      {/* Particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 0 }}
            animate={{
              opacity: [0, 1, 0],
              y: [0, -60],
              x: [0, Math.sin(p.id) * 20],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeOut',
            }}
            className="absolute rounded-full bg-accent-400/60"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
            }}
          />
        ))}
      </div>

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 mx-4 flex w-full max-w-7xl overflow-hidden rounded-3xl border border-slate-700/30 bg-slate-900/40 shadow-2xl backdrop-blur-2xl">
        {/* Left brand panel */}
        <motion.div
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-accent-700 p-12 lg:flex"
        >
          {/* Decorative circles */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            className="absolute -right-32 -top-32 h-80 w-80 rounded-full border border-white/10"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
            className="absolute -right-20 -top-20 h-56 w-56 rounded-full border border-white/20"
          />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
            className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full border border-white/10"
          />

          {/* Logo */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md shadow-glow-accent">
              <Play className="h-6 w-6 text-white" fill="currentColor" />
            </div>
            <span className="text-2xl font-display font-bold text-white tracking-wide">
              VideoHub
            </span>
          </motion.div>

          {/* Main hero content */}
          <div className="relative z-10 space-y-8">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.7 }}
            >
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur-md">
                <Sparkles className="h-4 w-4 text-accent-300" />
                <span className="text-sm text-white/80">新一代创作者赋能平台</span>
              </div>
              <h1 className="text-5xl font-display font-bold leading-tight text-white">
                创想视界
                <br />
                <span className="bg-gradient-to-r from-accent-300 via-cyan-300 to-brand-300 bg-clip-text text-transparent">
                  · 连接未来
                </span>
              </h1>
              <p className="mt-4 max-w-md text-lg text-white/70 leading-relaxed">
                专业的视频创作者管理平台，提供从内容创作、智能审核、数据分析到商业变现的全链路解决方案。
              </p>
            </motion.div>

            {/* Video player mockup */}
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="relative max-w-md"
            >
              <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-slate-900/50 p-2 backdrop-blur-xl shadow-glow-accent">
                <div className="relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br from-slate-800 to-slate-900">
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-500/30 via-transparent to-accent-500/30" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      animate={{
                        boxShadow: [
                          '0 0 40px rgba(6, 182, 212, 0.3)',
                          '0 0 80px rgba(6, 182, 212, 0.6)',
                          '0 0 40px rgba(6, 182, 212, 0.3)',
                        ],
                      }}
                      transition={{ boxShadow: { duration: 2, repeat: Infinity } }}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-brand-700 shadow-2xl"
                    >
                      <Play className="ml-1 h-7 w-7" fill="currentColor" />
                    </motion.button>
                  </div>
                  {/* Progress bar */}
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '68%' }}
                        transition={{ delay: 1, duration: 2, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-accent-400 to-brand-400"
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-white/60">
                      <span>02:17</span>
                      <span>03:14</span>
                    </div>
                  </div>
                </div>
              </div>
              {/* Floating stats badge */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
                className="absolute -right-4 -top-4 rounded-xl border border-white/20 bg-white/15 px-4 py-2 backdrop-blur-md shadow-xl"
              >
                <p className="text-[10px] text-white/60">今日播放</p>
                <p className="text-sm font-bold text-white">1,284,569</p>
              </motion.div>
            </motion.div>

            {/* Feature list */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.7 }}
              className="grid grid-cols-2 gap-4"
            >
              {FEATURES.map((feature, index) => {
                const FIcon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
                    whileHover={{ y: -4, x: 4 }}
                    className="group rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-md transition-all hover:border-accent-400/40 hover:bg-white/10"
                  >
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-accent-400/30 to-brand-400/30 group-hover:from-accent-400/50 group-hover:to-brand-400/50 transition-all">
                      <FIcon className="h-5 w-5 text-accent-300" />
                    </div>
                    <p className="font-semibold text-white text-sm">{feature.title}</p>
                    <p className="mt-0.5 text-xs text-white/60">{feature.desc}</p>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="relative z-10 text-sm text-white/50"
          >
            © {new Date().getFullYear()} VideoHub. 赋能每一位创作者。
          </motion.div>
        </motion.div>

        {/* Right login panel */}
        <motion.div
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
          className="flex w-full flex-col p-8 sm:p-12 lg:w-1/2"
        >
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-brand shadow-glow-brand">
              <Play className="h-5 w-5 text-white" fill="currentColor" />
            </div>
            <span className="text-xl font-display font-bold text-gradient">VideoHub</span>
          </div>

          <div className="m-auto w-full max-w-md">
            {/* Header */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mb-8 text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand shadow-glow-brand">
                <Play className="h-7 w-7 text-white" fill="currentColor" />
              </div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                视频创作者平台管理系统
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                请选择您的身份，登录后开始使用
              </p>
            </motion.div>

            {/* Role tabs */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mb-8"
            >
              <div className="flex gap-2 rounded-2xl bg-slate-800/60 p-1.5 backdrop-blur-sm">
                {ROLE_TABS.map((tab, index) => {
                  const Icon = ROLE_ICONS[tab.role];
                  const active = selectedRole === tab.role;
                  return (
                    <button
                      key={tab.role}
                      onClick={() => setSelectedRole(tab.role)}
                      className={cn(
                        'relative flex flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-3 transition-all duration-300',
                        active
                          ? 'text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      )}
                    >
                      {active && (
                        <motion.div
                          layoutId="roleTabBg"
                          className="absolute inset-0 rounded-xl bg-gradient-brand shadow-glow-brand"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.45 + index * 0.05 }}
                        className="relative z-10"
                      >
                        <Icon className="h-5 w-5" />
                      </motion.div>
                      <span className="relative z-10 text-[11px] font-medium sm:text-xs">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Form */}
            <motion.form
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              {/* Username */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">用户名</label>
                <div className="group relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-accent-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="请输入用户名"
                    className="w-full rounded-xl border border-slate-700/60 bg-slate-800/50 py-3 pl-12 pr-4 text-sm text-white placeholder:text-slate-500 backdrop-blur-sm transition-all focus:border-accent-400 focus:bg-slate-800/80 focus:outline-none focus:ring-2 focus:ring-accent-400/20"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">密码</label>
                <div className="group relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-accent-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    className="w-full rounded-xl border border-slate-700/60 bg-slate-800/50 py-3 pl-12 pr-12 text-sm text-white placeholder:text-slate-500 backdrop-blur-sm transition-all focus:border-accent-400 focus:bg-slate-800/80 focus:outline-none focus:ring-2 focus:ring-accent-400/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-slate-300"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Error message */}
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -10, height: 0 }}
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-400"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Remember & Forgot */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex cursor-pointer items-center gap-2 select-none">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="h-4 w-4 rounded-md border border-slate-600 bg-slate-800 transition-all peer-checked:border-accent-400 peer-checked:bg-gradient-brand" />
                    <svg
                      className="pointer-events-none absolute left-0.5 top-0.5 h-3 w-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="text-slate-400">记住我</span>
                </label>
                <button
                  type="button"
                  className="text-accent-400 transition-colors hover:text-accent-300"
                >
                  忘记密码？
                </button>
              </div>

              {/* Login button */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                animate={{
                  boxShadow: [
                    '0 0 30px rgba(59, 130, 246, 0.2)',
                    '0 0 50px rgba(6, 182, 212, 0.4)',
                    '0 0 30px rgba(59, 130, 246, 0.2)',
                  ],
                }}
                transition={{ boxShadow: { duration: 3, repeat: Infinity } }}
                className={cn(
                  'group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-3.5 font-semibold text-white transition-all',
                  'bg-gradient-brand shadow-glow-brand',
                  'disabled:opacity-70 disabled:cursor-not-allowed'
                )}
              >
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <RoleIcon className="relative z-10 h-5 w-5" />
                <span className="relative z-10">
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="inline-block h-4 w-4 rounded-full border-2 border-white/40 border-t-white"
                      />
                      登录中...
                    </span>
                  ) : (
                    `登录${ROLE_LABELS[selectedRole]}后台`
                  )}
                </span>
              </motion.button>
            </motion.form>

            {/* Divider */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="my-8 flex items-center gap-4"
            >
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-700" />
              <span className="text-xs text-slate-500">快速登录演示账号</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-700" />
            </motion.div>

            {/* Quick login buttons */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="grid grid-cols-5 gap-2"
            >
              {DEMO_ACCOUNTS.map((account, index) => {
                const QIcon = ROLE_ICONS[account.role];
                return (
                  <motion.button
                    key={account.role}
                    type="button"
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.85 + index * 0.06, duration: 0.4 }}
                    whileHover={{ y: -4, scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleQuickLogin(account)}
                    className={cn(
                      'group relative flex flex-col items-center gap-1.5 rounded-xl border px-1 py-3 transition-all',
                      selectedRole === account.role
                        ? 'border-accent-400/50 bg-gradient-brand/10'
                        : 'border-slate-700/50 bg-slate-800/40 hover:border-slate-600 hover:bg-slate-800/70'
                    )}
                  >
                    <QIcon
                      className={cn(
                        'h-5 w-5 transition-colors',
                        selectedRole === account.role
                          ? 'text-accent-400'
                          : 'text-slate-400 group-hover:text-slate-200'
                      )}
                    />
                    <span
                      className={cn(
                        'text-[10px] font-medium sm:text-xs',
                        selectedRole === account.role
                          ? 'text-accent-400'
                          : 'text-slate-400 group-hover:text-slate-200'
                      )}
                    >
                      {account.label}
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Hint */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.6 }}
              className="mt-6 text-center text-xs text-slate-500"
            >
              点击上方角色按钮可直接使用演示账号登录
            </motion.p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
