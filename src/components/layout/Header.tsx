import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Home,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { ROLE_LABELS, ROLE_COLORS } from '@/utils/constants';
import { cn } from '@/lib/utils';

export interface HeaderProps {
  onToggleSidebar: () => void;
  unreadCount?: number;
}

export default function Header({ onToggleSidebar, unreadCount = 3 }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.currentUser);
  const logout = useAuthStore((state) => state.logout);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pathSegments = location.pathname.split('/').filter(Boolean);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-xl">
      <div className="flex h-full items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav className="hidden items-center gap-2 text-sm sm:flex">
            <Link
              to="/dashboard"
              className="flex items-center gap-1 text-slate-400 transition-colors hover:text-white"
            >
              <Home className="h-4 w-4" />
            </Link>
            {pathSegments.map((segment, index) => {
              const isLast = index === pathSegments.length - 1;
              const formatted = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
              return (
                <div key={segment} className="flex items-center gap-2">
                  <ChevronDown className="h-3 w-3 rotate-[-90deg] text-slate-600" />
                  {isLast ? (
                    <span className="font-medium text-white">{formatted}</span>
                  ) : (
                    <Link
                      to={`/${pathSegments.slice(0, index + 1).join('/')}`}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {formatted}
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="relative mx-4 hidden max-w-md flex-1 md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="搜索..."
            className="w-full rounded-xl border border-slate-700 bg-slate-800/50 py-2 pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-500 focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-400/20"
          />
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/messages"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-slate-800 hover:text-white"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-glow-danger"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </motion.span>
            )}
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 rounded-xl p-1 transition-colors hover:bg-slate-800 sm:gap-3 sm:py-1.5 sm:pl-1.5 sm:pr-3"
            >
              <div className="relative">
                <img
                  src={currentUser?.avatar}
                  alt={currentUser?.username}
                  className="h-8 w-8 rounded-full border-2 border-slate-700 object-cover"
                />
                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-500" />
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-medium text-white">{currentUser?.username}</p>
                <span className={cn('text-xs', ROLE_COLORS[currentUser?.role ?? 'creator'])}>
                  {ROLE_LABELS[currentUser?.role ?? 'creator']}
                </span>
              </div>
              <ChevronDown
                className={cn(
                  'hidden h-4 w-4 text-slate-400 transition-transform sm:block',
                  menuOpen && 'rotate-180'
                )}
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-800/95 shadow-card backdrop-blur-xl"
                >
                  <div className="border-b border-slate-700/50 p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={currentUser?.avatar}
                        alt={currentUser?.username}
                        className="h-12 w-12 rounded-full border-2 border-slate-700 object-cover"
                      />
                      <div>
                        <p className="font-semibold text-white">{currentUser?.username}</p>
                        <p className="text-sm text-slate-400">{currentUser?.email}</p>
                        <span className={cn('mt-1 inline-block text-xs', ROLE_COLORS[currentUser?.role ?? 'creator'])}>
                          {ROLE_LABELS[currentUser?.role ?? 'creator']}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition-colors hover:bg-slate-700/50 hover:text-white"
                    >
                      <UserIcon className="h-4 w-4" />
                      个人中心
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
                    >
                      <LogOut className="h-4 w-4" />
                      退出登录
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
