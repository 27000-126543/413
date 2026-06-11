import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Layers,
  Megaphone,
  Wallet,
  Plus,
  Trash2,
  GripVertical,
  Save,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  BarChart3,
  X,
  Gauge,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import StatCard from '@/components/ui/StatCard';
import { useSystemStore } from '@/store/useSystemStore';
import type { SystemConfig } from '@/types';
import { cn } from '@/lib/utils';
import { formatPercent } from '@/utils/format';

interface ContentGrade {
  id: string;
  grade: string;
  label: string;
  description: string;
  minAge: number;
}

const initialGrades: ContentGrade[] = [
  { id: 'g1', grade: 'G', label: '全年龄', description: '所有年龄段均可观看', minAge: 0 },
  { id: 'g2', grade: 'PG', label: '家长指引', description: '建议家长指导下观看', minAge: 7 },
  { id: 'g3', grade: 'PG-13', label: '13+', description: '13岁以上适宜', minAge: 13 },
  { id: 'g4', grade: 'R', label: '成人向', description: '18岁以上成人内容', minAge: 18 },
];

const splitColors: Record<string, string> = {
  S: '#06B6D4',
  A: '#3B82F6',
  B: '#8B5CF6',
  C: '#F59E0B',
};

export default function AdminConfig() {
  const { config, updateConfig } = useSystemStore();

  const [contentGrades, setContentGrades] = useState<ContentGrade[]>(initialGrades);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [showAddGrade, setShowAddGrade] = useState(false);
  const [newGrade, setNewGrade] = useState<Omit<ContentGrade, 'id'>>({
    grade: '',
    label: '',
    description: '',
    minAge: 0,
  });

  const [adFrequency, setAdFrequency] = useState(config.adFrequency);
  const [splitRates, setSplitRates] = useState(config.splitRates);
  const [overdueDays, setOverdueDays] = useState(config.overdueDays);
  const [uploadLimit, setUploadLimit] = useState(config.uploadLimitPerDay);
  const [autoThreshold, setAutoThreshold] = useState(config.autoAuditThreshold);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const splitPreviewData = useMemo(() => {
    return splitRates.map((s) => ({
      name: `${s.grade}级`,
      rate: Math.round(s.rate * 100),
      platform: 100 - Math.round(s.rate * 100),
    }));
  }, [splitRates]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleAddGrade = () => {
    if (!newGrade.grade || !newGrade.label) {
      showToast('请填写等级和标签', 'error');
      return;
    }
    setContentGrades((prev) => [
      ...prev,
      { ...newGrade, id: `g${Date.now()}` },
    ]);
    setNewGrade({ grade: '', label: '', description: '', minAge: 0 });
    setShowAddGrade(false);
  };

  const handleRemoveGrade = (id: string) => {
    setContentGrades((prev) => prev.filter((g) => g.id !== id));
  };

  const handleUpdateGrade = (id: string, field: keyof ContentGrade, value: string | number) => {
    setContentGrades((prev) =>
      prev.map((g) => (g.id === id ? { ...g, [field]: value } : g))
    );
  };

  const handleDragStart = (id: string) => {
    setDraggedId(id);
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    setDragOverId(id);
  };

  const handleDragEnd = () => {
    if (draggedId && dragOverId && draggedId !== dragOverId) {
      setContentGrades((prev) => {
        const fromIndex = prev.findIndex((g) => g.id === draggedId);
        const toIndex = prev.findIndex((g) => g.id === dragOverId);
        const newGrades = [...prev];
        const [removed] = newGrades.splice(fromIndex, 1);
        newGrades.splice(toIndex, 0, removed);
        return newGrades;
      });
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleSave = () => {
    const newConfig: Partial<SystemConfig> = {
      contentGrades: contentGrades.map((g) => ({
        grade: g.grade,
        label: g.label,
        description: g.description,
        minAge: g.minAge,
      })),
      adFrequency,
      splitRates,
      overdueDays,
      uploadLimitPerDay: uploadLimit,
      autoAuditThreshold: autoThreshold,
    };
    updateConfig(newConfig);
    showToast('配置已成功保存！');
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title flex items-center gap-2">
          <Settings className="h-7 w-7 text-brand-400" />
          系统配置
        </h1>
        <p className="page-subtitle">调整平台运行参数、内容策略和收益分配规则</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <StatCard
          title="内容分级数"
          value={contentGrades.length}
          icon={Layers}
          colorClass="accent"
          trend={0}
        />
        <StatCard
          title="广告位总数"
          value={adFrequency.preRoll + adFrequency.midRoll + adFrequency.postRoll}
          icon={Megaphone}
          colorClass="warning"
          trend={0}
        />
        <StatCard
          title="最高分成比例"
          value={formatPercent(Math.max(...splitRates.map((s) => s.rate * 100)))}
          icon={Wallet}
          colorClass="success"
          trend={0}
        />
        <StatCard
          title="逾期冻结阈值"
          value={`${overdueDays} 天`}
          icon={ShieldCheck}
          colorClass="info"
          trend={0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="section-title mb-0 flex items-center gap-2">
              <Layers className="h-5 w-5 text-accent-400" />
              内容分级设置
            </h3>
            <button
              onClick={() => setShowAddGrade(true)}
              className="btn-ghost !px-3 !py-1.5 text-xs border border-slate-700"
            >
              <Plus className="h-3.5 w-3.5" />
              添加等级
            </button>
          </div>

          <AnimatePresence>
            {showAddGrade && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="overflow-hidden rounded-xl border border-accent-400/40 bg-accent-500/10 p-4 space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-base text-xs">级别名</label>
                    <input
                      type="text"
                      value={newGrade.grade}
                      onChange={(e) => setNewGrade({ ...newGrade, grade: e.target.value.toUpperCase() })}
                      className="input-base !py-2 text-sm"
                      placeholder="如: NC-16"
                      maxLength={8}
                    />
                  </div>
                  <div>
                    <label className="label-base text-xs">标签</label>
                    <input
                      type="text"
                      value={newGrade.label}
                      onChange={(e) => setNewGrade({ ...newGrade, label: e.target.value })}
                      className="input-base !py-2 text-sm"
                      placeholder="显示标签"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-base text-xs">说明</label>
                  <input
                    type="text"
                    value={newGrade.description}
                    onChange={(e) => setNewGrade({ ...newGrade, description: e.target.value })}
                    className="input-base !py-2 text-sm"
                    placeholder="分级说明"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-base text-xs">最低年龄</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={newGrade.minAge}
                      onChange={(e) => setNewGrade({ ...newGrade, minAge: parseInt(e.target.value) || 0 })}
                      className="input-base !py-2 text-sm"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <button
                      onClick={() => {
                        setShowAddGrade(false);
                        setNewGrade({ grade: '', label: '', description: '', minAge: 0 });
                      }}
                      className="btn-secondary !py-2 !px-4 text-xs flex-1"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleAddGrade}
                      className="btn-primary !py-2 !px-4 text-xs flex-1"
                    >
                      添加
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {contentGrades.map((grade, idx) => (
                <motion.div
                  key={grade.id}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{
                    opacity: draggedId === grade.id ? 0.5 : 1,
                    scale: dragOverId === grade.id && draggedId !== grade.id ? 1.02 : 1,
                    borderColor: dragOverId === grade.id && draggedId !== grade.id ? 'rgba(6, 182, 212, 0.8)' : undefined,
                  }}
                  exit={{ opacity: 0, x: -20 }}
                  draggable
                  onDragStart={() => handleDragStart(grade.id)}
                  onDragOver={(e) => handleDragOver(e, grade.id)}
                  onDragEnd={handleDragEnd}
                  className={cn(
                    'group p-3 rounded-xl border border-slate-700/50 bg-slate-800/40',
                    'hover:border-slate-600 transition-all cursor-move',
                    dragOverId === grade.id && draggedId !== grade.id && 'border-accent-400/60 bg-accent-500/5'
                  )}
                >
                  <div className="flex items-start gap-2">
                    <div className="pt-1 text-slate-500 group-hover:text-slate-400 transition-colors">
                      <GripVertical className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gradient-brand text-white text-xs font-semibold">
                          {grade.grade}
                        </span>
                        <input
                          type="text"
                          value={grade.label}
                          onChange={(e) => handleUpdateGrade(grade.id, 'label', e.target.value)}
                          className="bg-transparent border border-transparent hover:border-slate-600 focus:border-accent-400 focus:outline-none rounded-lg px-2 py-0.5 text-sm text-white transition-colors"
                        />
                        <div className="flex items-center gap-1 ml-auto">
                          <span className="text-xs text-slate-500">#{idx + 1}</span>
                          <button
                            onClick={() => handleRemoveGrade(grade.id)}
                            className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="删除"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={grade.description}
                        onChange={(e) => handleUpdateGrade(grade.id, 'description', e.target.value)}
                        className="w-full bg-transparent border border-transparent hover:border-slate-700 focus:border-accent-400 focus:outline-none rounded-lg px-2 py-1 text-xs text-slate-400 transition-colors"
                        placeholder="分级说明..."
                      />
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 whitespace-nowrap">最低年龄:</span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="range"
                            min={0}
                            max={21}
                            value={grade.minAge}
                            onChange={(e) => handleUpdateGrade(grade.id, 'minAge', parseInt(e.target.value))}
                            className="w-24 h-1.5 rounded-full appearance-none bg-slate-700 cursor-pointer accent-brand-500"
                          />
                          <span className="text-xs font-medium text-accent-400 min-w-[48px]">
                            {grade.minAge === 0 ? '不限' : `${grade.minAge} 岁+`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <p className="mt-3 text-xs text-slate-500 flex items-center gap-1">
            <GripVertical className="h-3 w-3" />
            拖拽卡片可调整分级优先级
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <h3 className="section-title mb-5 flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-warning" />
            广告频率配置
          </h3>

          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'preRoll', label: '片头广告', icon: '🎬', color: 'border-accent-400/40' },
                { key: 'midRoll', label: '片中广告', icon: '🎥', color: 'border-brand-400/40' },
                { key: 'postRoll', label: '片尾广告', icon: '🔚', color: 'border-violet-400/40' },
              ].map((item) => (
                <div
                  key={item.key}
                  className={cn(
                    'p-3 rounded-xl border bg-slate-800/40',
                    'hover:bg-slate-800/60 transition-all',
                    item.color
                  )}
                >
                  <div className="text-xl mb-1">{item.icon}</div>
                  <div className="text-xs text-slate-400 mb-1.5">{item.label}</div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() =>
                        setAdFrequency((prev) => ({
                          ...prev,
                          [item.key]: Math.max(0, (prev[item.key as keyof typeof prev] as number) - 1),
                        }))
                      }
                      className="h-7 w-7 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-lg font-medium flex items-center justify-center"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={adFrequency[item.key as keyof typeof adFrequency] as number}
                      onChange={(e) =>
                        setAdFrequency((prev) => ({
                          ...prev,
                          [item.key]: Math.min(10, Math.max(0, parseInt(e.target.value) || 0)),
                        }))
                      }
                      className="flex-1 h-7 rounded-lg bg-slate-900/50 border border-slate-700 text-center text-sm font-bold text-white focus:outline-none focus:border-accent-400"
                    />
                    <button
                      onClick={() =>
                        setAdFrequency((prev) => ({
                          ...prev,
                          [item.key]: Math.min(10, (prev[item.key as keyof typeof prev] as number) + 1),
                        }))
                      }
                      className="h-7 w-7 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-lg font-medium flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                  <div className="mt-1.5 text-[10px] text-slate-500 text-center">条/视频</div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/40">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-warning" />
                  <span className="text-sm font-medium text-white">每小时最大广告数</span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-warning/15 text-warning text-sm font-bold border border-warning/30">
                  {adFrequency.maxPerHour} 条
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                value={adFrequency.maxPerHour}
                onChange={(e) =>
                  setAdFrequency((prev) => ({
                    ...prev,
                    maxPerHour: parseInt(e.target.value),
                  }))
                }
                className="w-full h-2 rounded-full appearance-none bg-slate-700 cursor-pointer accent-warning"
              />
              <div className="flex justify-between mt-2 text-[10px] text-slate-500">
                <span>1条</span>
                <span>20条</span>
                <span>40条</span>
                <span>60条</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="glass-card-hover p-5 sm:p-6"
        >
          <h3 className="section-title mb-5 flex items-center gap-2">
            <Wallet className="h-5 w-5 text-success" />
            分成比例配置
          </h3>

          <div className="space-y-4 mb-5">
            {splitRates.map((sr, idx) => (
              <motion.div
                key={sr.grade}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + idx * 0.05 }}
                className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/40"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center justify-center h-7 w-7 rounded-lg text-sm font-bold text-white"
                      style={{ backgroundColor: splitColors[sr.grade] }}
                    >
                      {sr.grade}
                    </span>
                    <span className="text-sm font-medium text-slate-200">
                      {sr.grade}级创作者
                    </span>
                  </div>
                  <span
                    className="text-lg font-display font-bold"
                    style={{ color: splitColors[sr.grade] }}
                  >
                    {formatPercent(sr.rate * 100)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0.2}
                    max={0.9}
                    step={0.01}
                    value={sr.rate}
                    onChange={(e) =>
                      setSplitRates((prev) =>
                        prev.map((s) =>
                          s.grade === sr.grade
                            ? { ...s, rate: parseFloat(e.target.value) }
                            : s
                        )
                      )
                    }
                    className="flex-1 h-2 rounded-full appearance-none bg-slate-700 cursor-pointer"
                    style={{ accentColor: splitColors[sr.grade] }}
                  />
                </div>
                <div className="flex justify-between mt-1.5 text-[10px] text-slate-500">
                  <span>创作者 {formatPercent(sr.rate * 100)}</span>
                  <span>平台 {formatPercent((1 - sr.rate) * 100)}</span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-400">分成对比预览</span>
            </div>
            <div className="h-40 -mx-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={splitPreviewData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: '#E2E8F0',
                    }}
                    formatter={(value: number, name: string) => [
                      `${value}%`,
                      name === 'rate' ? '创作者分成' : '平台分成',
                    ]}
                  />
                  <Bar dataKey="rate" name="rate" radius={[4, 4, 0, 0]} barSize={28}>
                    {splitPreviewData.map((entry, index) => (
                      <Cell key={`cell-rate-${index}`} fill={splitColors[splitRates[index].grade]} fillOpacity={0.9} />
                    ))}
                  </Bar>
                  <Bar dataKey="platform" name="platform" stackId="a" radius={[4, 4, 0, 0]} barSize={28}>
                    {splitPreviewData.map((entry, index) => (
                      <Cell key={`cell-plat-${index}`} fill={splitColors[splitRates[index].grade]} fillOpacity={0.25} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="glass-card-hover p-5 sm:p-6"
      >
        <h3 className="section-title mb-5 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-info" />
          其他全局配置
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/40">
            <label className="label-base flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-danger" />
              逾期自动冻结天数
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min={7}
                max={90}
                value={overdueDays}
                onChange={(e) => setOverdueDays(parseInt(e.target.value))}
                className="flex-1 h-2 rounded-full appearance-none bg-slate-700 cursor-pointer accent-danger"
              />
              <div className="flex-shrink-0">
                <input
                  type="number"
                  min={7}
                  max={90}
                  value={overdueDays}
                  onChange={(e) => setOverdueDays(Math.min(90, Math.max(7, parseInt(e.target.value) || 7)))}
                  className="w-20 h-9 rounded-lg bg-slate-900/50 border border-slate-700 text-center text-sm font-bold text-white focus:outline-none focus:border-danger/60"
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              结算单超过应结算日后 <span className="text-danger font-medium">{overdueDays}</span> 天未处理，账号将被自动冻结
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/40">
            <label className="label-base flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-brand-400" />
              每日上传数量上限
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min={1}
                max={200}
                value={uploadLimit}
                onChange={(e) => setUploadLimit(parseInt(e.target.value))}
                className="flex-1 h-2 rounded-full appearance-none bg-slate-700 cursor-pointer accent-brand-500"
              />
              <div className="flex-shrink-0">
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={uploadLimit}
                  onChange={(e) => setUploadLimit(Math.min(200, Math.max(1, parseInt(e.target.value) || 1)))}
                  className="w-20 h-9 rounded-lg bg-slate-900/50 border border-slate-700 text-center text-sm font-bold text-white focus:outline-none focus:border-brand-400/60"
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              单个创作者账号每日可上传 <span className="text-brand-400 font-medium">{uploadLimit}</span> 条视频内容
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/40">
            <label className="label-base flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              自动审核通过阈值
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.01}
                value={autoThreshold}
                onChange={(e) => setAutoThreshold(parseFloat(e.target.value))}
                className="flex-1 h-2 rounded-full appearance-none bg-slate-700 cursor-pointer accent-emerald-500"
              />
              <div className="flex-shrink-0">
                <span className="inline-flex items-center justify-center w-20 h-9 rounded-lg bg-slate-900/50 border border-slate-700 text-sm font-bold text-emerald-400">
                  {formatPercent(autoThreshold * 100)}
                </span>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              AI审核安全分高于 <span className="text-emerald-400 font-medium">{formatPercent(autoThreshold * 100)}</span> 时，系统自动审核通过
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl border border-slate-700/50 bg-gradient-card backdrop-blur-xl"
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-brand shadow-glow-brand">
            <Save className="h-5 w-5 text-white" />
          </div>
          <div>
            <h4 className="text-base font-semibold text-white">确认保存系统配置</h4>
            <p className="text-sm text-slate-400 mt-0.5">
              保存后配置将立即生效并作用于全平台，请确认无误后提交
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.location.reload()}
            className="btn-secondary"
          >
            <X className="h-4 w-4" />
            重置
          </button>
          <button
            onClick={handleSave}
            className="btn-primary !px-6 !py-3"
          >
            <Save className="h-4 w-4" />
            保存所有配置
          </button>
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
